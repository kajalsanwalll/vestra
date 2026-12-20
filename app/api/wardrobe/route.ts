import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import gemini from "@/lib/gemini";
import prisma from "@/lib/prisma";
import cloudinary from "@/lib/cloudinary";

const clothingAnalysisSchema = z.object({
  isClothingItem: z.boolean(),

  name: z.string(),

  category: z.enum([
    "TOPS",
    "BOTTOMS",
    "DRESSES",
    "OUTERWEAR",
    "SHOES",
    "BAGS",
    "ACCESSORIES",
  ]),

  color: z.string().nullable(),

  secondaryColors: z.array(z.string()),

  pattern: z.string().nullable(),

  material: z.string().nullable(),

  seasons: z.array(
    z.enum(["SPRING", "SUMMER", "AUTUMN", "WINTER"])
  ),

  occasions: z.array(
    z.enum([
      "CASUAL",
      "WORK",
      "FORMAL",
      "PARTY",
      "SPORT",
      "TRAVEL",
      "LOUNGE",
      "TRADITIONAL",
      "EVENING",
    ])
  ),
});

const wardrobeSchema = z.object({
  imageUrl: z.string().url(),
  cloudinaryPublicId: z.string().min(1).max(255),
});

async function getUser(clerkId: string) {
  return prisma.user.upsert({
    where: { clerkId },
    update: {},
    create: { clerkId },
  });
}

async function analyzeClothing(imageUrl: string) {
  // Download the image from Cloudinary on the server.
  const imageResponse = await fetch(imageUrl, {
    cache: "no-store",
  });

  if (!imageResponse.ok) {
    throw new Error("Could not retrieve the uploaded image.");
  }

  const mimeType = imageResponse.headers
    .get("content-type")
    ?.split(";")[0];

  if (
    !mimeType ||
    !["image/jpeg", "image/png", "image/webp"].includes(mimeType)
  ) {
    throw new Error("Unsupported image format.");
  }

  const imageBuffer = Buffer.from(
    await imageResponse.arrayBuffer()
  );

  if (imageBuffer.length > 10 * 1024 * 1024) {
    throw new Error("Image exceeds the 10 MB limit.");
  }

  const imageBase64 = imageBuffer.toString("base64");

  const response = await gemini.models.generateContent({
    model: "gemini-3.5-flash-lite",

    contents: [
      {
        role: "user",
        parts: [
          {
            text: `
You are VESTRA's AI clothing recognition system.

Analyze the uploaded image and identify the primary clothing
or fashion accessory item.

Return accurate, concise information.

Rules:
- Identify the actual item, not the person wearing it.
- Do not infer a person's gender, age, identity or body type.
- If multiple items appear, identify the dominant item.
- Use the closest appropriate wardrobe category.
- Describe the item's visible colour accurately.
- Identify secondary colours only when clearly visible.
- Identify patterns such as solid, striped, floral, checked,
  polka dot, abstract or printed.
- Only identify material when there is enough visual evidence.
  Otherwise return null.
- Suggest seasons and occasions conservatively.
- Do not invent brands or details that cannot be seen.
- If the image does not contain a clothing item or fashion
  accessory, set isClothingItem to false.
- Keep the item name concise and descriptive.

For seasons, use only:
SPRING, SUMMER, AUTUMN, WINTER.

For occasions, use only:
CASUAL, WORK, FORMAL, PARTY, SPORT, TRAVEL,
LOUNGE, TRADITIONAL, EVENING.
            `,
          },
          {
            inlineData: {
              mimeType,
              data: imageBase64,
            },
          },
        ],
      },
    ],

    config: {
      responseMimeType: "application/json",
      responseJsonSchema: {
        type: "object",
        properties: {
          isClothingItem: {
            type: "boolean",
          },
          name: {
            type: "string",
          },
          category: {
            type: "string",
            enum: [
              "TOPS",
              "BOTTOMS",
              "DRESSES",
              "OUTERWEAR",
              "SHOES",
              "BAGS",
              "ACCESSORIES",
            ],
          },
          color: {
            type: "string",
            nullable: true,
          },
          secondaryColors: {
            type: "array",
            items: { type: "string" },
          },
          pattern: {
            type: "string",
            nullable: true,
          },
          material: {
            type: "string",
            nullable: true,
          },
          seasons: {
            type: "array",
            items: {
              type: "string",
              enum: ["SPRING", "SUMMER", "AUTUMN", "WINTER"],
            },
          },
          occasions: {
            type: "array",
            items: {
              type: "string",
              enum: [
                "CASUAL",
                "WORK",
                "FORMAL",
                "PARTY",
                "SPORT",
                "TRAVEL",
                "LOUNGE",
                "TRADITIONAL",
                "EVENING",
              ],
            },
          },
        },
        required: [
          "isClothingItem",
          "name",
          "category",
          "color",
          "secondaryColors",
          "pattern",
          "material",
          "seasons",
          "occasions",
        ],
        additionalProperties: false,
      },
    },
  });

  const rawText = response.text;

  if (!rawText) {
    throw new Error("Gemini returned an empty response.");
  }

  const parsed = JSON.parse(rawText);

  // Validate the AI response before it reaches Prisma.
  return clothingAnalysisSchema.parse(parsed);
}

export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const user = await getUser(userId);

    const items = await prisma.wardrobeItem.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ items });
  } catch (error) {
    console.error("Fetch wardrobe error:", error);

    return NextResponse.json(
      { error: "Could not fetch wardrobe." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  let uploadedPublicId: string | null = null;

  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const parsed = wardrobeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid image details." },
        { status: 400 }
      );
    }

    const { imageUrl, cloudinaryPublicId } = parsed.data;

    const expectedFolder = `vestra/${userId}/wardrobe/`;

    if (!cloudinaryPublicId.startsWith(expectedFolder)) {
      return NextResponse.json(
        { error: "Invalid image ownership." },
        { status: 403 }
      );
    }

    const image = new URL(imageUrl);

    if (
      image.protocol !== "https:" ||
      image.hostname !== "res.cloudinary.com" ||
      !image.pathname.startsWith(
        `/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload/`
      )
    ) {
      return NextResponse.json(
        { error: "Invalid Cloudinary image URL." },
        { status: 400 }
      );
    }

    uploadedPublicId = cloudinaryPublicId;

    // Step 1: Analyze the image using OpenAI.
    const analysis = await analyzeClothing(imageUrl);

    if (!analysis.isClothingItem) {
      await cloudinary.uploader.destroy(cloudinaryPublicId);
      uploadedPublicId = null;

      return NextResponse.json(
        {
          error:
            "This image doesn't appear to contain a clothing item or fashion accessory.",
        },
        { status: 422 }
      );
    }

    // Step 2: Get the authenticated database user.
    const user = await getUser(userId);

    // Step 3: Save the AI-generated attributes.
    const item = await prisma.wardrobeItem.create({
      data: {
        userId: user.id,

        name: analysis.name,
        category: analysis.category,

        imageUrl,
        cloudinaryPublicId,

        color: analysis.color,
        secondaryColors: analysis.secondaryColors,

        pattern: analysis.pattern,
        material: analysis.material,

        seasons: analysis.seasons,
        occasions: analysis.occasions,
      },
    });

    uploadedPublicId = null;

    return NextResponse.json(
      {
        item,
        analysis,
      },
      { status: 201 }
    );
  } catch (error) {
  console.error("Create wardrobe item error:", error);

  if (uploadedPublicId) {
    try {
      await cloudinary.uploader.destroy(uploadedPublicId);
    } catch (cleanupError) {
      console.error("Cloudinary cleanup error:", cleanupError);
    }
  }

  if (
    error &&
    typeof error === "object" &&
    "code" in error &&
    error.code === "insufficient_quota"
  ) {
    return NextResponse.json(
      {
        error: "VESTRA AI is temporarily unavailable. Please check API billing."
      },
      { status: 503 }
    );
  }

  return NextResponse.json(
    { error: "Could not analyze and save this wardrobe item." },
    { status: 500 }
  );
  }
}
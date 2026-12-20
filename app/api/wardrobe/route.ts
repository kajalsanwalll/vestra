import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { zodTextFormat } from "openai/helpers/zod";

import prisma from "@/lib/prisma";
import cloudinary from "@/lib/cloudinary";
import openai from "@/lib/openai";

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
  const response = await openai.responses.parse({
    model: "gpt-4o-mini",

    input: [
      {
        role: "system",

        content: `You are VESTRA's AI clothing recognition system.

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
        `,
      },

      {
        role: "user",

        content: [
          {
            type: "input_text",
            text: "Analyze this wardrobe item.",
          },

          {
            type: "input_image",
            image_url: imageUrl,
            detail: "high",
          },
        ],
      },
    ],

    text: {
      format: zodTextFormat(
        clothingAnalysisSchema,
        "clothing_analysis"
      ),
    },
  });

  const analysis = response.output_parsed;

  if (!analysis) {
    throw new Error("AI could not analyze this image.");
  }

  return analysis;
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
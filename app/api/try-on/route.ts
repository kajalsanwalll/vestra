
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";

export const runtime = "nodejs";
export const maxDuration = 120;

const MAX_PHOTO_SIZE = 10 * 1024 * 1024;
const MAX_GARMENTS = 5;

export async function POST(request: Request) {
  try {
    // 1. Authenticate
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "Please sign in to use the fitting room." },
        { status: 401 }
      );
    }

    // 2. Read multipart form data
    const formData = await request.formData();
    const photo = formData.get("photo");
    const rawItemIds = formData.get("itemIds");

    if (!(photo instanceof File)) {
      return NextResponse.json(
        { error: "Please upload a reference photo." },
        { status: 400 }
      );
    }

    if (
      !["image/jpeg", "image/png", "image/webp"].includes(photo.type)
    ) {
      return NextResponse.json(
        { error: "Use a JPG, PNG or WEBP photo." },
        { status: 400 }
      );
    }

    if (photo.size > MAX_PHOTO_SIZE) {
      return NextResponse.json(
        { error: "Your photo must be smaller than 10 MB." },
        { status: 400 }
      );
    }

    if (typeof rawItemIds !== "string") {
      return NextResponse.json(
        { error: "Your outfit selection is missing." },
        { status: 400 }
      );
    }

    let itemIds: unknown;

    try {
      itemIds = JSON.parse(rawItemIds);
    } catch {
      return NextResponse.json(
        { error: "Invalid outfit selection." },
        { status: 400 }
      );
    }

    if (
      !Array.isArray(itemIds) ||
      itemIds.length < 1 ||
      itemIds.length > MAX_GARMENTS ||
      !itemIds.every(
        (id): id is string =>
          typeof id === "string" && id.length > 0
      ) ||
      new Set(itemIds).size !== itemIds.length
    ) {
      return NextResponse.json(
        {
          error: `Select between 1 and ${MAX_GARMENTS} unique wardrobe pieces.`,
        },
        { status: 400 }
      );
    }

    // 3. Find the signed-in user's database record
    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: "User profile not found." },
        { status: 404 }
      );
    }

    // 4. Fetch wardrobe images from the database.
    // Never trust image URLs supplied by the browser.
    const wardrobeItems = await prisma.wardrobeItem.findMany({
      where: {
        id: { in: itemIds },
        userId: user.id,
        status: "AVAILABLE",
      },
      select: {
        id: true,
        name: true,
        category: true,
        imageUrl: true,
      },
    });

    if (wardrobeItems.length !== itemIds.length) {
      return NextResponse.json(
        { error: "Some selected wardrobe pieces are unavailable." },
        { status: 403 }
      );
    }

    // Preserve the order of the selected outfit.
    const wardrobeMap = new Map(
      wardrobeItems.map((item) => [item.id, item])
    );

    const orderedItems = itemIds.map(
      (id) => wardrobeMap.get(id)!
    );

    // Validate image URLs before sending them to FASHN.
    for (const item of orderedItems) {
      let imageUrl: URL;

      try {
        imageUrl = new URL(item.imageUrl);
      } catch {
        return NextResponse.json(
          { error: "A wardrobe image has an invalid URL." },
          { status: 400 }
        );
      }

      if (
        imageUrl.protocol !== "https:" ||
        imageUrl.hostname !== "res.cloudinary.com"
      ) {
        return NextResponse.json(
          { error: "A wardrobe image is not stored on the expected image host." },
          { status: 400 }
        );
      }
    }

    // 5. Convert the user's photo to a base64 data URI.
    // This avoids submitting a publicly accessible personal-photo URL.
    const photoBuffer = Buffer.from(await photo.arrayBuffer());
    const photoBase64 = photoBuffer.toString("base64");
    const modelImage = `data:${photo.type};base64,${photoBase64}`;

    // 6. Build the image order and explicit garment instructions.
    const garmentDescriptions = orderedItems.map((item, index) => {
      return `Image ${index + 2}: ${item.category} - ${item.name}`;
    });

    const prompt = `
Perform a realistic virtual try-on.

The FIRST image is the real person. Preserve their identity,
face, hairstyle, body proportions, skin tone and pose.

Use the clothing and accessory references in the remaining images
to dress this exact person.

${garmentDescriptions.join("\n")}

Put all the referenced outfit pieces on the person together.
Respect the original garment colors, patterns, textures,
silhouettes and details as closely as possible.

Do not invent additional clothing or accessories.
Do not change the person's identity or body shape.
Produce one natural, photorealistic, full-body fashion photograph.
Use a simple, neutral studio background.
`;

    // 7. Call FASHN Agent Images
    const apiKey = process.env.FASHN_API_KEY;

    if (!apiKey) {
      throw new Error("FASHN_API_KEY is not configured.");
    }

    const fashnResponse = await fetch(
      "https://api.fashn.ai/v1/agent/images",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt,
          images: [
            modelImage,
            ...orderedItems.map((item) => item.imageUrl),
          ],
          aspect_ratio: "3:4",
          resolution: "1k",
          output_format: "jpeg",
          max_steps: 3,
        }),
        signal: AbortSignal.timeout(110_000),
      }
    );

    const result = await fashnResponse.json();

    if (!fashnResponse.ok) {
      console.error("FASHN API error:", result);

      return NextResponse.json(
        {
          error:
            result?.error?.message ||
            "The virtual try-on service couldn't process your request.",
        },
        { status: 502 }
      );
    }

    // 8. Extract the generated image
    const generatedImage = result.predictions
      ?.filter(
        (prediction: {
          status: string;
          tool: string;
          results?: string[];
        }) =>
          prediction.status === "completed" &&
          prediction.tool === "generate-image"
      )
      .flatMap(
        (prediction: { results?: string[] }) =>
          prediction.results ?? []
      )[0];

    if (!generatedImage || result.status !== "completed") {
      console.error("FASHN generation failed:", result.error);

      return NextResponse.json(
        {
          error:
            result.error?.message ||
            "We couldn't generate your virtual try-on. Please try again.",
        },
        { status: 502 }
      );
    }

    // 9. Return the image. Nothing is saved to the Lookbook.
    return NextResponse.json({
      imageUrl: generatedImage,
      creditsUsed: result.credits_used ?? null,
    });
  } catch (error) {
    console.error("Virtual try-on error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error &&
          error.name === "TimeoutError"
            ? "The try-on is taking too long. Please try again."
            : "Something went wrong while generating your try-on.",
      },
      { status: 500 }
    );
  }
}

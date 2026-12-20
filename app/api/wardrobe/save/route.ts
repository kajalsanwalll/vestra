import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";

import prisma from "@/lib/prisma";

const wardrobeSaveSchema = z.object({
  imageUrl: z.string().url(),
  cloudinaryPublicId: z.string().min(1).max(255),

  name: z.string().trim().min(1).max(100),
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

export async function POST(request: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = wardrobeSaveSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid wardrobe item details." },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Ensure the image belongs to the signed-in user.
    const expectedFolder = `vestra/${userId}/wardrobe/`;

    if (!data.cloudinaryPublicId.startsWith(expectedFolder)) {
      return NextResponse.json(
        { error: "Invalid image ownership." },
        { status: 403 }
      );
    }

    const image = new URL(data.imageUrl);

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

    const user = await prisma.user.upsert({
      where: { clerkId: userId },
      update: {},
      create: { clerkId: userId },
    });

    const item = await prisma.wardrobeItem.create({
      data: {
        userId: user.id,
        name: data.name,
        category: data.category,
        imageUrl: data.imageUrl,
        cloudinaryPublicId: data.cloudinaryPublicId,
        color: data.color,
        secondaryColors: data.secondaryColors,
        pattern: data.pattern,
        material: data.material,
        seasons: data.seasons,
        occasions: data.occasions,
      },
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    console.error("Save wardrobe item error:", error);

    return NextResponse.json(
      { error: "Could not save wardrobe item." },
      { status: 500 }
    );
  }
}
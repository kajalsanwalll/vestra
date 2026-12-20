
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";

const wardrobeSchema = z.object({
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
        { error: "Invalid wardrobe item details." },
        { status: 400 }
      );
    }

    const {
      name,
      category,
      imageUrl,
      cloudinaryPublicId,
    } = parsed.data;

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

    const user = await getUser(userId);

    const item = await prisma.wardrobeItem.create({
      data: {
        userId: user.id,
        name,
        category,
        imageUrl,
        cloudinaryPublicId,
      },
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    console.error("Create wardrobe item error:", error);

    return NextResponse.json(
      { error: "Could not save wardrobe item." },
      { status: 500 }
    );
  }
}

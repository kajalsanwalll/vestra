
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import cloudinary from "@/lib/cloudinary";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Wardrobe item not found." },
        { status: 404 }
      );
    }

    const item = await prisma.wardrobeItem.findFirst({
      where: {
        id,
        userId: user.id,
      },
    });

    if (!item) {
      return NextResponse.json(
        { error: "Wardrobe item not found." },
        { status: 404 }
      );
    }

    await cloudinary.uploader.destroy(item.cloudinaryPublicId);

    await prisma.wardrobeItem.delete({
      where: { id: item.id },
    });

    return NextResponse.json({
      success: true,
      message: "Wardrobe item deleted.",
    });
  } catch (error) {
    console.error("Delete wardrobe item error:", error);

    return NextResponse.json(
      { error: "Could not delete wardrobe item." },
      { status: 500 }
    );
  }
}

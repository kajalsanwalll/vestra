
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized." },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return NextResponse.json(
        { error: "User not found." },
        { status: 404 }
      );
    }

    const outfit = await prisma.outfit.findFirst({
      where: {
        id,
        userId: user.id,
      },
    });

    if (!outfit) {
      return NextResponse.json(
        { error: "Outfit not found." },
        { status: 404 }
      );
    }

    await prisma.outfit.delete({
      where: { id: outfit.id },
    });

    return NextResponse.json({
      message: "Outfit removed from your lookbook.",
    });
  } catch (error) {
    console.error("Delete outfit error:", error);

    return NextResponse.json(
      { error: "Couldn't delete this outfit." },
      { status: 500 }
    );
  }
}

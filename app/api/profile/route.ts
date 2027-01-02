
import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";

const profileSchema = z.object({
  heightCm: z.number().int().min(100).max(230),
  weightKg: z.number().min(25).max(300),
});

async function getOrCreateUser(clerkId: string) {
  const clerkUser = await currentUser();

  return prisma.user.upsert({
    where: { clerkId },
    update: {},
    create: {
      clerkId,
      email:
        clerkUser?.primaryEmailAddress?.emailAddress ?? null,
      firstName: clerkUser?.firstName ?? null,
      lastName: clerkUser?.lastName ?? null,
      imageUrl: clerkUser?.imageUrl ?? null,
    },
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

    const user = await getOrCreateUser(userId);

    return NextResponse.json({
   profile: {
    heightCm: user.heightCm,
    weightKg: user.weightKg,
    referenceImageUrl: user.referenceImageUrl,
    referenceImagePublicId: user.referenceImagePublicId,
    isComplete:
      user.heightCm !== null && user.weightKg !== null,
  },
 });
  } catch (error) {
    console.error("Profile GET error:", error);

    return NextResponse.json(
      { error: "Could not load your profile." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = profileSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter valid height and weight." },
        { status: 400 }
      );
    }

    await getOrCreateUser(userId);

    const profile = await prisma.user.update({
      where: { clerkId: userId },
      data: {
        heightCm: parsed.data.heightCm,
        weightKg: parsed.data.weightKg,
      },
      select: {
        heightCm: true,
        weightKg: true,
      },
    });

    return NextResponse.json({
      profile,
      message: "Profile saved successfully.",
    });
  } catch (error) {
    console.error("Profile PUT error:", error);

    return NextResponse.json(
      { error: "Could not save your profile." },
      { status: 500 }
    );
  }
}


import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";

async function getAuthenticatedUser() {
  const { userId } = await auth();

  if (!userId) return null;

  return prisma.user.findUnique({
    where: { clerkId: userId },
  });
}

const allowedSlots: Record<string, string> = {
  TOP: "TOPS",
  BOTTOM: "BOTTOMS",
  DRESS: "DRESSES",
  SHOES: "SHOES",
  OUTERWEAR: "OUTERWEAR",
  BAG: "BAGS",
  ACCESSORY: "ACCESSORIES",
};

export async function GET() {
  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized." },
        { status: 401 }
      );
    }

    const outfits = await prisma.outfit.findMany({
      where: { userId: user.id },
      include: {
        items: {
          include: {
            wardrobeItem: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ outfits });
  } catch (error) {
    console.error("Fetch outfits error:", error);

    return NextResponse.json(
      { error: "Couldn't retrieve your lookbook." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const { name, occasion, vibe, explanation, items } = body;

    if (
      typeof name !== "string" ||
      typeof occasion !== "string" ||
      typeof vibe !== "string" ||
      !name.trim() ||
      !occasion.trim() ||
      !vibe.trim() ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return NextResponse.json(
        { error: "Invalid outfit details." },
        { status: 400 }
      );
    }

    if (
      items.some(
        (item: unknown) =>
          !item ||
          typeof item !== "object" ||
          !("id" in item) ||
          !("slot" in item) ||
          typeof item.id !== "string" ||
          typeof item.slot !== "string" ||
          !Object.hasOwn(allowedSlots, item.slot)
      )
    ) {
      return NextResponse.json(
        { error: "Invalid wardrobe items or outfit slots." },
        { status: 400 }
      );
    }

    const uniqueIds = new Set(
      items.map((item: { id: string }) => item.id)
    );

    if (uniqueIds.size !== items.length) {
      return NextResponse.json(
        { error: "An item cannot appear twice in the same outfit." },
        { status: 400 }
      );
    }

    // Make sure every item belongs to this user.
    const wardrobeItems = await prisma.wardrobeItem.findMany({
      where: {
        userId: user.id,
        id: { in: [...uniqueIds] },
        status: "AVAILABLE",
      },
    });

    if (wardrobeItems.length !== items.length) {
      return NextResponse.json(
        { error: "One or more wardrobe items are unavailable." },
        { status: 403 }
      );
    }

    // Make sure the selected items match their assigned slots.
    const wardrobeMap = new Map(
      wardrobeItems.map((item) => [item.id, item])
    );

    for (const item of items as { id: string; slot: string }[]) {
      const wardrobeItem = wardrobeMap.get(item.id);

      if (
        !wardrobeItem ||
        wardrobeItem.category !== allowedSlots[item.slot]
      ) {
        return NextResponse.json(
          { error: "A wardrobe item has an invalid outfit slot." },
          { status: 400 }
        );
      }
    }

    // A dress cannot be combined with separate top and bottom pieces.
    const slots = items.map((item: { slot: string }) => item.slot);

    if (
      (slots.includes("DRESS") &&
        (slots.includes("TOP") || slots.includes("BOTTOM"))) ||
      (slots.includes("TOP") !== slots.includes("BOTTOM"))
    ) {
      return NextResponse.json(
        { error: "Invalid outfit combination." },
        { status: 400 }
      );
    }

    const outfit = await prisma.outfit.create({
      data: {
        userId: user.id,
        name: name.trim(),
        occasion: occasion.trim(),
        vibe: vibe.trim(),
        explanation:
          typeof explanation === "string" ? explanation : null,
        items: {
          create: items.map(
            (item: { id: string; slot: string }) => ({
              wardrobeItemId: item.id,
              slot: item.slot,
            })
          ),
        },
      },
      include: {
        items: {
          include: {
            wardrobeItem: true,
          },
        },
      },
    });

    return NextResponse.json(
      { outfit },
      { status: 201 }
    );
  } catch (error) {
    console.error("Save outfit error:", error);

    return NextResponse.json(
      { error: "Couldn't save your outfit." },
      { status: 500 }
    );
  }
}

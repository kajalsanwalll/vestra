
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import gemini from "@/lib/gemini";

const outfitSchema = {
  type: "OBJECT",
  properties: {
    outfitName: { type: "STRING" },
    outfitType: {
      type: "STRING",
      enum: ["ONE_PIECE", "SEPARATES"],
    },
    topId: { type: "STRING", nullable: true },
    bottomId: { type: "STRING", nullable: true },
    dressId: { type: "STRING", nullable: true },
    shoesId: { type: "STRING", nullable: true },
    outerwearId: { type: "STRING", nullable: true },
    bagId: { type: "STRING", nullable: true },
    accessoryIds: {
      type: "ARRAY",
      items: { type: "STRING" },
    },
    explanation: { type: "STRING" },
  },
  required: [
    "outfitName",
    "outfitType",
    "topId",
    "bottomId",
    "dressId",
    "shoesId",
    "outerwearId",
    "bagId",
    "accessoryIds",
    "explanation",
  ],
};

export async function POST(request: Request) {
  try {
    // 1. Authenticate the user
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "You must be signed in to generate an outfit." },
        { status: 401 }
      );
    }

    // 2. Read preferences and previous combinations
    const body = await request.json();
    const { occasion, vibe, occasionDetails } = body;

    const excludeOutfits = Array.isArray(body.excludeOutfits)
      ? body.excludeOutfits.filter(
          (signature: unknown): signature is string =>
            typeof signature === "string"
        )
      : [];

    if (
      typeof occasion !== "string" ||
      typeof vibe !== "string" ||
      !occasion.trim() ||
      !vibe.trim()
    ) {
      return NextResponse.json(
        { error: "Please provide both an occasion and a style." },
        { status: 400 }
      );
    }

    // 3. Find the user's database record
    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return NextResponse.json(
        { error: "User profile not found." },
        { status: 404 }
      );
    }

    // 4. Fetch only this user's available wardrobe items
    const wardrobe = await prisma.wardrobeItem.findMany({
      where: {
        userId: user.id,
        status: "AVAILABLE",
      },
      select: {
        id: true,
        name: true,
        category: true,
        color: true,
        secondaryColors: true,
        pattern: true,
        material: true,
        seasons: true,
        occasions: true,
        imageUrl: true,
      },
    });

    if (wardrobe.length < 2) {
      return NextResponse.json(
        {
          error:
            "Add at least two available wardrobe items before generating an outfit.",
        },
        { status: 400 }
      );
    }

    // 5. Prepare wardrobe data for Gemini
    const wardrobeForAI = wardrobe.map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      color: item.color,
      secondaryColors: item.secondaryColors,
      pattern: item.pattern,
      material: item.material,
      seasons: item.seasons,
      occasions: item.occasions,
    }));

    // 6. Build the styling prompt
    const prompt = `
You are VESTRA, a highly thoughtful personal fashion stylist.

Your task is to create ONE cohesive, wearable outfit using ONLY the user's actual wardrobe.

OCCASION: ${occasion}
PREFERRED AESTHETIC: ${vibe}

ADDITIONAL CONTEXT FROM THE USER:
${typeof occasionDetails === "string"
  ? occasionDetails.slice(0, 500)
  : "None provided"}

USER'S WARDROBE:
${JSON.stringify(wardrobeForAI, null, 2)}

PREVIOUSLY GENERATED OUTFITS (item IDs sorted alphabetically):
${JSON.stringify(excludeOutfits)}

STYLING PRINCIPLES:

1. Create an outfit that genuinely suits the selected occasion.
2. Respect the requested aesthetic. For example:
   - Minimal: clean silhouettes, restrained colors, little visual clutter.
   - Casual: comfortable, relaxed combinations.
   - Chic: polished silhouettes and intentional styling.
   - Elegant: refined colors, proportions and textures.
   - Streetwear: relaxed proportions and contemporary combinations.
   - Old Money: understated, timeless and sophisticated combinations.
   - Smart Casual: polished but comfortable.
   - Bohemian: relaxed textures, earthy tones and expressive combinations.

3. For SEPARATES, select exactly one TOP and one BOTTOM.
4. For ONE_PIECE, select exactly one DRESS instead.
5. Never combine a dress with a top or bottom.
6. Shoes, outerwear, bags and accessories are optional.
7. Only add optional pieces if they genuinely improve the outfit.
8. Consider color harmony, patterns, materials, season and occasion.
9. Never select an item that is not in the supplied wardrobe.
10. Never invent missing pieces.
11. Return a distinctive outfit name and a useful explanation.
12. Do not recommend the same piece in multiple roles.
13. You may reuse individual wardrobe items from previous recommendations.
14. However, do not recreate any exact combination listed in the previous outfits.
15. Explore different pairings, footwear, outerwear and accessories.
16. If there are no new combinations possible, return the best possible outfit rather than inventing items.

Return only valid JSON matching the required schema.
`;

    const response = await gemini.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseJsonSchema: outfitSchema,
      },
    });

    const responseText = response.text;

    if (!responseText) {
      throw new Error("Gemini returned an empty response.");
    }

    const recommendation = JSON.parse(responseText);

    // 7. Validate returned IDs against the user's actual wardrobe
    const wardrobeMap = new Map(
      wardrobe.map((item) => [item.id, item])
    );

    const selectedIds = [
      recommendation.topId,
      recommendation.bottomId,
      recommendation.dressId,
      recommendation.shoesId,
      recommendation.outerwearId,
      recommendation.bagId,
      ...(recommendation.accessoryIds ?? []),
    ].filter(Boolean);

    const uniqueIds = new Set(selectedIds);

    if (
      uniqueIds.size !== selectedIds.length ||
      selectedIds.some((id) => !wardrobeMap.has(id))
    ) {
      throw new Error("The AI returned invalid wardrobe item IDs.");
    }

    // 8. Validate outfit structure and item categories
    if (recommendation.outfitType === "SEPARATES") {
      if (
        !recommendation.topId ||
        !recommendation.bottomId ||
        recommendation.dressId
      ) {
        throw new Error("The AI returned an incomplete separates outfit.");
      }

      if (
        wardrobeMap.get(recommendation.topId)?.category !== "TOPS" ||
        wardrobeMap.get(recommendation.bottomId)?.category !== "BOTTOMS"
      ) {
        throw new Error("The AI selected invalid categories for this outfit.");
      }
    } else if (recommendation.outfitType === "ONE_PIECE") {
      if (
        !recommendation.dressId ||
        recommendation.topId ||
        recommendation.bottomId ||
        wardrobeMap.get(recommendation.dressId)?.category !== "DRESSES"
      ) {
        throw new Error("The AI returned an invalid one-piece outfit.");
      }
    } else {
      throw new Error("The AI returned an unknown outfit type.");
    }

    // 9. Validate optional item categories
    const optionalSlots = [
      { id: recommendation.shoesId, category: "SHOES" },
      { id: recommendation.outerwearId, category: "OUTERWEAR" },
      { id: recommendation.bagId, category: "BAGS" },
      ...recommendation.accessoryIds.map((id: string) => ({
        id,
        category: "ACCESSORIES",
      })),
    ];

    for (const slot of optionalSlots) {
      if (
        slot.id &&
        wardrobeMap.get(slot.id)?.category !== slot.category
      ) {
        throw new Error("The AI selected an invalid optional item category.");
      }
    }

    // 10. Return actual wardrobe items with their image URLs
    const outfitItemIds = [
      recommendation.topId,
      recommendation.bottomId,
      recommendation.dressId,
      recommendation.shoesId,
      recommendation.outerwearId,
      recommendation.bagId,
      ...recommendation.accessoryIds,
    ].filter(Boolean);

    const selectedItems = outfitItemIds.map((id) =>
      wardrobeMap.get(id)
    );

    // 11. Check whether the exact combination was already generated
    const signature = [...selectedIds].sort().join(",");

    if (excludeOutfits.includes(signature)) {
      return NextResponse.json(
        {
          error:
            "We've explored this combination already. Try generating again!",
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      outfit: {
        name: recommendation.outfitName,
        type: recommendation.outfitType,
        explanation: recommendation.explanation,
        items: selectedItems,
      },
    });
  } catch (error) {
    console.error("Outfit generation error:", error);

    return NextResponse.json(
      { error: "We couldn't generate your outfit. Please try again." },
      { status: 500 }
    );
  }
}

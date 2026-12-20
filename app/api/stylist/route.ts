
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import gemini from "@/lib/gemini";

const requestSchema = z.object({
  occasion: z.string().trim().min(2).max(80),
  vibe: z.string().trim().min(2).max(80),
});

const generatedOutfitSchema = z.object({
  name: z.string(),
  explanation: z.string(),
  items: z.array(
    z.object({
      wardrobeItemId: z.string(),
      slot: z.string(),
    })
  ).min(2).max(6),
});

const generatedResponseSchema = z.object({
  outfits: z.array(generatedOutfitSchema).min(1).max(3),
});

export async function POST(request: Request) {
  try {
    // 1. Authenticate the user.
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Validate the requested occasion and vibe.
    const body = await request.json();
    const parsed = requestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a valid occasion and style vibe." },
        { status: 400 }
      );
    }

    // 3. Find this user's database profile.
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

    // 4. Fetch only wearable items belonging to this user.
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
      },
    });

    if (wardrobe.length < 2) {
      return NextResponse.json(
        {
          error:
            "Add at least two available wardrobe pieces before generating outfits.",
        },
        { status: 400 }
      );
    }

    // 5. Give Gemini only the user's actual wardrobe.
    const prompt = `
You are VESTRA, a thoughtful personal fashion stylist.

Create up to 3 distinct outfit suggestions using ONLY the wardrobe
items supplied below.

USER'S REQUEST
Occasion: ${parsed.data.occasion}
Style vibe: ${parsed.data.vibe}

USER'S WARDROBE
${JSON.stringify(wardrobe, null, 2)}

STRICT RULES
- Use only wardrobeItemId values supplied in the wardrobe.
- Never invent clothing, accessories, shoes, or other products.
- Each outfit must contain at least 2 different items.
- Do not repeat the same item within one outfit.
- Build combinations that make sense for the requested occasion.
- Consider color coordination, patterns, materials, and seasons.
- Do not force an item into an outfit if it does not complement the look.
- Give each outfit a short, distinctive name.
- Explain why the selected pieces work together.
- Use slots such as top, bottom, dress, outerwear, shoes, bag, accessory.

Return ONLY valid JSON in exactly this structure:
{
  "outfits": [
    {
      "name": "Outfit name",
      "explanation": "Why these pieces work together.",
      "items": [
        {
          "wardrobeItemId": "exact wardrobe item id",
          "slot": "top"
        }
      ]
    }
  ]
}
`;

    // 6. Generate outfit combinations.
    const response = await gemini.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const responseText = response.text;

    if (!responseText) {
      throw new Error("The stylist returned an empty response.");
    }

    const rawResult = JSON.parse(responseText);
    const validated = generatedResponseSchema.safeParse(rawResult);

    if (!validated.success) {
      console.error("Invalid stylist response:", validated.error);

      throw new Error("The stylist returned an invalid outfit format.");
    }

    // 7. Ensure Gemini has not referenced another user's items.
    const allowedItemIds = new Set(
      wardrobe.map((item) => item.id)
    );

    const outfits = validated.data.outfits
      .map((outfit) => ({
        ...outfit,
        items: outfit.items.filter((item) =>
          allowedItemIds.has(item.wardrobeItemId)
        ),
      }))
      .filter((outfit) => {
        const uniqueIds = new Set(
          outfit.items.map((item) => item.wardrobeItemId)
        );

        return (
          outfit.items.length >= 2 &&
          uniqueIds.size === outfit.items.length
        );
      });

    if (outfits.length === 0) {
      throw new Error("No valid outfit combinations could be created.");
    }

    // 8. Return suggestions with their actual wardrobe item details.
    const wardrobeById = new Map(
      wardrobe.map((item) => [item.id, item])
    );

    const result = outfits.map((outfit) => ({
      name: outfit.name,
      explanation: outfit.explanation,
      items: outfit.items.map((item) => ({
        slot: item.slot,
        wardrobeItem: wardrobeById.get(item.wardrobeItemId),
      })),
    }));

    return NextResponse.json({ outfits: result });
  } catch (error) {
    console.error("AI Stylist error:", error);

    return NextResponse.json(
      { error: "We couldn't generate outfits right now. Please try again." },
      { status: 500 }
    );
  }
}

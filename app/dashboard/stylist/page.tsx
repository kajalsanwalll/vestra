"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import {
  Sparkles,
  Shirt,
  BriefcaseBusiness,
  Heart,
  Plane,
  Coffee,
  PartyPopper,
  Loader2,
} from "lucide-react";

const occasions = [
  { name: "Everyday", icon: Coffee },
  { name: "College", icon: Shirt },
  { name: "Work", icon: BriefcaseBusiness },
  { name: "Date Night", icon: Heart },
  { name: "Party", icon: PartyPopper },
  { name: "Travel", icon: Plane },
];

const vibes = [
  "Minimal",
  "Casual",
  "Chic",
  "Elegant",
  "Streetwear",
  "Old Money",
  "Smart Casual",
  "Bohemian",
];

type OutfitItem = {
  id: string;
  name: string;
  category: string;
  imageUrl: string;
};

type Outfit = {
  name: string;
  type: string;
  explanation: string;
  items: OutfitItem[];
};

export default function StylistPage() {
  const [occasion, setOccasion] = useState("Everyday");
  const [vibe, setVibe] = useState("Minimal");
  const [outfit, setOutfit] = useState<Outfit | null>(null);
  const [loading, setLoading] = useState(false);
  const [occasionDetails, setOccasionDetails] = useState("");
  const [error, setError] = useState("");
  const [previousOutfits, setPreviousOutfits] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");
  const router = useRouter();

 function handleTryOn() {
  if (!outfit) return;

  sessionStorage.setItem(
    "vestra-pending-try-on",
    JSON.stringify({
      outfit,
      occasion,
      vibe,
      occasionDetails,
    })
  );

  router.push("/dashboard?tryOn=true");
 }

  async function generateOutfit() {
    setLoading(true);
    setError("");
    setOutfit(null);
    setSaved(false);
    setSaveError("");

    try {
      const response = await fetch("/api/stylist/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
         occasion,
          vibe,
          occasionDetails: occasionDetails.trim(),
         excludeOutfits: previousOutfits,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setOutfit(data.outfit);

      const signature = data.outfit.items
  .map((item: OutfitItem) => item.id)
  .sort()
  .join(",");

setPreviousOutfits((previous) => [
  ...previous,
  signature,
]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Couldn't generate your outfit."
      );
    } finally {
      setLoading(false);
    }
  }


async function saveOutfit() {
  if (!outfit || saving || saved) return;

  setSaving(true);
  setSaveError("");

  try {
    const slotMap: Record<string, string> = {
      TOPS: "TOP",
      BOTTOMS: "BOTTOM",
      DRESSES: "DRESS",
      SHOES: "SHOES",
      OUTERWEAR: "OUTERWEAR",
      BAGS: "BAG",
      ACCESSORIES: "ACCESSORY",
    };

    const items = outfit.items.map((item) => ({
      id: item.id,
      slot: slotMap[item.category],
    }));

    if (items.some((item) => !item.slot)) {
      throw new Error("An outfit item has an unknown category.");
    }

    const response = await fetch("/api/outfits", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: outfit.name,
        occasion,
        vibe,
        explanation: outfit.explanation,
        items,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Couldn't save your outfit.");
    }

    setSaved(true);
  } catch (error) {
    setSaveError(
      error instanceof Error
        ? error.message
        : "Couldn't save your outfit."
    );
  } finally {
    setSaving(false);
  }
}


  return (
    <div className="min-h-screen bg-[#FAF9F6] px-6 py-10 text-[#493C38] md:px-12">
      <Link
      href="/dashboard"
      className="mb-10 inline-flex items-center gap-2 text-sm text-[#958477] transition hover:text-[#493C38]"
      >
      <ArrowLeft size={16} />
        Back to dashboard
      </Link>
      <div className="mx-auto max-w-6xl">
        <div className="mb-12">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-[#958477]">
            Your personal AI stylist
          </p>

          <h1 className="font-serif text-4xl md:text-5xl">
            What are we wearing?
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-[#958477]">
            Tell us where you&apos;re headed and the mood you&apos;re going for.
            We&apos;ll put together something beautiful using pieces you already own.
          </p>
        </div>

        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          {/* Preferences */}
          <div className="space-y-10">
            <section>
              <h2 className="mb-5 font-serif text-2xl">
                The occasion
              </h2>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {occasions.map(({ name, icon: Icon }) => (
                  <button
                    key={name}
                    onClick={() => setOccasion(name)}
                    className={`flex flex-col items-start gap-4 rounded-xl border p-4 text-left transition ${
                      occasion === name
                        ? "border-[#493C38] bg-[#493C38] text-white"
                        : "border-[#E8E1DA] bg-white hover:border-[#958477]"
                    }`}
                  >
                    <Icon size={19} />
                    <span className="text-sm">{name}</span>
                  </button>
                ))}
              </div>
            </section>


<section>
  <div className="mb-5 flex items-center justify-between">
    <h2 className="font-serif text-2xl">
      Tell us a little more
    </h2>
    <span className="text-xs text-[#958477]">
      Optional
    </span>
  </div>

  <textarea
    value={occasionDetails}
    onChange={(e) => setOccasionDetails(e.target.value)}
    placeholder="A coffee date in the evening, a casual brunch with friends, an outdoor concert... tell us what's on your mind."
    rows={4}
    maxLength={500}
    className="w-full resize-none rounded-xl border border-[#E8E1DA] bg-white p-4 text-sm leading-7 text-[#493C38] outline-none transition placeholder:text-[#B5AAA1] focus:border-[#958477]"
  />

  <p className="mt-2 text-right text-xs text-[#958477]">
    {occasionDetails.length}/500
  </p>
</section>


            <section>
              <h2 className="mb-5 font-serif text-2xl">
                The aesthetic
              </h2>

              <div className="flex flex-wrap gap-3">
                {vibes.map((option) => (
                  <button
                    key={option}
                    onClick={() => setVibe(option)}
                    className={`rounded-full border px-5 py-2.5 text-sm transition ${
                      vibe === option
                        ? "border-[#493C38] bg-[#493C38] text-white"
                        : "border-[#E8E1DA] bg-white hover:border-[#958477]"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </section>

            <button
              onClick={generateOutfit}
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#493C38] px-6 py-4 text-sm tracking-wide text-white transition hover:bg-[#66544C] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Styling your outfit...
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  Generate my outfit
                </>
              )}
            </button>

            {error && (
              <p className="text-sm text-red-600">{error}</p>
            )}
          </div>

          {/* Outfit result */}
          <div className="min-h-[480px] rounded-2xl border border-[#E8E1DA] bg-white p-6 md:p-8">
            {!outfit && !loading && (
              <div className="flex h-full min-h-[420px] flex-col items-center justify-center text-center">
                <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#F4F0EB]">
                  <Sparkles size={26} className="text-[#958477]" />
                </div>

                <h2 className="font-serif text-2xl">
                  Your next look awaits
                </h2>

                <p className="mt-3 max-w-xs text-sm leading-6 text-[#958477]">
                  Choose your occasion and aesthetic.
                  Your personal stylist will take it from there.
                </p>
              </div>
            )}

            {loading && (
              <div className="flex min-h-[420px] flex-col items-center justify-center text-center">
                <Sparkles
                  size={30}
                  className="mb-5 animate-pulse text-[#958477]"
                />
                <h2 className="font-serif text-2xl">
                  Curating your look...
                </h2>
                <p className="mt-3 text-sm text-[#958477]">
                  Finding the perfect pieces in your wardrobe.
                </p>
              </div>
            )}

            {outfit && (
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-[#958477]">
                  Your curated look
                </p>

                <h2 className="mt-3 font-serif text-3xl">
                  {outfit.name}
                </h2>

                <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {outfit.items.map((item) => (
                    <div key={item.id}>
                      <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-[#F4F0EB]">
                        <Image
                          src={item.imageUrl}
                          alt={item.name}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </div>

                      <p className="mt-2 text-sm font-medium">
                        {item.name}
                      </p>

                      <p className="mt-1 text-xs text-[#958477]">
                        {item.category.replace("_", " ")}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-8 border-t border-[#E8E1DA] pt-6">
                  <h3 className="font-serif text-xl">
                    The stylist&apos;s note
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-[#958477]">
                    {outfit.explanation}
                  </p>
                </div>

                <div className="mt-6">

  <button
  onClick={handleTryOn}
  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#493C38] px-5 py-3 text-sm text-white transition hover:bg-[#66544C]"
  >
  <Sparkles size={17} />
  Try this outfit on
  </button>

  <button
    onClick={saveOutfit}
    disabled={saving || saved}
    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#493C38] px-5 py-3 text-sm transition hover:bg-[#493C38] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
  >
    {saving
      ? "Saving..."
      : saved
        ? "Saved to My Lookbook ✓"
        : "♡ Save to My Lookbook"}
  </button>

  {saveError && (
    <p className="mt-3 text-center text-sm text-red-600">
      {saveError}
    </p>
  )}
</div>

                <button
                  onClick={generateOutfit}
                  disabled={loading}
                  className="mt-7 flex items-center gap-2 text-sm font-medium text-[#493C38] hover:text-[#958477] disabled:opacity-50"
                >
                  <Sparkles size={16} />
                  Try another combination
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

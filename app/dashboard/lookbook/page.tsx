
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Sparkles, Trash2, Loader2 } from "lucide-react";

type SavedOutfit = {
  id: string;
  name: string;
  occasion: string;
  vibe: string;
  explanation: string | null;
  createdAt: string;
  items: {
    id: string;
    slot: string;
    wardrobeItem: {
      id: string;
      name: string;
      category: string;
      imageUrl: string;
    };
  }[];
};

export default function LookbookPage() {
  const [outfits, setOutfits] = useState<SavedOutfit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchLookbook() {
      try {
        const response = await fetch("/api/outfits");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Couldn't load your lookbook.");
        }

        setOutfits(data.outfits);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchLookbook();
  }, []);


async function deleteOutfit(id: string) {
  const confirmed = window.confirm(
    "Are you sure you want to remove this outfit from your lookbook?"
  );

  if (!confirmed) return;

  try {
    const response = await fetch(`/api/outfits/${id}`, {
      method: "DELETE",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Couldn't delete outfit.");
    }

    setOutfits((previous) =>
      previous.filter((outfit) => outfit.id !== id)
    );
  } catch (error) {
    alert(
      error instanceof Error
        ? error.message
        : "Something went wrong."
    );
  }
}


  return (
    <main className="min-h-screen bg-[#FAF9F6] px-6 py-10 text-[#493C38] md:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12">
          <p className="mb-3 text-xs uppercase tracking-[0.3em] text-[#958477]">
            Your personal collection
          </p>

          <h1 className="font-serif text-4xl md:text-5xl">
            My Lookbook
          </h1>

          <p className="mt-4 text-sm text-[#958477]">
            Every outfit you have loved, saved in one place.
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <Loader2 className="animate-spin text-[#958477]" size={28} />
          </div>
        ) : error ? (
          <p className="text-sm text-red-600">{error}</p>
        ) : outfits.length === 0 ? (
          <div className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-[#E8E1DA] bg-white px-6 text-center">
            <Sparkles size={30} className="mb-5 text-[#958477]" />

            <h2 className="font-serif text-2xl">
              Your lookbook is waiting
            </h2>

            <p className="mt-3 max-w-sm text-sm leading-7 text-[#958477]">
              Generate an outfit with your AI stylist and save the
              combinations you love. They will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {outfits.map((outfit) => (
              <article
                key={outfit.id}
                className="overflow-hidden rounded-2xl border border-[#E8E1DA] bg-white"
              >
                <div className="grid grid-cols-2 gap-1 bg-[#F4F0EB] p-1">
                  {outfit.items.map((item) => (
                    <div
                      key={item.id}
                      className="relative aspect-[4/5] overflow-hidden bg-[#EDE7E0]"
                    >
                      <Image
                        src={item.wardrobeItem.imageUrl}
                        alt={item.wardrobeItem.name}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>

                <div className="p-5">

                  <div className="mb-3 flex justify-end">
  <button
    onClick={() => deleteOutfit(outfit.id)}
    className="flex items-center gap-2 text-xs text-[#958477] transition hover:text-red-600"
    aria-label={`Delete ${outfit.name}`}
  >
    <Trash2 size={15} />
    Remove
  </button>
</div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#958477]">
                    {outfit.occasion} · {outfit.vibe}
                  </p>

                  <h2 className="mt-3 font-serif text-2xl">
                    {outfit.name}
                  </h2>

                  {outfit.explanation && (
                    <p className="mt-3 text-sm leading-6 text-[#958477]">
                      {outfit.explanation}
                    </p>
                  )}

                  <div className="mt-5 border-t border-[#E8E1DA] pt-4">
                    <p className="text-xs text-[#958477]">
                      {outfit.items.length} wardrobe pieces
                    </p>

                    <p className="mt-1 text-xs text-[#B0A397]">
                      Saved{" "}
                      {new Date(outfit.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

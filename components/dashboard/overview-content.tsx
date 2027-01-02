
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import FittingRoom from "@/components/dashboard/fitting-room";
import { ArrowUpRight, Shirt } from "lucide-react";
import FashionAvatar from "@/components/avatar/fashion-avatar";

type WardrobeItem = {
  id: string;
  name: string;
  category: string;
  imageUrl: string;
};

type Profile = {
  heightCm: number | null;
  weightKg: number | null;
};

export default function OverviewContent() {
  const [items, setItems] = useState<WardrobeItem[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [selectedItem, setSelectedItem] =
    useState<WardrobeItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOverview() {
      try {
        const [wardrobeResponse, profileResponse] =
          await Promise.all([
            fetch("/api/wardrobe"),
            fetch("/api/profile"),
          ]);

        if (wardrobeResponse.ok) {
          const wardrobeData = await wardrobeResponse.json();

          const rawItems = Array.isArray(wardrobeData)
            ? wardrobeData
            : wardrobeData.items ?? [];

          const formattedItems = rawItems.map(
            (item: any): WardrobeItem => ({
              id: item.id,
              name: item.name,
              category: item.category,
              imageUrl: item.imageUrl ?? item.image,
            })
          );

          setItems(formattedItems);
        }

        if (profileResponse.ok) {
          const profileData = await profileResponse.json();
          setProfile(profileData.profile);
        }
      } catch (error) {
        console.error("Could not load overview:", error);
      } finally {
        setLoading(false);
      }
    }

    loadOverview();
  }, []);

  return (
    <div className="mx-auto max-w-[1450px]">
      <div className="mb-9">
        <p className="text-[9px] uppercase tracking-[0.3em] text-[#907968]">
          Your personal style space
        </p>

        <h1 className="mt-2 font-[family-name:var(--font-cormorant)] text-5xl sm:text-6xl">
          Your style, <span className="italic text-[#907968]">your way.</span>
        </h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_0.85fr]">
        {/* Avatar */}
        <section>
          <FashionAvatar heightCm={profile?.heightCm} />

          <div className="mt-4 flex items-center justify-between border-b border-[#382C27]/10 pb-4">
            <div>
              <p className="text-[9px] uppercase tracking-[0.2em] text-[#A3978D]">
                Your avatar
              </p>
              <p className="mt-1 text-xs text-[#382C27]">
                {profile?.heightCm
                  ? `${profile.heightCm} cm`
                  : "Height not set"}
                {profile?.weightKg
                  ? ` · ${profile.weightKg} kg`
                  : ""}
              </p>
            </div>

            <Link
              href="/dashboard/setup"
              className="text-[9px] uppercase tracking-[0.16em] text-[#907968] hover:text-[#382C27]"
            >
              Edit measurements
            </Link>
          </div>
        </section>

        {/* Wardrobe selection */}
        <section className="min-w-0">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[9px] uppercase tracking-[0.25em] text-[#907968]">
                From your wardrobe
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-cormorant)] text-3xl">
                Choose a piece
              </h2>
            </div>

            <Link
              href="/dashboard/wardrobe"
              className="flex items-center gap-1 text-[9px] uppercase tracking-[0.14em] text-[#907968] hover:text-[#382C27]"
            >
              View all <ArrowUpRight size={13} />
            </Link>
          </div>

          {selectedItem && (
            <div className="mt-6 flex items-center gap-4 border-b border-[#382C27]/10 pb-5">
              <img
                src={selectedItem.imageUrl}
                alt={selectedItem.name}
                className="h-24 w-20 object-cover"
              />

              <div>
                <p className="text-[9px] uppercase tracking-[0.18em] text-[#A3978D]">
                  Selected piece
                </p>
                <p className="mt-2 text-sm">{selectedItem.name}</p>
                <p className="mt-1 text-[9px] uppercase tracking-[0.14em] text-[#A3978D]">
                  {selectedItem.category}
                </p>
              </div>
            </div>
          )}

          {loading ? (
            <p className="mt-8 text-xs text-[#A3978D]">
              Loading your wardrobe...
            </p>
          ) : items.length > 0 ? (
            <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {items.slice(0, 12).map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSelectedItem(item)}
                  className={`group text-left ${
                    selectedItem?.id === item.id
                      ? "opacity-100"
                      : "opacity-75 hover:opacity-100"
                  }`}
                >
                  <div
                    className={`aspect-[4/5] overflow-hidden bg-[#EFEAE2] ${
                      selectedItem?.id === item.id
                        ? "ring-1 ring-[#907968] ring-offset-2"
                        : ""
                    }`}
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-2 truncate text-[10px]">
                    {item.name}
                  </p>
                </button>
              ))}
            </div>
          ) : (
            <div className="mt-8 py-12 text-center">
              <Shirt
                size={25}
                strokeWidth={1.2}
                className="mx-auto text-[#A3978D]"
              />
              <p className="mt-4 font-[family-name:var(--font-cormorant)] text-2xl">
                Your wardrobe is waiting.
              </p>
              <Link
                href="/dashboard/wardrobe"
                className="mt-4 inline-flex items-center gap-2 text-[9px] uppercase tracking-[0.16em] text-[#907968]"
              >
                Add clothing <ArrowUpRight size={13} />
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

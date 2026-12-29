
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Camera,
  ImagePlus,
  Sparkles,
  X,
} from "lucide-react";

type OutfitItem = {
  id: string;
  name: string;
  category: string;
  imageUrl: string;
};

type PendingTryOn = {
  outfit: {
    name: string;
    explanation: string;
    items: OutfitItem[];
  };
  occasion: string;
  vibe: string;
  occasionDetails?: string;
};

export default function TryOnContent() {
  const [pending, setPending] = useState<PendingTryOn | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [error, setError] = useState("");
  const [isReading, setIsReading] = useState(true);

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem("vestra-pending-try-on");

      if (!stored) {
        setError("No outfit was selected. Please choose an outfit first.");
        return;
      }

      const parsed = JSON.parse(stored) as PendingTryOn;

      if (
        !parsed.outfit ||
        !Array.isArray(parsed.outfit.items) ||
        parsed.outfit.items.length === 0
      ) {
        setError("The selected outfit could not be loaded. Please try again.");
        return;
      }

      setPending(parsed);
    } catch {
      setError("Couldn't restore your selected outfit. Please try again.");
    } finally {
      setIsReading(false);
    }
  }, []);

  useEffect(() => {
    if (!photo) {
      setPhotoPreview("");
      return;
    }

    const objectUrl = URL.createObjectURL(photo);
    setPhotoPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [photo]);

  function handlePhotoChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Please upload a JPG, PNG or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Your photo must be smaller than 10 MB.");
      event.target.value = "";
      return;
    }

    setPhoto(file);
  }

  if (isReading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <Sparkles className="animate-pulse text-[#958477]" size={28} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] px-6 py-8 text-[#493C38] md:px-10">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/dashboard/stylist"
          className="mb-8 inline-flex items-center gap-2 text-sm text-[#958477] transition hover:text-[#493C38]"
        >
          <ArrowLeft size={16} />
          Back to AI Stylist
        </Link>

        <div className="mb-10">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-[#958477]">
            VESTRA virtual fitting room
          </p>

          <h1 className="font-serif text-4xl md:text-5xl">
            See yourself in this look.
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-[#958477]">
            Add a photo of yourself and preview your curated outfit.
            Your experiment stays private until you choose to save it.
          </p>
        </div>

        {error && !pending ? (
          <div className="rounded-2xl border border-[#E8E1DA] bg-white p-8">
            <p className="text-sm text-red-600">{error}</p>
            <Link
              href="/dashboard/stylist"
              className="mt-5 inline-flex text-sm underline underline-offset-4"
            >
              Return to AI Stylist
            </Link>
          </div>
        ) : pending ? (
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            {/* Selected outfit */}
            <section className="rounded-2xl border border-[#E8E1DA] bg-white p-6 md:p-8">
              <p className="text-xs uppercase tracking-[0.2em] text-[#958477]">
                Your selected outfit
              </p>

              <h2 className="mt-3 font-serif text-2xl">
                {pending.outfit.name}
              </h2>

              <p className="mt-2 text-sm text-[#958477]">
                {pending.occasion} · {pending.vibe}
              </p>

              <div className="mt-7 grid grid-cols-2 gap-4">
                {pending.outfit.items.map((item) => (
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
                      {item.category.replaceAll("_", " ")}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-7 border-t border-[#E8E1DA] pt-5">
                <p className="text-xs uppercase tracking-[0.2em] text-[#958477]">
                  Stylist's note
                </p>
                <p className="mt-3 text-sm leading-7 text-[#958477]">
                  {pending.outfit.explanation}
                </p>
              </div>
            </section>

            {/* Reference photo */}
            <section className="rounded-2xl border border-[#E8E1DA] bg-white p-6 md:p-8">
              <p className="text-xs uppercase tracking-[0.2em] text-[#958477]">
                Step 01
              </p>

              <h2 className="mt-3 font-serif text-2xl">
                Add your photo
              </h2>

              <p className="mt-3 text-sm leading-7 text-[#958477]">
                Choose a clear, front-facing full-body photo.
                Good lighting and a simple background help produce
                a better try-on result.
              </p>

              <label
                htmlFor="try-on-photo"
                className="mt-7 flex min-h-[360px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-[#CFC3B8] bg-[#FAF9F6] p-5 text-center transition hover:border-[#958477]"
              >
                {photoPreview ? (
                  <div className="relative h-[390px] w-full">
                    <Image
                      src={photoPreview}
                      alt="Your reference photo"
                      fill
                      unoptimized
                      className="object-contain"
                    />
                  </div>
                ) : (
                  <>
                    <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#F0EAE3]">
                      <Camera size={24} className="text-[#958477]" />
                    </div>

                    <span className="font-serif text-xl">
                      Upload your photo
                    </span>

                    <span className="mt-2 text-xs text-[#958477]">
                      JPG, PNG or WEBP · Maximum 10 MB
                    </span>

                    <span className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#493C38] px-5 py-3 text-sm text-white">
                      <ImagePlus size={16} />
                      Choose a photo
                    </span>
                  </>
                )}
              </label>

              <input
                id="try-on-photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoChange}
                className="hidden"
              />

              {photo && (
                <div className="mt-4 flex items-center justify-between rounded-lg bg-[#F4F0EB] px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {photo.name}
                    </p>
                    <p className="text-xs text-[#958477]">
                      {(photo.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPhoto(null)}
                    aria-label="Remove photo"
                    className="ml-3 rounded-full p-2 transition hover:bg-white"
                  >
                    <X size={17} />
                  </button>
                </div>
              )}

              {error && (
                <p className="mt-4 text-sm text-red-600">{error}</p>
              )}

              <div className="mt-6 rounded-xl bg-[#F8F5F1] p-4">
                <p className="text-xs leading-6 text-[#958477]">
                  Your photo is currently only previewed in this browser.
                  It has not been uploaded or sent to an AI provider.
                </p>
              </div>
            </section>
          </div>
        ) : null}
      </div>
    </div>
  );
}

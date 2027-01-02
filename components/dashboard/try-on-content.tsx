
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Camera,
  ExternalLink,
  Sparkles,
  Upload,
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

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem("vestra-pending-try-on");

      if (!stored) {
        setError("No outfit selected. Please choose an outfit from AI Stylist.");
        return;
      }

      const parsed = JSON.parse(stored) as PendingTryOn;

      if (!parsed.outfit?.items?.length) {
        setError("This outfit doesn't contain any wardrobe items.");
        return;
      }

      setPending(parsed);
    } catch {
      setError("Couldn't load your selected outfit. Please try again.");
    }
  }, []);

  useEffect(() => {
    if (!photo) {
      setPhotoPreview("");
      return;
    }

    const url = URL.createObjectURL(photo);
    setPhotoPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [photo]);

  function handlePhotoChange(file?: File) {
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please upload a JPG, PNG or WEBP image.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Your photo must be smaller than 10 MB.");
      return;
    }

    setError("");
    setPhoto(file);
  }

  function openTryOnDemo() {
    if (!photo || !pending) return;

    window.open(
      "https://huggingface.co/spaces/Nymbo/Virtual-Try-On",
      "_blank",
      "noopener,noreferrer"
    );
  }

  if (error && !pending) {
    return (
      <div className="min-h-screen bg-[#FFFCF8] p-8">
        <Link href="/dashboard/stylist"
          className="inline-flex items-center gap-2 text-sm text-[#958477]">
          <ArrowLeft size={16} /> Back to AI Stylist
        </Link>
        <p className="mt-10 text-[#493C38]">{error}</p>
      </div>
    );
  }

  if (!pending) {
    return (
      <div className="min-h-screen bg-[#FFFCF8] grid place-items-center">
        <p className="text-sm text-[#958477]">Preparing your fitting room...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#FFFCF8] px-5 py-8 md:px-10">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/dashboard/stylist"
          className="inline-flex items-center gap-2 text-sm text-[#958477] hover:text-[#493C38] transition"
        >
          <ArrowLeft size={16} />
          Back to AI Stylist
        </Link>

        <div className="mt-8 mb-10">
          <p className="text-xs uppercase tracking-[0.25em] text-[#958477]">
            VESTRA / YOUR PERSONAL FITTING ROOM
          </p>
          <h1 className="mt-3 font-serif text-4xl text-[#493C38] md:text-5xl">
            See it on you.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[#958477]">
            Bring your selected look to life. Upload a photo of yourself
            and experiment with your outfit before saving it.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_0.9fr]">
          {/* Selected outfit */}
          <section className="rounded-2xl border border-[#E9E1D9] bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#958477]">
                  Your selected look
                </p>
                <h2 className="mt-2 font-serif text-2xl text-[#493C38]">
                  {pending.outfit.name}
                </h2>
                <p className="mt-2 text-xs text-[#958477]">
                  {pending.occasion} · {pending.vibe}
                </p>
              </div>
              <Sparkles className="text-[#958477]" size={20} />
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {pending.outfit.items.map((item) => (
                <div key={item.id} className="min-w-0">
                  <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-[#F5F0EA]">
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      unoptimized
                      className="object-cover"
                      sizes="(max-width: 640px) 50vw, 200px"
                    />
                  </div>
                  <p className="mt-2 truncate text-sm text-[#493C38]">
                    {item.name}
                  </p>
                  <p className="mt-1 text-xs text-[#958477]">
                    {item.category}
                  </p>
                </div>
              ))}
            </div>

            <p className="mt-6 text-sm leading-6 text-[#958477]">
              {pending.outfit.explanation}
            </p>
          </section>

          {/* Reference photo */}
          <section className="rounded-2xl border border-[#E9E1D9] bg-white p-6">
            <p className="text-xs uppercase tracking-widest text-[#958477]">
              Step 01
            </p>
            <h2 className="mt-2 font-serif text-2xl text-[#493C38]">
              Your reference photo
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#958477]">
              Choose a clear, full-body photo with your outfit visible.
              A front-facing photo works best.
            </p>

            <label className="mt-6 flex min-h-[320px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-[#CFC1B4] bg-[#FAF7F3] text-center transition hover:bg-[#F5F0EA]">
              {photoPreview ? (
                <div className="relative h-[320px] w-full">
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
                  <div className="mb-4 rounded-full bg-white p-4 text-[#958477]">
                    <Camera size={25} />
                  </div>
                  <span className="text-sm text-[#493C38]">
                    Upload your photo
                  </span>
                  <span className="mt-2 text-xs text-[#958477]">
                    JPG, PNG or WEBP · Max 10 MB
                  </span>
                  <Upload className="mt-5 text-[#958477]" size={18} />
                </>
              )}

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => handlePhotoChange(e.target.files?.[0])}
              />
            </label>

            {photo && (
              <div className="mt-3 flex items-center justify-between rounded-lg bg-[#F5F0EA] px-3 py-2">
                <span className="truncate text-xs text-[#493C38]">
                  {photo.name}
                </span>
                <button
                  type="button"
                  onClick={() => setPhoto(null)}
                  className="ml-3 text-[#958477] hover:text-[#493C38]"
                  aria-label="Remove photo"
                >
                  <X size={16} />
                </button>
              </div>
            )}

            {error && (
              <p className="mt-3 text-sm text-red-600">{error}</p>
            )}

            <button
              type="button"
              onClick={openTryOnDemo}
              disabled={!photo}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#493C38] px-5 py-4 text-sm text-white transition hover:bg-[#65534D] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Sparkles size={16} />
              Experiment with virtual try-on
              <ExternalLink size={14} />
            </button>

            <p className="mt-3 text-center text-xs leading-5 text-[#958477]">
              This opens the free model demo. For this first experiment,
              upload your reference photo and one selected garment there.
              Your photo is not sent automatically by VESTRA.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}

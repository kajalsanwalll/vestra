
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Camera, Check, LoaderCircle, Sparkles, Upload } from "lucide-react";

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

export default function FittingRoom() {
  const [referenceImage, setReferenceImage] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [pending, setPending] = useState<PendingTryOn | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadFittingRoom() {
      try {
        const response = await fetch("/api/profile");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Could not load your profile.");
        }

        setReferenceImage(data.profile.referenceImageUrl || "");

        const stored = sessionStorage.getItem("vestra-pending-try-on");

        if (stored) {
          const parsed = JSON.parse(stored) as PendingTryOn;

          if (parsed.outfit?.items?.length) {
            setPending(parsed);
          }
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    loadFittingRoom();
  }, []);

  useEffect(() => {
    if (!photo) {
      setPreview("");
      return;
    }

    const url = URL.createObjectURL(photo);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [photo]);

  function handlePhotoChange(file?: File) {
    if (!file) return;

    setError("");
    setSuccess("");

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please upload a JPG, PNG or WEBP image.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Your photo must be smaller than 10 MB.");
      return;
    }

    setPhoto(file);
  }

  async function saveReferencePhoto() {
    if (!photo || uploading) return;

    setUploading(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      formData.append("photo", photo);

      const response = await fetch("/api/profile/reference-photo", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not save your photo.");
      }

      setReferenceImage(data.referenceImageUrl);
      setPhoto(null);
      setSuccess("Your reference photo has been saved.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Upload failed. Please try again."
      );
    } finally {
      setUploading(false);
    }
  }

  if (loading) {
    return (
      <section className="rounded-2xl border border-[#E9E1D9] bg-white p-8">
        <p className="text-sm text-[#958477]">Preparing your fitting room...</p>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-[#E9E1D9] bg-white p-6 md:p-8">
      <div className="mb-6">
        <p className="text-xs uppercase tracking-[0.22em] text-[#958477]">
          VESTRA / YOUR PERSONAL FITTING ROOM
        </p>

        <div className="mt-2 flex items-center gap-2">
          <h2 className="font-serif text-3xl text-[#493C38]">
            See it on you.
          </h2>
          <Sparkles size={19} className="text-[#958477]" />
        </div>

        <p className="mt-2 max-w-xl text-sm leading-6 text-[#958477]">
          Your personal space to explore how your wardrobe looks on you.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Reference photo */}
        <div>
          <p className="mb-3 text-xs uppercase tracking-widest text-[#958477]">
            Your reference photo
          </p>

          {referenceImage ? (
            <div className="relative h-[340px] overflow-hidden rounded-xl bg-[#F5F0EA]">
              <Image
                src={referenceImage}
                alt="Your saved reference photo"
                fill
                unoptimized
                className="object-contain"
              />

              <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-white/95 px-3 py-2 text-xs text-[#493C38]">
                <Check size={14} />
                Reference photo saved
              </div>
            </div>
          ) : (
            <>
              <label className="flex h-[340px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#CFC1B4] bg-[#FAF7F3] text-center transition hover:bg-[#F5F0EA]">
                {preview ? (
                  <div className="relative h-full w-full">
                    <Image
                      src={preview}
                      alt="Reference photo preview"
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
                      Upload your full-body photo
                    </span>
                    <span className="mt-2 text-xs text-[#958477]">
                      JPG, PNG or WEBP · Max 10 MB
                    </span>
                    <Upload size={18} className="mt-5 text-[#958477]" />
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
                <button
                  type="button"
                  onClick={saveReferencePhoto}
                  disabled={uploading}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#493C38] px-5 py-3 text-sm text-white transition hover:bg-[#65534D] disabled:opacity-50"
                >
                  {uploading ? (
                    <LoaderCircle size={16} className="animate-spin" />
                  ) : (
                    <Upload size={16} />
                  )}
                  {uploading ? "Saving photo..." : "Save reference photo"}
                </button>
              )}
            </>
          )}

          <p className="mt-3 text-xs leading-5 text-[#958477]">
            Upload once. Your reference photo will be available whenever you
            return to VESTRA.
          </p>
        </div>

        {/* Selected outfit */}
        <div>
          <p className="mb-3 text-xs uppercase tracking-widest text-[#958477]">
            Your selected outfit
          </p>

          {pending ? (
            <>
              <div className="rounded-xl bg-[#FAF7F3] p-4">
                <h3 className="font-serif text-xl text-[#493C38]">
                  {pending.outfit.name}
                </h3>
                <p className="mt-1 text-xs text-[#958477]">
                  {pending.occasion} · {pending.vibe}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {pending.outfit.items.map((item) => (
                    <div key={item.id} className="min-w-0">
                      <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-[#F0EAE3]">
                        <Image
                          src={item.imageUrl}
                          alt={item.name}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </div>
                      <p className="mt-2 truncate text-xs text-[#493C38]">
                        {item.name}
                      </p>
                      <p className="mt-1 text-[10px] text-[#958477]">
                        {item.category}
                      </p>
                    </div>
                  ))}
                </div>

                {pending.outfit.explanation && (
                  <p className="mt-4 text-xs leading-5 text-[#958477]">
                    {pending.outfit.explanation}
                  </p>
                )}
              </div>

              <p className="mt-3 text-xs text-[#958477]">
                This outfit was selected in AI Stylist.
              </p>
            </>
          ) : (
            <div className="flex min-h-[340px] flex-col items-center justify-center rounded-xl bg-[#FAF7F3] px-6 text-center">
              <Sparkles size={25} className="text-[#958477]" />
              <h3 className="mt-4 font-serif text-xl text-[#493C38]">
                Your next look starts here.
              </h3>
              <p className="mt-2 max-w-xs text-sm leading-6 text-[#958477]">
                Choose an outfit in AI Stylist and send it here to explore your
                fitting room.
              </p>
              <a
                href="/dashboard/stylist"
                className="mt-5 rounded-full bg-[#493C38] px-6 py-3 text-sm text-white transition hover:bg-[#65534D]"
              >
                Explore AI Stylist
              </a>
            </div>
          )}
        </div>
      </div>

      {error && (
        <p className="mt-4 text-sm text-red-600">{error}</p>
      )}

      {success && (
        <p className="mt-4 text-sm text-[#64745A]">{success}</p>
      )}

      {pending && !referenceImage && (
        <p className="mt-5 text-sm text-[#958477]">
          Save your reference photo to continue with your fitting-room setup.
        </p>
      )}

      {pending && referenceImage && (
        <div className="mt-5 rounded-xl bg-[#FAF7F3] p-4">
          <p className="text-sm text-[#493C38]">
            Your photo and selected outfit are ready.
          </p>
          <p className="mt-1 text-xs leading-5 text-[#958477]">
            The virtual try-on generation service still needs to be connected.
            These images are not yet a generated try-on result.
          </p>
        </div>
      )}
    </section>
  );
}

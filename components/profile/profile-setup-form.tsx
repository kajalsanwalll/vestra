
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ProfileSetupForm() {
  const router = useRouter();

  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const heightCm = Number(height);
    const weightKg = Number(weight);

    if (
      !Number.isInteger(heightCm) ||
      heightCm < 100 ||
      heightCm > 230
    ) {
      setError("Please enter a valid height in centimetres.");
      return;
    }

    if (
      !Number.isFinite(weightKg) ||
      weightKg < 25 ||
      weightKg > 300
    ) {
      setError("Please enter a valid weight in kilograms.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ heightCm, weightKg }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not save your profile.");
      }

      router.replace("/dashboard");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8F6F1] px-5 py-12 text-[#382C27]">
      <div className="w-full max-w-md">
        <p className="text-center font-[family-name:var(--font-cormorant)] text-4xl font-semibold tracking-[0.12em]">
          VESTRA
        </p>

        <div className="mt-14 text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#907968]">
            A little about you
          </p>

          <h1 className="mt-4 font-[family-name:var(--font-cormorant)] text-5xl">
            Let’s find your fit.
          </h1>

          <p className="mx-auto mt-4 max-w-xs text-xs leading-6 text-[#82766D]">
            Add your measurements to create your personal fashion avatar.
            You can update these details later.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-12 space-y-7">
          <div>
            <label
              htmlFor="height"
              className="mb-3 block text-[10px] uppercase tracking-[0.2em] text-[#82766D]"
            >
              Height
            </label>

            <div className="flex items-center border-b border-[#382C27]/25 pb-3 focus-within:border-[#907968]">
              <input
                id="height"
                type="number"
                min="100"
                max="230"
                step="1"
                required
                value={height}
                onChange={(event) => setHeight(event.target.value)}
                placeholder="e.g. 165"
                className="w-full bg-transparent text-lg outline-none placeholder:text-[#BFB1A4]"
              />
              <span className="text-xs text-[#A3978D]">cm</span>
            </div>
          </div>

          <div>
            <label
              htmlFor="weight"
              className="mb-3 block text-[10px] uppercase tracking-[0.2em] text-[#82766D]"
            >
              Weight
            </label>

            <div className="flex items-center border-b border-[#382C27]/25 pb-3 focus-within:border-[#907968]">
              <input
                id="weight"
                type="number"
                min="25"
                max="300"
                step="0.1"
                required
                value={weight}
                onChange={(event) => setWeight(event.target.value)}
                placeholder="e.g. 55"
                className="w-full bg-transparent text-lg outline-none placeholder:text-[#BFB1A4]"
              />
              <span className="text-xs text-[#A3978D]">kg</span>
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="mt-5 flex w-full items-center justify-center bg-[#382C27] px-6 py-4 text-[10px] uppercase tracking-[0.2em] text-[#F8F6F1] transition hover:bg-[#907968] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving..." : "Continue"}
          </button>
        </form>

        <p className="mt-8 text-center text-[10px] leading-5 text-[#A3978D]">
          Your measurements are private and only used for your personal
          styling experience.
        </p>
      </div>
    </main>
  );
}

import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import {
  Shirt,
  Sparkles,
  BookHeart,
  Palette,
  ArrowUpRight,
} from "lucide-react";

const destinations = [
  {
    title: "My Wardrobe",
    description: "Explore and manage every piece you own.",
    href: "/dashboard/wardrobe",
    icon: Shirt,
  },
  {
    title: "AI Stylist",
    description: "Discover outfits made from your own clothes.",
    href: "/dashboard/stylist",
    icon: Sparkles,
  },
  {
    title: "My Lookbook",
    description: "Revisit the outfits you've saved.",
    href: "/dashboard/lookbook",
    icon: BookHeart,
  },
  {
    title: "Style Studio",
    description: "Your space for experimenting with personal style.",
    href: "/dashboard/studio",
    icon: Palette,
  },
];

export default async function DashboardPage() {
  await auth.protect();

  return (
    <main className="min-h-screen bg-[#F8F6F1] px-6 py-12 text-[#382C27] sm:px-12 lg:px-20">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/"
          className="font-[family-name:var(--font-cormorant)] text-4xl font-semibold tracking-[0.12em]"
        >
          VESTRA
        </Link>

        <section className="mt-20">
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#907968]">
            Your personal style space
          </p>

          <h1 className="mt-4 max-w-3xl font-[family-name:var(--font-cormorant)] text-5xl leading-tight sm:text-7xl">
            Style begins with{" "}
            <span className="italic text-[#907968]">you.</span>
          </h1>

          <p className="mt-5 max-w-lg text-sm leading-7 text-[#82766D]">
            A space to explore your wardrobe, experiment with new looks,
            and discover your personal style.
          </p>
        </section>

        <section className="mt-16">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-cormorant)] text-3xl">
              Your VESTRA space
            </h2>
            <span className="text-[10px] uppercase tracking-widest text-[#A3978D]">
              Explore
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {destinations.map((destination) => {
              const Icon = destination.icon;

              return (
                <Link
                  key={destination.href}
                  href={destination.href}
                  className="group flex min-h-40 items-start justify-between border border-[#382C27]/10 bg-[#F1EDE6] p-7 transition hover:bg-[#E7DFD5]"
                >
                  <div>
                    <Icon
                      size={20}
                      strokeWidth={1.4}
                      className="text-[#907968]"
                    />

                    <h3 className="mt-7 font-[family-name:var(--font-cormorant)] text-3xl">
                      {destination.title}
                    </h3>

                    <p className="mt-2 text-xs leading-5 text-[#82766D]">
                      {destination.description}
                    </p>
                  </div>

                  <ArrowUpRight
                    size={18}
                    className="text-[#907968] transition group-hover:translate-x-1 group-hover:-translate-y-1"
                  />
                </Link>
              );
            })}
          </div>
        </section>

        <section className="mt-12 border border-dashed border-[#BFB1A4] bg-[#F1EDE6] px-6 py-12 text-center">
          <p className="text-[9px] uppercase tracking-[0.25em] text-[#907968]">
            Coming to VESTRA
          </p>

          <h2 className="mt-4 font-[family-name:var(--font-cormorant)] text-4xl">
            Your style, on you.
          </h2>

          <p className="mx-auto mt-3 max-w-md text-xs leading-6 text-[#82766D]">
            Imagine selecting pieces from your wardrobe and seeing
            yourself wearing them. Your personal virtual try-on studio
            is the next chapter.
          </p>
        </section>
      </div>
    </main>
  );
}
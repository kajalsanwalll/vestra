import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid min-h-[690px] max-w-7xl items-center gap-12 px-6 py-16 lg:grid-cols-[1fr_0.9fr] lg:px-10 lg:py-20">

        <div className="relative z-10">
          <p className="mb-8 text-[10px] uppercase tracking-[0.32em] text-mocha">
            A new perspective on personal style
          </p>

          <h1 className="max-w-2xl font-[family-name:var(--font-cormorant)] text-6xl leading-[0.98] tracking-tight sm:text-7xl lg:text-[92px]">
            Wear what you own.
            <span className="mt-2 block italic text-mocha">
              Become who you imagine.
            </span>
          </h1>

          <p className="mt-8 max-w-md text-sm leading-7 text-muted">
            Your wardrobe, reimagined. Discover new combinations,
            experiment with your personal style and turn everyday
            outfits into something extraordinary.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-6">
            <Link
              href="/sign-up"
              className="group flex items-center gap-4 bg-espresso px-7 py-4 text-[10px] uppercase tracking-[0.2em] text-ivory transition hover:bg-mocha"
            >
              Enter your style universe
              <ArrowUpRight
                size={16}
                className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
              />
            </Link>

            <Link
              href="#philosophy"
              className="text-[10px] uppercase tracking-[0.2em] text-muted hover:text-espresso"
            >
              Discover VESTRA
            </Link>
          </div>

          <div className="mt-20 hidden items-center gap-3 text-[9px] uppercase tracking-[0.25em] text-muted sm:flex">
            <ArrowDown size={14} />
            Explore a different way to dress
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[480px]">
          <div className="absolute -right-5 -top-5 h-full w-full border border-taupe/50" />

          <div className="relative aspect-[4/5] overflow-hidden bg-linen">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1100&q=85')",
              }}
            />

            <div className="absolute inset-0 bg-espresso/10" />

            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-espresso/65 to-transparent p-8 text-ivory">
              <p className="text-[9px] uppercase tracking-[0.3em]">
                Your style, your story
              </p>

              <p className="mt-2 font-[family-name:var(--font-cormorant)] text-4xl italic">
                Made to be explored.
              </p>
            </div>
          </div>

          <div className="absolute -bottom-7 -left-7 hidden bg-ivory p-5 shadow-lg sm:block">
            <p className="font-[family-name:var(--font-cormorant)] text-2xl italic">
              Style without limits.
            </p>
            <p className="mt-1 text-[8px] uppercase tracking-[0.2em] text-muted">
              The VESTRA experience
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import Link from "next/link";
import Hero from "@/components/home/hero";
import FeatureSection from "@/components/home/feature-section";

export default function Home() {
  return (
    <main>
      <Navbar />

      <Hero />

      <section
        id="philosophy"
        className="border-y border-espresso/10 bg-ivory px-6 py-20 text-center"
      >
        <p className="text-[9px] uppercase tracking-[0.35em] text-mocha">
          The VESTRA philosophy
        </p>

        <h2 className="mx-auto mt-7 max-w-3xl font-[family-name:var(--font-cormorant)] text-4xl leading-tight sm:text-6xl">
          You do not need more clothes.
          <span className="block italic text-mocha">
            You need more ways to see them.
          </span>
        </h2>

        <p className="mx-auto mt-7 max-w-lg text-xs leading-7 text-muted">
          Your personal style is not something you have to find
          somewhere else. It is something you get to create,
          experiment with and redefine every day.
        </p>
      </section>

      <FeatureSection />

      <section
        id="experience"
        className="px-6 py-28 text-center lg:px-10"
      >
        <p className="text-[10px] uppercase tracking-[0.3em] text-mocha">
          Your wardrobe awaits
        </p>

        <h2 className="mx-auto mt-6 max-w-2xl font-[family-name:var(--font-cormorant)] text-5xl leading-tight sm:text-7xl">
          Ready to meet a new version of your style?
        </h2>

        <Link href="/sign-up" className="mt-10 inline-flex items-center gap-4 bg-espresso px-8 py-4 text-[10px] uppercase tracking-[0.2em] text-ivory transition hover:bg-mocha" >
          Begin your journey
          <ArrowUpRightFallback />
        </Link>
      </section>

      <Footer />
    </main>
  );
}

function ArrowUpRightFallback() {
  return <span aria-hidden="true">↗</span>;
}
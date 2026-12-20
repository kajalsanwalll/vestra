
import Link from "next/link";
import {
  ArrowUpRight,
  Layers3,
  Shirt,
  Sparkles,
} from "lucide-react";

type WardrobeItem = {
  id: string;
  name: string;
  category: string;
  image: string;
};

export default function OverviewContent({
  items,
}: {
  items: WardrobeItem[];
}) {
  const categories = new Set(items.map((item) => item.category));
  const recentItems = items.slice(0, 4);

  return (
    <div>
      {/* Welcome */}
      <section className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#907968]">
            Your personal style space
          </p>

          <h1 className="mt-3 font-[family-name:var(--font-cormorant)] text-5xl leading-tight sm:text-6xl">
            Welcome to your{" "}
            <span className="italic text-[#907968]">universe.</span>
          </h1>

          <p className="mt-3 max-w-lg text-xs leading-6 text-[#82766D]">
            Your wardrobe, your personal style, and endless
            possibilities. Everything starts with what you own.
          </p>
        </div>

        <Link
          href="/dashboard/wardrobe"
          className="flex w-fit items-center gap-3 bg-[#382C27] px-5 py-3.5 text-[10px] uppercase tracking-[0.17em] text-[#F8F6F1] transition hover:bg-[#907968]"
        >
          <Shirt size={15} />
          Explore wardrobe
        </Link>
      </section>

      {/* Wardrobe statistics */}
      <section className="mt-12 grid gap-4 sm:grid-cols-2">
        <div className="border border-[#382C27]/10 bg-[#EFEAE2] p-6">
          <div className="flex items-center justify-between">
            <p className="text-[9px] uppercase tracking-[0.2em] text-[#82766D]">
              Wardrobe pieces
            </p>
            <Shirt size={17} className="text-[#907968]" />
          </div>

          <p className="mt-5 font-[family-name:var(--font-cormorant)] text-5xl">
            {items.length.toString().padStart(2, "0")}
          </p>

          <p className="mt-2 text-[10px] text-[#A3978D]">
            Pieces in your collection
          </p>
        </div>

        <div className="border border-[#382C27]/10 bg-[#EFEAE2] p-6">
          <div className="flex items-center justify-between">
            <p className="text-[9px] uppercase tracking-[0.2em] text-[#82766D]">
              Categories explored
            </p>
            <Layers3 size={17} className="text-[#907968]" />
          </div>

          <p className="mt-5 font-[family-name:var(--font-cormorant)] text-5xl">
            {categories.size.toString().padStart(2, "0")}
          </p>

          <p className="mt-2 text-[10px] text-[#A3978D]">
            Categories represented in your wardrobe
          </p>
        </div>
      </section>

      {/* Wardrobe preview */}
      <section className="mt-14">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[9px] uppercase tracking-[0.25em] text-[#907968]">
              Curated by you
            </p>

            <h2 className="mt-2 font-[family-name:var(--font-cormorant)] text-3xl">
              A few pieces you own.
            </h2>
          </div>

          <Link
            href="/dashboard/wardrobe"
            className="flex items-center gap-2 text-[10px] text-[#907968] transition hover:text-[#382C27]"
          >
            View all <ArrowUpRight size={14} />
          </Link>
        </div>

        {recentItems.length > 0 ? (
          <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {recentItems.map((item) => (
              <article key={item.id}>
                <div className="aspect-[4/5] overflow-hidden bg-[#E7DFD5]">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover transition duration-500 hover:scale-105"
                  />
                </div>

                <p className="mt-3 truncate text-xs capitalize">
                  {item.name}
                </p>

                <p className="mt-1 text-[9px] uppercase tracking-[0.16em] text-[#A3978D]">
                  {item.category}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-7 border border-dashed border-[#BFB1A4] bg-[#F1EDE6] px-6 py-12 text-center">
            <Shirt size={24} className="mx-auto text-[#907968]" />

            <h3 className="mt-4 font-[family-name:var(--font-cormorant)] text-2xl">
              Your wardrobe is waiting.
            </h3>

            <p className="mt-2 text-xs text-[#82766D]">
              Add your first clothing pieces to get started.
            </p>

            <Link
              href="/dashboard/wardrobe"
              className="mt-5 inline-flex items-center gap-2 text-[10px] uppercase tracking-widest text-[#907968]"
            >
              Add your first piece <ArrowUpRight size={13} />
            </Link>
          </div>
        )}
      </section>

      {/* AI stylist feature */}
      <section className="mt-16 flex flex-col justify-between gap-7 bg-[#382C27] px-7 py-9 text-[#F8F6F1] sm:flex-row sm:items-center sm:px-10">
        <div>
          <p className="text-[9px] uppercase tracking-[0.3em] text-[#C3B3A3]">
            A little inspiration
          </p>

          <h2 className="mt-4 font-[family-name:var(--font-cormorant)] text-4xl">
            Not sure what to wear?
          </h2>

          <p className="mt-3 max-w-md text-xs leading-6 text-[#F8F6F1]/60">
            Let your AI stylist create outfit combinations using
            the pieces already in your wardrobe.
          </p>
        </div>

        <Link
          href="/dashboard/stylist"
          className="flex w-fit shrink-0 items-center gap-3 border border-[#F8F6F1]/30 px-5 py-3.5 text-[9px] uppercase tracking-[0.17em] transition hover:bg-[#F8F6F1] hover:text-[#382C27]"
        >
          <Sparkles size={15} />
          Meet your stylist
          <ArrowUpRight size={14} />
        </Link>
      </section>
    </div>
  );
}

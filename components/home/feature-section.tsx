import {
  ArrowUpRight,
  Camera,
  Shirt,
  Sparkles,
  Palette,
} from "lucide-react";

const features = [
  {
    number: "01",
    title: "Your wardrobe",
    description:
      "Bring everything you own into one beautifully organised digital closet.",
    icon: Shirt,
  },
  {
    number: "02",
    title: "Your AI stylist",
    description:
      "Discover unexpected combinations using the pieces already in your wardrobe.",
    icon: Sparkles,
  },
  {
    number: "03",
    title: "Your style lab",
    description:
      "Play with aesthetics, experiment with silhouettes and step outside your usual style.",
    icon: Palette,
  },
  {
    number: "04",
    title: "Your lookbook",
    description:
      "Capture your real outfits, create illustrated versions and document your style journey.",
    icon: Camera,
  },
];

export default function FeatureSection() {
  return (
    <section id="features" className="bg-[#EFEAE2] py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">

        <div className="mb-16 flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <p className="mb-5 text-[10px] uppercase tracking-[0.3em] text-mocha">
              More than getting dressed
            </p>

            <h2 className="max-w-xl font-[family-name:var(--font-cormorant)] text-5xl leading-tight sm:text-6xl">
              A space to discover
              <span className="italic text-mocha"> your own style.</span>
            </h2>
          </div>

          <p className="max-w-xs text-sm leading-7 text-muted">
            Everything you need to make your wardrobe more expressive,
            intentional and entirely your own.
          </p>
        </div>

        <div className="grid border-l border-t border-espresso/15 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <article
                key={feature.number}
                className="group border-b border-r border-espresso/15 p-7 transition-colors hover:bg-ivory/60 lg:p-8"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] tracking-widest text-mocha">
                    {feature.number}
                  </span>

                  <Icon
                    size={21}
                    strokeWidth={1.3}
                    className="text-mocha transition-transform group-hover:scale-110"
                  />
                </div>

                <h3 className="mt-14 font-[family-name:var(--font-cormorant)] text-3xl">
                  {feature.title}
                </h3>

                <p className="mt-4 text-xs leading-7 text-muted">
                  {feature.description}
                </p>

                <ArrowUpRight
                  size={17}
                  className="mt-8 text-mocha transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                />
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
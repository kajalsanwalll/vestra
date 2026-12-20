import Link from "next/link";
import { ArrowUpRight, Menu } from "lucide-react";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-espresso/10 bg-ivory/90 backdrop-blur-md">
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-10">
        <Link
          href="/"
          className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold tracking-[0.12em]"
        >
          VESTRA
        </Link>

        <div className="hidden items-center gap-9 text-xs uppercase tracking-[0.16em] text-muted md:flex">
          <Link href="#philosophy" className="transition hover:text-espresso">
            The philosophy
          </Link>

          <Link href="#features" className="transition hover:text-espresso">
            Discover
          </Link>

          <Link href="#experience" className="transition hover:text-espresso">
            Experience
          </Link>
        </div>

        <div className="hidden items-center gap-5 md:flex">
          <Link
            href="/sign-in"
            className="text-xs uppercase tracking-widest hover:text-mocha"
          >
            Sign in
          </Link>

          <Link
            href="/sign-up"
            className="flex items-center gap-2 bg-espresso px-5 py-3 text-xs uppercase tracking-widest text-ivory transition hover:bg-mocha"
          >
            Get started
            <ArrowUpRight size={15} />
          </Link>
        </div>

        <button
          aria-label="Open navigation menu"
          className="md:hidden"
        >
          <Menu size={23} />
        </button>
      </nav>
    </header>
  );
}
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-espresso px-6 py-16 text-ivory lg:px-10">
      <div className="mx-auto max-w-7xl">

        <div className="flex flex-col justify-between gap-12 md:flex-row">
          <div>
            <h2 className="font-[family-name:var(--font-cormorant)] text-5xl tracking-widest">
              VESTRA
            </h2>

            <p className="mt-4 max-w-xs text-xs leading-7 text-ivory/60">
              A little more creativity. A little less routine.
              A whole new relationship with your wardrobe.
            </p>
          </div>

          <div className="flex flex-col gap-4 text-xs uppercase tracking-widest">
            <Link href="#features" className="hover:text-taupe">
              Discover
            </Link>
            <Link href="/sign-up" className="hover:text-taupe">
              Get started
            </Link>
            <Link href="/sign-in" className="hover:text-taupe">
              Sign in
            </Link>
          </div>
        </div>

        <div className="mt-16 flex flex-col justify-between gap-4 border-t border-ivory/20 pt-7 text-[9px] uppercase tracking-[0.2em] text-ivory/50 sm:flex-row">
          <p>© 2026 VESTRA. All rights reserved.</p>
          <p>Created for the love of personal style.</p>
        </div>
      </div>
    </footer>
  );
}
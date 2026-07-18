"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "~/lib/utils";

export function StickyNav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    document.documentElement.classList.add("scroll-smooth");
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    document.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.documentElement.classList.remove("scroll-smooth");
      document.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <nav
      className={cn(
        "sticky top-0 z-50 border-b border-transparent transition-colors duration-300",
        scrolled &&
          "border-landing-border bg-landing-ink/70 backdrop-blur-md backdrop-saturate-150",
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-[1180px] items-center justify-between gap-6 px-5 sm:px-8">
        <a
          href="#top"
          className="flex items-center gap-2.5 font-bold tracking-tight text-landing-text-1"
        >
          <span className="flex size-[30px] items-center justify-center rounded-[9px] bg-gradient-to-br from-mint-500 to-mint-700 shadow-[0_0_0_1px_rgba(255,255,255,0.08)_inset]">
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="size-4 stroke-[#04140c]"
              fill="none"
              strokeWidth={2.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12.5l4 4 10-10" />
            </svg>
          </span>
          crewstash
        </a>
        <div className="hidden items-center gap-8 sm:flex">
          <a
            href="#widget"
            className="text-sm text-landing-text-2 transition-colors hover:text-landing-text-1"
          >
            How it works
          </a>
          <a
            href="#widget"
            className="text-sm text-landing-text-2 transition-colors hover:text-landing-text-1"
          >
            Live demo
          </a>
          <a
            href="#features"
            className="text-sm text-landing-text-2 transition-colors hover:text-landing-text-1"
          >
            Pricing
          </a>
        </div>
        <Link
          href="/signup"
          className="inline-flex items-center justify-center rounded-lg bg-mint-500 px-4 py-2 text-sm font-semibold text-[#04140c] shadow-[0_1px_0_rgba(255,255,255,0.35)_inset,0_8px_24px_-8px_rgba(74,222,128,0.55)] transition-transform hover:-translate-y-px hover:scale-[1.02]"
        >
          Get started
        </Link>
      </div>
    </nav>
  );
}

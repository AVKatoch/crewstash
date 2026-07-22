"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "~/components/logo";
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
          "border-border bg-background/70 backdrop-blur-md backdrop-saturate-150",
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-[1180px] items-center justify-between gap-6 px-5 sm:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-bold tracking-tight text-foreground"
        >
          <Logo className="size-7" />
          Crewstash
        </Link>
        <div className="hidden items-center gap-8 sm:flex">
          <Link
            href="/how-it-works"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            How it works
          </Link>
          <a
            href="/#widget"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Live demo
          </a>
          <Link
            href="/pricing"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Pricing
          </Link>
        </div>
        <Link
          href="/signup"
          className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-[0_1px_0_rgba(255,255,255,0.25)_inset,0_8px_24px_-8px_rgba(245,166,35,0.55)] transition-transform hover:-translate-y-px hover:scale-[1.02]"
        >
          Get started
        </Link>
      </div>
    </nav>
  );
}

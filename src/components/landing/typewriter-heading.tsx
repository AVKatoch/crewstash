"use client";

import { useEffect, useState } from "react";
import { cn } from "~/lib/utils";

/** Renders the full headline immediately (a fast fade-in, not a
 * letter-by-letter type animation) — the value prop is the most important
 * thing on the page and shouldn't make visitors wait ~2s to read it. */
export function TypewriterHeading({
  text,
  className,
  onDone,
}: {
  text: string;
  className?: string;
  onDone?: () => void;
}) {
  const [visible, setVisible] = useState(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs once on mount by design
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setVisible(true);
      onDone?.();
    });
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <h1
      className={cn(className, "opacity-0", visible && "animate-fade-up")}
      style={{ animationDelay: "0s" }}
    >
      {text}
    </h1>
  );
}

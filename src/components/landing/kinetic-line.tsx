// biome-ignore-all lint/suspicious/noArrayIndexKey: WORDS is a fixed, never-reordered literal
"use client";

import { useEffect, useRef, useState } from "react";

const WORDS = [
  "Every",
  "dollar.",
  "Every",
  "month.",
  { text: "Fully", amber: true },
  { text: "accounted", amber: true },
  { text: "for.", amber: true },
];

export function KineticLine() {
  const ref = useRef<HTMLParagraphElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <p
      ref={ref}
      className={`kinetic-line max-w-[26ch] text-[clamp(1.7rem,3.4vw,2.6rem)] font-bold tracking-tight text-muted-foreground text-balance ${
        visible ? "in" : ""
      }`}
    >
      {WORDS.map((w, i) => {
        const word = typeof w === "string" ? w : w.text;
        const amber = typeof w === "string" ? false : w.amber;
        return (
          <span
            key={`${word}-${i}`}
            className="kinetic-word mr-[0.28em]"
            style={{
              transitionDelay: `${i * 0.06}s`,
              color: visible && amber ? "var(--color-primary)" : undefined,
            }}
          >
            {word}
          </span>
        );
      })}
    </p>
  );
}

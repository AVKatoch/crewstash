"use client";

import { useEffect, useState } from "react";

export function TypewriterHeading({
  text,
  splitAt,
  className,
  speedMs = 28,
  startDelayMs = 300,
  onDone,
}: {
  text: string;
  splitAt: number;
  className?: string;
  speedMs?: number;
  startDelayMs?: number;
  onDone?: () => void;
}) {
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs once on mount by design
  useEffect(() => {
    let i = 0;
    let interval: ReturnType<typeof setInterval>;
    const start = setTimeout(() => {
      interval = setInterval(() => {
        i++;
        setCount(i);
        if (i >= text.length) {
          clearInterval(interval);
          setDone(true);
          onDone?.();
        }
      }, speedMs);
    }, startDelayMs);
    return () => {
      clearTimeout(start);
      clearInterval(interval);
    };
  }, []);

  const early = text.slice(0, Math.min(count, splitAt));
  const late = count > splitAt ? text.slice(splitAt, count) : "";

  return (
    <h1 className={className} aria-label={text}>
      <span className="text-foreground">{early}</span>
      <span className="text-muted-foreground">{late}</span>
      {!done && <span className="typewriter-cursor" aria-hidden="true" />}
    </h1>
  );
}

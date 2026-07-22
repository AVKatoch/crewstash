// biome-ignore-all lint/suspicious/noArrayIndexKey: repeated fixed list for a marquee, never reordered
const NAMES = [
  "Y Combinator",
  "TechCrunch",
  "Product Hunt",
  "Indie Hackers",
  "AngelList",
];

function initials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);
}

export function LogoTicker() {
  const items = [...NAMES, ...NAMES, ...NAMES, ...NAMES];

  return (
    <div className="ticker-mask overflow-hidden">
      <div className="ticker-track gap-5">
        {items.map((name, i) => (
          <div
            key={`${name}-${i}`}
            className="chip-bob flex items-center gap-2.5 rounded-full border border-border bg-card px-4 py-2.5 whitespace-nowrap"
            style={{ animationDelay: `${(i % NAMES.length) * 0.25}s` }}
          >
            <span className="flex size-6 items-center justify-center rounded-lg bg-primary font-heading text-[11px] font-bold text-primary-foreground">
              {initials(name)}
            </span>
            <span className="font-heading text-sm font-bold text-muted-foreground">
              {name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

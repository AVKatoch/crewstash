const STAGES = [
  {
    phase: "Day 0 · Discover",
    title: "Try it before you sign up",
    description:
      "Play with the live demo on the homepage — change a number, watch your runway update instantly.",
  },
  {
    phase: "Day 0 · Sign up",
    title: "Create your account",
    description: "Email and password, or one-click Google sign-in.",
  },
  {
    phase: "Day 0 · Set up",
    title: "Add your startup",
    description:
      "Your starting capital and your spend or revenue categories — that's the whole model.",
  },
  {
    phase: "Day 0 · Get a starting point",
    title: "An honest first read, not flattery",
    description:
      "Crewstash AI reads your own answers about customers, competition, and pricing, then flags your biggest open risks and builds a next-steps checklist. It's a starting point based on what you tell it — not independent research.",
  },
  {
    phase: "Day 0 · See your number",
    title: "Your runway, instantly",
    description: "One clear number: how many months your cash actually lasts.",
  },
  {
    phase: "Week 1 · Explore",
    title: "Model what-ifs",
    description:
      "Save named scenarios — a hiring freeze, a marketing cut — and compare them side by side. Invite a co-founder if you want a second set of eyes.",
  },
  {
    phase: "Ongoing · Stay ahead",
    title: "We watch it so you don't have to",
    description:
      "A weekly digest, plus an instant alert the moment your runway drops under 6 months.",
  },
  {
    phase: "Whenever you're ready",
    title: "Upgrade for more",
    description:
      "Multi-scenario forecasting, investor-ready exports, and deeper AI analysis on Crewstash Pro.",
  },
];

export function JourneyTimeline() {
  return (
    <ol className="relative flex flex-col gap-8 pl-8">
      <div
        aria-hidden="true"
        className="absolute top-2 bottom-2 left-[7px] w-px bg-border"
      />
      {STAGES.map((stage) => (
        <li key={stage.title} className="relative">
          <span
            aria-hidden="true"
            className="absolute top-1.5 -left-8 size-3.5 rounded-full border-2 border-primary bg-background"
          />
          <p className="mb-1.5 text-xs font-bold tracking-wider text-primary uppercase">
            {stage.phase}
          </p>
          <h3 className="mb-1.5 font-bold text-foreground">{stage.title}</h3>
          <p className="max-w-[56ch] text-sm leading-relaxed text-muted-foreground">
            {stage.description}
          </p>
        </li>
      ))}
    </ol>
  );
}

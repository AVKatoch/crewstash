"use client";

import { CloseIcon } from "~/components/dashboard/icons";

const SECTIONS = [
  {
    title: "Home",
    detail:
      "Your at-a-glance runway: current cash, projected runway, monthly burn, model confidence, and a 6-month cash forecast chart.",
  },
  {
    title: "Model",
    detail:
      "The full scenario detail behind Home — assumptions by category, what-if insights, and saved scenarios you can compare side by side.",
  },
  {
    title: "Categories",
    detail:
      "Add or edit your planned monthly spend (payroll, tools, marketing) and revenue. These numbers drive every projection in the app.",
  },
  {
    title: "Run Simulation",
    detail:
      "Drag a slider to see your runway update live at different investment amounts, then lock one in as your real starting capital.",
  },
  {
    title: "Insights",
    detail:
      "Deeper breakdowns and trends generated from your activity over time.",
  },
  {
    title: "Settings",
    detail:
      "Edit your startup's profile, starting capital, and simulation preferences like scenario mode and low-runway email alerts.",
  },
  {
    title: "Advanced Features",
    detail:
      "Upcoming premium tools — reserved for paid plans once Crewstash leaves beta.",
  },
  {
    title: "Crewstash AI",
    detail:
      "Ask questions about your numbers in plain English — burn, runway, or what to try next — using the chat panel on the right.",
  },
];

export function TutorialModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="How Crewstash works"
        className="flex max-h-[85vh] w-full max-w-lg flex-col rounded-lg border border-border bg-card"
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-5">
          <span className="font-semibold text-foreground">
            How Crewstash works
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tutorial"
            className="text-muted-foreground hover:text-foreground"
          >
            <CloseIcon className="size-5" />
          </button>
        </div>
        <div className="flex flex-col gap-4 overflow-y-auto p-5">
          {SECTIONS.map((s) => (
            <div key={s.title}>
              <p className="font-medium text-foreground">{s.title}</p>
              <p className="text-sm text-muted-foreground">{s.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

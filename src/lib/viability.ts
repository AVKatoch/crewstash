export interface ViabilityQuestion {
  id: string;
  question: string;
  placeholder: string;
}

export const VIABILITY_QUESTIONS: ViabilityQuestion[] = [
  {
    id: "validation",
    question: "Have you talked to potential customers yet? What did you learn?",
    placeholder:
      "e.g. Talked to 12 people in my target market, 8 said they'd struggled with this...",
  },
  {
    id: "competition",
    question:
      "How are people solving this problem today — competitors, workarounds, or nothing at all?",
    placeholder:
      "e.g. Most use spreadsheets, or a competitor like X but it's too expensive...",
  },
  {
    id: "payment",
    question:
      "How many people or companies have said they'd actually pay for this, and roughly how much?",
    placeholder:
      "e.g. 3 companies said they'd pay $200/month, no signed commitments yet",
  },
  {
    id: "advantage",
    question:
      "What gives you an edge — expertise, network, timing, or something else?",
    placeholder:
      "e.g. I spent 5 years in this industry and know the buyers personally",
  },
  {
    id: "urgency",
    question:
      "Why does this need to exist now, and how soon do you need revenue to sustain it?",
    placeholder:
      "e.g. Market is shifting due to a new regulation; I have 8 months of runway",
  },
];

export type ViabilityVerdict = "promising" | "needs_validation" | "high_risk";

export interface ViabilityAssessment {
  verdict: ViabilityVerdict;
  summary: string;
  checklist: string[];
}

const NEGATIVE_SIGNAL =
  /\b(no ?one|nobody|not yet|none|not urgent|no rush|not really|haven'?t|hasn'?t|no commit|not committed|not sure|n\/a|idk)\b/i;

function isWeak(answer: string): boolean {
  const trimmed = answer.trim();
  return trimmed.length < 12 || NEGATIVE_SIGNAL.test(trimmed);
}

export function fallbackAssessment(
  answers: Record<string, string>,
): ViabilityAssessment {
  const weakCount = VIABILITY_QUESTIONS.filter((q) =>
    isWeak(answers[q.id] ?? ""),
  ).length;

  const validationWeak = isWeak(answers.validation ?? "");
  const paymentWeak = isWeak(answers.payment ?? "");

  let verdict: ViabilityVerdict;
  if (weakCount >= 3) verdict = "high_risk";
  else if (validationWeak || paymentWeak) verdict = "needs_validation";
  else verdict = "promising";

  const summaries: Record<ViabilityVerdict, string> = {
    promising:
      "You've already validated demand and payment intent — the biggest risk now is execution speed, not the idea itself.",
    needs_validation:
      "The idea has potential, but customer validation or willingness to pay isn't proven yet. Talk to more real customers before building much further.",
    high_risk:
      "There isn't much evidence yet that customers want or will pay for this. That's normal at this stage — treat the next few weeks as pure validation.",
  };

  const checklist: string[] = [];
  if (validationWeak) {
    checklist.push(
      "Talk to 10 potential customers this week and ask what they currently do about this problem",
    );
  }
  checklist.push(
    "Write down your 3 closest competitors or workarounds and how you're different",
  );
  if (paymentWeak) {
    checklist.push(
      "Get at least 3 people to say a specific price they'd pay — not just \"I'd use this\"",
    );
  } else {
    checklist.push(
      "Turn your strongest verbal commitment into a signed letter of intent or pre-order",
    );
  }
  checklist.push(
    "Set your starting capital and monthly spend categories so your runway is accurate",
  );
  checklist.push(
    "Define the smallest version of your product you could ship in 2-4 weeks",
  );
  checklist.push(
    "Run your first simulation and revisit it weekly as real numbers come in",
  );

  return { verdict, summary: summaries[verdict], checklist };
}

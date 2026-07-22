"use client";

import { useActionState, useState } from "react";
import {
  type AssessmentState,
  submitAssessment,
} from "~/app/onboarding/assessment-action";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";
import { VIABILITY_QUESTIONS } from "~/lib/viability";

const initialState: AssessmentState = { status: "idle" };

export function AssessmentForm() {
  const [state, formAction, isPending] = useActionState(
    submitAssessment,
    initialState,
  );
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const current = VIABILITY_QUESTIONS[step];
  const isLast = step === VIABILITY_QUESTIONS.length - 1;
  const canContinue = (answers[current?.id ?? ""] ?? "").trim().length > 0;

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {VIABILITY_QUESTIONS.map((q) => (
        <input
          key={q.id}
          type="hidden"
          name={q.id}
          value={answers[q.id] ?? ""}
        />
      ))}

      <div className="flex items-center gap-1.5">
        {VIABILITY_QUESTIONS.map((q, i) => (
          <div
            key={q.id}
            className={cn(
              "h-1 flex-1 rounded-full",
              i <= step ? "bg-primary" : "bg-border",
            )}
          />
        ))}
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium text-muted-foreground">
          Question {step + 1} of {VIABILITY_QUESTIONS.length}
        </span>
        <label htmlFor="answer" className="font-medium text-foreground">
          {current?.question}
        </label>
        <textarea
          id="answer"
          rows={4}
          value={answers[current?.id ?? ""] ?? ""}
          onChange={(e) =>
            setAnswers((prev) => ({
              ...prev,
              [current?.id ?? ""]: e.target.value,
            }))
          }
          placeholder={current?.placeholder}
          className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>

      {state.status === "error" && (
        <p className="text-sm text-destructive">{state.message}</p>
      )}

      <div className="flex items-center justify-between">
        {step > 0 ? (
          <Button
            type="button"
            variant="outline"
            onClick={(e) => {
              e.preventDefault();
              setStep((s) => s - 1);
            }}
          >
            Back
          </Button>
        ) : (
          <span />
        )}
        {!isLast ? (
          <Button
            type="button"
            disabled={!canContinue}
            onClick={(e) => {
              e.preventDefault();
              setStep((s) => s + 1);
            }}
          >
            Next
          </Button>
        ) : (
          <Button type="submit" disabled={!canContinue || isPending}>
            {isPending ? "Assessing your idea…" : "Get my assessment"}
          </Button>
        )}
      </div>
    </form>
  );
}

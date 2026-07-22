"use client";

import { useActionState, useState } from "react";
import {
  createStartup,
  type OnboardingState,
} from "~/app/onboarding/onboarding-action";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { cn } from "~/lib/utils";

interface Category {
  id: string;
  name: string;
  monthlyAmount: string;
}

const STEPS = [
  { step: 1, label: "Idea" },
  { step: 2, label: "Budget" },
] as const;

const initialState: OnboardingState = { status: "idle" };

export function OnboardingForm() {
  const [state, formAction, isPending] = useActionState(
    createStartup,
    initialState,
  );
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [cashBalance, setCashBalance] = useState("");

  function addCategory() {
    setCategories((prev) => [
      ...prev,
      { id: crypto.randomUUID(), name: "", monthlyAmount: "" },
    ]);
  }

  function removeCategory(index: number) {
    setCategories((prev) => prev.filter((_, i) => i !== index));
  }

  function updateCategory(
    index: number,
    field: "name" | "monthlyAmount",
    value: string,
  ) {
    setCategories((prev) =>
      prev.map((c, i) => (i === index ? { ...c, [field]: value } : c)),
    );
  }

  const canContinueStep1 =
    name.trim().length > 0 && description.trim().length > 0;

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <input type="hidden" name="name" value={name} />
      <input type="hidden" name="description" value={description} />
      <input type="hidden" name="cashBalance" value={cashBalance || "0"} />
      <input
        type="hidden"
        name="categories"
        value={JSON.stringify(
          categories
            .filter((c) => c.name.trim())
            .map((c) => ({
              name: c.name,
              monthlyAmount: c.monthlyAmount || "0",
            })),
        )}
      />

      <div className="flex items-center gap-2">
        {STEPS.map(({ step: s, label }) => (
          <div key={s} className="flex flex-1 items-center gap-2">
            <div
              className={cn(
                "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                step > s
                  ? "bg-primary text-primary-foreground"
                  : step === s
                    ? "border-2 border-primary text-primary"
                    : "border border-border text-muted-foreground",
              )}
            >
              {step > s ? "✓" : s}
            </div>
            <span
              className={cn(
                "text-sm",
                step === s
                  ? "font-medium text-foreground"
                  : "text-muted-foreground",
              )}
            >
              {label}
            </span>
            {s < 2 && <div className="h-px flex-1 bg-border" />}
          </div>
        ))}
      </div>

      <div className={cn("flex flex-col gap-4", step !== 1 && "hidden")}>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="startupName">Startup name</Label>
          <Input
            id="startupName"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={120}
            placeholder="e.g. Crewstash"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="startupDescription">Describe your startup</Label>
          <textarea
            id="startupDescription"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={2000}
            rows={4}
            placeholder="Be specific about what your product does, who it serves, and how you expect to make money."
            className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      </div>

      <div className={cn("flex flex-col gap-4", step !== 2 && "hidden")}>
        <p className="rounded-md border border-primary/25 bg-primary/5 px-3 py-2.5 text-sm text-foreground">
          Now set how much capital you&apos;re investing and what you expect to
          spend or earn each month. Crewstash turns this into your runway — you
          can always change it later.
        </p>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="cashBalanceInput">How much are you investing?</Label>
          <Input
            id="cashBalanceInput"
            type="number"
            min={0}
            step="0.01"
            value={cashBalance}
            onChange={(e) => setCashBalance(e.target.value)}
            placeholder="e.g. 50000"
          />
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <Label>Planned monthly spend or revenue (optional)</Label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addCategory}
            >
              + Add category
            </Button>
          </div>
          {categories.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Add things like payroll, marketing, or expected revenue. You can
              skip this and add it later.
            </p>
          )}
          {categories.map((c, i) => (
            <div key={c.id} className="grid grid-cols-[2fr_1fr_auto] gap-2">
              <Input
                placeholder="e.g. Payroll"
                value={c.name}
                onChange={(e) => updateCategory(i, "name", e.target.value)}
              />
              <Input
                placeholder="$/month"
                type="number"
                min={0}
                value={c.monthlyAmount}
                onChange={(e) =>
                  updateCategory(i, "monthlyAmount", e.target.value)
                }
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => removeCategory(i)}
                aria-label="Remove category"
              >
                ×
              </Button>
            </div>
          ))}
        </div>
      </div>

      {state.status === "error" && (
        <p className="text-sm text-destructive">{state.message}</p>
      )}

      <div className="flex items-center justify-between">
        {step > 1 ? (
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
        {step < 2 ? (
          <Button
            type="button"
            disabled={!canContinueStep1}
            onClick={(e) => {
              e.preventDefault();
              setStep((s) => s + 1);
            }}
          >
            Continue
          </Button>
        ) : (
          <Button type="submit" disabled={isPending}>
            {isPending ? "Setting things up…" : "Create my startup"}
          </Button>
        )}
      </div>
    </form>
  );
}

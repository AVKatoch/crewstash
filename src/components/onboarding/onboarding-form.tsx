"use client";

import { useActionState, useState } from "react";
import {
  createStartup,
  type OnboardingState,
} from "~/app/onboarding/onboarding-action";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";

interface CustomGoal {
  id: string;
  title: string;
  unit: string;
  targetValue: string;
}

const initialState: OnboardingState = { status: "idle" };

export function OnboardingForm() {
  const [state, formAction, isPending] = useActionState(
    createStartup,
    initialState,
  );
  const [customGoals, setCustomGoals] = useState<CustomGoal[]>([]);

  function addGoal() {
    setCustomGoals((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        title: "",
        unit: "",
        targetValue: "",
      },
    ]);
  }

  function removeGoal(index: number) {
    setCustomGoals((prev) => prev.filter((_, i) => i !== index));
  }

  function updateGoal(index: number, field: keyof CustomGoal, value: string) {
    setCustomGoals((prev) =>
      prev.map((goal, i) => (i === index ? { ...goal, [field]: value } : goal)),
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <input
        type="hidden"
        name="customGoals"
        value={JSON.stringify(customGoals)}
      />

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="name">Startup name</Label>
        <Input
          id="name"
          name="name"
          required
          maxLength={120}
          placeholder="e.g. Crewstash"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="description">What are you building?</Label>
        <textarea
          id="description"
          name="description"
          required
          maxLength={2000}
          rows={3}
          placeholder="A sentence or two about the idea."
          className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="moneyGoal">Money goal ($)</Label>
          <Input
            id="moneyGoal"
            name="moneyGoal"
            type="number"
            min={1}
            step="0.01"
            required
            placeholder="10000"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="customerGoal">Customer goal</Label>
          <Input
            id="customerGoal"
            name="customerGoal"
            type="number"
            min={1}
            step="1"
            required
            placeholder="100"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="breadth">How broad is this?</Label>
        <select
          id="breadth"
          name="breadth"
          required
          defaultValue=""
          className="h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="" disabled>
            Select one
          </option>
          <option value="local">Local — one city or region</option>
          <option value="national">National — one country</option>
          <option value="global">Global — worldwide</option>
        </select>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <Label>Additional goals</Label>
          <Button type="button" variant="outline" size="sm" onClick={addGoal}>
            + Add goal
          </Button>
        </div>
        {customGoals.map((goal, i) => (
          <div
            key={goal.id}
            className="grid grid-cols-[2fr_1fr_1fr_auto] gap-2"
          >
            <Input
              placeholder="Goal (e.g. Newsletter subscribers)"
              value={goal.title}
              onChange={(e) => updateGoal(i, "title", e.target.value)}
            />
            <Input
              placeholder="Unit (e.g. subscribers)"
              value={goal.unit}
              onChange={(e) => updateGoal(i, "unit", e.target.value)}
            />
            <Input
              placeholder="Target"
              type="number"
              value={goal.targetValue}
              onChange={(e) => updateGoal(i, "targetValue", e.target.value)}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => removeGoal(i)}
              aria-label="Remove goal"
            >
              ×
            </Button>
          </div>
        ))}
      </div>

      {state.status === "error" && (
        <p className="text-sm text-destructive">{state.message}</p>
      )}

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? "Setting things up…" : "Create my startup"}
      </Button>
    </form>
  );
}

"use client";

import { useActionState } from "react";
import {
  type SettingsState,
  updateStartup,
} from "~/app/dashboard/settings/settings-action";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import type { Startup } from "~/lib/startup";

const initialState: SettingsState = { status: "idle" };

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const SCENARIO_MODES = [
  { value: "base", label: "Base case" },
  { value: "conservative", label: "Conservative" },
  { value: "growth", label: "Growth" },
] as const;

function Toggle({
  name,
  label,
  defaultChecked,
}: {
  name: string;
  label: string;
  defaultChecked: boolean;
}) {
  return (
    <label className="flex items-center justify-between gap-3 py-1.5">
      <span className="text-sm text-foreground">{label}</span>
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="size-4 accent-primary"
      />
    </label>
  );
}

export function SettingsForm({
  startup,
  userEmail,
  readOnly = false,
}: {
  startup: Startup;
  userEmail: string;
  readOnly?: boolean;
}) {
  const [state, formAction, isPending] = useActionState(
    updateStartup,
    initialState,
  );

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <fieldset disabled={readOnly} className="contents">
        <div className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5">
          <h2 className="font-semibold text-foreground">Company profile</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="name">Startup name</Label>
              <Input
                id="name"
                name="name"
                defaultValue={startup.name}
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="industry">Industry</Label>
              <Input
                id="industry"
                name="industry"
                defaultValue={startup.industry ?? ""}
                placeholder="e.g. B2B SaaS"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="fundingStage">Funding stage</Label>
              <Input
                id="fundingStage"
                name="fundingStage"
                defaultValue={startup.funding_stage ?? ""}
                placeholder="e.g. Seed"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="fiscalStartMonth">Fiscal start month</Label>
              <select
                id="fiscalStartMonth"
                name="fiscalStartMonth"
                defaultValue={startup.fiscal_start_month}
                className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {MONTHS.map((month, i) => (
                  <option key={month} value={i + 1}>
                    {month}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="description">Description</Label>
            <textarea
              id="description"
              name="description"
              defaultValue={startup.description}
              required
              rows={3}
              className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5">
          <div>
            <h2 className="font-semibold text-foreground">Starting capital</h2>
            <p className="text-sm text-muted-foreground">
              How much you&apos;re investing in this startup. This is what your
              runway is calculated from.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-muted-foreground">$</span>
            <Input
              id="cashBalance"
              name="cashBalance"
              type="number"
              min={0}
              step="0.01"
              defaultValue={startup.cash_balance}
              className="max-w-xs"
            />
          </div>
        </div>

        <div className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5">
          <h2 className="font-semibold text-foreground">
            Simulation preferences
          </h2>
          <div className="grid gap-1 sm:grid-cols-2 sm:gap-x-8">
            <Toggle
              name="includeContractorSpend"
              label="Include contractor spend"
              defaultChecked={startup.include_contractor_spend}
            />
            <Toggle
              name="includePlannedHires"
              label="Include planned hires"
              defaultChecked={startup.include_planned_hires}
            />
            <Toggle
              name="conservativeHiring"
              label="Use conservative hiring assumptions"
              defaultChecked={startup.conservative_hiring}
            />
            <Toggle
              name="notifyLowRunway"
              label="Notify me when runway drops below 6 months"
              defaultChecked={startup.notify_low_runway}
            />
            <Toggle
              name="notifyWeeklyDigest"
              label="Send me a weekly email digest"
              defaultChecked={startup.notify_weekly_digest}
            />
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-sm text-foreground">Scenario mode</span>
            <div className="inline-flex w-fit rounded-md border border-border p-1">
              {SCENARIO_MODES.map((mode) => (
                <label key={mode.value} className="cursor-pointer">
                  <input
                    type="radio"
                    name="scenarioMode"
                    value={mode.value}
                    defaultChecked={startup.scenario_mode === mode.value}
                    className="peer sr-only"
                  />
                  <span className="rounded-md px-3 py-1.5 text-sm text-muted-foreground peer-checked:bg-primary peer-checked:text-primary-foreground">
                    {mode.label}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1.5 rounded-lg border border-border bg-card p-5">
          <Label htmlFor="email">Account email</Label>
          <Input id="email" value={userEmail} disabled />
        </div>

        {state.status === "error" && (
          <p className="text-sm text-destructive">{state.message}</p>
        )}
        {state.status === "success" && (
          <p className="text-sm text-emerald-500">Saved.</p>
        )}
        {!readOnly && (
          <Button type="submit" disabled={isPending} className="self-start">
            {isPending ? "Saving…" : "Save changes"}
          </Button>
        )}
      </fieldset>
    </form>
  );
}

"use client";

import { useActionState, useState } from "react";
import {
  addAdjustment,
  createScenario,
  deleteScenario,
  removeAdjustment,
  type ScenarioActionState,
} from "~/app/dashboard/model/scenarios-action";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { cn } from "~/lib/utils";

interface Category {
  id: string;
  name: string;
  kind: "spend" | "revenue";
}

interface Adjustment {
  id: string;
  category_id: string;
  adjustment_type: "remove" | "percent" | "flat_delta";
  value: number;
}

interface ScenarioSummary {
  id: string;
  name: string;
  adjustments: Adjustment[];
  burn: number;
  runwayMonths: number | null;
  confidence: number;
  deltaMonths: number | null;
}

const initialState: ScenarioActionState = { status: "idle" };

function formatRunway(months: number | null) {
  return months == null ? "∞" : `${months.toFixed(1)} mo`;
}

function AdjustmentEditor({
  scenario,
  categories,
  readOnly,
}: {
  scenario: ScenarioSummary;
  categories: Category[];
  readOnly: boolean;
}) {
  const [state, formAction, isPending] = useActionState(
    addAdjustment,
    initialState,
  );

  return (
    <div className="flex flex-col gap-3 border-t border-border bg-muted/30 p-4">
      {scenario.adjustments.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No adjustments yet — add one below to see how it changes this
          scenario.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {scenario.adjustments.map((a) => {
            const category = categories.find((c) => c.id === a.category_id);
            const description =
              a.adjustment_type === "remove"
                ? `Remove ${category?.name ?? "category"}`
                : a.adjustment_type === "percent"
                  ? `${category?.name ?? "Category"} ${a.value >= 0 ? "+" : ""}${a.value}%`
                  : `${category?.name ?? "Category"} ${a.value >= 0 ? "+" : ""}$${a.value.toLocaleString()}/month`;
            return (
              <li
                key={a.id}
                className="flex items-center justify-between gap-2 text-sm"
              >
                <span className="text-foreground">{description}</span>
                {!readOnly && (
                  <form action={() => removeAdjustment(a.id)}>
                    <Button type="submit" size="sm" variant="ghost">
                      Remove
                    </Button>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {!readOnly && (
        <form
          action={formAction}
          className="flex flex-wrap items-end gap-2 pt-1"
        >
          <input type="hidden" name="scenarioId" value={scenario.id} />
          <select
            name="categoryId"
            required
            defaultValue=""
            className="h-9 rounded-md border border-input bg-background px-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="" disabled>
              Category
            </option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            name="adjustmentType"
            defaultValue="percent"
            className="h-9 rounded-md border border-input bg-background px-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="remove">Remove entirely</option>
            <option value="percent">Change by %</option>
            <option value="flat_delta">Change by $/month</option>
          </select>
          <Input
            name="value"
            type="number"
            step="0.01"
            placeholder="e.g. -20"
            className="h-9 w-28"
          />
          <Button type="submit" size="sm" disabled={isPending}>
            {isPending ? "Adding…" : "Add adjustment"}
          </Button>
        </form>
      )}
      {state.status === "error" && (
        <p className="text-sm text-destructive">{state.message}</p>
      )}
    </div>
  );
}

export function ScenarioManager({
  categories,
  scenarios,
  baseBurn,
  baseRunwayMonths,
  baseConfidence,
  readOnly = false,
}: {
  categories: Category[];
  scenarios: ScenarioSummary[];
  baseBurn: number;
  baseRunwayMonths: number | null;
  baseConfidence: number;
  readOnly?: boolean;
}) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [createState, createFormAction, isCreating] = useActionState(
    createScenario,
    initialState,
  );

  return (
    <div id="compare-scenarios" className="flex flex-col gap-4">
      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted-foreground">
              <th className="px-4 py-3 font-medium">Scenario</th>
              <th className="px-4 py-3 font-medium">Monthly burn</th>
              <th className="px-4 py-3 font-medium">Runway</th>
              <th className="px-4 py-3 font-medium">Confidence</th>
              <th className="px-4 py-3 font-medium">vs. base</th>
              <th className="px-4 py-3 font-medium" />
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-border">
              <td className="px-4 py-3 font-medium text-foreground">
                Base case
              </td>
              <td className="px-4 py-3 text-foreground">
                ${baseBurn.toLocaleString()}
              </td>
              <td className="px-4 py-3 text-foreground">
                {formatRunway(baseRunwayMonths)}
              </td>
              <td className="px-4 py-3 text-foreground">{baseConfidence}%</td>
              <td className="px-4 py-3 text-muted-foreground">—</td>
              <td className="px-4 py-3" />
            </tr>
            {scenarios.map((s) => (
              <tr key={s.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedId(expandedId === s.id ? null : s.id)
                    }
                    className="font-medium text-foreground underline-offset-2 hover:underline"
                  >
                    {s.name}
                  </button>
                </td>
                <td className="px-4 py-3 text-foreground">
                  ${s.burn.toLocaleString()}
                </td>
                <td className="px-4 py-3 text-foreground">
                  {formatRunway(s.runwayMonths)}
                </td>
                <td className="px-4 py-3 text-foreground">{s.confidence}%</td>
                <td
                  className={cn(
                    "px-4 py-3 font-medium",
                    s.deltaMonths == null
                      ? "text-muted-foreground"
                      : s.deltaMonths >= 0
                        ? "text-emerald-500"
                        : "text-red-500",
                  )}
                >
                  {s.deltaMonths == null
                    ? "—"
                    : `${s.deltaMonths >= 0 ? "+" : ""}${s.deltaMonths.toFixed(1)} mo`}
                </td>
                <td className="px-4 py-3">
                  {!readOnly && (
                    <form action={() => deleteScenario(s.id)}>
                      <Button type="submit" size="sm" variant="ghost">
                        Delete
                      </Button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
            {scenarios.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-6 text-center text-muted-foreground"
                >
                  No saved scenarios yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        {expandedId &&
          (() => {
            const scenario = scenarios.find((s) => s.id === expandedId);
            return scenario ? (
              <AdjustmentEditor
                scenario={scenario}
                categories={categories}
                readOnly={readOnly}
              />
            ) : null;
          })()}
      </div>

      {!readOnly && (
        <form
          action={createFormAction}
          className="flex flex-wrap items-end gap-2"
        >
          <Input
            name="name"
            placeholder="e.g. Hiring freeze"
            required
            className="max-w-xs"
          />
          <Button type="submit" disabled={isCreating}>
            {isCreating ? "Creating…" : "+ New scenario"}
          </Button>
          {createState.status === "error" && (
            <p className="text-sm text-destructive">{createState.message}</p>
          )}
        </form>
      )}
    </div>
  );
}

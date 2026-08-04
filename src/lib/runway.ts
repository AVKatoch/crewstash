export interface SpendCategory {
  id: string;
  name: string;
  monthly_amount: number;
  position: number;
  kind: "spend" | "revenue";
}

export interface ScenarioAdjustment {
  id: string;
  category_id: string;
  adjustment_type: "remove" | "percent" | "flat_delta";
  value: number;
}

export interface ForecastPoint {
  month: string;
  base: number;
  conservative: number;
  growth: number;
}

export interface ScenarioInsight {
  label: string;
  deltaMonths: number;
}

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

// Net burn: total spend minus total revenue. Negative means cash is growing
// (computeRunwayMonths treats that the same as zero burn — infinite runway).
export function computeBurn(categories: SpendCategory[]): number {
  return categories.reduce(
    (sum, c) =>
      sum + (c.kind === "revenue" ? -c.monthly_amount : c.monthly_amount),
    0,
  );
}

// Applies saved scenario adjustments (remove / percent / flat dollar change)
// on top of the base categories, returning an adjusted list that can be fed
// straight back into computeBurn / computeRunwayMonths / computeConfidence.
export function applyScenarioAdjustments(
  categories: SpendCategory[],
  adjustments: ScenarioAdjustment[],
): SpendCategory[] {
  const byCategory = new Map<string, ScenarioAdjustment[]>();
  for (const adj of adjustments) {
    const list = byCategory.get(adj.category_id) ?? [];
    list.push(adj);
    byCategory.set(adj.category_id, list);
  }

  return categories
    .filter(
      (c) => !byCategory.get(c.id)?.some((a) => a.adjustment_type === "remove"),
    )
    .map((c) => {
      let amount = c.monthly_amount;
      for (const adj of byCategory.get(c.id) ?? []) {
        if (adj.adjustment_type === "percent") amount *= 1 + adj.value / 100;
        if (adj.adjustment_type === "flat_delta") amount += adj.value;
      }
      return { ...c, monthly_amount: Math.max(0, amount) };
    });
}

export function computeRunwayMonths(
  cashBalance: number,
  burn: number,
): number | null {
  if (burn <= 0) return null;
  return cashBalance / burn;
}

export function computeConfidence(
  categories: SpendCategory[],
  cashBalance: number,
): number {
  let score = 45;
  if (cashBalance > 0) score += 20;
  score += Math.min(categories.length, 5) * 6;
  return Math.min(96, score);
}

export function buildForecast(
  cashBalance: number,
  burn: number,
  months = 6,
): ForecastPoint[] {
  const conservativeBurn = burn * 1.2;
  const growthBurn = burn * 0.6;
  const startMonth = new Date().getMonth();

  const forecast: ForecastPoint[] = [];
  let base = cashBalance;
  let conservative = cashBalance;
  let growth = cashBalance;

  for (let i = 0; i < months; i++) {
    forecast.push({
      month: MONTH_LABELS[(startMonth + i) % 12] ?? "",
      base: Math.max(0, Math.round(base)),
      conservative: Math.max(0, Math.round(conservative)),
      growth: Math.max(0, Math.round(growth)),
    });
    base -= burn;
    conservative -= conservativeBurn;
    growth -= growthBurn;
  }

  return forecast;
}

/** Single-line cash trajectory at one flat burn rate — used to plot a
 * saved scenario's own projection, as opposed to buildForecast's fixed
 * base/conservative/growth spread around the current burn rate. */
export function buildFlatForecast(
  cashBalance: number,
  burn: number,
  months = 6,
): { month: string; value: number }[] {
  const startMonth = new Date().getMonth();
  const points: { month: string; value: number }[] = [];
  let value = cashBalance;

  for (let i = 0; i < months; i++) {
    points.push({
      month: MONTH_LABELS[(startMonth + i) % 12] ?? "",
      value: Math.max(0, Math.round(value)),
    });
    value -= burn;
  }

  return points;
}

export function computeScenarioInsights(
  categories: SpendCategory[],
  cashBalance: number,
  burn: number,
): ScenarioInsight[] {
  const baseRunway = computeRunwayMonths(cashBalance, burn);
  if (baseRunway == null) return [];

  const insights: ScenarioInsight[] = [];
  const spend = categories.filter((c) => c.kind === "spend");

  const hiring = spend.find((c) => /hir|payroll|employee|salar/i.test(c.name));
  if (hiring) {
    const newRunway =
      computeRunwayMonths(cashBalance, burn - hiring.monthly_amount) ??
      baseRunway;
    insights.push({
      label: "Hiring freeze",
      deltaMonths: newRunway - baseRunway,
    });
  }

  const marketing = spend.find((c) => /market|\bads?\b/i.test(c.name));
  if (marketing) {
    const cut = marketing.monthly_amount * 0.2;
    const newRunway =
      computeRunwayMonths(cashBalance, burn - cut) ?? baseRunway;
    insights.push({
      label: "Reduce paid marketing 20%",
      deltaMonths: newRunway - baseRunway,
    });
  }

  const avgEngineerCost = 8000;
  const newRunwayWithHire =
    computeRunwayMonths(cashBalance, burn + avgEngineerCost) ?? baseRunway;
  insights.push({
    label: "Add one engineer",
    deltaMonths: newRunwayWithHire - baseRunway,
  });

  return insights;
}

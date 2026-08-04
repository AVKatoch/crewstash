import { describe, expect, it } from "vitest";
import {
  applyScenarioAdjustments,
  buildFlatForecast,
  buildForecast,
  computeBurn,
  computeConfidence,
  computeRunwayMonths,
  computeScenarioInsights,
  type SpendCategory,
} from "./runway";

function category(overrides: Partial<SpendCategory> = {}): SpendCategory {
  return {
    id: "cat-1",
    name: "Salaries",
    monthly_amount: 1000,
    position: 0,
    kind: "spend",
    ...overrides,
  };
}

describe("computeBurn", () => {
  it("sums spend categories", () => {
    const burn = computeBurn([
      category({ monthly_amount: 5000 }),
      category({ id: "cat-2", monthly_amount: 3000 }),
    ]);
    expect(burn).toBe(8000);
  });

  it("subtracts revenue categories from burn", () => {
    const burn = computeBurn([
      category({ monthly_amount: 5000 }),
      category({ id: "cat-2", kind: "revenue", monthly_amount: 2000 }),
    ]);
    expect(burn).toBe(3000);
  });

  it("goes negative when revenue exceeds spend", () => {
    const burn = computeBurn([
      category({ monthly_amount: 1000 }),
      category({ id: "cat-2", kind: "revenue", monthly_amount: 5000 }),
    ]);
    expect(burn).toBe(-4000);
  });

  it("returns 0 for an empty category list", () => {
    expect(computeBurn([])).toBe(0);
  });
});

describe("computeRunwayMonths", () => {
  it("divides cash by burn", () => {
    expect(computeRunwayMonths(50_000, 5000)).toBe(10);
  });

  it("returns null when burn is zero (infinite runway)", () => {
    expect(computeRunwayMonths(50_000, 0)).toBeNull();
  });

  it("returns null when burn is negative (cash is growing)", () => {
    expect(computeRunwayMonths(50_000, -2000)).toBeNull();
  });

  it("returns 0 when there's no cash left, regardless of burn", () => {
    expect(computeRunwayMonths(0, 5000)).toBe(0);
  });
});

describe("computeConfidence", () => {
  it("tops out at 95 with 5+ categories and positive cash", () => {
    const categories = Array.from({ length: 10 }, (_, i) =>
      category({ id: `cat-${i}` }),
    );
    expect(computeConfidence(categories, 100_000)).toBe(95);
  });

  it("scores lower with no categories and no cash", () => {
    expect(computeConfidence([], 0)).toBe(45);
  });

  it("only credits up to 5 categories toward the score", () => {
    const fiveCategories = Array.from({ length: 5 }, (_, i) =>
      category({ id: `cat-${i}` }),
    );
    const tenCategories = Array.from({ length: 10 }, (_, i) =>
      category({ id: `cat-${i}` }),
    );
    expect(computeConfidence(fiveCategories, 0)).toBe(
      computeConfidence(tenCategories, 0),
    );
  });
});

describe("applyScenarioAdjustments", () => {
  it("removes a category with a 'remove' adjustment", () => {
    const categories = [category({ id: "cat-1" }), category({ id: "cat-2" })];
    const result = applyScenarioAdjustments(categories, [
      {
        id: "adj-1",
        category_id: "cat-1",
        adjustment_type: "remove",
        value: 0,
      },
    ]);
    expect(result.map((c) => c.id)).toEqual(["cat-2"]);
  });

  it("applies a percent adjustment", () => {
    const categories = [category({ id: "cat-1", monthly_amount: 1000 })];
    const result = applyScenarioAdjustments(categories, [
      {
        id: "adj-1",
        category_id: "cat-1",
        adjustment_type: "percent",
        value: -20,
      },
    ]);
    expect(result[0]?.monthly_amount).toBe(800);
  });

  it("applies a flat_delta adjustment", () => {
    const categories = [category({ id: "cat-1", monthly_amount: 1000 })];
    const result = applyScenarioAdjustments(categories, [
      {
        id: "adj-1",
        category_id: "cat-1",
        adjustment_type: "flat_delta",
        value: -300,
      },
    ]);
    expect(result[0]?.monthly_amount).toBe(700);
  });

  it("never lets an adjustment push a category below zero", () => {
    const categories = [category({ id: "cat-1", monthly_amount: 100 })];
    const result = applyScenarioAdjustments(categories, [
      {
        id: "adj-1",
        category_id: "cat-1",
        adjustment_type: "flat_delta",
        value: -500,
      },
    ]);
    expect(result[0]?.monthly_amount).toBe(0);
  });

  it("leaves categories with no matching adjustment untouched", () => {
    const categories = [category({ id: "cat-1", monthly_amount: 1000 })];
    expect(applyScenarioAdjustments(categories, [])).toEqual(categories);
  });
});

describe("buildForecast", () => {
  it("returns the requested number of months", () => {
    expect(buildForecast(10_000, 1000, 4)).toHaveLength(4);
  });

  it("never lets a forecast point go below zero", () => {
    const forecast = buildForecast(1000, 5000, 3);
    for (const point of forecast) {
      expect(point.base).toBeGreaterThanOrEqual(0);
      expect(point.conservative).toBeGreaterThanOrEqual(0);
      expect(point.growth).toBeGreaterThanOrEqual(0);
    }
  });

  it("conservative burns down faster than the base case", () => {
    const forecast = buildForecast(100_000, 5000, 6);
    const last = forecast.at(-1);
    expect(last).toBeDefined();
    if (last) {
      expect(last.conservative).toBeLessThanOrEqual(last.base);
    }
  });
});

describe("buildFlatForecast", () => {
  it("returns the requested number of months", () => {
    expect(buildFlatForecast(10_000, 1000, 4)).toHaveLength(4);
  });

  it("declines by exactly the burn rate each month", () => {
    const points = buildFlatForecast(10_000, 1000, 3);
    expect(points.map((p) => p.value)).toEqual([10_000, 9_000, 8_000]);
  });

  it("never goes below zero", () => {
    const points = buildFlatForecast(1_000, 5_000, 3);
    for (const point of points) {
      expect(point.value).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("computeScenarioInsights", () => {
  it("returns no insights when runway is already infinite", () => {
    expect(computeScenarioInsights([], 50_000, 0)).toEqual([]);
  });

  it("always includes an 'Add one engineer' insight when burn is positive", () => {
    const insights = computeScenarioInsights([], 50_000, 5000);
    expect(insights.some((i) => i.label === "Add one engineer")).toBe(true);
  });

  it("suggests a hiring freeze when a payroll-like category exists", () => {
    const categories = [category({ name: "Payroll", monthly_amount: 4000 })];
    const insights = computeScenarioInsights(categories, 50_000, 5000);
    expect(insights.some((i) => i.label === "Hiring freeze")).toBe(true);
  });
});

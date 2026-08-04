import { cache } from "react";
import {
  applyScenarioAdjustments,
  buildFlatForecast,
  buildForecast,
  computeBurn,
  computeConfidence,
  computeRunwayMonths,
  computeScenarioInsights,
} from "~/lib/runway";
import type { Startup } from "~/lib/startup";
import { createClient } from "~/lib/supabase/server";

export const getDashboardData = cache(
  async (startup: Pick<Startup, "id" | "cash_balance">) => {
    const supabase = await createClient();
    const [
      { data: categories },
      { data: activity },
      { data: snapshots },
      { data: scenarioRows },
      { data: checklist },
    ] = await Promise.all([
      supabase
        .from("spend_categories")
        .select("*")
        .eq("startup_id", startup.id)
        .order("position"),
      supabase
        .from("activity_log")
        .select("*")
        .eq("startup_id", startup.id)
        .order("created_at", { ascending: false })
        .limit(10),
      supabase
        .from("cash_snapshots")
        .select("*")
        .eq("startup_id", startup.id)
        .order("created_at"),
      supabase
        .from("scenarios")
        .select("*")
        .eq("startup_id", startup.id)
        .order("created_at"),
      supabase
        .from("checklist_items")
        .select("*")
        .eq("startup_id", startup.id)
        .order("position"),
    ]);

    const categoryRows = categories ?? [];
    const burn = computeBurn(categoryRows);
    const runwayMonths = computeRunwayMonths(startup.cash_balance, burn);
    const confidence = computeConfidence(categoryRows, startup.cash_balance);
    const forecast = buildForecast(startup.cash_balance, burn);
    const insights = computeScenarioInsights(
      categoryRows,
      startup.cash_balance,
      burn,
    );

    const scenarios = scenarioRows ?? [];
    const { data: allAdjustments } = scenarios.length
      ? await supabase
          .from("scenario_adjustments")
          .select("*")
          .in(
            "scenario_id",
            scenarios.map((s) => s.id),
          )
      : { data: [] };

    const scenarioSummaries = scenarios.map((scenario) => {
      const adjustments = (allAdjustments ?? []).filter(
        (a) => a.scenario_id === scenario.id,
      );
      const adjustedCategories = applyScenarioAdjustments(
        categoryRows,
        adjustments,
      );
      const scenarioBurn = computeBurn(adjustedCategories);
      const scenarioRunway = computeRunwayMonths(
        startup.cash_balance,
        scenarioBurn,
      );
      const scenarioConfidence = computeConfidence(
        adjustedCategories,
        startup.cash_balance,
      );
      return {
        id: scenario.id,
        name: scenario.name,
        adjustments,
        burn: scenarioBurn,
        runwayMonths: scenarioRunway,
        confidence: scenarioConfidence,
        deltaMonths:
          runwayMonths == null || scenarioRunway == null
            ? null
            : scenarioRunway - runwayMonths,
        forecast: buildFlatForecast(startup.cash_balance, scenarioBurn),
      };
    });

    return {
      categories: categoryRows,
      activity: activity ?? [],
      snapshots: snapshots ?? [],
      scenarios: scenarioSummaries,
      checklist: checklist ?? [],
      burn,
      runwayMonths,
      confidence,
      forecast,
      insights,
    };
  },
);

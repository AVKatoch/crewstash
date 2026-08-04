"use client";

import Link from "next/link";
import { Button } from "~/components/ui/button";
import { buildInvestorReportHtml } from "~/lib/investor-report";

interface Category {
  name: string;
  monthly_amount: number;
  kind: "spend" | "revenue";
}

interface ScenarioRow {
  name: string;
  burn: number;
  runwayMonths: number | null;
  confidence: number;
  deltaMonths: number | null;
}

export function InvestorExportButton({
  isPro,
  startupName,
  cashBalance,
  burn,
  runwayMonths,
  confidence,
  categories,
  scenarios,
}: {
  isPro: boolean;
  startupName: string;
  cashBalance: number;
  burn: number;
  runwayMonths: number | null;
  confidence: number;
  categories: Category[];
  scenarios: ScenarioRow[];
}) {
  if (!isPro) {
    return (
      <Button asChild variant="outline">
        <Link href="/dashboard/advanced">Investor-ready export (Pro)</Link>
      </Button>
    );
  }

  function handleExport() {
    const html = buildInvestorReportHtml({
      startupName,
      cashBalance,
      burn,
      runwayMonths,
      confidence,
      categories,
      scenarios,
    });
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 250);
  }

  return (
    <Button type="button" variant="outline" onClick={handleExport}>
      Export investor report
    </Button>
  );
}

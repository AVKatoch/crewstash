"use client";

import { Button } from "~/components/ui/button";

interface Category {
  name: string;
  monthly_amount: number;
  kind: "spend" | "revenue";
}

export function ExportModelButton({
  startupName,
  cashBalance,
  burn,
  runwayMonths,
  confidence,
  categories,
}: {
  startupName: string;
  cashBalance: number;
  burn: number;
  runwayMonths: number | null;
  confidence: number;
  categories: Category[];
}) {
  function handleExport() {
    const lines = [
      `${startupName} — Crewstash model summary`,
      `Generated: ${new Date().toLocaleString()}`,
      "",
      `Current cash: $${cashBalance.toLocaleString()}`,
      `Monthly net burn: $${burn.toLocaleString()}`,
      `Projected runway: ${runwayMonths == null ? "infinite (cash growing)" : `${runwayMonths.toFixed(1)} months`}`,
      `Model confidence: ${confidence}%`,
      "",
      "Spend categories:",
      ...categories
        .filter((c) => c.kind === "spend")
        .map(
          (c) => `  - ${c.name}: $${c.monthly_amount.toLocaleString()}/month`,
        ),
      "",
      "Revenue sources:",
      ...categories
        .filter((c) => c.kind === "revenue")
        .map(
          (c) => `  - ${c.name}: $${c.monthly_amount.toLocaleString()}/month`,
        ),
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${startupName.replace(/\s+/g, "-").toLowerCase()}-model-summary.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Button type="button" variant="outline" onClick={handleExport}>
      Export model summary
    </Button>
  );
}

interface Category {
  id: string;
  name: string;
  monthly_amount: number;
  kind: "spend" | "revenue";
}

export function ScenarioTable({
  categories,
  burn,
}: {
  categories: Category[];
  burn: number;
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs text-muted-foreground">
            <th className="px-4 py-3 font-medium">Category</th>
            <th className="px-4 py-3 font-medium">Current assumption</th>
            <th className="px-4 py-3 font-medium">Impact</th>
          </tr>
        </thead>
        <tbody>
          {categories.map((c) => (
            <tr key={c.id} className="border-b border-border last:border-0">
              <td className="px-4 py-3 text-foreground">
                {c.name}
                {c.kind === "revenue" && (
                  <span className="ml-2 rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-xs text-emerald-500">
                    revenue
                  </span>
                )}
              </td>
              <td className="px-4 py-3 text-foreground">
                ${c.monthly_amount.toLocaleString()}/month
              </td>
              <td className="px-4 py-3 text-muted-foreground">
                {burn > 0
                  ? c.kind === "revenue"
                    ? `Offsets ${Math.round((c.monthly_amount / burn) * 100)}% of burn`
                    : `Drives ${Math.round((c.monthly_amount / burn) * 100)}% of burn`
                  : "—"}
              </td>
            </tr>
          ))}
          {categories.length === 0 && (
            <tr>
              <td
                colSpan={3}
                className="px-4 py-6 text-center text-muted-foreground"
              >
                No categories yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

import Link from "next/link";
import { StatCard } from "~/components/dashboard/stat-card";
import { createClient } from "~/lib/supabase/server";

export default async function AdminPage() {
  const supabase = await createClient();
  const [{ data: startups }, { data: featureRequests }] = await Promise.all([
    supabase
      .from("startups")
      .select("id, name, industry, cash_balance, viability_verdict, created_at")
      .order("created_at", { ascending: false }),
    supabase
      .from("feature_requests")
      .select("id, user_email, startup_name, message, created_at")
      .order("created_at", { ascending: false }),
  ]);

  const rows = startups ?? [];
  const requests = featureRequests ?? [];
  const totalFounders = rows.length;
  const totalCapital = rows.reduce((sum, s) => sum + s.cash_balance, 0);
  const avgCapital = totalFounders > 0 ? totalCapital / totalFounders : 0;
  const assessed = rows.filter((s) => s.viability_verdict != null).length;

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Admin
          </h1>
          <p className="text-sm text-muted-foreground">
            Internal view of every founder using Crewstash. Not visible to
            regular users.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="text-sm text-muted-foreground underline underline-offset-2 hover:text-foreground"
        >
          Back to dashboard
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Total founders" value={String(totalFounders)} />
        <StatCard
          label="Total capital tracked"
          value={`$${totalCapital.toLocaleString()}`}
        />
        <StatCard
          label="Avg. starting capital"
          value={`$${Math.round(avgCapital).toLocaleString()}`}
        />
        <StatCard label="Completed assessment" value={String(assessed)} />
      </div>

      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-muted/40 text-muted-foreground">
            <tr>
              <th className="px-4 py-2.5 font-medium">Startup</th>
              <th className="px-4 py-2.5 font-medium">Industry</th>
              <th className="px-4 py-2.5 font-medium">Starting capital</th>
              <th className="px-4 py-2.5 font-medium">Verdict</th>
              <th className="px-4 py-2.5 font-medium">Signed up</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.id} className="border-b border-border last:border-0">
                <td className="px-4 py-2.5 text-foreground">{s.name}</td>
                <td className="px-4 py-2.5 text-muted-foreground">
                  {s.industry ?? "—"}
                </td>
                <td className="px-4 py-2.5 text-foreground">
                  ${s.cash_balance.toLocaleString()}
                </td>
                <td className="px-4 py-2.5 text-muted-foreground">
                  {s.viability_verdict ?? "—"}
                </td>
                <td className="px-4 py-2.5 text-muted-foreground">
                  {new Date(s.created_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-6 text-center text-muted-foreground"
                >
                  No startups yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div>
        <h2 className="mb-3 font-semibold text-foreground">
          Feature requests ({requests.length})
        </h2>
        <div className="flex flex-col gap-3">
          {requests.map((r) => (
            <div
              key={r.id}
              className="rounded-lg border border-border bg-card p-4"
            >
              <p className="whitespace-pre-wrap text-sm text-foreground">
                {r.message}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                {r.user_email}
                {r.startup_name ? ` — ${r.startup_name}` : ""} ·{" "}
                {new Date(r.created_at).toLocaleString()}
              </p>
            </div>
          ))}
          {requests.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No feature requests yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

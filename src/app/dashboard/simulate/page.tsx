import { SimulateWidget } from "~/components/dashboard/simulate-widget";
import { getDashboardData } from "~/lib/dashboard-data";
import { getAccessibleStartup } from "~/lib/startup";
import { getUser } from "~/lib/supabase/auth";

export default async function SimulatePage() {
  const user = await getUser();
  if (!user) return null;
  const access = await getAccessibleStartup(user.id, user.email);
  if (!access) return null;
  const { startup, role } = access;

  const { categories } = await getDashboardData(startup);

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Run Simulation
        </h1>
        <p className="text-sm text-muted-foreground">
          Drag the slider to see how much runway {startup.name} gets at
          different investment amounts, based on your real spend and revenue
          categories.
        </p>
      </div>

      <SimulateWidget
        startingCashBalance={startup.cash_balance}
        categories={categories.map((c) => ({
          id: c.id,
          name: c.name,
          monthly_amount: c.monthly_amount,
          position: c.position,
          kind: c.kind,
        }))}
        canCommit={role !== "viewer"}
      />
    </div>
  );
}

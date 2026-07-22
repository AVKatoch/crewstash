import { CategoriesList } from "~/components/dashboard/categories-list";
import { StatCard } from "~/components/dashboard/stat-card";
import { getDashboardData } from "~/lib/dashboard-data";
import { getAccessibleStartup } from "~/lib/startup";
import { getUser } from "~/lib/supabase/auth";

export default async function CategoriesPage() {
  const user = await getUser();
  if (!user) return null;
  const access = await getAccessibleStartup(user.id, user.email);
  if (!access) return null;
  const { startup, role } = access;

  const { categories, burn } = await getDashboardData(startup);
  const spend = categories.filter((c) => c.kind === "spend");
  const revenue = categories.filter((c) => c.kind === "revenue");
  const readOnly = role === "viewer";

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Categories
        </h1>
        <p className="text-sm text-muted-foreground">
          Planned monthly spend and revenue that drive your net burn rate and
          runway.
        </p>
      </div>

      <StatCard
        label="Net monthly burn"
        value={`$${burn.toLocaleString()}/month`}
        hint={burn <= 0 ? "Cash is growing" : undefined}
      />

      <div>
        <h2 className="mb-3 font-semibold text-foreground">Spend categories</h2>
        <CategoriesList categories={spend} kind="spend" readOnly={readOnly} />
      </div>

      <div>
        <h2 className="mb-3 font-semibold text-foreground">Revenue sources</h2>
        <CategoriesList
          categories={revenue}
          kind="revenue"
          readOnly={readOnly}
        />
      </div>
    </div>
  );
}

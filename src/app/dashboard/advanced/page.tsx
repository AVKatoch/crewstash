import { redirect } from "next/navigation";
import {
  confirmCheckout,
  startCheckout,
} from "~/app/dashboard/advanced/upgrade-action";
import { MarketResearch } from "~/components/dashboard/market-research";
import { Button } from "~/components/ui/button";
import { getSubscription, isPro } from "~/lib/subscription";
import { getUser } from "~/lib/supabase/auth";

const PRO_FEATURES = [
  "Multi-scenario forecasting",
  "Investor-ready exports",
  "AI market research with live web search",
];

export default async function AdvancedFeaturesPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string; session_id?: string }>;
}) {
  const user = await getUser();
  if (!user) return null;

  const params = await searchParams;
  if (params.checkout === "success" && params.session_id) {
    await confirmCheckout(params.session_id);
    redirect("/dashboard/advanced");
  }

  const subscription = await getSubscription(user.id);

  if (isPro(subscription)) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            You&apos;re on Crewstash Pro
          </h1>
          <p className="max-w-sm text-sm text-muted-foreground">
            Every advanced feature is unlocked. Manage or cancel your plan
            anytime from Settings.
          </p>
        </div>
        <ul className="flex flex-col gap-1.5 text-sm text-foreground">
          {PRO_FEATURES.map((f) => (
            <li key={f} className="flex items-center gap-2">
              <span className="text-emerald-500">✓</span>
              {f}
            </li>
          ))}
        </ul>
        <MarketResearch />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          For premium members only
        </h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          Advanced features like multi-scenario forecasting, investor-ready
          exports, and AI market research with live web search are available on
          Crewstash Pro — $12/month.
        </p>
      </div>
      {params.checkout === "cancel" && (
        <p className="text-xs text-muted-foreground">Checkout canceled.</p>
      )}
      {params.checkout === "unavailable" && (
        <p className="text-xs text-destructive">
          Billing isn&apos;t configured yet.
        </p>
      )}
      <form action={startCheckout}>
        <Button type="submit">Upgrade to Pro</Button>
      </form>
    </div>
  );
}

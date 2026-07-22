// Thin wrapper around OpenNext's generated worker so we can add a
// `scheduled` handler for the weekly-digest Cron Trigger. Lives outside
// `.open-next/` (which is regenerated on every build) and is what
// wrangler.jsonc's `main` points to instead of `.open-next/worker.js`.
export * from "../.open-next/worker.js";

import openNextHandler from "../.open-next/worker.js";

export default {
  ...openNextHandler,
  async scheduled(_event, env) {
    const res = await fetch("https://trycrewstash.com/api/cron/weekly-digest", {
      method: "POST",
      headers: { "x-cron-secret": env.CRON_SECRET ?? "" },
    });
    if (!res.ok) {
      console.error("weekly digest cron failed", res.status, await res.text());
    }
  },
};

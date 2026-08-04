#!/usr/bin/env node
// Fails loudly if any local migration under supabase/migrations/ hasn't been
// applied to the linked remote database. This exists because three
// migrations once sat committed-but-unapplied in production for days,
// silently, while app code shipped assuming schema that didn't exist yet.
// Run automatically before `pnpm cf:deploy` (see package.json's
// `precf:deploy` script) so that gap can't happen again unnoticed.

import { execSync } from "node:child_process";

function run(cmd) {
  return execSync(cmd, { encoding: "utf8" });
}

let output;
try {
  output = run("npx supabase migration list");
} catch (err) {
  console.error("Could not run `supabase migration list`:");
  console.error(err.stdout || err.message);
  process.exit(1);
}

const jsonLine = output
  .split("\n")
  .find((line) => line.trim().startsWith('{"migrations"'));

if (!jsonLine) {
  console.error(
    "Could not parse `supabase migration list` output — expected a JSON line " +
      'starting with {"migrations":...}. Raw output:\n' +
      output,
  );
  process.exit(1);
}

const { migrations } = JSON.parse(jsonLine);
const pending = migrations.filter((m) => m.local && !m.remote);

if (pending.length > 0) {
  console.error(
    `\n✖ ${pending.length} migration(s) are committed locally but NOT applied to the remote database:\n`,
  );
  for (const m of pending) {
    console.error(`  - ${m.local}`);
  }
  console.error(
    "\nRun `npx supabase db push` (after reviewing with --dry-run) before deploying app code " +
      "that depends on this schema. Refusing to deploy.\n",
  );
  process.exit(1);
}

console.log(
  `✔ All ${migrations.length} migrations are applied to the remote database.`,
);

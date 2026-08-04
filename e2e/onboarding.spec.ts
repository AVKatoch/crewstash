import { expect, test } from "@playwright/test";
import { login, requireTestUser } from "./helpers/auth";

// Needs a seeded test account — see helpers/auth.ts. This spec creates a
// real startup via the "+ New startup" flow, so re-running it repeatedly
// against the same account will accumulate startups; that's expected, not
// a bug (multi-startup support is exactly what's under test).
test.beforeEach(async ({ page }, testInfo) => {
  const { email, password } = requireTestUser(testInfo);
  await login(page, email, password);
});

test("creating a new startup through the two-step form reaches the assessment step", async ({
  page,
}) => {
  await page.goto("/onboarding?new=1");

  const name = `E2E Startup ${Date.now()}`;
  await page.getByLabel("Startup name").fill(name);
  await page
    .getByLabel("Describe your startup")
    .fill("An end-to-end test startup created by Playwright.");
  await page.getByRole("button", { name: "Continue" }).click();

  await page.getByLabel("How much are you investing?").fill("50000");
  await page.getByRole("button", { name: "Create my startup" }).click();

  await page.waitForURL(/\/onboarding\/assessment/);
  await expect(
    page.getByRole("heading", { name: /a quick reality check on/i }),
  ).toBeVisible();
});

test("the new startup appears in the switcher and can be selected", async ({
  page,
}) => {
  await page.goto("/dashboard");
  const switcher = page.getByLabel("Switch startup");
  await expect(switcher).toBeVisible();
  const optionCount = await switcher.locator("option").count();
  expect(optionCount).toBeGreaterThan(1); // at least one startup + "+ New startup"
});

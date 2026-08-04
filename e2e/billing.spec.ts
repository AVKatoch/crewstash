import { expect, test } from "@playwright/test";
import { login, requireTestUser } from "./helpers/auth";

// Needs a seeded test account on the FREE tier — see helpers/auth.ts.
// Doesn't complete a real Stripe payment; only verifies the free-tier
// paywall gates render correctly and that "Upgrade to Pro" actually
// initiates checkout instead of silently doing nothing.
test.beforeEach(async ({ page }, testInfo) => {
  const { email, password } = requireTestUser(testInfo);
  await login(page, email, password);
});

test("Advanced Features page shows the Pro paywall for a free account", async ({
  page,
}) => {
  await page.goto("/dashboard/advanced");
  await expect(
    page.getByRole("heading", { name: "For premium members only" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Upgrade to Pro" }),
  ).toBeVisible();
});

test("multi-scenario forecast is gated behind Pro on the free tier", async ({
  page,
}) => {
  await page.goto("/dashboard/model");
  await expect(page.getByText(/available on crewstash pro/i)).toBeVisible();
});

test("market research is gated behind Pro on the free tier", async ({
  page,
}) => {
  await page.goto("/dashboard/advanced");
  await expect(
    page.getByText(
      /market research with live web search is a crewstash pro feature/i,
    ),
  ).toBeVisible();
});

test("clicking Upgrade to Pro redirects to Stripe checkout", async ({
  page,
}) => {
  await page.goto("/dashboard/advanced");
  await page.getByRole("button", { name: "Upgrade to Pro" }).click();
  // Either real Stripe checkout opens, or the app correctly reports that
  // billing isn't configured — either way it must not just sit there dead.
  await page.waitForURL(
    /checkout\.stripe\.com|dashboard\/advanced\?checkout=unavailable/,
    { timeout: 15_000 },
  );
});

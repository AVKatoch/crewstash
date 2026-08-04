import { expect, test } from "@playwright/test";
import { login, requireTestUser } from "./helpers/auth";

// Needs a seeded test account that already owns a startup that's completed
// onboarding — see helpers/auth.ts for the env vars this reads.
test.beforeEach(async ({ page }, testInfo) => {
  const { email, password } = requireTestUser(testInfo);
  await login(page, email, password);
});

test("Home shows the core runway stats", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page.getByText("Current cash")).toBeVisible();
  await expect(page.getByText("Projected runway")).toBeVisible();
  await expect(page.getByText("Monthly burn")).toBeVisible();
  await expect(page.getByText("Model confidence")).toBeVisible();
});

test("adding a spend category updates net monthly burn", async ({ page }) => {
  await page.goto("/dashboard/categories");
  const burnBefore = await page
    .getByText(/\$[\d,]+\/month/)
    .first()
    .textContent();

  await page
    .getByLabel("Category name")
    .fill(`E2E test category ${Date.now()}`);
  await page.getByLabel("Monthly amount ($)").fill("500");
  await page.getByRole("button", { name: "Add category" }).click();

  await expect(page.getByText(/\$[\d,]+\/month/).first()).not.toHaveText(
    burnBefore ?? "",
  );
});

test("saving a scenario shows it in the comparison table", async ({ page }) => {
  await page.goto("/dashboard/model");
  const name = `E2E scenario ${Date.now()}`;
  await page.getByPlaceholder(/e\.g\. hiring freeze/i).fill(name);
  await page.getByRole("button", { name: /new scenario/i }).click();
  await expect(page.getByRole("button", { name })).toBeVisible();
});

test("toggling a checklist item persists after reload", async ({ page }) => {
  await page.goto("/dashboard");
  const firstCheckbox = page.getByRole("checkbox").first();
  const wasChecked = await firstCheckbox.isChecked();
  await firstCheckbox.click();
  await page.reload();
  await expect(page.getByRole("checkbox").first()).toBeChecked({
    checked: !wasChecked,
  });
});

test("settings form saves changes", async ({ page }) => {
  await page.goto("/dashboard/settings");
  const industry = page.getByLabel(/industry/i);
  const value = `E2E ${Date.now()}`;
  await industry.fill(value);
  await page.getByRole("button", { name: /save changes/i }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.reload();
  await expect(industry).toHaveValue(value);
});

test("startup switcher offers + New startup", async ({ page }) => {
  await page.goto("/dashboard");
  const switcher = page.getByLabel("Switch startup");
  if (await switcher.isVisible()) {
    await expect(
      switcher.locator("option", { hasText: "+ New startup" }),
    ).toHaveCount(1);
  }
});

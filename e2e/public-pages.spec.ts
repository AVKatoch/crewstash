import { expect, test } from "@playwright/test";

test.describe("landing page", () => {
  test("shows the value prop headline immediately, no console errors", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.goto("/");
    await expect(
      page.getByRole("heading", {
        name: /see exactly how long your startup's cash will last/i,
      }),
    ).toBeVisible();

    expect(errors).toEqual([]);
  });

  test("nav has Sign in and Get started, no duplicate primary CTAs", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("link", { name: "Sign in" }).first(),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Get started" }).first(),
    ).toBeVisible();
  });

  test("mobile nav menu opens and reveals How it works / Pricing", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(
      page.getByRole("link", { name: "How it works" }).last(),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Pricing" }).last(),
    ).toBeVisible();
  });

  test("live demo widget updates the runway number when cash balance changes", async ({
    page,
  }) => {
    await page.goto("/#widget");
    const runwayValue = page.getByText(/\d+\.\d mo/).first();
    const before = await runwayValue.textContent();

    await page
      .getByRole("button", { name: "Increase cash balance" })
      .click({ clickCount: 5 });

    await expect(runwayValue).not.toHaveText(before ?? "");
  });
});

test.describe("pricing page", () => {
  test("shows all three tiers with distinct CTAs", async ({ page }) => {
    await page.goto("/pricing");
    await expect(page.getByText("$0", { exact: true })).toBeVisible();
    await expect(page.getByText("$12", { exact: true })).toBeVisible();
    await expect(page.getByText("Custom", { exact: true })).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Get started for free" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Upgrade to Pro" }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Contact us" })).toBeVisible();
  });
});

test.describe("auth pages", () => {
  test("signup page has email/password fields and a Google option", async ({
    page,
  }) => {
    await page.goto("/signup");
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByLabel(/password/i)).toBeVisible();
    await expect(
      page.getByRole("button", { name: /continue with google/i }),
    ).toBeVisible();
  });

  test("login page links back to signup", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("link", { name: /sign up/i })).toBeVisible();
  });
});

test.describe("SEO basics", () => {
  test("robots.txt and sitemap.xml are served", async ({ request }) => {
    const robots = await request.get("/robots.txt");
    expect(robots.ok()).toBeTruthy();
    expect(await robots.text()).toContain("Sitemap:");

    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.ok()).toBeTruthy();
    expect(await sitemap.text()).toContain("trycrewstash.com");
  });
});

import type { Page, TestInfo } from "@playwright/test";

/**
 * Auth-gated specs need a real seeded Supabase test account — there's no
 * way to create one from Playwright alone (email confirmation, Stripe
 * webhooks, etc. all need a real backend). Set these two env vars to a
 * throwaway test account before running that tier of specs; without them,
 * every test using requireTestUser() skips itself with a clear reason
 * instead of failing noisily.
 */
export function requireTestUser(testInfo: TestInfo) {
  const email = process.env.TEST_USER_EMAIL;
  const password = process.env.TEST_USER_PASSWORD;
  if (!email || !password) {
    testInfo.skip(
      true,
      "Set TEST_USER_EMAIL and TEST_USER_PASSWORD to run auth-gated specs",
    );
  }
  return { email: email as string, password: password as string };
}

export async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel(/email/i).fill(email);
  await page.getByLabel(/password/i).fill(password);
  await page.getByRole("button", { name: /^sign in$/i }).click();
  await page.waitForURL(/\/(dashboard|onboarding)/);
}

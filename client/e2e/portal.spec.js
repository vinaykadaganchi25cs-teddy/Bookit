import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page, baseURL }) => {
  // Keep third-party fonts and images out of navigation timing.
  await page.route("**/*", (route) =>
    new URL(route.request().url()).origin === new URL(baseURL).origin
      ? route.continue()
      : route.abort(),
  );
});

for (const width of [390, 1440])
  test("customer navigation at " + width, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/login");
    await page.fill("#login-email", "guest@example.com");
    await page.fill("#login-password", "demo");
    await page.locator("button[type=submit]").click();
    await expect(page).toHaveURL(/\/halls$/);
    await expect(
      page.getByText("Bengaluru Halls in Interactive 3D", { exact: true }),
    ).toBeVisible();
    await page.goto("/calendar");
    await expect(
      page.getByText("Hall Availability Calendar", { exact: true }),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.goto("/bookingForm/hall-town-hall/Town?date=2030-02-01");
    await expect(page.locator("body")).toContainText("Town Hall", {
      timeout: 15000,
    });
    expect(errors).toEqual([]);
  });
test("admin dashboard", async ({ page }) => {
  await page.goto("/login");
  await page.getByText("Admin Login", { exact: true }).click();
  await page.fill("#login-email", "admin@bookit-civic.in");
  await page.fill("#login-password", "BookIt@2026");
  await page.locator("button[type=submit]").click();
  await expect(
    page.getByText("Operations, Conflict Guard & SDG 11"),
  ).toBeVisible();
});

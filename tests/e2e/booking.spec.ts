/**
 * Regression tests for the dormant booking UI. It is not mounted in the pre-NEST
 * site, so these are skipped unless BOOKING_ENABLED is set. Run them after
 * activating it (docs/ARCHITECTURE.md): `BOOKING_ENABLED=1 npm run test:e2e`.
 */
import { expect, test, type Page } from "@playwright/test";

test.skip(!process.env.BOOKING_ENABLED, "The booking UI is not mounted in this pre-NEST build");

const future = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
const dialog = (page: Page) => page.getByRole("dialog", { name: /arrive|room|days|unhurried|tide/i });

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("date bar explains what is missing", async ({ page }) => {
  const bar = page.locator("#dates");
  await bar.getByRole("button", { name: "Check availability" }).click();
  await expect(bar.getByText("Choose your arrival date.")).toBeVisible();
  await expect(bar.getByLabel("Check-in")).toHaveAttribute("aria-invalid", "true");
  await expect(dialog(page)).toBeHidden();
});

test("completes a simulated booking from the date bar", async ({ page }) => {
  const bar = page.locator("#dates");
  await bar.getByLabel("Check-in").fill(future(30));
  await bar.getByLabel("Check-out").fill(future(33));
  await bar.getByLabel("Guests").selectOption("3");
  await bar.getByRole("button", { name: "Check availability" }).click();

  const panel = dialog(page);
  await expect(panel.getByRole("radio", { name: /Garden Room/ })).toBeDisabled();
  await panel.getByText("Ocean Suite").click();
  await panel.getByRole("button", { name: "Continue" }).click();
  await panel.getByRole("checkbox", { name: /Airport transfer/ }).check();
  await panel.getByRole("checkbox", { name: /Breakfast for two/ }).check();
  await panel.getByRole("button", { name: "Review stay" }).click();

  // 3 × 2,800 + 1,200 + 500 × 3 mornings × 2 pairs
  await expect(panel.getByRole("row", { name: /Simulated total/ })).toContainText("THB 12,600");
  await panel.getByRole("button", { name: "Complete simulation" }).click();
  await expect(panel.getByText(/nothing has been booked or sent/)).toBeVisible();
});

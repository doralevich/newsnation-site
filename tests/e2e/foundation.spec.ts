import { expect, test } from "@playwright/test";
import { site } from "../../config/site";

test("home page shows the brand from the config file", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("brand").first()).toHaveText(site.name);
  await expect(page).toHaveTitle(site.name);
  await expect(page.getByTestId("ownership")).toHaveText(site.statements.ownership);
  await expect(page.getByTestId("independence")).toHaveText(site.statements.independence);
});

test("home page has no sideways scroll", async ({ page }) => {
  await page.goto("/");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("the site is closed to search engines before launch", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /");
});

for (const path of ["/admin/sources", "/admin/groups", "/admin/review", "/admin/costs"]) {
  test(`${path} sends a signed-out visitor to the login page`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveURL(/\/admin\/login$/);
  });
}

test("admin sends a signed-out visitor to the login page", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
});

test("an unapproved address gets the same answer and no way in", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email address").fill("stranger@example.com");
  await page.getByRole("button", { name: "Email me a sign-in link" }).click();
  await expect(page.getByTestId("login-message")).toHaveText(
    "If that address is approved, a sign-in link is on its way.",
  );
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
});

test("a confirm link with no token does not sign anyone in", async ({ page }) => {
  await page.goto("/auth/confirm");
  await expect(page).toHaveURL(/\/admin\/login$/);
});

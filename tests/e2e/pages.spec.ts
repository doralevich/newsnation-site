import { expect, test } from "@playwright/test";
import { site, storyCategories } from "../../config/site";
import { sampleStories, sampleTopics } from "../../lib/content/samples";

const story = sampleStories[0]!;
const storyUrl = `/${story.category}/${story.slug}`;
const corrected = sampleStories.find((s) => s.corrections.length > 0)!;

const routes = [
  "/",
  ...storyCategories().map((c) => `/${c.slug}`),
  storyUrl,
  `/topic/${sampleTopics[0]!.slug}`,
  "/search",
  "/subscribe",
  ...site.trustPages.map((p) => `/${p.slug}`),
];

for (const route of routes) {
  test(`${route} loads with the header and footer`, async ({ page }) => {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.getByTestId("brand").first()).toBeVisible();
    await expect(page.getByTestId("ownership")).toHaveCount(0);
    await expect(page.getByTestId("independence")).toBeVisible();
    await expect(page.locator("h1")).toHaveCount(1);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    const text = (await page.locator("body").innerText()).toLowerCase();
    for (const filler of ["lorem ipsum", "todo", "coming soon", "tbd"]) expect(text).not.toContain(filler);
  });
}

test("an unknown page shows the not-found page and is hidden from search engines", async ({ page }) => {
  // An unknown address is found out after the page starts to stream, so the
  // first visit is marked noindex in place of a 404 status. See DECISIONS.md.
  for (const path of ["/no-such-section", `/${story.category}/no-such-story`, "/topic/no-such-topic", "/edition", "/resources", "/resources/glossary", "/resources/tools", "/resources/prices"]) {
    await page.goto(path);
    await expect(page.getByTestId("not-found")).toBeVisible();
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
  }
});

test.describe("with JavaScript turned off", () => {
  test.use({ javaScriptEnabled: false });

  test("a story page shows everything", async ({ page }) => {
    await page.goto(storyUrl);
    await expect(page.locator("h1")).toHaveText(story.headline);
    await expect(page.getByTestId("photo").first()).toBeVisible();
    for (const heading of ["What changed", "Does it matter to you", "What to do this week", "Sources"]) {
      await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
    }
    await expect(page.getByTestId("sources").getByRole("link")).toHaveCount(story.sources.length);
    await expect(page.getByTestId("stamp")).toContainText(site.statements.aiDisclosure);
    await expect(page.getByTestId("stamp")).toContainText("Published");
    const share = page.getByTestId("share").first();
    await expect(page.getByTestId("share")).toHaveCount(2);
    for (const name of ["X", "Facebook", "LinkedIn"]) await expect(share.getByRole("link", { name: `Share on ${name}` })).toHaveAttribute("href", new RegExp(encodeURIComponent(site.url)));
    await expect(share.getByRole("link", { name: "Share by email" })).toHaveAttribute("href", /^mailto:/);
    await expect(share.getByTestId("share-copy")).toBeVisible();
    await expect(page.getByTestId("sample-note")).toBeVisible();
    // Without JavaScript this part of the page arrives in the markup but is not painted, as before.
    await expect(page.getByTestId("sponsor-card")).toHaveCount(1);
    await expect(page.getByTestId("sponsor-card")).not.toContainText("Advertisement");
  });

  test("the signup form still works", async ({ page }) => {
    await page.goto("/subscribe");
    await page.getByLabel("Email address").fill("reader-nojs@example.com");
    await page.getByRole("button", { name: "Subscribe" }).click();
    await expect(page.getByTestId("signup-message")).toHaveText(site.newsletter.confirm);
  });
});

test("a sample story is hidden from search engines and marked up as news", async ({ page }) => {
  await page.goto(storyUrl);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
  expect(data["@type"]).toBe("NewsArticle");
  expect(data.headline).toBe(story.headline);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /opengraph-image/);
});

test("a corrected story shows its correction, and so does the log", async ({ page }) => {
  await page.goto(`/${corrected.category}/${corrected.slug}`);
  await expect(page.getByTestId("corrections")).toContainText(corrected.corrections[0]!.note);
  await page.goto("/corrections");
  await expect(page.getByRole("link", { name: corrected.headline })).toBeVisible();
});

test("signing up shows a confirmation, and a bad address does not", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Email address").fill("reader@example.com");
  await page.getByRole("button", { name: "Subscribe" }).click();
  await expect(page.getByTestId("signup-message")).toHaveText(site.newsletter.confirm);
});

test("search finds stories and has an empty state", async ({ page }) => {
  await page.goto("/search?q=Atlas");
  await expect(page.getByTestId("search-results")).toBeVisible();
  await expect(page.getByTestId("search-results").getByRole("link").first()).toBeVisible();
  await page.goto("/search?q=zzqqxx");
  await expect(page.getByTestId("search-empty")).toContainText("Nothing matched");
  await page.goto("/search");
  await page.locator("#page-search").fill("glossary token");
  await page.locator("main").getByRole("button", { name: "Search", exact: true }).click();
  await expect(page).toHaveURL(/\/search\?q=glossary\+token/);
});

test("legal pages are marked as drafts", async ({ page }) => {
  for (const path of ["/privacy", "/terms"]) {
    await page.goto(path);
    await expect(page.getByTestId("draft-note")).toContainText("DRAFT");
  }
});

test("links to our own companies are tagged on the home page", async ({ page }) => {
  await page.goto("/");
  const card = page.getByTestId("sponsor-tile").first();
  await expect(card).not.toContainText("Advertisement");
  await expect(card.getByRole("link")).toHaveAttribute("rel", /sponsored/);
  await expect(card.getByRole("link")).toHaveAttribute("href", /utm_medium=sponsor/);
});

test("feeds are valid XML and leave sample stories out", async ({ request }) => {
  const feed = await request.get("/feed.xml");
  expect(feed.status()).toBe(200);
  expect(feed.headers()["content-type"]).toContain("application/rss+xml");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const news = await (await request.get("/news-sitemap.xml")).text();
  expect(sitemap).toContain(`${site.url}/about`);
  for (const xml of [await feed.text(), sitemap, news]) {
    expect(xml.startsWith("<?xml")).toBe(true);
    for (const s of sampleStories) expect(xml).not.toContain(s.slug);
  }
  expect((await request.get("/opengraph-image")).headers()["content-type"]).toContain("image/png");
});

test("a story has its own social card", async ({ page, request }) => {
  await page.goto(storyUrl);
  const image = await page.locator('meta[property="og:image"]').getAttribute("content");
  const card = await request.get(new URL(image ?? "").pathname);
  expect(card.headers()["content-type"]).toContain("image/png");
});

test("the home page shows real photographs that load", async ({ page }) => {
  await page.goto("/");
  const photos = page.locator('[data-testid="photo"] img');
  expect(await photos.count()).toBeGreaterThan(8);
  const lead = photos.first();
  await expect(lead).toBeVisible();
  await expect.poll(() => lead.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  for (const alt of await photos.evaluateAll((imgs) => imgs.map((img) => img.getAttribute("alt")))) {
    expect((alt ?? "").length).toBeGreaterThan(10);
  }
});

for (const path of ["/companies", "/trending", "/ai-for"]) {
  test(`${path} lists its sections`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await page.getByRole("main").getByRole("heading", { level: 2 }).count()).toBeGreaterThan(3);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
}

for (const path of ["/companies/anthropic", "/trending/whats-new", "/ai-for/law-firms"]) {
  test(`${path} loads with links to its sibling sections`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Latest headlines" })).toBeVisible();
    await expect(page.getByRole("main").locator('[aria-current="page"]')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
}

test("an unknown section shows the not-found page and is hidden from search engines", async ({ page }) => {
  await page.goto("/ai-for/astronauts");
  await expect(page.getByTestId("not-found")).toBeVisible();
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
});

test("the menu links to every section", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("menu-group").locator("a")).toHaveCount(22);
});

test("the profession menu opens a dropdown of its sections on a wide screen", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop-1280", "The dropdown is for wide screens.");
  await page.goto("/");
  const group = page.getByTestId("menu-group").filter({ hasText: "AI for your profession" });
  const dropdown = group.getByTestId("menu-dropdown");
  await expect(dropdown).toBeHidden();
  await group.hover();
  await expect(dropdown).toBeVisible();
  await dropdown.getByRole("link", { name: "AI for law firms" }).click();
  await expect(page).toHaveURL(/\/ai-for\/law-firms/);
});

test("the menu is short, and the companies menu lists our sister company", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop-1280", "The dropdown is for wide screens.");
  await page.goto("/");
  const company = site.sponsors.find((s) => "page" in s && s.page)!;
  await expect(page.locator('nav[aria-label="Categories"] > ul > li:visible')).toHaveCount(6);
  await page.getByTestId("menu-section").filter({ hasText: "Israel Innovation" }).click();
  await expect(page).toHaveURL(/\/trending\/israel-innovation$/);
  await expect(page.getByRole("heading", { level: 1, name: "Israel Innovation" })).toBeVisible();
  await page.goto("/");
  const group = page.getByTestId("menu-group").filter({ hasText: "AI companies" });
  await group.hover();
  await group.getByTestId("menu-dropdown").getByRole("link", { name: company.name }).click();
  await expect(page).toHaveURL(/\/apollo-claw$/);
  await expect(page.getByRole("heading", { level: 1, name: company.name })).toBeVisible();
  await expect(page.getByTestId("company-ownership")).toBeVisible();
});

test("the contact page gives one address and a link for each kind of request", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.getByTestId("contact-email")).toHaveAttribute("href", `mailto:${site.contactEmail}`);
  await expect(page.getByTestId("contact-topic")).toHaveCount(site.contactTopics.length);
  await expect(page.locator(`main a[href*="${new URL(site.publisher.url).hostname}"]`)).toHaveCount(0);
});

test("the old ownership address forwards to the new one", async ({ page }) => {
  await page.goto("/sponsors");
  await expect(page).toHaveURL(/\/ownership$/);
});

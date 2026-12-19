import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const problems = new WeakMap<Page, string[]>();

test.beforeEach(async ({ page }) => {
  const found: string[] = [];
  problems.set(page, found);
  page.on("pageerror", (error) => found.push(error.message));
  page.on("console", (message) => message.type() === "error" && found.push(message.text()));
  await page.goto("/");
});

test.afterEach(async ({ page }) => {
  expect(problems.get(page)).toEqual([]);
});

const project = () => test.info().project.name as "desktop" | "tablet" | "mobile";
const enquiry = (page: Page) => page.getByRole("dialog", { name: /enquire|enquiry/i });
const blank = (page: Page, name: string) => enquiry(page).getByRole("combobox", { name, exact: true });
const scrollTo = (page: Page, selector: string) =>
  page.evaluate((target) => document.querySelector(target)!.scrollIntoView({ block: "start", behavior: "instant" }), selector);

const ROOMS = [
  { id: "garden-room", name: "Garden Room", sleeps: 2, rate: "THB 1,800" },
  { id: "ocean-suite", name: "Ocean Suite", sleeps: 3, rate: "THB 2,800" },
  { id: "pool-villa", name: "Private Pool Villa", sleeps: 4, rate: "THB 4,500" },
];

test("presents the brand, disclosures and no search indexing", async ({ page }) => {
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Somewhere, time moves differently.");
  await expect(page.getByText("A quieter kind of luxury.").first()).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  const footer = page.getByRole("contentinfo");
  await expect(footer).toContainText("fictional resort");
  await expect(footer).toContainText("Designed by MINDRA.");
  await expect(footer).toContainText("NEST booking integration planned.");
  await expect(page.getByText(/these are not real guest reviews/)).toHaveCount(1);
});

test("has no agenda devices", async ({ page }) => {
  const text = await page.locator("body").innerText();
  expect(text).not.toMatch(/\b\d{1,2}:\d{2}\b/);
  expect(text).not.toMatch(/\bI{1,3} \/ III\b/);
});

test("is a pre-NEST hotel site with no booking controls", async ({ page }) => {
  test.skip(!!process.env.BOOKING_ENABLED, "Booking has been activated");
  await expect(page.locator('input[type="date"]')).toHaveCount(0);
  await expect(page.getByRole("button", { name: /availability|book|add to your stay|find your stay/i })).toHaveCount(0);
});

test("gives each room a complete section, alternating sides", async ({ page }) => {
  const rooms = page.locator("#stay article");
  await expect(rooms).toHaveCount(3);
  const sides: string[] = [];
  for (const [index, room] of ROOMS.entries()) {
    const section = rooms.nth(index);
    await section.scrollIntoViewIfNeeded();
    await expect(section.getByRole("heading", { name: room.name })).toBeVisible();
    await expect(section.getByRole("img")).toHaveCount(1);
    await expect(section).toContainText(new RegExp(`Sleeps ${room.sleeps}`, "i"));
    await expect(section.getByRole("list", { name: "Amenities" }).getByRole("listitem")).toHaveCount(4);
    await expect(section).toContainText(room.rate);
    await expect(section.getByRole("button", { name: /Enquire about your stay/ })).toBeVisible();
    const image = await section.locator(".lift").boundingBox();
    const copy = await section.locator("[data-room-copy]").boundingBox();
    sides.push(image!.x + image!.width <= copy!.x ? "left" : copy!.x + copy!.width <= image!.x ? "right" : "stacked");
  }
  // Side by side on wide screens; stacked otherwise.
  expect(sides).toEqual(project() === "desktop" ? ["left", "right", "left"] : ["stacked", "stacked", "stacked"]);
});

test("aligns section edges to one grid", async ({ page }) => {
  const edges = page.locator("[data-edge]");
  await expect(edges).toHaveCount(6);
  const lefts = await edges.evaluateAll((nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().left)));
  const header = await page.locator("header a").first().boundingBox();
  expect([...new Set(lefts)]).toEqual([Math.round(header!.x)]);
});

test("keeps experience titles and prices level across each row", async ({ page }) => {
  await scrollTo(page, "#experiences");
  const rows = await page.locator("#experiences li").evaluateAll((cards) =>
    cards.map((card) => ({
      card: Math.round(card.getBoundingClientRect().top),
      title: Math.round(card.querySelector("h3")!.getBoundingClientRect().top),
      price: Math.round(card.querySelector("p:last-of-type")!.getBoundingClientRect().top),
    })),
  );
  expect(rows).toHaveLength(4);
  for (const row of rows) {
    const peers = rows.filter((other) => other.card === row.card);
    expect(peers).toHaveLength({ desktop: 4, tablet: 2, mobile: 1 }[project()]);
    expect(new Set(peers.map((peer) => peer.title)).size).toBe(1);
    expect(new Set(peers.map((peer) => peer.price)).size).toBe(1);
  }
});

test("never scrolls sideways", async ({ page }) => {
  const widths = { desktop: [1024, 1280, 1440, 1920], tablet: [768, 834, 1023], mobile: [320, 390, 430] }[project()];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBe(0);
  }
});

test("loads all nine approved photographs as optimised WebP", async ({ page }) => {
  const images = page.locator("img:visible");
  const count = await images.count();
  expect(count).toBeGreaterThanOrEqual(11);
  const used = new Set<string>();
  for (let index = 0; index < count; index++) {
    const image = images.nth(index);
    await image.scrollIntoViewIfNeeded();
    const source = () =>
      image.evaluate((node: HTMLImageElement) => (node.complete && node.naturalWidth > 0 ? node.currentSrc : ""));
    await expect.poll(source).toMatch(/\/images\/.+-\d+\.webp$/);
    used.add((await source()).replace(/^.*\/(.+)-\d+\.webp$/, "$1").replace("-portrait", ""));
  }
  for (const name of ["hero", "resort", "garden-room", "ocean-suite", "pool-villa", "breakfast", "wellness", "dining", "island"]) {
    expect([...used]).toContain(name);
  }
});

test("carries the chosen room into the enquiry", async ({ page }) => {
  for (const room of ROOMS) {
    const opener = page.getByRole("button", { name: new RegExp(`^Enquire about your stay ?: ${room.name}$`) });
    await opener.click();
    await expect(blank(page, "Room")).toHaveValue(room.id);
    await expect(enquiry(page).getByRole("heading", { name: "Enquire about your stay" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(enquiry(page)).toBeHidden();
    await expect(opener).toBeFocused();
  }
});

test("completes a simulated enquiry that sends and stores nothing", async ({ page }) => {
  const sent: string[] = [];
  page.on("request", (request) => {
    const local = request.url().startsWith("http://localhost") || request.url().startsWith("data:");
    if (!local || request.method() !== "GET") sent.push(request.url());
  });

  await page.locator("#hero").getByRole("button", { name: "Enquire about your stay" }).click();
  await expect(blank(page, "Room")).toHaveValue("");
  await expect(enquiry(page)).toContainText("Nothing is sent or stored");
  await expect(enquiry(page).locator("input, textarea")).toHaveCount(0);

  await blank(page, "Room").selectOption("ocean-suite");
  await blank(page, "Guests").selectOption("3");
  await blank(page, "Month").selectOption("March");
  await blank(page, "Occasion").selectOption("a honeymoon");
  await enquiry(page).getByRole("button", { name: "Send sample enquiry" }).click();

  await expect(enquiry(page)).toContainText("An enquiry for 3 guests, in the Ocean Suite, sometime in March, for a honeymoon.");
  await expect(enquiry(page)).toContainText("nothing was sent or stored");
  expect(sent).toEqual([]);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length)).toBe(0);
});

test("never offers more guests than a room sleeps", async ({ page }) => {
  await page.getByRole("button", { name: /Private Pool Villa$/ }).click();
  await blank(page, "Guests").selectOption("4");
  await blank(page, "Room").selectOption("garden-room");
  await expect(blank(page, "Guests")).toHaveValue("2");
  await expect(blank(page, "Guests").locator("option")).toHaveCount(2);
});

test("navigation reaches a chapter and can open an enquiry", async ({ page }) => {
  const compact = project() !== "desktop";
  if (compact) await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("navigation", { name: compact ? "Mobile" : "Main" }).getByRole("link", { name: "The island" }).click();
  await expect.poll(() => page.evaluate(() => Math.abs(document.getElementById("island")!.getBoundingClientRect().top))).toBeLessThan(120);

  if (compact) {
    await page.getByRole("button", { name: "Menu" }).click();
    await page.getByRole("dialog", { name: "Menu" }).getByRole("button", { name: "Enquire about your stay" }).click();
  } else {
    await page.locator("header").getByRole("button", { name: "Enquire about your stay" }).click();
  }
  await expect(enquiry(page)).toBeVisible();
});

test("keeps one enquiry button within reach, without doubling up", async ({ page }) => {
  const floating = page.locator("[data-floating]");
  await scrollTo(page, "#experiences");
  if (project() === "mobile") {
    await expect(floating).toBeInViewport();
    await scrollTo(page, "#garden-room-title");
    await expect(floating).toHaveCount(0);
  } else {
    await expect(page.locator("header").getByRole("button", { name: "Enquire about your stay" })).toBeInViewport();
    await expect(floating).toBeHidden();
  }
});

test("rotates guest impressions, and can be paused", async ({ page }) => {
  const carousel = page.locator('[aria-roledescription="carousel"]');
  await carousel.scrollIntoViewIfNeeded();
  await carousel.getByRole("button", { name: "Next" }).click();
  await expect(carousel.getByText("2 / 3")).toBeVisible();
  await carousel.getByRole("button", { name: "Pause" }).click();
  await expect(carousel.getByRole("button", { name: "Play" })).toBeVisible();
});

test("opens the story and island views as the reader scrolls", async ({ page }) => {
  const clip = (selector: string) => page.locator(selector).evaluate((node) => getComputedStyle(node).clipPath);
  for (const selector of [".story-window", ".island-window"]) {
    const closed = await clip(selector);
    await page.locator(selector).evaluate((node) => node.parentElement!.scrollIntoView({ block: "start", behavior: "instant" }));
    await expect.poll(() => clip(selector)).not.toBe(closed);
  }
});

test("respects reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  for (const selector of [".hero-window", ".hero-zoom", ".hero-line"]) {
    await expect(page.locator(selector).first()).toHaveCSS("animation-name", "none");
  }
  for (const node of await page.locator("[data-motion]").all()) {
    await expect(node).toHaveCSS("transform", "none");
    await expect(node).toHaveCSS("clip-path", "none");
  }
  await page.locator('[aria-roledescription="carousel"]').scrollIntoViewIfNeeded();
  await expect(page.getByRole("button", { name: "Pause" })).toHaveCount(0);
});

test.describe("without scripts", () => {
  test.use({ javaScriptEnabled: false });

  test("shows all content unclipped", async ({ page }) => {
    await expect(page.getByRole("heading", { name: "Private Pool Villa" })).toBeVisible();
    await expect(page.locator(".story-window")).toHaveCSS("clip-path", "none");
    await expect(page.locator(".island-window")).toHaveCSS("clip-path", "none");
  });
});

test("has no detectable WCAG A/AA violations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y <= height; y += 500) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await page.waitForTimeout(50);
  }
  await page.waitForTimeout(1200);

  const audit = async () => {
    const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    return result.violations.map((violation) => ({ id: violation.id, at: violation.nodes.map((node) => node.target.join(" ")) }));
  };
  expect(await audit()).toEqual([]);

  await page.getByRole("button", { name: /Ocean Suite$/ }).click();
  await expect(enquiry(page)).toBeVisible();
  expect(await audit()).toEqual([]);
  await enquiry(page).getByRole("button", { name: "Send sample enquiry" }).click();
  expect(await audit()).toEqual([]);
});

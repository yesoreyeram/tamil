import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("browse, switch languages, search, save and follow resource links", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (res) => {
    if (res.status() >= 400) errors.push(res.url());
  });
  await page.goto("./");
  await expect(page.locator("h1")).toHaveText("தமிழை வாசிப்போம்");
  await page.getByRole("button", { name: "English" }).click();
  await expect(page.locator("h1")).toHaveText("Discover Tamil literature");
  await page
    .getByRole("searchbox")
    .or(page.getByRole("textbox"))
    .fill("thirukural");
  await page.keyboard.press("Enter");
  await page.locator(".list h3").first().click();
  await expect(page.locator("h1")).toHaveText("திருக்குறள்");
  await expect(page.getByText("Read online")).toHaveAttribute(
    "href",
    /pmuni0001.html$/,
  );
  await expect(page.getByText(/Download PDF/)).toHaveCount(2);
  await expect(page.locator('a[href^="https://librivox.org"]')).toHaveCount(1);
  await page.locator(".star").click();
  await page.reload();
  await page.locator('nav a[href="#saved"]').click();
  await expect(page.locator(".list article")).toHaveCount(1);
  await page.locator(".star").click();
  await expect(page.locator(".list article")).toHaveCount(0);
  expect(errors).toEqual([]);
});
test("timeline and reader", async ({ page }) => {
  await page.goto("./#timeline");
  await page.locator(".periods button").first().click();
  await expect(
    page.locator(".list h3", { hasText: "புறநானூறு" }),
  ).toBeVisible();
  await page.locator('nav a[href="#home"]').click();
  await page.locator(".covers a").nth(1).click();
  await page.locator('.actions a[href^="#read/"]').click();
  await page.getByText("A+").click();
  await expect(page.locator(".study h3").first()).toHaveCSS(
    "font-size",
    "26px",
  );
});
test("home loads artwork with no overflow or serious accessibility violations", async ({
  page,
}) => {
  await page.goto("./");
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect((await page.request.get("kaveri.webp")).ok()).toBe(true);
  const report = await new AxeBuilder({ page }).analyze();
  expect(
    report.violations
      .filter((v) => ["serious", "critical"].includes(v.impact ?? ""))
      .map((v) => [v.id, v.nodes.map((n) => n.target)]),
  ).toEqual([]);
});
test("audio filtering and theme survive navigation", async ({ page }) => {
  await page.goto("./#library");
  await page.locator("select").last().selectOption("audio");
  await expect(page.locator(".list article")).toHaveCount(2);
  await page.locator("header .icon").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "sepia");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "sepia");
  await expect(page.locator(".list article")).toHaveCount(2);
  await page.locator('nav a[href="#timeline"]').click();
  await expect(page.locator(".context a").first()).toHaveAttribute(
    "href",
    "https://www.tnarch.gov.in/keeladi",
  );
});
test("read a complete work, resume by title and jump to a verse", async ({
  page,
}) => {
  await page.goto("./#library?format=inline");
  await expect(page.locator(".list article")).toHaveCount(4);
  await page.locator('nav a[href="#home"]').click();
  await page.locator(".shortgrid a").first().click();
  await expect(page.locator(".explanation")).toContainText(
    "Be eager to do good.",
  );
  await page.locator(".gloss summary").click();
  await expect(page.locator(".gloss p").first()).toContainText("virtue");
  await page.locator(".turn button").last().click();
  await expect(page).toHaveURL(/#read\/aathichudi\?v=2$/);
  await page.locator(".study-controls select").selectOption("109");
  await expect(page.locator(".explanation")).toContainText(
    "Speak without taking sides.",
  );
  await page.locator(".study-options input").first().uncheck();
  await page.locator('nav a[href="#home"]').click();
  await page.locator(".shortgrid a").first().click();
  await expect(page.locator(".study-controls select")).toHaveValue("109");
  await expect(page.locator(".passage .roman")).toHaveCount(0);
  await page.locator(".find-verse input").fill("generosity");
  await page.locator(".verse-results button").first().click();
  await expect(page.locator(".study-controls select")).toHaveValue("56");
});
test("reading order, missing notes and small-screen layout", async ({
  page,
}) => {
  await page.goto("./#read/nalvazhi?v=10");
  await expect(page.locator(".source-note")).toContainText("11");
  await page.locator(".turn button").last().click();
  await expect(page.locator(".reading-location")).toContainText("11 / 40");
  await page.locator(".study-controls select").selectOption("40");
  await expect(page.locator(".unavailable")).toBeVisible();
  await expect(page.locator(".explanation")).toHaveCount(0);
  await page.locator(".study-top select").selectOption("moodhurai");
  await expect(page.locator(".reading-location")).toContainText("1 / 30");
  for (let i = 0; i < 6; i++) await page.getByText("A+").click();
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  const audit = await new AxeBuilder({ page }).analyze();
  expect(
    audit.violations
      .filter((v) => ["serious", "critical"].includes(v.impact ?? ""))
      .map((v) => [v.id, v.nodes.map((n) => n.target)]),
  ).toEqual([]);
});
test("an unreachable edition keeps the external source accessible", async ({
  page,
}) => {
  await page.route("**/editions/*", (route) => route.abort());
  await page.goto("./#read/kondrai-vendhan");
  await page.locator(".browser .back").click();
  await expect(
    page.locator('.actions a[href*="pmuni0002.html"]'),
  ).toBeVisible();
});
test("nationalization records point to official profiles and matching catalogue entries", async ({
  page,
}) => {
  await page.goto("./");
  await page.locator(".directory-entry").click();
  await page.locator(".directory input").fill("kalki");
  await expect(page.locator(".directory article")).toHaveCount(1);
  await expect(page.locator(".directory article h3")).toHaveText("கல்கி");
  await expect(page.locator(".directory article a").nth(1)).toHaveAttribute(
    "href",
    "https://tamildigitallibrary.in/nationalisedbooks/author-detail/208",
  );
  await page.locator(".directory select").selectOption("1948");
  await expect(page.locator(".directory article")).toHaveCount(0);
  await page.locator(".directory input").clear();
  await expect(page.locator(".directory article h3")).toContainText("பாரதியார்");
  await page.locator(".directory article a").last().click();
  await expect(page.locator(".list h3").first()).toBeVisible();
});

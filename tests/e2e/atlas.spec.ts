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
  await page.getByText("A+").click();
  await expect(page.locator(".reader h3").first()).toHaveCSS(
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

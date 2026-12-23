import { test, expect } from "@playwright/test";

import { Experiences } from "../config/experience";
import { siteStats } from "../lib/stats";

test.use({ viewport: { width: 1440, height: 900 } });

const INK = "rgb(34, 34, 200)";
const PAPER = "rgb(244, 245, 251)";
const PINK = "rgb(255, 166, 207)";

test("every surface is one of the three copies, and text on it passes AA", async ({ page }) => {
  for (const path of ["/", "/work", "/work/kendara", "/about", "/lab", "/notes", "/contact", "/resume"]) {
    await page.goto(path);
    const pairs = await page.locator(".on-ink, .on-paper, .on-pink").evaluateAll((els) => els.map((el) => [getComputedStyle(el).backgroundColor, getComputedStyle(el).color]));
    for (const [bg, fg] of pairs) {
      // Ink on paper is 9.1:1 and ink on pink 5.4:1. No other pair is allowed.
      expect([`${INK}/${PAPER}`, `${PAPER}/${INK}`, `${PINK}/${INK}`], path).toContain(`${bg}/${fg}`);
    }
  }
});

test.describe("the receipt", () => {
  test("prints the roll you choose, with real projects and computed totals", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Hotels and travel" }).click();
    const receipt = page.getByRole("list", { name: "Projects: Hotels and travel" });
    await expect(receipt).toHaveAttribute("data-live", "");
    const ids = await receipt.locator("a").evaluateAll((as) => as.map((a) => a.getAttribute("href")!.replace("/work/", "")));
    expect(ids.length).toBeGreaterThan(2);
    for (const id of ids) expect(Experiences.some((e) => e.id === id), id).toBe(true);
    await expect(receipt.getByText("All projects").locator("..")).toContainText(String(siteStats.projects));
  });

  test("a small drag swings it, a hard pull tears it and the next roll prints", async ({ page }) => {
    await page.goto("/");
    const receipt = page.locator(".receipt");
    await expect(receipt).toHaveAttribute("data-live", "");
    await page.waitForTimeout(1800); // it has finished printing
    const box = (await receipt.boundingBox())!;
    const x = box.x + box.width / 2;
    const y = box.y + box.height - 20;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 60, y, { steps: 5 });
    await page.mouse.up();
    await expect(receipt).toHaveAccessibleName("Projects: Shops");
    await expect(page).toHaveURL(/\/$/);
    await page.waitForTimeout(1500);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 500, y + 250, { steps: 15 });
    await page.mouse.up();
    await expect(receipt).toHaveAccessibleName("Projects: Hotels and travel", { timeout: 6000 });
  });

  for (const width of [1024, 1280, 1440, 1920]) {
    test(`never covers the headline at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);
      const paper = (await page.locator(".receipt").boundingBox())!;
      const ends = await page.locator(".hero-line").evaluateAll((lines) =>
        lines.map((l) => {
          const r = document.createRange();
          r.selectNodeContents(l);
          return r.getBoundingClientRect().right;
        })
      );
      expect(Math.max(...ends)).toBeLessThan(paper.x);
    });
  }

  test("is a plain, complete list under reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator(".receipt")).toBeVisible();
    await expect(page.locator(".receipt")).not.toHaveAttribute("data-live");
    await expect(page.locator(".pay-steps li").last()).toBeVisible();
  });
});

test("the order is only paid at the last step", async ({ page }) => {
  await page.goto("/");
  const at = (share: number) =>
    page.evaluate((s) => {
      const el = document.querySelector<HTMLElement>("#pay")!;
      window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + (el.offsetHeight - innerHeight) * s, behavior: "instant" });
    }, share);
  await at(0.7);
  await expect(page.locator(".pay-word")).toHaveText("Unpaid");
  await at(0.95);
  await expect(page.locator(".pay-word")).toHaveText("Paid");
});

test("ticked services travel to the contact form", async ({ page }) => {
  await page.goto("/");
  await page.getByText("POS systems", { exact: true }).click();
  await page.getByText("Mobile apps", { exact: true }).click();
  await page.getByRole("link", { name: "Take it to Kalana" }).click();
  await expect(page).toHaveURL(/\/contact\?need=pos,mobile$/);
  await expect(page.getByLabel("Message")).toHaveValue(/1 x Mobile apps\n1 x POS systems/);
});

test.describe("work index", () => {
  test("search narrows, the address keeps it, and clearing restores all", async ({ page }) => {
    await page.goto("/work");
    await expect(page.getByLabel("Search")).toBeEnabled();
    await page.getByLabel("Search").pressSequentially("shopify");
    await expect(page).toHaveURL(/q=shopify/);
    await expect(page.getByLabel("Search")).toBeFocused();
    await expect(page.getByRole("status")).toContainText(`of ${Experiences.length} projects`);
    await page.getByLabel("Search").fill("zzzz");
    await expect(page.getByText("Nothing in the book matches that.")).toBeVisible();
    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect(page.getByTestId("work-index").getByRole("listitem")).toHaveCount(Experiences.length);
  });

  test("opens filtered from a link", async ({ page }) => {
    await page.goto("/work?tech=Go");
    await expect(page.getByRole("status")).toContainText("using Go");
    await expect(page.getByTestId("work-index")).toContainText("Hyda ERP");
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the home page and the work index are complete", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".receipt")).toBeVisible();
    await expect(page.locator(".pay-steps li").last()).toBeVisible();
    await page.goto("/work");
    await expect(page.getByTestId("work-index").first().getByRole("listitem")).toHaveCount(Experiences.length);
  });
});

test("the phone menu opens, moves you on and closes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect(async () => {
    await page.getByRole("button", { name: "Menu" }).click({ timeout: 1000 });
    await expect(menu).toBeVisible({ timeout: 500 });
  }).toPass();
  await menu.getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(menu).toBeHidden();
});

test("the skip link is first", async ({ page, browserName }) => {
  await page.goto("/about");
  test.skip(browserName === "webkit", "Safari only tabs to links when the visitor turns that on");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
});

test.describe("contact form", () => {
  test("checks a field once touched", async ({ page }) => {
    await page.goto("/contact");
    await page.getByLabel("Email").fill("not an email");
    await page.getByLabel("Email").blur();
    await expect(page.getByText("Please enter a valid email.")).toBeVisible();
    await expect(page.getByLabel("Email")).toHaveAttribute("aria-invalid", "true");
  });

  test("keeps everything typed when sending fails, then confirms a real send", async ({ page }) => {
    let fail = true;
    // Never reaches the mailer.
    await page.route("**/api/contact", (route) =>
      route.fulfill(fail ? { status: 500, contentType: "application/json", body: '{"error":"x"}' } : { status: 200, contentType: "application/json", body: '{"ok":true}' })
    );
    await page.goto("/contact");
    await page.getByLabel("Name").fill("Ann Perera");
    await page.getByLabel("Email").fill("ann@example.com");
    await page.getByLabel("Message").fill("I would like a booking system for my guest house.");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.locator("form [role=alert]")).toContainText("Everything you typed is still here");
    await expect(page.getByLabel("Name")).toHaveValue("Ann Perera");
    fail = false;
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Received" })).toBeVisible();
  });
});

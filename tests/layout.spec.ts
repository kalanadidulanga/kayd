import { test, expect } from "@playwright/test";

// Regressions from earlier reviews, kept for what a visitor would see.

test.use({ viewport: { width: 1440, height: 900 } });

test("a full-page screenshot is framed, not shown at full length", async ({ page }) => {
  // Best Birder's screenshot is 1920x9612. Unframed, it pushed the content
  // five thousand pixels down the page.
  await page.goto("/work/bestbirdersl");
  const cover = page.getByRole("img", { name: "Best Birder SL screenshot" });
  await expect(cover).toBeVisible();
  const box = await cover.boundingBox();
  expect(box!.height).toBeLessThan(900);
});

test("hover previews add no scroll space below the footer", async ({ page }) => {
  await page.goto("/work");
  for (let y = 0; y < 8000; y += 800) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(50);
  }
  await page.waitForLoadState("networkidle");
  const gap = await page.evaluate(() => {
    const footer = document.querySelector("footer")!;
    const bottom = footer.getBoundingClientRect().bottom + window.scrollY;
    return document.documentElement.scrollHeight - bottom;
  });
  expect(gap).toBeLessThanOrEqual(1);
});

test("every aria-labelledby names a real element", async ({ page }) => {
  for (const path of ["/about", "/work/hotel-management-system", "/work"]) {
    await page.goto(path);
    const broken = await page.evaluate(() =>
      Array.from(document.querySelectorAll("[aria-labelledby]")).flatMap((el) =>
        el
          .getAttribute("aria-labelledby")!
          .split(/\s+/)
          .filter((id) => !document.getElementById(id))
      )
    );
    expect(broken, path).toEqual([]);
  }
});

test("email links open the mail app, not a blank tab", async ({ page }) => {
  for (const path of ["/contact", "/"]) {
    await page.goto(path);
    const targets = await page.locator('a[href^="mailto:"]').evaluateAll((links) => links.map((a) => a.getAttribute("target")));
    expect(targets.length).toBeGreaterThan(0);
    expect(targets.every((t) => t === null), `${path}: ${targets}`).toBe(true);
  }
});

for (const width of [768, 1280]) {
  test(`the contact email fits on one line at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/contact");
    const box = await page.locator("main a[href^='mailto:'] span").boundingBox();
    expect(box!.height).toBeLessThan(36);
  });
}

test("Instagram is linked on the contact page and in the footer", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.locator("a[href='https://www.instagram.com/i_m_kayd']")).toHaveCount(2);
});

for (const width of [320, 360, 768, 1920]) {
  test(`no page scrolls sideways at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/work", "/work/operations-crm-platform", "/about", "/lab", "/notes", "/contact", "/resume"]) {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
  });
}

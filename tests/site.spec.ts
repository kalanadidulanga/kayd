import { test, expect, type Page } from "@playwright/test";

import { Experiences } from "../config/experience";

test.use({ viewport: { width: 1440, height: 900 } });

const PAGES = ["/", "/work", "/work/kendara", "/work/project-mouse", "/about", "/lab", "/notes", "/notes/one-ledger-for-every-report", "/contact", "/resume"];
const INK = "rgb(35, 16, 47)";
const CREAM = "rgb(255, 240, 220)";
const CORAL = "rgb(255, 111, 97)";
const WORN: Record<string, string> = { ink: `${INK}/${CREAM}`, cream: `${CREAM}/${INK}`, coral: `${CORAL}/${INK}` };

const live = (page: Page) => expect(page.locator(".flow")).toHaveAttribute("data-live", "true");
const goTo = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + Math.min(0, (el.clientHeight - innerHeight) / 2), behavior: "instant" }));

test("the page wears the tone of the section in view", async ({ page }) => {
  await page.goto("/lab");
  await live(page);
  for (const [selector, tone] of [["#experiment", "cream"], ["#tool", "coral"], ["#archive", "ink"], [".foot", "coral"]]) {
    await goTo(page, selector);
    await expect(page.locator("html")).toHaveAttribute("data-tone", tone);
    // Ink on cream is over 14:1 and ink on coral over 6:1. No other pair is allowed.
    await expect.poll(() => page.evaluate(() => `${getComputedStyle(document.documentElement).backgroundColor}/${getComputedStyle(document.documentElement).color}`)).toBe(WORN[tone]);
  }
});

for (const path of PAGES) {
  test(`the lines part around every word on ${path}`, async ({ page }) => {
    await page.goto(path);
    // Text outside a rock would have lines running through it.
    const bare = await page.evaluate(() => {
      const rock = "[data-rock], .on-ink, .on-paper, .top-flow :is(h1, p, ul, dl, form, .key, .link), script, style, .sr-only, [aria-hidden=true]";
      const walk = document.createTreeWalker(document.querySelector("main")!, NodeFilter.SHOW_TEXT);
      const out: string[] = [];
      while (walk.nextNode()) {
        const text = walk.currentNode.textContent!.trim();
        if (text && !walk.currentNode.parentElement!.closest(rock)) out.push(text.slice(0, 50));
      }
      return out;
    });
    expect(bare).toEqual([]);
  });
}

test.describe("home", () => {
  test("the work floats past as you scroll", async ({ page }) => {
    await page.goto("/");
    const river = page.locator(".river");
    await expect(river).toHaveAttribute("data-live", "true");
    const last = river.locator(".raft").last();
    await expect(last).not.toBeInViewport();
    await river.evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().bottom + scrollY - innerHeight * 1.1, behavior: "instant" }));
    await expect(page.getByRole("link", { name: "See all of them" })).toBeInViewport();
    await expect(last).toBeInViewport();
  });

  test("the services you pick travel to the contact form", async ({ page }) => {
    await page.goto("/");
    const pos = page.getByRole("button", { name: "POS systems", exact: true });
    await expect(async () => {
      if ((await pos.getAttribute("aria-pressed")) !== "true") await pos.click();
      await expect(pos).toHaveAttribute("aria-pressed", "true", { timeout: 500 });
    }).toPass();
    await page.getByRole("button", { name: "Mobile apps", exact: true }).click();
    await expect(page.getByText("2 picked.")).toBeVisible();
    await page.getByRole("link", { name: "Send me the list" }).click();
    await expect(page).toHaveURL(/\/contact\?need=pos,mobile$/);
    await expect(page.getByLabel("Message")).toHaveValue(/- Mobile apps\n- POS systems/);
  });

  test("is a still, complete page under reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator(".raft").last()).toBeVisible();
    await expect(page.locator(".river")).not.toHaveAttribute("data-live");
    await expect(page.locator(".flow")).not.toHaveAttribute("data-live");
  });
});

test("the header folds on the way down and opens on the way up", async ({ page }) => {
  await page.goto("/about");
  await live(page);
  const head = page.locator(".head");
  await expect(head).toHaveAttribute("data-top", "true");
  // Held to a width at the top as well: it once ran edge to edge on wide screens.
  await page.setViewportSize({ width: 1920, height: 1000 });
  await expect.poll(async () => (await page.locator(".head-bar").boundingBox())!.width).toBeLessThanOrEqual(1250);
  await page.mouse.move(700, 600);
  await page.mouse.wheel(0, 1100);
  await expect(head).toHaveAttribute("data-fold", "true");
  await expect(page.locator(".head-part")).toHaveText("Roles");
  await page.mouse.wheel(0, -300);
  await expect(head).not.toHaveAttribute("data-fold");
});

test("the section name fits beside the logo on a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const path of ["/", "/about", "/lab", "/work/operations-crm-platform"]) {
    await page.goto(path);
    await live(page);
    const gaps = await page.evaluate(() => {
      const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
      const part = document.querySelector(".head-part")!;
      return [...document.querySelectorAll<HTMLElement>("[data-stop]")].map((el) => {
        part.textContent = el.dataset.stop!;
        return Math.min(box(".head-part").left - box(".head-logo").right, box(".head-menu").left - box(".head-part").right);
      });
    });
    expect(Math.min(...gaps), path).toBeGreaterThanOrEqual(6);
  }
});

test("the scroll bar can be dragged", async ({ page }) => {
  await page.goto("/about");
  await expect(page.locator(".wave .mark").first()).toBeAttached();
  const box = (await page.locator(".wave-hit").boundingBox())!;
  const x = box.x + box.width / 2;
  await page.mouse.move(x, box.y + 20);
  await page.mouse.down();
  await page.mouse.move(x, box.y + box.height * 0.6, { steps: 6 });
  await page.mouse.up();
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(500);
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
    await expect(page.getByText("No project matches that.")).toBeVisible();
    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect(page.getByTestId("work-index").getByRole("listitem")).toHaveCount(Experiences.length);
  });

  test("pointing at a project shows its screen", async ({ page }) => {
    await page.goto("/work");
    await expect(page.getByLabel("Search")).toBeEnabled();
    await page.getByRole("link", { name: /^Neon Snake/ }).focus();
    await expect(page.locator(".peek img").last()).toHaveAttribute("src", /snake/i);
  });

  test("keeps the same rows once the page wakes up, so an early click lands", async ({ page }) => {
    await page.addInitScript(() => {
      new MutationObserver((_, o) => {
        const row = document.querySelector(".row");
        if (row) ((window as never as { row: Element }).row = row), o.disconnect();
      }).observe(document, { childList: true, subtree: true });
    });
    await page.goto("/work");
    await expect(page.getByLabel("Search")).toBeEnabled();
    expect(await page.evaluate(() => (window as never as { row: Element }).row.isConnected)).toBe(true);
  });

  test("a skill on the About page opens the work that uses it", async ({ page }) => {
    await page.goto("/about");
    await page.locator("#skills").getByRole("link", { name: /^Shopify/ }).click();
    await expect(page.getByRole("status")).toContainText("using Shopify");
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
    await expect(page.locator(".raft").last()).toBeVisible();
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

test("the current really is drawn, on a phone and a desktop", async ({ page }) => {
  for (const [width, height] of [[390, 800], [1280, 800]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    if (!(await page.evaluate(() => !!document.createElement("canvas").getContext("webgl")))) test.skip();
    await expect(page.locator(".flow[data-live]")).toBeAttached();
    // Counts coral pixels in a strip the hero's words never reach.
    const coral = async () => {
      const png = (await page.screenshot({ clip: { x: 0, y: height - 160, width, height: 150 } })).toString("base64");
      return page.evaluate(async (src) => {
        const img = new Image();
        img.src = `data:image/png;base64,${src}`;
        await img.decode();
        const c = document.createElement("canvas");
        c.width = img.width;
        c.height = img.height;
        const g = c.getContext("2d")!;
        g.drawImage(img, 0, 0);
        const d = g.getImageData(0, 0, c.width, c.height).data;
        let n = 0;
        for (let i = 0; i < d.length; i += 4) if (d[i] > 120 && d[i] > d[i + 2] * 1.5) n++;
        return n;
      }, png);
    };
    await expect.poll(coral, { timeout: 15_000 }).toBeGreaterThan(150);
  }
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
      route.fulfill(fail ? { status: 500, contentType: "application/json", body: '{"error":"x"}' } : { status: 200, contentType: "application/json", body: '{"ok":true,"copied":true}' })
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
    await expect(page.getByRole("status").filter({ hasText: "Received" })).toContainText("a copy is on its way to ann@example.com");
  });
});

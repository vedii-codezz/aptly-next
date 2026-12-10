import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { EXTRACTION, JOB, RESUME } from "./fixtures";

const axe = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
  return violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length}× ${v.nodes[0]?.target.join(" ")}`);
};

const setTheme = async (page: Page, theme: "light" | "dark") => {
  await page.addInitScript((t) => localStorage.setItem("aptly-theme", t), theme);
};

/** Scroll the whole page so every scroll-triggered and in-view element reaches its final state. */
const settle = async (page: Page) => {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y <= h; y += 400) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(30); }
  await page.evaluate(() => document.querySelectorAll<HTMLElement>("[role=region]").forEach((r) => { r.scrollTop = r.scrollHeight; }));
  await page.waitForTimeout(900);
};

const toReview = async (page: Page) => {
  await page.route("**/api/extract-job", (r) => r.fulfill({ json: { success: true, data: EXTRACTION } }));
  await page.goto("/analyze");
  await page.getByRole("textbox", { name: "Your resume" }).fill(RESUME);
  await page.getByRole("textbox", { name: "The job", exact: true }).fill(JOB);
  await page.getByRole("button", { name: "Read the requirements" }).click();
  await expect(page.getByRole("button", { name: "Score my resume" })).toBeVisible();
};

for (const theme of ["light", "dark"] as const) {
  test.describe(`axe, ${theme}`, () => {
    test.beforeEach(({ page }) => setTheme(page, theme));

    for (const path of ["/", "/analyze", "/report/sample", "/report"]) {
      test(`${path} has no violations`, async ({ page }) => {
        await page.goto(path);
        await settle(page);
        expect(await axe(page)).toEqual([]);
      });
    }

    test("analyze review step has no violations", async ({ page }) => {
      await toReview(page);
      await page.waitForTimeout(600);
      expect(await axe(page)).toEqual([]);
    });
  });
}

test("hero headline lines are fully revealed by the animation itself", async ({ page }) => {
  await page.goto("/");
  // Well before the 2.5s CSS safety net, so this checks the GSAP reveal, not the fallback.
  await page.waitForTimeout(1600);
  const offsets = await page.locator("[data-line]").evaluateAll((ls) => ls.map((l) => new DOMMatrix(getComputedStyle(l).transform).m42));
  expect(offsets.length).toBe(2);
  expect(offsets.every((y) => Math.abs(y) < 1)).toBe(true);
});

test.describe("narrow phone (390px)", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the status key and its section fit inside the screen", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("section[aria-labelledby=how]");
    await section.scrollIntoViewIfNeeded();
    await page.waitForTimeout(900);
    const overflow = await section.evaluate((sec) => {
      const width = document.documentElement.clientWidth;
      return [...sec.querySelectorAll<HTMLElement>("*")]
        .filter((el) => !el.closest("[aria-hidden=true]") && el.getClientRects().length)
        .filter((el) => el.getBoundingClientRect().right > width + 0.5 || el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== "visible")
        .map((el) => `${el.tagName} "${el.textContent?.trim().slice(0, 30)}"`);
    });
    expect(overflow).toEqual([]);
    // Each description sits inside the viewport, wrapping instead of running off the edge.
    const dd = await section.locator("dd").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().right));
    expect(dd.length).toBe(4);
    expect(dd.every((r) => r <= 390)).toBe(true);
  });

  test("decorative marks stay clear of text and buttons", async ({ page }) => {
    await page.goto("/");
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y <= h; y += 400) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(30); }
    await page.waitForTimeout(600);
    const clashes = await page.evaluate(() => {
      const box = (el: Element) => { const r = el.getBoundingClientRect(); return { l: r.left + scrollX, r: r.right + scrollX, t: r.top + scrollY, b: r.bottom + scrollY }; };
      const hit = (a: ReturnType<typeof box>, b: ReturnType<typeof box>) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
      // The sample's block is deliberately behind the opaque report frame.
      const marks = [...document.querySelectorAll("[data-parallax]:not([data-parallax=behind])")].filter((el) => getComputedStyle(el).display !== "none");
      const content = [...document.querySelectorAll("main h1, main h2, main h3, main p, main a, main button, main dd, main dt")];
      return marks.flatMap((m) => content.filter((c) => hit(box(m), box(c))).map((c) => `${m.tagName}.${m.className.toString().slice(0, 20)} × ${c.tagName} "${c.textContent?.trim().slice(0, 25)}"`));
    });
    expect(clashes).toEqual([]);
  });
});


test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("landing shows every scroll moment in its final state without scrolling", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(500);
    const state = await page.evaluate(() => ({
      strike: getComputedStyle(document.querySelector("[data-strike]")!).transform,
      line: getComputedStyle(document.querySelector("[data-draw-line]")!).transform,
      rows: [...document.querySelectorAll("[data-ledger-row]")].map((e) => getComputedStyle(e).opacity),
      gsapStyles: [...document.querySelectorAll("[data-strike],[data-draw-line],[data-ledger-row],[data-rise]")].filter((e) => e.getAttribute("style")).length,
    }));
    expect(state).toEqual({ strike: "none", line: "none", rows: ["1", "1", "1"], gsapStyles: 0 });
  });

  test("report verdict and rows appear at once, with no running animations", async ({ page }) => {
    // Everything is visible and still from the first paint, before hydration decides anything.
    const look = () => page.evaluate(() =>
      [document.querySelector("[data-reveal]:not(li)")!, ...document.querySelectorAll("section[aria-labelledby=requirements] li")].map((e) => {
        const s = getComputedStyle(e);
        return `${s.opacity}|${e.tagName === "LI" ? s.transform : ""}`;
      }));
    await page.goto("/report/sample");
    const first = await look();
    expect(first.every((v) => v.startsWith("1|"))).toBe(true);
    expect(first.filter((v) => v.endsWith("|none") || v === "1|").length).toBe(first.length);
    // Nothing changes afterwards, even for rows far below the fold.
    await page.waitForTimeout(800);
    expect(await look()).toEqual(first);
  });

  // Ignores the 0.01ms transitions the reduced-motion CSS leaves behind; real fades last 250ms+.
  test("analyze step change does not animate", async ({ page }) => {
    await toReview(page);
    const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && Number(a.effect?.getTiming().duration) > 50).length);
    expect(running).toBe(0);
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  for (const path of ["/", "/report/sample"]) {
    test(`${path} is fully visible`, async ({ page }) => {
      await page.goto(path);
      const hidden = await page.evaluate(() => [...document.querySelectorAll("[data-reveal]")].filter((e) => getComputedStyle(e).opacity !== "1").length);
      expect(hidden).toBe(0);
    });
  }
});

test.describe("keyboard", () => {
  test("skip link is the first stop and moves focus to the main content", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: /skip/i });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
  });

  test("every focused control on the landing page shows a visible focus ring", async ({ page }) => {
    await page.goto("/");
    const missing: string[] = [];
    let stops = 0;
    // Walk every tab stop until focus leaves the page.
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press("Tab");
      const info = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        if (el === document.body) return null;
        const s = getComputedStyle(el);
        return { name: el.getAttribute("aria-label") || el.textContent?.trim().slice(0, 30) || el.tagName, ring: s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0 };
      });
      if (!info) break;
      stops++;
      if (!info.ring) missing.push(info.name);
    }
    expect(stops).toBeGreaterThan(5);
    expect(missing).toEqual([]);
  });

  test("the whole analyze flow works from the keyboard", async ({ page }) => {
    await page.route("**/api/extract-job", (r) => r.fulfill({ json: { success: true, data: EXTRACTION } }));
    await page.goto("/analyze");
    await page.getByRole("textbox", { name: "Your resume" }).focus();
    await page.keyboard.insertText(RESUME);
    await page.getByRole("textbox", { name: "The job", exact: true }).focus();
    await page.keyboard.insertText(JOB);
    await page.getByRole("button", { name: "Read the requirements" }).focus();
    await page.keyboard.press("Enter");
    // Focus moves to the new step's heading so screen readers announce it.
    await expect(page.locator("h2:focus")).toHaveCount(1);
    await page.getByRole("textbox", { name: "GPA" }).focus();
    await page.keyboard.insertText("8.6");
    await page.getByRole("textbox", { name: "City you live in" }).focus();
    await page.keyboard.insertText("Bengaluru");
    const yes = page.getByRole("group", { name: "Can you work on-site where this job is?" }).getByRole("radio", { name: "Yes" });
    await yes.focus();
    await page.keyboard.press("Space");
    await expect(yes).toBeChecked();
    const ringOnLabel = await yes.evaluate((r) => { const s = getComputedStyle(r.closest("label")!); return s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0; });
    expect(ringOnLabel, "the visible option shows focus for its hidden radio").toBe(true);
    await page.getByRole("button", { name: "Score my resume" }).focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/report$/);
    await expect(page.getByRole("region", { name: "Verdict" }).getByText("YOU CAN APPLY", { exact: true })).toBeVisible();
  });
});

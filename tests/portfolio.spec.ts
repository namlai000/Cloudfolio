import { adaptiveQuality } from "../src/world/quality.js";
import { expect, test } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";

for (const width of [320, 390, 768, 1360]) {
  test(`navigation and project details at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 840 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("article")).toHaveCount(2);
    await page.keyboard.press("Tab");
    await expect(page.locator(".skip")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("main")).toBeFocused();
    for (const link of await page.locator("nav a").all()) {
      await link.click();
      await expect(
        page.locator((await link.getAttribute("href"))!),
      ).toBeInViewport();
    }
    for (const summary of await page.locator("summary").all()) {
      await summary.focus();
      await page.keyboard.press("Enter");
    }
    await expect(page.locator("details[open]")).toHaveCount(2);
    await expect(page.locator(".flow:visible")).toHaveCount(2);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    if (width === 390 || width === 1360) {
      const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      expect(
        result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      ).toEqual([]);
    }
  });
}

test("content and diagrams remain accessible without scripts", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto(baseURL!);
  await expect(page.locator(".server")).toHaveCount(3);
  await expect(page.locator(".layer-controls")).toBeHidden();
  await expect(page.locator(".primary")).toBeVisible();
  await page.locator("summary").first().click();
  await expect(page.locator(".flow").first()).toBeVisible();
  await page.close();
});

test("interactive model, scroll and replay respect motion preferences", async ({
  page,
}) => {
  await page.setViewportSize({ width: 900, height: 800 });
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto("/");
  const storage = page.getByRole("button", { name: "Storage" });
  await storage.click();
  await expect(storage).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("figcaption span")).toContainText("files");
  const replay = page.getByRole("button", { name: "Replay comparison" });
  await expect(replay).toBeHidden();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.locator(".scene").hover({ position: { x: 90, y: 120 } });
  await expect
    .poll(() =>
      page
        .locator(".scene")
        .evaluate((el) => getComputedStyle(el).getPropertyValue("--yaw")),
    )
    .not.toBe("");
  const spread = () =>
    page
      .locator(".scene")
      .evaluate((el) =>
        parseFloat(getComputedStyle(el).getPropertyValue("--spread")),
      );
  const initial = await spread();
  await page.mouse.wheel(0, 300);
  await expect.poll(spread).toBeGreaterThan(initial);
  await replay.click();
  await expect
    .poll(() =>
      page
        .locator(".comparison")
        .evaluate((el) => el.getAnimations({ subtree: true }).length),
    )
    .toBeGreaterThan(0);
  await page.locator("summary").first().click();
  await page.getByRole("button", { name: "Replay flow" }).first().click();
  await expect
    .poll(() =>
      page
        .locator(".flow")
        .first()
        .evaluate((el) => el.getAnimations({ subtree: true }).length),
    )
    .toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(replay).toBeHidden();
});

test("desktop without WebGL keeps the lightweight portfolio", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto("/");
  await expect(page.locator(".scene")).toBeVisible();
  await expect(page.locator(".world")).toBeHidden();
  await expect(page.locator(".switch-mode")).toHaveCount(0);
  await expect(page.locator(".primary")).toBeVisible();
});

test("slow frames reduce detail and sustained fast frames restore it", () => {
  const adapt = adaptiveQuality(2);
  expect(adapt(0.08)).toBe(2);
  for (let i = 0; i < 60; i++) adapt(0.08);
  expect(adapt(0.08)).toBe(0);
  for (let i = 0; i < 240; i++) adapt(0.016);
  expect(adapt(0.016)).toBe(1);
  for (let i = 0; i < 240; i++) adapt(0.016);
  expect(adapt(0.016)).toBe(2);
});

test("mobile starts the 3D scene automatically with low device resources", async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "hardwareConcurrency", { value: 2 });
  });
  await page.goto("/");
  test.skip(
    !(await page.evaluate(
      () => !!document.createElement("canvas").getContext("webgl2"),
    )),
    "WebGL2 unavailable",
  );
  const world = page.locator(".world");
  await expect(world).toHaveAttribute("data-quality", "low", {
    timeout: 20000,
  });
  await expect(world).toBeVisible();
  await expect(page.getByText("Skip experience")).toHaveCount(0);
  await page
    .locator("article")
    .first()
    .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await expect(page.locator(".sim")).toBeInViewport();
  await expect(world).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(world).toBeHidden();
  await expect(page.locator(".scene")).toBeVisible();
});

import { profileSchema } from "../src/schema";
import { readFileSync } from "node:fs";
const example = JSON.parse(readFileSync("profile.example.json", "utf8"));

test("rejects invalid links, extra fields and ambiguous navigation", () => {
  for (const change of [
    { resume: "/../private.pdf" },
    { links: [{ label: "Bad", url: "javascript:alert(1)" }] },
    { secret: "private" },
    { projects: [] },
    { projects: [example.projects[0], example.projects[0]] },
    {
      career: [
        {
          dates: "2024",
          description: "Test",
          anchor: "missing",
          label: "Missing",
        },
      ],
    },
  ])
    expect(profileSchema.safeParse({ ...example, ...change }).success).toBe(
      false,
    );
});

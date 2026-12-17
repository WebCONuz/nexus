/**
 * Renders the picture for shared links from the landing hero: its live planet, its stars and its
 * headline, laid out for a card. Run it after changing the hero:
 *
 *   npm run dev
 *   npm run assets:og
 */
import path from "node:path";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const outFile = path.resolve(import.meta.dirname, "../src/app/opengraph-image.jpg");
const WIDTH = 1200;
const HEIGHT = 630;

const browser = await chromium.launch();
// Drawn at twice the size and scaled down, for smooth edges.
const page = await browser.newPage({
  viewport: { width: WIDTH, height: HEIGHT },
  deviceScaleFactor: 2,
});
await page.addInitScript(() => {
  const state = { renderQuality: "ultra", motionLevel: "minimal" };
  localStorage.setItem("nexus.settings", JSON.stringify({ version: 1, state }));
});
// tsx wraps named functions in this helper, which the browser does not have.
await page.addInitScript("globalThis.__name = (value) => value");
await page.goto(base);
await page.locator("[data-part=planet] canvas").first().waitFor();
await page.waitForTimeout(3000);

// The canvases are moved, not copied, so they keep drawing in their new place.
await page.evaluate(() => {
  const find = (selector: string) => {
    const element = document.querySelector<HTMLElement>(selector);
    if (!element) throw new Error(`The landing page has no ${selector}`);
    return element;
  };
  const place = (element: HTMLElement | SVGElement, css: string) => {
    element.removeAttribute("class");
    element.style.cssText = `position: absolute; ${css}`;
    return element;
  };

  const card = document.createElement("div");
  card.style.cssText =
    "position: fixed; inset: 0; z-index: 9999; overflow: hidden; background: var(--bg-scene)";
  const shade = document.createElement("div");
  const brand = document.createElement("div");
  brand.append(find("header svg").cloneNode(true), "NEXUS");
  const title = find("#hero-title").cloneNode(true) as HTMLElement;
  title.querySelectorAll<HTMLElement>("*").forEach((part) => {
    part.style.animation = "none";
  });
  title.className = "type-display-xl";
  title.style.cssText =
    "position: absolute; left: 72px; bottom: 60px; font-size: 92px; line-height: 1";

  card.append(
    place(find("[data-depth='-10']"), "inset: 0"),
    place(find("[data-part=planet]"), "left: 520px; top: -95px; width: 820px; height: 820px"),
    place(
      shade,
      "inset: 0; background: linear-gradient(90deg, var(--bg-scene), transparent 62%); opacity: 0.75",
    ),
    place(
      brand,
      "left: 72px; top: 60px; display: flex; align-items: center; gap: 16px; font: 500 24px var(--font-display); letter-spacing: 0.38em",
    ),
    title,
  );
  document.body.append(card);
});
await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
// Long enough for the canvases to take their new size.
await page.waitForTimeout(4000);

const shot = await page.screenshot();
await browser.close();
const { size } = await sharp(shot)
  .resize(WIDTH, HEIGHT)
  .jpeg({ quality: 88, mozjpeg: true })
  .toFile(outFile);
console.log(`${path.relative(process.cwd(), outFile)} · ${Math.round(size / 1024)} KB`);

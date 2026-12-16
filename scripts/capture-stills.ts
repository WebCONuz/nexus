/**
 * Photographs every planet and layer in the running app, for visitors without WebGL or with
 * reduced motion. Run it after changing a texture or the planet scene:
 *
 *   npm run dev
 *   npm run assets:stills
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { planets } from "../src/entities/planet";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const outDir = path.resolve(import.meta.dirname, "../public/assets/stills");
const SIZE = 1200;

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: SIZE, height: SIZE } });
// The planet must not turn while it is photographed.
await page.addInitScript(() => {
  const state = { renderQuality: "ultra", motionLevel: "minimal" };
  localStorage.setItem("nexus.settings", JSON.stringify({ version: 1, state }));
});

for (const { id } of planets) {
  await page.goto(`${base}/planet/${id}`);
  await page.locator("[data-part=planet] canvas").waitFor();
  await page.waitForTimeout(4000);
  for (const label of ["Surface", "Clouds", "Thermal"]) {
    // Its surface still is the source photograph.
    if (id === "aetherion-prime" && label === "Surface") continue;
    await page
      .getByRole("radiogroup", { name: "Planet layer" })
      .getByRole("radio", { name: label })
      .click();
    const style = await page.addStyleTag({
      content: `
        html, body { background: var(--bg-scene) !important; }
        body * { visibility: hidden !important; }
        [data-part="planet"] canvas { visibility: visible !important; }
        [data-part="planet"] {
          position: fixed !important; inset: 0 !important; z-index: 99 !important;
          width: ${SIZE}px !important; translate: none !important;
        }`,
    });
    // Long enough for the layer to load and fade in.
    await page.waitForTimeout(5000);
    const shot = await page.screenshot();
    await sharp(shot)
      .webp({ quality: 84 })
      .toFile(path.join(outDir, `${id}-${label.toLowerCase()}.webp`));
    await style.evaluate((element) => (element as Element).remove());
    console.log(`${id} ${label}`);
  }
}
await browser.close();

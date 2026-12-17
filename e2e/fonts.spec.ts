import { expect, test } from "@playwright/test";

/** JetBrains Mono has no ʻ (U+02BB), so --font-mono goes on to Space Grotesk for it. */
test("mono text draws ʻ with Space Grotesk", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/manbalar");
  await page.evaluate(async () => {
    const sample = document.createElement("p");
    sample.id = "sample";
    sample.className = "type-overline";
    sample.textContent = "OʻRGANILGAN";
    sample.style.cssText =
      "position:fixed;inset:0 auto auto 0;z-index:999;padding:16px;background:#070a12;color:#fff;font-size:40px;line-height:48px";
    document.body.append(sample);
    const { fontFamily } = getComputedStyle(sample);
    await document.fonts.load(`500 40px ${fontFamily}`, "OʻRGANILGAN");
    await document.fonts.ready;
  });

  // Which fonts the browser really used, as the style panel of the developer tools shows it.
  const session = await page.context().newCDPSession(page);
  await session.send("DOM.enable");
  await session.send("CSS.enable");
  const { root } = await session.send("DOM.getDocument");
  const { nodeId } = await session.send("DOM.querySelector", {
    nodeId: root.nodeId,
    selector: "#sample",
  });
  const { fonts } = await session.send("CSS.getPlatformFontsForNode", { nodeId });
  const used = fonts.map(({ familyName, glyphCount }) => [familyName, glyphCount]);
  expect(used).toContainEqual([expect.stringContaining("JetBrains Mono"), 10]);
  expect(used).toContainEqual([expect.stringContaining("Space Grotesk"), 1]);

  await expect(page.locator("#sample")).toHaveScreenshot("mono-overline.png", {
    maxDiffPixelRatio: 0.02,
  });
});

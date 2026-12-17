import { expect, test } from "@playwright/test";

const pages = [
  { path: "/", heading: /Beyond the Known/ },
  { path: "/universe", heading: "Aetherion" },
  { path: "/explore", heading: "Explore the Unknown" },
  { path: "/galaxy/aetherion", heading: "Aetherion" },
  { path: "/galaxy/unknown", heading: "Unknown" },
  { path: "/system/lyra-vane", heading: "Lyra-Vane" },
  { path: "/planet/aetherion-prime", heading: "Aetherion Prime" },
  { path: "/planet/cinder-reach", heading: "Cinder Reach" },
  { path: "/codex", heading: /Knowledge is the key/ },
  { path: "/codex/the-aether", heading: "The Aether" },
  { path: "/discoveries", heading: "Your corner of the universe." },
  { path: "/profile", heading: "Explorer Vann" },
  { path: "/settings", heading: "Tune your instrument." },
  { path: "/credits", heading: "Image credits" },
];

for (const { path, heading } of pages) {
  test(`${path} renders without errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });

    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    await page.waitForLoadState("networkidle");
    expect(errors).toEqual([]);
  });
}

test("unknown ids and development routes return 404", async ({ request }) => {
  expect((await request.get("/planet/zephyrion")).status()).toBe(404);
  expect((await request.get("/dev/ui")).status()).toBe(404);
});

test("search, save and find an object in Discoveries", async ({ page }) => {
  await page.goto("/codex");
  await page.keyboard.press("Control+k");
  await page.getByRole("combobox").fill("aetherion prime");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/planet/aetherion-prime");

  await page.getByRole("button", { name: "Add to Discoveries", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Aetherion Prime added to Discoveries");
  // By keyboard: a click waits for the toast to stand still, and it only stays for four seconds.
  await page.getByRole("status").getByRole("link", { name: "View" }).press("Enter");
  await expect(page).toHaveURL("/discoveries");

  await page.reload();
  const collection = page.getByRole("region", { name: "Saved to your archive" });
  await expect(collection.getByRole("link", { name: "Aetherion Prime" })).toBeVisible();
});

test("objects without a page open in the Explore preview", async ({ page }) => {
  await page.goto("/explore?object=the-hollow-eye");
  const dialog = page.getByRole("dialog", { name: "The Hollow Eye" });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL("/explore");
});

test("3D scenes fall back to a still under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/universe");
  await page.waitForLoadState("networkidle");
  await expect(page.locator("canvas")).toHaveCount(0);
});

test("the first signal is received while scrolling", async ({ page }) => {
  await page.goto("/");
  const stage = page.locator("[data-part=stage]");
  const counter = page.locator("[data-part=counter]");
  await expect(counter).toHaveText("00.000s");

  // Scroll until the stage lets go.
  await page.getByRole("heading", { name: /In cycle 2291/ }).scrollIntoViewIfNeeded();
  await expect(async () => {
    await page.mouse.wheel(0, 600);
    await expect(stage).toHaveAttribute("data-locked", "true", { timeout: 250 });
  }).toPass();
  await expect(counter).toHaveText("41.000s");
});

test("the first signal shows its final frame under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("[data-part=counter]")).toHaveText("41.000s");
});

test("the hero planet stays next to the headline on ultra-wide screens", async ({ page }) => {
  await page.setViewportSize({ width: 2560, height: 920 });
  await page.goto("/");
  const planet = page.locator("[data-part=planet]");
  const box = await planet.boundingBox();
  expect(box?.x).toBeLessThan(1280);
  expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThan(2560);
});

test("the galaxy map selects from the switcher and leaves the wheel to the page", async ({
  page,
}) => {
  await page.goto("/");
  const section = page.getByRole("region", { name: /Four galaxies/ });
  await section.getByRole("button", { name: /Umbra.*clearance III/i }).click();
  await expect(section.getByRole("heading", { level: 3, name: "Umbra" })).toBeVisible();
  await expect(section.getByRole("link", { name: "Galaxy details" })).toHaveAttribute(
    "href",
    "/galaxy/umbra",
  );

  const map = section.locator("canvas");
  await expect(map).toBeVisible();
  await map.hover();
  const before = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, 400);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before + 200);
});

test("featured discoveries filter by category", async ({ page }) => {
  await page.goto("/");
  const section = page.getByRole("region", { name: /Recently charted/ });
  await expect(section.getByRole("article")).toHaveCount(5);
  // Retried, because a click can land before hydration.
  await expect(async () => {
    await section.getByRole("radio", { name: "Artifacts" }).click();
    await expect(section.getByRole("article")).toHaveCount(2, { timeout: 1000 });
  }).toPass();
  await section.getByRole("link", { name: "Monolith of Vey" }).click();
  await expect(page).toHaveURL("/explore?object=monolith-of-vey");
});

test("sections below the fold can be reached with the keyboard", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const link = page.getByRole("link", { name: "Open the Galactic Archive" });
  await link.focus();
  await expect(link).toBeFocused();
});

test("the instrument window follows the chosen capability", async ({ page }) => {
  await page.goto("/");
  const section = page.getByRole("region", { name: /An instrument/ });
  const camera = section.getByRole("button", { name: /Cinematic camera/ });
  // Retried, because a click can land before hydration.
  await expect(async () => {
    await camera.click();
    await expect(camera).toHaveAttribute("aria-pressed", "true", { timeout: 500 });
  }).toPass();
  await expect(section.getByText(/^LOCKED/)).toHaveCSS("opacity", "1");
  await expect(section.getByRole("link", { name: "Open the explorer" })).toHaveAttribute(
    "href",
    "/universe",
  );
});

test("entering NEXUS jumps through hyperspace", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const overlay = page.locator("[data-part=hyperspace]");
  await page.getByRole("link", { name: "Enter NEXUS" }).click();
  await expect(overlay).toBeVisible();
  await expect(page).toHaveURL("/universe");
  await expect(overlay).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1, name: "Aetherion" })).toBeVisible();
});

test("reduced motion enters NEXUS without the jump", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("link", { name: "Enter NEXUS" }).click();
  await expect(page.locator("[data-part=hyperspace]")).toHaveCount(0);
  await expect(page).toHaveURL("/universe");
});

test("planet layers switch on the live planet", async ({ page }) => {
  await page.goto("/planet/aetherion-prime");
  const layers = page.getByRole("radiogroup", { name: "Planet layer" });
  await expect(page.locator("[data-part=planet] canvas")).toBeVisible();
  await expect(page.getByText("Drag to rotate")).toBeVisible();
  await layers.getByRole("radio", { name: "Thermal" }).click();
  await expect(page.getByText(/Scale from.*−58 °C/)).toBeVisible();
});

test("planet layers switch between stills under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/planet/cinder-reach");
  const image = page.locator("[data-part=planet] img");
  await expect(image).toHaveAttribute("src", /cinder-reach-surface/);
  // Retried, because a click can land before hydration.
  await expect(async () => {
    await page.getByRole("radio", { name: "Clouds" }).click();
    await expect(image).toHaveAttribute("src", /cinder-reach-clouds/, { timeout: 1000 });
  }).toPass();
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.getByText("Drag to rotate")).toHaveCount(0);
});

test("planet charts switch data and read out with the keyboard", async ({ page }) => {
  await page.goto("/planet/aetherion-prime");
  const section = page.getByRole("region", { name: /Live readings/ });
  const nitrogen = section.getByRole("list", { name: /Gases by/ }).getByText("56.6%");
  // Retried, because a click can land before hydration.
  await expect(async () => {
    await section.getByRole("radio", { name: "Mass" }).click();
    await expect(nitrogen).toBeVisible({ timeout: 1000 });
  }).toPass();

  const temperature = section.getByRole("slider", { name: /Temperature/ });
  await expect(temperature).toHaveAttribute("aria-valuetext", "Equator, 21.4 °C");
  await temperature.press("ArrowRight");
  await expect(temperature).toHaveAttribute("aria-valuetext", "10° N, 17 °C");

  const energy = section.getByRole("slider", { name: /Energy/ });
  await expect(energy).toHaveAttribute("aria-valuetext", "Cycle 2296.08, Beacon surge · 3.4×");
  await section.getByRole("radio", { name: "96c" }).click();
  await expect(energy).toHaveAttribute("aria-valuetext", /2296\.08 – 2296\.11/);
});

test("the explorer flies from the galaxy to a planet and back", async ({ page }) => {
  // Test browsers draw 3D on the CPU. The lowest quality keeps the page responsive there.
  await page.addInitScript(() => {
    const state = { renderQuality: "low", starCount: 10_000 };
    localStorage.setItem("nexus.settings", JSON.stringify({ version: 1, state }));
  });
  await page.goto("/universe");
  const navigation = page.getByRole("navigation", { name: "Universe" });
  // Retried, because a click can land before hydration.
  await expect(async () => {
    await navigation.getByRole("button", { name: "Star Systems", exact: true }).click();
    await expect(navigation.getByRole("region")).toBeVisible({ timeout: 1000 });
  }).toPass();
  await navigation.getByRole("button", { name: /Lyra-Vane/ }).click();
  await expect(page).toHaveURL("/universe?focus=lyra-vane");
  await expect(page.getByRole("heading", { level: 1, name: "Lyra-Vane" })).toBeVisible();

  const planets = page.getByRole("list", { name: "Planets of Lyra-Vane" });
  await planets.getByRole("button", { name: "Aetherion Prime" }).click();
  const panel = page.getByRole("region", { name: "Aetherion Prime" });
  await expect(panel.getByText("18,140")).toBeVisible();
  await expect(panel.getByRole("link", { name: "Explore details" })).toHaveAttribute(
    "href",
    "/planet/aetherion-prime",
  );

  await page.keyboard.press("Escape");
  await expect(page).toHaveURL("/universe?focus=lyra-vane");
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL("/universe");
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1, name: "Lyra-Vane" })).toBeVisible();
});

test("a shared link opens the explorer on its object", async ({ page }) => {
  await page.goto("/universe?focus=the-hollow-eye");
  await expect(page.getByRole("heading", { level: 1, name: "The Hollow Eye" })).toBeVisible();
  await expect(page.getByRole("radio", { name: "Anomalies" })).toBeChecked();
});

test("the explorer stays usable under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/universe");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("button", { name: "Zoom in" }).first()).toBeDisabled();
  await page.locator("[data-marker=tessaly]").click();
  await expect(page.getByRole("heading", { level: 1, name: "Tessaly" })).toBeVisible();
});

test("phones open an object in a sheet that leaves the map usable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/universe?focus=lyra-vane");
  const sheet = page.getByRole("dialog", { name: "Lyra-Vane" });
  await expect(sheet).toBeVisible();
  await page.getByRole("button", { name: "Back to Aetherion" }).click();
  await expect(sheet).toBeHidden();
  await expect(page).toHaveURL("/universe");
});

test("the galaxy map pans, zooms and opens a system", async ({ page }) => {
  await page.goto("/galaxy/aetherion");
  await page.waitForLoadState("networkidle");
  const map = page.getByRole("region", { name: "Charted routes of Aetherion" });
  const chart = map.locator("[data-part=chart]");
  const cursor = map.locator("[data-part=cursor]");
  const selected = map.getByRole("region", { name: "Selected object" });
  const tessaly = map.locator("[data-marker=tessaly]");
  await expect(selected.getByRole("heading", { name: "Lyra-Vane" })).toBeVisible();
  await chart.scrollIntoViewIfNeeded();

  // The cursor reads the sector of the object under it.
  await map.locator("[data-marker=hollowmere]").hover();
  await expect(cursor).toContainText("CURSOR AE-13 · 22h 4");

  // A drag moves the chart by the same distance and selects nothing on the way.
  const before = (await tessaly.boundingBox())!;
  const start = { x: before.x + before.width / 2, y: before.y + before.height / 2 };
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + 120, start.y + 40, { steps: 6 });
  await page.mouse.up();
  const after = (await tessaly.boundingBox())!;
  expect(after.x - before.x).toBeCloseTo(120, -1);
  expect(after.y - before.y).toBeCloseTo(40, -1);
  await expect(selected.getByRole("heading", { name: "Lyra-Vane" })).toBeVisible();

  await tessaly.click();
  await expect(selected.getByRole("link", { name: "Open system" })).toHaveAttribute(
    "href",
    "/system/tessaly",
  );

  await map.getByRole("button", { name: "Zoom in" }).click();
  await expect(cursor).toContainText("ZOOM 1.5×");
  await chart.focus();
  await page.keyboard.press("+");
  await expect(cursor).toContainText("ZOOM 2.3×");
  await map.getByRole("button", { name: "Reset the map" }).click();
  await expect(cursor).toContainText("CENTRE AE-01");
  await expect(cursor).toContainText("ZOOM 1.0×");

  // Ctrl + wheel belongs to the map, the plain wheel to the page.
  await chart.hover({ position: { x: 300, y: 400 } });
  await page.keyboard.down("Control");
  await page.mouse.wheel(0, -200);
  await page.keyboard.up("Control");
  await expect(cursor).not.toContainText("ZOOM 1.0×");
  const scroll = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, 300);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(scroll + 150);
});

test("a galaxy without surveys still maps its known sites", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/galaxy/unknown");
  const map = page.getByRole("region", { name: "Known sites in Unknown" });
  await expect(map.locator("[data-marker=the-vey-shard]")).toBeVisible();
  await expect(map.locator("[data-part=cursor]")).toContainText("Unresolved");
  await expect(page.getByRole("heading", { name: "No published surveys" })).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(0);
});

test("a star system opens its worlds from the orbits", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/system/lyra-vane");
  // Ten browsers drawing 3D on one CPU can keep the scene waiting.
  await expect(page.locator("[data-part=orbits] canvas")).toBeVisible({ timeout: 15_000 });
  const planets = page.getByRole("list", { name: "Planets of Lyra-Vane" });
  const whole = planets.getByRole("button", { name: "Whole system" });
  await expect(whole).toHaveAttribute("aria-pressed", "true");

  await planets.getByRole("button", { name: "Aetherion Prime" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Aetherion Prime" })).toBeVisible();
  await expect(page.getByText("1.02 AU")).toBeVisible();
  await expect(page.getByRole("link", { name: "Explore planet" })).toHaveAttribute(
    "href",
    "/planet/aetherion-prime",
  );

  // Known by name only: it has a place in the system, but no page.
  await planets.getByRole("button", { name: "Veil" }).click();
  await expect(page.getByText("No survey record")).toBeVisible();
  await expect(page.getByRole("link", { name: "Explore planet" })).toHaveCount(0);

  await page.keyboard.press("Escape");
  await expect(whole).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("4.7 Gyr")).toBeVisible();
  expect(errors).toEqual([]);
});

test("star systems stay usable under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/system/lyra-vane");
  await page.waitForLoadState("networkidle");
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.locator("[data-part=orbits] [data-world=Halcyon] circle").click();
  await expect(page.getByRole("heading", { level: 2, name: "Halcyon" })).toBeVisible();
});

test("the archive keeps its filters in the address", async ({ page }) => {
  await page.goto("/explore?kind=star-system&galaxy=aetherion&sort=newest&view=list");
  const rows = page.getByRole("table").getByRole("row");
  await expect(page.getByRole("button", { name: /^Star Systems/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(rows.nth(1)).toContainText("Vessa");
  await expect(rows.last()).toContainText("Corvane");

  await page.getByRole("button", { name: /^Anomalies/ }).click();
  await expect(page).toHaveURL("/explore?kind=anomaly&galaxy=aetherion&sort=newest&view=list");
  await expect(rows).toHaveCount(2);
  await page.goBack();
  await expect(rows.nth(1)).toContainText("Vessa");

  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page).toHaveURL("/explore?sort=newest&view=list");
  const search = page.getByRole("searchbox", { name: "Search the catalogue" });
  await search.pressSequentially("vey shard");
  await expect(search).toHaveValue("vey shard");
  await expect(page).toHaveURL(/q=vey\+shard/);

  // The preview opens on top of the results and leaves them as they were.
  await page.getByRole("link", { name: "The Vey Shard" }).click();
  await expect(page.getByRole("dialog", { name: "The Vey Shard" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/\/explore\?q=vey\+shard&sort=newest&view=list$/);
  await expect(search).toHaveValue("vey shard");
});

test("the archive has pages on wide screens", async ({ page }) => {
  await page.goto("/explore");
  await page.getByRole("button", { name: "Page 3" }).click();
  await expect(page).toHaveURL("/explore?page=3");
  await expect(page.getByText("Showing 2 of 26 objects")).toBeInViewport();
});

test("phones load more of the archive below", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/explore");
  await expect(page.getByRole("navigation", { name: "Pagination" })).toHaveCount(0);
  await page.getByRole("button", { name: "Load 12 more" }).click();
  await expect(page.getByText("Showing 24 of 26 objects")).toBeVisible();
  await expect(page.getByRole("main").getByRole("article").nth(12).getByRole("link")).toBeFocused();
  await page.getByRole("button", { name: "Load 2 more" }).click();
  await expect(page.getByText("Showing 26 of 26 objects")).toBeVisible();
  await expect(page.getByRole("button", { name: /^Load/ })).toHaveCount(0);
});

test("a related object replaces the open preview", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/explore?object=the-vey-shard");
  const shard = page.getByRole("dialog", { name: "The Vey Shard" });
  await shard.getByRole("link", { name: "Monolith of Vey" }).click();
  await expect(page.getByRole("dialog", { name: "Monolith of Vey" })).toBeVisible();
  await page.goBack();
  await expect(shard).toBeVisible();
});

test("the Codex filters its entries and opens one", async ({ page }) => {
  await page.goto("/codex");
  const section = page.getByRole("region", { name: "Search the archive" });
  await expect(section.getByRole("article")).toHaveCount(9);
  // Retried, because a click can land before hydration.
  await expect(async () => {
    await section.getByRole("button", { name: /^Historical Events/ }).click();
    await expect(section.getByRole("article")).toHaveCount(3, { timeout: 1000 });
  }).toPass();
  await expect(page).toHaveURL("/codex?category=event");
  await section.getByRole("searchbox").pressSequentially("quiet");
  await expect(section.getByRole("article")).toHaveCount(1);
  await section.getByRole("link", { name: "The Quiet" }).click();
  await expect(page).toHaveURL("/codex/the-quiet");
  await expect(page.getByRole("heading", { name: "What did not happen" })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("searchbox")).toHaveValue("quiet");
});

test("the knowledge graph selects, drags and links to its records", async ({ page }) => {
  await page.goto("/codex/lensing-navigation");
  await page.getByRole("link", { name: "Show in the graph" }).click();
  await expect(page).toHaveURL("/codex?node=lensing-navigation#graph-title");
  const section = page.getByRole("region", { name: /Everything is connected/ });
  const panel = section.getByRole("region", { name: "Selected node" });
  await expect(panel.getByRole("heading", { name: "Lensing Navigation" })).toBeVisible();
  await panel.getByRole("button", { name: "The Hollow Eye" }).click();
  await expect(panel.getByRole("link", { name: "Open record" })).toHaveAttribute(
    "href",
    "/explore?object=the-hollow-eye",
  );

  // A drag pulls the neighbours along and selects nothing.
  const cinder = section.locator("[data-node=cinder-reach] button");
  const umbra = section.locator("[data-node=umbra] button");
  await umbra.scrollIntoViewIfNeeded();
  const start = (await umbra.boundingBox())!;
  const before = (await cinder.boundingBox())!;
  const graph = (await section.locator("[data-part=graph]").boundingBox())!;
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(graph.x + graph.width / 2, graph.y + graph.height / 2, { steps: 8 });
  await page.waitForTimeout(800);
  await page.mouse.up();
  const after = (await cinder.boundingBox())!;
  expect(Math.hypot(after.x - before.x, after.y - before.y)).toBeGreaterThan(20);
  await expect(panel.getByRole("heading", { name: "The Hollow Eye" })).toBeVisible();

  await section.locator("[data-node=ilos] button").press("Enter");
  await expect(panel.getByRole("heading", { name: "Ilos" })).toBeVisible();
});

test("the mission log records real actions and the rings lead to the galaxies", async ({
  page,
}) => {
  await page.goto("/explore?object=the-hollow-eye");
  await expect(page.getByRole("dialog", { name: "The Hollow Eye" })).toBeVisible();
  await page.goto("/planet/seraph-9");
  await page.getByRole("button", { name: "Favourite Seraph-9" }).first().click();
  await expect(page.getByRole("status")).toContainText("Seraph-9 added to favourites");

  await page.goto("/discoveries");
  const log = page.getByRole("region", { name: "Chronological activity" });
  await expect(log.getByRole("link")).toHaveText([
    "Added to favourites — Seraph-9",
    "Planet visited — Seraph-9",
    "Anomaly visited — The Hollow Eye",
  ]);
  await expect(log.getByRole("listitem")).toHaveCount(6);
  await log.getByRole("button", { name: "Show all 7 entries" }).click();
  await expect(log.getByRole("listitem")).toHaveCount(7);

  await page
    .getByRole("list", { name: "Exploration progress by galaxy" })
    .getByRole("link", { name: /Veloris/ })
    .click();
  await expect(page).toHaveURL("/galaxy/veloris");
});

test("settings reach the other pages: units, language and the HUD", async ({ page }) => {
  await page.goto("/settings");
  // Retried, because a click can land before hydration.
  await expect(async () => {
    await page.getByRole("radio", { name: "Imperial" }).click();
    await expect(page.getByRole("region", { name: "Live preview" })).toContainText("11,272 mi", {
      timeout: 1000,
    });
  }).toPass();
  await page.getByRole("slider", { name: "HUD opacity" }).press("End");
  await page.getByRole("radio", { name: "Oʻzbekcha" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Asbobingizni sozlang.");

  await page.goto("/planet/aetherion-prime");
  await expect(page.getByRole("region", { name: "Measured readings" })).toContainText("10°F mean");
  await page.goto("/universe");
  await expect(page.getByRole("link", { name: "Kashfiyotlar" })).toBeVisible();
  await expect(page.locator(".hud")).toHaveCSS("--hud-opacity", "1");

  await page.goto("/settings");
  await page.getByRole("button", { name: "Asliga qaytarish" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tune your instrument.");
});

test("sound starts only after a gesture and follows the settings", async ({ page }) => {
  await page.addInitScript(() => {
    const counter = window as unknown as { starts: number };
    counter.starts = 0;
    for (const node of [OscillatorNode, AudioBufferSourceNode]) {
      const start = node.prototype.start;
      node.prototype.start = function (...args: [number?]) {
        counter.starts += 1;
        return start.apply(this, args);
      };
    }
  });
  const getStarts = () => page.evaluate(() => (window as unknown as { starts: number }).starts);
  await page.goto("/settings");
  const ambience = page.getByRole("switch", { name: "Ambient soundscape" });
  await expect(ambience).not.toBeChecked();
  expect(await getStarts()).toBe(0);
  await page.getByRole("switch", { name: "Interface sounds" }).press("Space");
  const before = await getStarts();
  await ambience.press("Space");
  // Four voices, the filter's tide and the noise.
  await expect.poll(getStarts).toBe(before + 6);
});

test("the profile can be edited and shared as a picture", async ({ page }) => {
  await page.goto("/profile");
  const editor = page.getByRole("dialog", { name: "Edit profile" });
  await expect(async () => {
    await page.getByRole("button", { name: "Edit profile" }).click({ timeout: 1000 });
    await expect(editor).toBeVisible({ timeout: 1000 });
  }).toPass();
  await editor.getByRole("textbox", { name: "Name" }).fill(" ");
  await editor.getByRole("button", { name: "Save changes" }).click();
  await expect(editor.getByRole("textbox", { name: "Name" })).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await editor.getByRole("textbox", { name: "Name" }).fill("Oran Vey");
  await editor.getByRole("radio", { name: "Seraph-9" }).check({ force: true });
  await editor.getByRole("button", { name: "Save changes" }).click();
  await expect(editor).toBeHidden();

  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Oran Vey" })).toBeVisible();
  await expect(page.getByRole("banner").getByRole("link", { name: "Oran Vey" })).toBeVisible();

  await page.getByRole("button", { name: "Share card" }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download PNG" }).click();
  expect((await download).suggestedFilename()).toBe("nexus-explorer.png");
});

test("notifications are raised by actions and remember what was read", async ({ page }) => {
  await page.goto("/codex");
  const trigger = page.getByRole("banner").getByRole("button", { name: /^Notifications/ });
  await expect(trigger).toHaveAccessibleName("Notifications, 3 new");
  await page.goto("/explore?object=the-hollow-eye");
  await expect(page.getByRole("dialog", { name: "The Hollow Eye" })).toBeVisible();
  await page.goto("/discoveries");
  await expect(trigger).toHaveAccessibleName("Notifications, 4 new");

  const panel = page.getByRole("dialog", { name: "Notifications" });
  await trigger.click();
  await expect(panel.getByRole("link").first()).toContainText("You entered a restricted zone");
  await panel.getByRole("link", { name: /New signal in Unknown/ }).click();
  await expect(page).toHaveURL("/explore?object=the-vey-shard");
  await expect(panel).toBeHidden();
  await page.goto("/discoveries");
  await expect(trigger).toHaveAccessibleName("Notifications, 3 new");

  await trigger.click();
  await panel.getByRole("button", { name: "Mark all as read" }).click();
  await page.reload();
  await expect(trigger).toHaveAccessibleName("Notifications");
});

test("shared links carry a picture and the page's own title", async ({ page, request }) => {
  await page.goto("/planet/seraph-9");
  const read = (property: string) =>
    page.locator(`meta[property="${property}"]`).getAttribute("content");
  expect(await read("og:title")).toContain("Seraph-9");
  expect([await read("og:image:width"), await read("og:image:height")]).toEqual(["1200", "630"]);
  const { pathname, search } = new URL((await read("og:image")) ?? "");
  const picture = await request.get(pathname + search);
  expect(picture.headers()["content-type"]).toBe("image/jpeg");
});

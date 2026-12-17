import { expect, test, type Page } from "@playwright/test";

const pages = [
  { path: "/", heading: /Biz bilgan/ },
  { path: "/universe", heading: "Somon yoʻli" },
  { path: "/explore", heading: "Koinotni kashf eting" },
  { path: "/galaxy/somon-yoli", heading: "Somon yoʻli" },
  { path: "/galaxy/uzoq-koinot", heading: "Uzoq koinot" },
  { path: "/system/quyosh-tizimi", heading: "Quyosh tizimi" },
  { path: "/planet/yer", heading: "Yer" },
  { path: "/planet/saturn", heading: "Saturn" },
  { path: "/ensiklopediya", heading: /Bilim — nomaʼlumga/ },
  { path: "/ensiklopediya/mirzo-ulugbek", heading: "Mirzo Ulugʻbek" },
  { path: "/discoveries", heading: "Kashfiyotlarim" },
  { path: "/profile", heading: "Tadqiqotchi Ali" },
  { path: "/settings", heading: "Asbobingizni sozlang." },
  { path: "/credits", heading: "Suratlar va teksturalar" },
  { path: "/manbalar", heading: "Maʼlumotlar qayerdan olingan" },
];

/** Playwright's browsers draw 3D on the CPU. The lowest quality keeps the page responsive there. */
const useLowQuality = (page: Page) =>
  page.addInitScript(() => {
    const state = { renderQuality: "low", starCount: 10_000 };
    localStorage.setItem("nexus.settings", JSON.stringify({ version: 2, state }));
  });

for (const { path, heading } of pages) {
  test(`${path} renders without errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });

    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", "uz-Latn");
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    await page.waitForLoadState("networkidle");
    expect(errors).toEqual([]);
  });
}

test("no page is wider than a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const { path } of pages) {
    await page.goto(path);
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width, path).toBeLessThanOrEqual(390);
  }
});

test("unknown ids and development routes return 404", async ({ request }) => {
  expect((await request.get("/planet/zefirion")).status()).toBe(404);
  expect((await request.get("/dev/ui")).status()).toBe(404);
});

test("addresses of the first version move permanently", async ({ request }) => {
  const moved = [
    ["/codex", "/ensiklopediya"],
    ["/planet/aetherion-prime", "/planet/yer"],
    ["/galaxy/veloris", "/galaxy/andromeda"],
    ["/system/lyra-vane", "/system/quyosh-tizimi"],
    ["/explore?object=the-hollow-eye", "/explore?object=sagittarius-a"],
  ] as const;
  for (const [from, to] of moved) {
    const response = await request.get(from, { maxRedirects: 0 });
    expect(response.status(), from).toBe(301);
    expect(response.headers().location, from).toBe(to);
  }
});

test("search, save and find an object in Kashfiyotlarim", async ({ page }) => {
  await page.goto("/ensiklopediya");
  await page.waitForLoadState("networkidle");
  await page.keyboard.press("Control+k");
  await page.getByRole("combobox").fill("venera");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/planet/venera");

  await page.getByRole("button", { name: "Kashfiyotlarimga qoʻshish", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Venera kashfiyotlarimga qoʻshildi");
  // By keyboard: a click waits for the toast to stand still, and it only stays for four seconds.
  await page.getByRole("status").getByRole("link", { name: "Koʻrish" }).press("Enter");
  await expect(page).toHaveURL("/discoveries");

  await page.reload();
  const collection = page.getByRole("region", { name: "Saqlangan obyektlar" });
  await expect(collection.getByRole("link", { name: "Venera" })).toBeVisible();
});

test("objects without a page open in the catalogue preview", async ({ page }) => {
  await page.goto("/explore?object=sagittarius-a");
  const dialog = page.getByRole("dialog", { name: "Sagittarius A*" });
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

test.describe("Izoh", () => {
  test("explains a term to pointers and keyboards", async ({ page }) => {
    await page.goto("/planet/yer");
    const term = page.getByRole("button", { name: "a.b.", exact: true });
    await expect(term).toHaveCount(1);
    const tooltip = page.locator("[data-part=izoh]");
    // Retried, because the pointer can arrive before hydration.
    await expect(async () => {
      await page.mouse.move(0, 0);
      await term.hover();
      await expect(tooltip).toBeVisible({ timeout: 1000 });
    }).toPass();
    await expect(tooltip).toContainText("IZOH");
    await expect(tooltip).toContainText("149,6 mln km");
    await expect(tooltip).toHaveCSS("width", "280px");
    await page.keyboard.press("Escape");
    await expect(tooltip).toBeHidden();

    await page.mouse.move(0, 0);
    await term.focus();
    await expect(tooltip).toBeVisible();
    await expect(term).toHaveAccessibleDescription(/149,6 mln km/);
  });

  test("toggles on a tap and closes on a tap outside", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    const page = await context.newPage();
    await page.goto("/planet/yer");
    await page.waitForLoadState("networkidle");
    const term = page.getByRole("button", { name: "a.b.", exact: true });
    const tooltip = page.locator("[data-part=izoh]");
    await term.tap();
    await expect(tooltip).toBeVisible();
    await term.tap();
    await expect(tooltip).toBeHidden();
    await term.tap();
    await expect(tooltip).toBeVisible();
    await page.getByRole("heading", { level: 1 }).tap({ position: { x: 4, y: 4 }, force: true });
    await expect(tooltip).toBeHidden();
    await context.close();
  });
});

test("the first signal is received while scrolling", async ({ page }) => {
  await page.goto("/");
  const stage = page.locator("[data-part=stage]");
  const counter = page.locator("[data-part=counter]");
  await expect(counter).toHaveText("0,000");

  await page.getByRole("heading", { name: /1964-yil/ }).scrollIntoViewIfNeeded();
  await expect(async () => {
    await page.mouse.wheel(0, 600);
    await expect(counter).toHaveText("2,725", { timeout: 250 });
  }).toPass();
  await expect(stage).toBeInViewport();
});

test("the first signal shows its final frame under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("[data-part=counter]")).toHaveText("2,725");
});

test("the hero planet stays next to the headline on ultra-wide screens", async ({ page }) => {
  await page.setViewportSize({ width: 2560, height: 920 });
  await page.goto("/");
  const box = await page.locator("[data-part=planet]").boundingBox();
  expect(box?.x).toBeLessThan(1280);
  expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThan(2560);
});

test("the galaxy map selects from the switcher and leaves the wheel to the page", async ({
  page,
}) => {
  await page.goto("/");
  const section = page.getByRole("region", { name: /Toʻrt galaktika/ });
  await expect(async () => {
    await section.getByRole("button", { name: /Messier 87/ }).click();
    await expect(section.getByRole("heading", { level: 3, name: "Messier 87" })).toBeVisible({
      timeout: 1000,
    });
  }).toPass();
  await expect(section.getByRole("link", { name: "Qora tuynukka yaqinlashish" })).toHaveAttribute(
    "href",
    "/galaxy/messier-87",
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
  const section = page.getByRole("region", { name: /Fan tarixini/ });
  await expect(section.getByRole("article")).toHaveCount(5);
  await expect(async () => {
    await section.getByRole("radio", { name: "Qora tuynuklar" }).click();
    await expect(section.getByRole("article").first()).toContainText("Sagittarius A*", {
      timeout: 1000,
    });
    await expect(section.getByRole("article", { name: "Venera" })).toHaveCount(0);
  }).toPass();
  await section.getByRole("link", { name: "Sagittarius A*" }).click();
  await expect(page).toHaveURL("/explore?object=sagittarius-a");
});

test("sections below the fold can be reached with the keyboard", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const link = page.getByRole("link", { name: "Ensiklopediyani oʻqish" });
  await link.focus();
  await expect(link).toBeFocused();
});

test("the instrument window follows the chosen capability", async ({ page }) => {
  await page.goto("/");
  const section = page.getByRole("region", { name: /Oddiy sayt emas/ });
  const camera = section.getByRole("button", { name: /Kinematik kamera/ });
  await expect(async () => {
    await camera.click();
    await expect(camera).toHaveAttribute("aria-pressed", "true", { timeout: 500 });
  }).toPass();
  await expect(section.getByText(/^QULFLANDI/)).toHaveCSS("opacity", "1");
  await expect(section.getByRole("link", { name: "Koinot xaritasini ochish" })).toHaveAttribute(
    "href",
    "/universe",
  );
});

test("entering NEXUS jumps through hyperspace", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const overlay = page.locator("[data-part=hyperspace]");
  await page.getByRole("link", { name: "NEXUSga kirish" }).click();
  await expect(overlay).toBeVisible();
  await expect(page).toHaveURL("/universe");
  await expect(overlay).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1, name: "Somon yoʻli" })).toBeVisible();
});

test("reduced motion enters NEXUS without the jump", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("link", { name: "NEXUSga kirish" }).click();
  await expect(page.locator("[data-part=hyperspace]")).toHaveCount(0);
  await expect(page).toHaveURL("/universe");
});

test("planet layers switch between stills under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/planet/yer");
  const image = page.locator("[data-part=planet] img");
  await expect(image).toHaveAttribute("src", /yer-surface/);
  await expect(async () => {
    await page.getByRole("radio", { name: "Tungi chiroqlar" }).click();
    await expect(image).toHaveAttribute("src", /yer-night/, { timeout: 1000 });
  }).toPass();
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.getByText("Aylantirish uchun sudrang")).toHaveCount(0);
});

test("planet charts read out with the keyboard", async ({ page }) => {
  await page.goto("/planet/yer");
  const section = page.getByRole("region", { name: "Harorat, havo va yuza" });
  const temperature = section.getByRole("slider", { name: /Harorat/ });
  await expect(temperature).toHaveAttribute("aria-valuetext", "Ekvator, 27 °C");
  await expect(async () => {
    await temperature.press("End");
    await expect(temperature).toHaveAttribute("aria-valuetext", /90° shimoliy kenglik/, {
      timeout: 500,
    });
  }).toPass();
  await expect(section.getByRole("slider", { name: /CO₂/ })).toHaveAttribute(
    "aria-valuetext",
    /2024.*424,61 ppm/,
  );
});

test("the explorer flies from the galaxy to a planet and back", async ({ page }) => {
  await useLowQuality(page);
  await page.goto("/universe");
  const navigation = page.getByRole("navigation", { name: "Koinot boʻylab yoʻnalish" });
  await expect(async () => {
    await navigation.getByRole("button", { name: "Yulduz tizimlari", exact: true }).click();
    await expect(navigation.getByRole("region")).toBeVisible({ timeout: 1000 });
  }).toPass();
  await navigation.getByRole("button", { name: /Quyosh tizimi/ }).click();
  await expect(page).toHaveURL("/universe?focus=quyosh-tizimi");
  await expect(page.getByRole("heading", { level: 1, name: "Quyosh tizimi" })).toBeVisible();

  const planets = page.getByRole("list", { name: "Quyosh tizimi sayyoralari" });
  await expect(planets.getByRole("button")).toHaveCount(8);
  await planets.getByRole("button", { name: "Yer" }).click();
  const panel = page.getByRole("region", { name: "Yer", exact: true });
  await expect(panel.getByText("12 756")).toBeVisible();
  await expect(panel.getByRole("link", { name: "Batafsil" })).toHaveAttribute(
    "href",
    "/planet/yer",
  );
  await expect(page.getByText("Kamera Yerga qulflandi")).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(page).toHaveURL("/universe?focus=quyosh-tizimi");
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL("/universe");
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1, name: "Quyosh tizimi" })).toBeVisible();
});

test("a shared link opens the explorer on its object", async ({ page }) => {
  await page.goto("/universe?focus=sagittarius-a");
  await expect(page.getByRole("heading", { level: 1, name: "Sagittarius A*" })).toBeVisible();
  await expect(page.getByRole("radio", { name: "Obyektlar" })).toBeChecked();
});

test("the explorer stays usable under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/universe");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("button", { name: "Yaqinlashtirish" }).first()).toBeDisabled();
  await page.locator("[data-marker=orion-tumanligi]").click();
  await expect(page.getByRole("heading", { level: 1, name: /Orion tumanligi/ })).toBeVisible();
});

test("phones open an object in a sheet that leaves the map usable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/universe?focus=quyosh-tizimi");
  const sheet = page.getByRole("dialog", { name: "Quyosh tizimi" });
  await expect(sheet).toBeVisible();
  await page.getByRole("button", { name: "Orqaga: Somon yoʻli" }).click();
  await expect(sheet).toBeHidden();
  await expect(page).toHaveURL("/universe");
});

test("the galaxy map pans, zooms and opens an object", async ({ page }) => {
  await page.goto("/galaxy/somon-yoli");
  await page.waitForLoadState("networkidle");
  const map = page.getByRole("region", { name: "Somon yoʻli xaritasi", exact: true });
  const chart = map.locator("[data-part=chart]");
  const selected = map.getByRole("region", { name: "Tanlangan obyekt" });
  const orion = map.locator("[data-marker=orion-tumanligi]");
  await expect(selected.getByText("Sagittarius A*")).toBeVisible();
  await expect(map.getByText(/Sxema: masofalar masshtabda emas/)).toBeVisible();
  await chart.scrollIntoViewIfNeeded();

  // A drag moves the chart by the same distance and selects nothing on the way.
  const before = (await orion.boundingBox())!;
  const start = { x: before.x + before.width / 2, y: before.y + before.height / 2 };
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + 60, start.y - 60, { steps: 6 });
  await page.mouse.up();
  const after = (await orion.boundingBox())!;
  expect(Math.hypot(after.x - before.x, after.y - before.y)).toBeGreaterThan(40);
  await expect(selected.getByText("Sagittarius A*")).toBeVisible();

  await orion.click();
  await expect(selected.getByRole("link", { name: "Batafsil" })).toHaveAttribute(
    "href",
    "/explore?object=orion-tumanligi",
  );

  await map.getByRole("button", { name: "Yaqinlashtirish" }).click();
  await expect(map.getByText(/MASSHTAB 1,5×/)).toBeVisible();
  await map.getByRole("button", { name: "Xaritani qaytarish" }).click();
  await expect(map.getByText(/MASSHTAB 1×/)).toBeVisible();
});

test("the Solar System opens its planets from the orbits", async ({ page }) => {
  await page.goto("/system/quyosh-tizimi");
  // Ten browsers drawing 3D on one CPU can keep the scene waiting.
  await expect(page.locator("[data-part=orbits] canvas")).toBeVisible({ timeout: 15_000 });
  const planets = page.getByRole("list", { name: "Quyosh tizimi sayyoralari" });
  const whole = planets.getByRole("button", { name: "Butun tizim" });
  await expect(whole).toHaveAttribute("aria-pressed", "true");
  await expect(planets.getByRole("button")).toHaveCount(9);

  await planets.getByRole("button", { name: "Mars" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Mars" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Sayyora sahifasi" })).toHaveAttribute(
    "href",
    "/planet/mars",
  );

  await page.keyboard.press("Escape");
  await expect(whole).toHaveAttribute("aria-pressed", "true");
});

test("phones show five planets and swipe to the others", async ({ page }) => {
  await useLowQuality(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/system/quyosh-tizimi");
  const orbits = page.locator("[data-part=orbits]");
  await expect(orbits.locator("canvas")).toBeVisible({ timeout: 15_000 });
  const inner = page.getByRole("button", { name: "Ichki beshta sayyora" });
  const all = page.getByRole("button", { name: "Sakkizta sayyora" });
  await expect(inner).toHaveAttribute("aria-pressed", "true");

  const swipe = async (from: number, to: number) => {
    await page.mouse.move(from, 260);
    await page.mouse.down();
    await page.mouse.move(to, 265, { steps: 5 });
    await page.mouse.up();
  };
  await swipe(320, 120);
  await expect(all).toHaveAttribute("aria-pressed", "true");
  await swipe(120, 320);
  await expect(inner).toHaveAttribute("aria-pressed", "true");
});

test("star systems stay usable under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/system/quyosh-tizimi");
  await page.waitForLoadState("networkidle");
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.locator("[data-part=orbits] [data-world=Saturn] circle").click();
  await expect(page.getByRole("heading", { level: 2, name: "Saturn" })).toBeVisible();
});

test("the catalogue keeps its filters in the address", async ({ page }) => {
  await page.goto("/explore?kind=planet&sort=nearest&view=list");
  const rows = page.getByRole("table").getByRole("row");
  await expect(page.getByRole("button", { name: /^Sayyoralar/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(rows).toHaveCount(4);

  await page.getByRole("button", { name: /^Tumanliklar/ }).click();
  await expect(page).toHaveURL("/explore?kind=nebula&sort=nearest&view=list");
  await expect(rows).toHaveCount(3);
  await page.goBack();
  await expect(rows).toHaveCount(4);

  await page.getByRole("button", { name: "Filtrlarni tozalash" }).click();
  await expect(page).toHaveURL("/explore?sort=nearest&view=list");
  // With and without the letter ʻ, as people type on any keyboard.
  const search = page.getByRole("searchbox", { name: "Katalogdan qidirish" });
  await search.pressSequentially("somon yo'li");
  await expect(rows.nth(1)).toContainText("Somon yoʻli");
  await search.fill("zefirion");
  await expect(page.getByRole("heading", { name: "«zefirion» topilmadi" })).toBeVisible();
  await search.fill("oumuamua");
  await page.getByRole("link", { name: "ʻOumuamua" }).click();
  await expect(page.getByRole("dialog", { name: "ʻOumuamua" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(search).toHaveValue("oumuamua");
});

test("the catalogue has pages on wide screens", async ({ page }) => {
  await page.goto("/explore");
  await page.getByRole("button", { name: "2-sahifa" }).click();
  await expect(page).toHaveURL("/explore?page=2");
  await expect(page.getByText("14 ta obyektdan 2 tasi")).toBeInViewport();
});

test("phones load more of the catalogue below", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/explore");
  await expect(page.getByRole("navigation", { name: "Sahifalar" })).toHaveCount(0);
  await page.getByRole("button", { name: "Yana 2 tasini yuklash" }).click();
  await expect(page.getByText("14 ta obyektdan 14 tasi")).toBeVisible();
  await expect(page.getByRole("main").getByRole("article").nth(12).getByRole("link")).toBeFocused();
  await expect(page.getByRole("button", { name: /yuklash$/ })).toHaveCount(0);
});

test("a related object replaces the open preview", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/explore?object=orion-tumanligi");
  const orion = page.getByRole("dialog", { name: /Orion/ });
  await orion.getByRole("link", { name: /Janubiy halqa/ }).click();
  await expect(page.getByRole("dialog", { name: /Janubiy halqa/ })).toBeVisible();
  await page.goBack();
  await expect(orion).toBeVisible();
});

test("the encyclopedia filters its articles and opens one", async ({ page }) => {
  await page.goto("/ensiklopediya");
  const section = page.getByRole("region", { name: "Maqolalar toʻplami" });
  await expect(section.getByRole("article")).toHaveCount(10);
  await expect(async () => {
    await section.getByRole("button", { name: /^Teleskoplar/ }).click();
    await expect(section.getByRole("article")).toHaveCount(2, { timeout: 1000 });
  }).toPass();
  await expect(page).toHaveURL("/ensiklopediya?category=telescope");
  await section.getByRole("searchbox").pressSequentially("holmdel");
  await expect(section.getByRole("article")).toHaveCount(1);
  await section.getByRole("link", { name: "Holmdel antennasi" }).click();
  await expect(page).toHaveURL("/ensiklopediya/holmdel-antennasi");
  await expect(page.getByRole("heading", { name: "Manbalar" })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("searchbox")).toHaveValue("holmdel");
});

test("the knowledge graph selects and links to its records", async ({ page }) => {
  await page.goto("/ensiklopediya/mirzo-ulugbek");
  await page.getByRole("link", { name: "Xaritada koʻrsatish" }).click();
  await expect(page).toHaveURL("/ensiklopediya?node=mirzo-ulugbek#graph-title");
  const section = page.getByRole("region", { name: /Hammasi Katta portlashdan/ });
  const panel = section.getByRole("region", { name: "Tanlangan tugun" });
  await expect(panel.getByRole("heading", { name: "Mirzo Ulugʻbek" })).toBeVisible();
  await panel.getByRole("button", { name: "Somon yoʻli" }).click();
  await expect(panel.getByRole("link", { name: "Obyektni ochish" })).toHaveAttribute(
    "href",
    "/galaxy/somon-yoli",
  );
  await section.locator("[data-node=oy] button").press("Enter");
  await expect(panel.getByRole("heading", { name: "Oy" })).toBeVisible();
});

test("the journal records real actions and the rings lead to the galaxies", async ({ page }) => {
  await page.goto("/explore?object=sagittarius-a");
  await expect(page.getByRole("dialog", { name: "Sagittarius A*" })).toBeVisible();
  await page.goto("/planet/venera");
  await page.getByRole("button", { name: "Venera: sevimlilarga qoʻshish" }).first().click();
  await expect(page.getByRole("status")).toContainText("Venera sevimlilarga qoʻshildi");

  await page.goto("/discoveries");
  const log = page.getByRole("region", { name: "Qayerlarda boʻldingiz" });
  await expect(log.getByRole("link")).toHaveText([
    "Sevimlilarga qoʻshildi: Venera",
    "Ochildi: Venera",
    "Ochildi: Sagittarius A*",
  ]);

  await page
    .getByRole("list", { name: /Koʻrilgan obyektlar ulushi/ })
    .getByRole("link", { name: /Andromeda/ })
    .click();
  await expect(page).toHaveURL("/galaxy/andromeda");
});

test("settings reach the other pages: units and the panels", async ({ page }) => {
  await page.goto("/settings");
  await expect(async () => {
    await page.getByRole("radio", { name: "Parsek" }).click();
    await expect(page.getByRole("region", { name: "Jonli koʻrinish" })).toContainText("8 280 pk", {
      timeout: 1000,
    });
  }).toPass();
  await page.getByRole("slider", { name: "Panellar zichligi" }).press("End");

  await page.goto("/explore?object=sagittarius-a");
  await expect(page.getByRole("dialog")).toContainText("8 280 parsek");
  await page.goto("/universe");
  await expect(page.locator(".hud")).toHaveCSS("--hud-opacity", "1");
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
  const ambience = page.getByRole("switch", { name: "Fon ohangi" });
  await expect(ambience).not.toBeChecked();
  expect(await getStarts()).toBe(0);
  await page.waitForLoadState("networkidle");
  await page.getByRole("switch", { name: "Interfeys tovushlari" }).press("Space");
  const before = await getStarts();
  await ambience.press("Space");
  // Four voices, the filter's tide and the noise.
  await expect.poll(getStarts).toBe(before + 6);
});

test("the profile can be edited and shared as a picture", async ({ page }) => {
  await page.goto("/profile");
  const editor = page.getByRole("dialog", { name: "Profilni tahrirlash" });
  await expect(async () => {
    await page.getByRole("button", { name: "Profilni tahrirlash" }).click({ timeout: 1000 });
    await expect(editor).toBeVisible({ timeout: 1000 });
  }).toPass();
  const name = editor.getByRole("textbox", { name: "Ism" });
  await name.fill(" ");
  await editor.getByRole("button", { name: "Saqlash" }).click();
  await expect(name).toHaveAttribute("aria-invalid", "true");
  await name.fill("Nodira Gʻaniyeva");
  await editor.getByRole("button", { name: "Saqlash" }).click();
  await expect(editor).toBeHidden();

  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Nodira Gʻaniyeva" })).toBeVisible();

  await page.getByRole("button", { name: "Kartani ulashish" }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "PNG yuklab olish" }).click();
  expect((await download).suggestedFilename()).toMatch(/\.png$/);
});

test("notifications are raised by actions and remember what was read", async ({ page }) => {
  await page.goto("/ensiklopediya");
  const trigger = page.getByRole("banner").getByRole("button", { name: /^Bildirishnomalar/ });
  await expect(trigger).toHaveAccessibleName("Bildirishnomalar, 3 ta yangi");
  // The first galaxy opens an achievement.
  await page.goto("/galaxy/andromeda");
  await page.waitForLoadState("networkidle");
  await page.goto("/discoveries");
  await expect(trigger).toHaveAccessibleName("Bildirishnomalar, 4 ta yangi");

  const panel = page.getByRole("dialog", { name: "Bildirishnomalar" });
  await trigger.click();
  await expect(panel.getByRole("link").first()).toContainText("Yutuq: Birinchi qadam");
  await panel.getByRole("link", { name: /Voyager 1/ }).click();
  await expect(page).toHaveURL("/explore?object=voyager-1");
  await expect(panel).toBeHidden();
  await page.goto("/discoveries");
  await expect(trigger).toHaveAccessibleName("Bildirishnomalar, 3 ta yangi");

  await trigger.click();
  await panel.getByRole("button", { name: "Hammasini oʻqilgan deb belgilash" }).click();
  await page.reload();
  await expect(trigger).toHaveAccessibleName("Bildirishnomalar");
});

test("shared links carry a picture and the page's own title", async ({ page, request }) => {
  await page.goto("/planet/venera");
  const read = (property: string) =>
    page.locator(`meta[property="${property}"]`).getAttribute("content");
  expect(await read("og:title")).toContain("Venera");
  expect([await read("og:image:width"), await read("og:image:height")]).toEqual(["1200", "630"]);
  const { pathname, search } = new URL((await read("og:image")) ?? "");
  const picture = await request.get(pathname + search);
  expect(picture.headers()["content-type"]).toBe("image/jpeg");
});

test("every CC BY picture names its author and links to its licence", async ({ page }) => {
  await page.goto("/credits");
  const antenna = page.getByRole("listitem").filter({ hasText: "Holmdel shox antennasi" });
  await expect(antenna).toContainText("Erik Dunham");
  await expect(antenna.getByRole("link", { name: "CC BY-SA 3.0" })).toHaveAttribute(
    "href",
    "https://creativecommons.org/licenses/by-sa/3.0/",
  );
});

test("phones load the 3D planet of the landing page on the first gesture", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const canvas = page.locator("[data-part=planet] canvas");
  await expect(canvas).toHaveCount(0);
  await page.getByRole("heading", { level: 1 }).tap();
  await expect(canvas).toBeVisible({ timeout: 15_000 });
  await context.close();
});

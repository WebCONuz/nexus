/**
 * Downloads the imagery listed in design/ASSETS.md from Wikimedia Commons and writes
 * public/assets/<folder>/<key>.{webp,avif}. Idempotent: existing outputs are skipped.
 *
 *   npm run assets            fetch what is missing
 *   npm run assets -- --force re-encode everything
 */
import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import sharp from "sharp";
import {
  assetKeys,
  assets,
  planetTextures,
  type AssetDefinition,
} from "../src/shared/config/assets";
import { textureJobs } from "./planet-textures";

const root = path.resolve(import.meta.dirname, "..");
const cacheDir = path.join(root, ".cache/assets");
const force = process.argv.includes("--force");

/** Commons only serves a fixed set of thumbnail widths. 3840 covers every export size. */
const SOURCE_WIDTH = 3840;

const exists = (file: string) =>
  access(file).then(
    () => true,
    () => false,
  );

async function download(url: string, attempt = 1): Promise<Buffer> {
  const response = await fetch(url, {
    headers: { "User-Agent": "asset-fetch-script/1.0 (image build step)" },
  });
  if (response.ok) return Buffer.from(await response.arrayBuffer());
  if (attempt < 4 && (response.status === 429 || response.status >= 500)) {
    await sleep(attempt * 3000);
    return download(url, attempt + 1);
  }
  throw new Error(`HTTP ${response.status}`);
}

async function loadSource(key: string, asset: AssetDefinition): Promise<Buffer> {
  const cached = path.join(cacheDir, key);
  if (await exists(cached)) return readFile(cached);

  const base = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(asset.commonsFile)}`;
  // Commons refuses to upscale, so small files are fetched as the original.
  const source = await download(`${base}?width=${SOURCE_WIDTH}`).catch(() => download(base));
  await mkdir(cacheDir, { recursive: true });
  await writeFile(cached, source);
  return source;
}

async function buildImage(key: string, asset: AssetDefinition): Promise<"written" | "skipped"> {
  const dir = path.join(root, "public/assets", asset.folder);
  const webp = path.join(dir, `${key}.webp`);
  const avif = path.join(dir, `${key}.avif`);
  if (!force && (await exists(webp)) && (await exists(avif))) return "skipped";

  const source = await loadSource(key, asset);
  await mkdir(dir, { recursive: true });
  const image = sharp(source, { limitInputPixels: false }).rotate().resize({
    width: asset.width,
    height: asset.width,
    fit: "outside",
    withoutEnlargement: true,
  });
  await image.clone().webp({ quality: 82 }).toFile(webp);
  await image.clone().avif({ quality: 58 }).toFile(avif);
  return "written";
}

/**
 * Turns the photographed disc of Aetherion Prime into tileable equirectangular maps:
 * crop inside the disc, divide out the baked-in shading, then mirror so the seam disappears.
 */
async function buildPlanetTextures(): Promise<"written" | "skipped"> {
  const albedoPath = path.join(root, "public", planetTextures["aetherion-prime"].albedo);
  const cloudsPath = path.join(root, "public", planetTextures["aetherion-prime"].clouds);
  if (!force && (await exists(albedoPath)) && (await exists(cloudsPath))) return "skipped";

  const source = sharp(await loadSource("hero2", assets.hero2));
  const { width: sourceWidth, height: sourceHeight } = await source.metadata();
  // Disc geometry from the crop notes: centre 50% × 49%, radius 21% of the width.
  const side = Math.floor(sourceWidth * 0.21 * 1.36);
  const size = 1024;
  const tile = await source
    .extract({
      left: Math.round(sourceWidth * 0.49 - side / 2),
      top: Math.round(sourceHeight * 0.49 - side / 2),
      width: side,
      height: side,
    })
    .resize(size, size)
    .removeAlpha()
    .toColourspace("srgb")
    .raw()
    .toBuffer();
  const shading = await sharp(tile, { raw: { width: size, height: size, channels: 3 } })
    .greyscale()
    .blur(110)
    .toColourspace("b-w")
    .raw()
    .toBuffer();

  const albedo = Buffer.alloc(size * 2 * size * 3);
  const clouds = Buffer.alloc(size * 2 * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size * 2; x++) {
      const mirroredX = x < size ? x : 2 * size - 1 - x;
      const from = y * size + mirroredX;
      const to = y * size * 2 + x;
      const gain = 112 / Math.max(shading[from] ?? 112, 24);
      const [r, g, b] = [0, 1, 2].map((c) => Math.min(255, (tile[from * 3 + c] ?? 0) * gain)) as [
        number,
        number,
        number,
      ];
      albedo[to * 3] = r;
      albedo[to * 3 + 1] = g;
      albedo[to * 3 + 2] = b;

      const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      const cover = Math.min(1, Math.max(0, (luminance - 0.5) / 0.4));
      clouds.fill(255, to * 4, to * 4 + 3);
      clouds[to * 4 + 3] = Math.round(cover * cover * (3 - 2 * cover) * 255);
    }
  }

  await mkdir(path.dirname(albedoPath), { recursive: true });
  const raw = { width: size * 2, height: size };
  await sharp(albedo, { raw: { ...raw, channels: 3 } })
    .webp({ quality: 84 })
    .toFile(albedoPath);
  await sharp(clouds, { raw: { ...raw, channels: 4 } })
    .webp({ quality: 80 })
    .toFile(cloudsPath);
  return "written";
}

async function main() {
  const failures: string[] = [];
  const run = async (name: string, task: () => Promise<string>) => {
    try {
      console.log(`${name.padEnd(12)} ${await task()}`);
    } catch (error) {
      failures.push(name);
      console.error(`${name.padEnd(12)} failed: ${error instanceof Error ? error.message : error}`);
    }
  };

  // One at a time: Commons throttles parallel downloads.
  for (const key of assetKeys) await run(key, () => buildImage(key, assets[key]));
  await run("prime maps", buildPlanetTextures);
  for (const { id, output, build } of textureJobs) {
    await run(id, async () => {
      if (!force && (await exists(output))) return "skipped";
      await build((key) => loadSource(key, assets[key]));
      return "written";
    });
  }

  if (failures.length > 0) {
    console.error(`\n${failures.length} failed: ${failures.join(", ")}. Run the script again.`);
    process.exitCode = 1;
  }
}

await main();

/**
 * Downloads the imagery listed in design/ASSETS.md and the planet maps from Wikimedia Commons and
 * writes public/assets/<folder>/<key>.{webp,avif} and public/assets/textures/. Idempotent: existing outputs are skipped.
 *
 *   npm run assets            fetch what is missing
 *   npm run assets -- --force re-encode everything
 */
import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import sharp, { type Sharp } from "sharp";
import {
  assetKeys,
  assets,
  textureSources,
  type AssetDefinition,
  type CommonsSource,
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

async function loadSource(key: string, asset: CommonsSource): Promise<Buffer> {
  const cached = path.join(cacheDir, key);
  if (await exists(cached)) return readFile(cached);

  const base = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(asset.commonsFile)}`;
  // Commons refuses to upscale, so small files are fetched as the original.
  const source = await download(`${base}?width=${SOURCE_WIDTH}`).catch(() => download(base));
  await mkdir(cacheDir, { recursive: true });
  await writeFile(cached, source);
  return source;
}

/** Pictures that are shown whole fade out at their edges, so no frame is visible around them. */
async function fadeEdges(image: Sharp): Promise<Sharp> {
  const { data, info } = await image.removeAlpha().png().toBuffer({ resolveWithObject: true });
  const mask = Buffer.from(
    `<svg width="${info.width}" height="${info.height}"><defs><radialGradient id="fade">
      <stop offset="0.72" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient></defs><rect width="100%" height="100%" fill="url(#fade)"/></svg>`,
  );
  const faded = await sharp(data)
    .composite([{ input: mask, blend: "dest-in" }])
    .png()
    .toBuffer();
  return sharp(faded);
}

async function buildImage(key: string, asset: AssetDefinition): Promise<"written" | "skipped"> {
  const dir = path.join(root, "public/assets", asset.folder);
  const webp = path.join(dir, `${key}.webp`);
  const avif = path.join(dir, `${key}.avif`);
  if (!force && (await exists(webp)) && (await exists(avif))) return "skipped";

  const source = await loadSource(key, asset);
  await mkdir(dir, { recursive: true });
  const resized = sharp(source, { limitInputPixels: false }).rotate().resize({
    width: asset.width,
    height: asset.width,
    fit: "outside",
    withoutEnlargement: true,
  });
  const image = asset.fit === "contain" ? await fadeEdges(resized) : resized;
  await image.clone().webp({ quality: 82 }).toFile(webp);
  await image.clone().avif({ quality: 58 }).toFile(avif);
  return "written";
}

async function main() {
  const failures: string[] = [];
  const run = async (name: string, task: () => Promise<string>) => {
    try {
      console.log(`${name.padEnd(16)} ${await task()}`);
    } catch (error) {
      failures.push(name);
      console.error(`${name.padEnd(16)} failed: ${error instanceof Error ? error.message : error}`);
    }
  };

  // One at a time: Commons throttles parallel downloads.
  for (const key of assetKeys) await run(key, () => buildImage(key, assets[key]));
  for (const { id, output, build } of textureJobs) {
    await run(id, async () => {
      if (!force && (await exists(output))) return "skipped";
      await mkdir(path.dirname(output), { recursive: true });
      await build((key) => loadSource(key, key === "hero2" ? assets.hero2 : textureSources[key]));
      return "written";
    });
  }

  if (failures.length > 0) {
    console.error(`\n${failures.length} failed: ${failures.join(", ")}. Run the script again.`);
    process.exitCode = 1;
  }
}

await main();

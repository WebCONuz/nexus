/**
 * Equirectangular maps for PlanetSphere. Most are survey maps that only need a smaller size.
 * Nobody has mapped HD 85512 b, so its maps are unwrapped from the ESO artist's impression.
 */
import path from "node:path";
import sharp from "sharp";
import { textureSources } from "../src/shared/config/assets";

export type TextureName = keyof typeof textureSources;
type LoadSource = (key: TextureName | "hero2") => Promise<Buffer>;

const root = path.resolve(import.meta.dirname, "..");
const WIDTH = 2048;
const HEIGHT = 1024;
/** Drawn large on the planet page, so these keep more detail. */
const LARGE: readonly TextureName[] = ["yer-albedo", "mars-albedo", "yupiter-albedo"];

const output = (name: string) => path.join(root, "public/assets/textures", `${name}.webp`);

const readMap = (source: Buffer, width = WIDTH) =>
  sharp(source, { limitInputPixels: false }).resize(width, width / 2, { fit: "fill" });

async function buildMap(load: LoadSource, name: TextureName) {
  await readMap(await load(name), LARGE.includes(name) ? WIDTH * 2 : WIDTH)
    .removeAlpha()
    .webp({ quality: 80 })
    .toFile(output(name));
}

/** The map is white on black. PlanetSphere needs white clouds on nothing. */
async function buildClouds(load: LoadSource) {
  const cover = await readMap(await load("yer-clouds"))
    .greyscale()
    .toColourspace("b-w")
    .raw()
    .toBuffer();
  const clouds = Buffer.alloc(WIDTH * HEIGHT * 4, 255);
  for (let index = 0; index < WIDTH * HEIGHT; index++) clouds[index * 4 + 3] = cover[index] ?? 0;
  await sharp(clouds, { raw: { width: WIDTH, height: HEIGHT, channels: 4 } })
    .webp({ quality: 78 })
    .toFile(output("yer-clouds"));
}

async function buildRings(load: LoadSource) {
  await sharp(await load("saturn-rings"))
    .resize(1024, 8, { fit: "fill" })
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(output("saturn-rings"));
}

/**
 * Turns the painted disc into tileable maps: crop inside the disc, divide out the baked-in shading,
 * then mirror so the seam disappears.
 */
async function buildExoplanet(load: LoadSource) {
  const source = sharp(await load("hero2"));
  const { width: sourceWidth, height: sourceHeight } = await source.metadata();
  // Centre of the disc at 50% × 49%, radius 21% of the width.
  const side = Math.floor(sourceWidth * 0.21 * 1.36);
  const size = HEIGHT;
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
  const raw = { width: size * 2, height: size };
  await sharp(albedo, { raw: { ...raw, channels: 3 } })
    .webp({ quality: 84 })
    .toFile(output("hd-85512-b-albedo"));
  await sharp(clouds, { raw: { ...raw, channels: 4 } })
    .webp({ quality: 80 })
    .toFile(output("hd-85512-b-clouds"));
}

const builders: Partial<Record<TextureName, (load: LoadSource) => Promise<void>>> = {
  "yer-clouds": buildClouds,
  "saturn-rings": buildRings,
};

/** `output` is written last, so it tells whether the job has finished. */
export const textureJobs: readonly {
  id: string;
  output: string;
  build: (load: LoadSource) => Promise<void>;
}[] = [
  ...(Object.keys(textureSources) as TextureName[]).map((name) => ({
    id: name,
    output: output(name),
    build: builders[name] ?? ((load: LoadSource) => buildMap(load, name)),
  })),
  { id: "hd-85512-b", output: output("hd-85512-b-clouds"), build: buildExoplanet },
];

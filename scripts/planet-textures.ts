/**
 * Equirectangular maps for PlanetSphere. Thalassa-4 and Seraph-9 are unwrapped from photographs.
 * The photographs of Cinder Reach and Halcyon show too little of the lit side, so those two are
 * painted with noise, and Halcyon gets the rings of its photograph.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { getPlanetById } from "../src/entities/planet";
import { thermalRamp, type AssetKey } from "../src/shared/config/assets";

type Rgb = readonly [number, number, number];
type Field = (longitude: number, latitude: number, point: Rgb) => number;
type LoadSource = (key: AssetKey) => Promise<Buffer>;

const root = path.resolve(import.meta.dirname, "..");
const WIDTH = 2048;
const HEIGHT = 1024;

// ---------- Maths ----------

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const smoothstep = (from: number, to: number, value: number) => {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};

function hash(x: number, y: number, z: number): number {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Called hundreds of millions of times, so it allocates nothing. */
function noise(x: number, y: number, z: number): number {
  const cx = Math.floor(x);
  const cy = Math.floor(y);
  const cz = Math.floor(z);
  let fx = x - cx;
  let fy = y - cy;
  let fz = z - cz;
  fx *= fx * (3 - 2 * fx);
  fy *= fy * (3 - 2 * fy);
  fz *= fz * (3 - 2 * fz);
  const near = mix(
    mix(hash(cx, cy, cz), hash(cx + 1, cy, cz), fx),
    mix(hash(cx, cy + 1, cz), hash(cx + 1, cy + 1, cz), fx),
    fy,
  );
  const far = mix(
    mix(hash(cx, cy, cz + 1), hash(cx + 1, cy, cz + 1), fx),
    mix(hash(cx, cy + 1, cz + 1), hash(cx + 1, cy + 1, cz + 1), fx),
    fy,
  );
  return mix(near, far, fz);
}

/** Layered noise, 0–1 with most values near 0.5. */
function layered(x: number, y: number, z: number, octaves = 6): number {
  let sum = 0;
  let weight = 0.5;
  for (let octave = 0; octave < octaves; octave++) {
    sum += noise(x, y, z) * weight;
    x = x * 2.03 + 11.7;
    y = y * 2.03 + 5.3;
    z = z * 2.03 + 7.9;
    weight /= 2;
  }
  return sum / (1 - weight * 2);
}

// ---------- Colour ----------

const tokens = readFileSync(path.join(root, "design/tokens.css"), "utf8");

const fromHex = (hex: string): Rgb => {
  const value = Number.parseInt(hex.slice(1), 16);
  return [value >> 16, (value >> 8) & 255, value & 255];
};

function token(name: string): Rgb {
  const hex = new RegExp(`${name}:\\s*(#[0-9a-f]{6})`).exec(tokens)?.[1];
  if (!hex) throw new Error(`No colour token ${name}`);
  return fromHex(hex);
}

/** Colour at 0–1 along evenly spaced stops. */
function gradient(stops: readonly Rgb[]) {
  return (value: number): Rgb => {
    const position = clamp(value) * (stops.length - 1);
    const index = Math.min(Math.floor(position), stops.length - 2);
    const [from, to] = [stops[index] as Rgb, stops[index + 1] as Rgb];
    const t = position - index;
    return [0, 1, 2].map(
      (c) => (from[c] ?? 0) + ((to[c] ?? 0) - (from[c] ?? 0)) * t,
    ) as unknown as Rgb;
  };
}

const heatColour = gradient(thermalRamp.map(token));

// ---------- Maps ----------

/** Evaluates a function for each texel, with its position on the unit sphere. */
function paint(
  channels: 3 | 4,
  texel: (longitude: number, latitude: number, point: Rgb) => readonly number[],
): Buffer {
  const pixels = Buffer.alloc(WIDTH * HEIGHT * channels);
  for (let y = 0; y < HEIGHT; y++) {
    const latitude = (0.5 - (y + 0.5) / HEIGHT) * Math.PI;
    for (let x = 0; x < WIDTH; x++) {
      const longitude = ((x + 0.5) / WIDTH - 0.5) * Math.PI * 2;
      const ring = Math.cos(latitude);
      const point: Rgb = [
        ring * Math.cos(longitude),
        Math.sin(latitude),
        ring * Math.sin(longitude),
      ];
      const colour = texel(longitude, latitude, point);
      for (let c = 0; c < channels; c++) {
        pixels[(y * WIDTH + x) * channels + c] = clamp(Math.round(colour[c] ?? 0), 0, 255);
      }
    }
  }
  return pixels;
}

const output = (name: string) => path.join(root, "public/assets/textures", `${name}.webp`);

async function write(name: string, pixels: Buffer, channels: 3 | 4, quality = 82) {
  await sharp(pixels, { raw: { width: WIDTH, height: HEIGHT, channels } })
    .webp({ quality })
    .toFile(output(name));
}

const writeClouds = (id: string, cover: Field) =>
  write(
    `${id}-clouds`,
    paint(4, (...at) => [255, 255, 255, cover(...at) * 255]),
    4,
    78,
  );
const writeThermal = (id: string, heat: Field) =>
  write(
    `${id}-thermal`,
    paint(3, (...at) => heatColour(heat(...at))),
    3,
    78,
  );

type Read = (longitude: number, latitude: number, point: Rgb) => Rgb;

interface Disc {
  /** Centre and radius as a share of the image width and height. */
  centre: readonly [number, number];
  radius: readonly [number, number];
  /** Longitude in the middle of the lit part, in radians. */
  lit: number;
}

/**
 * Reads a photographed disc by longitude and latitude, with the baked-in shading divided out. The
 * far side mirrors the near side, bent by noise so that the symmetry does not show. The limb is
 * left out because it is stretched and dark.
 */
async function unwrap(source: Buffer, { centre, radius, lit }: Disc) {
  const size = 1600;
  const reach = { longitude: 0.6, latitude: 0.74 };
  const bend = 0.9;
  const raw = { width: size, height: size };
  const photo = await sharp(source)
    .resize(size, size, { fit: "fill" })
    .removeAlpha()
    .toColourspace("srgb")
    .raw()
    .toBuffer();
  const shading = await sharp(photo, { raw: { ...raw, channels: 3 } })
    .greyscale()
    .blur(120)
    .toColourspace("b-w")
    .raw()
    .toBuffer();

  const read: Read = (longitude, latitude, [x3, y3, z3]) => {
    // asin(sin) folds the far side onto the near one without a jump.
    const turn = longitude + (layered(x3 * 1.6 + 40, y3 * 1.6, z3 * 1.6, 3) - 0.5) * bend * 2;
    const side = Math.asin(Math.sin(turn)) * reach.longitude + lit;
    const rise =
      latitude * reach.latitude + (layered(x3 * 1.6, y3 * 1.6 + 60, z3 * 1.6, 3) - 0.5) * bend;
    const u = centre[0] + radius[0] * Math.cos(rise) * Math.sin(side);
    const v = centre[1] - radius[1] * Math.sin(rise);
    const x = clamp(u * size, 0, size - 1.001);
    const y = clamp(v * size, 0, size - 1.001);
    const [x0, y0] = [Math.floor(x), Math.floor(y)];
    const [fx, fy] = [x - x0, y - y0];
    const gain = 118 / Math.max(shading[y0 * size + x0] ?? 118, 30);
    return [0, 1, 2].map((c) => {
      const at = (dx: number, dy: number) => photo[((y0 + dy) * size + x0 + dx) * 3 + c] ?? 0;
      const top = at(0, 0) * (1 - fx) + at(1, 0) * fx;
      const bottom = at(0, 1) * (1 - fx) + at(1, 1) * fx;
      return Math.min(255, (top * (1 - fy) + bottom * fy) * gain);
    }) as unknown as Rgb;
  };
  return read;
}

const luminance = ([r, g, b]: Rgb) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

// ---------- Worlds ----------

/** Ocean world. Only the heat map is missing: it follows the charted temperature profile. */
async function buildAetherionPrime() {
  const profile = getPlanetById("aetherion-prime")?.analysis?.temperature.surface;
  if (!profile) throw new Error("Aetherion Prime has no temperature profile");
  const [coldest, warmest] = [Math.min(...profile), Math.max(...profile)];
  const clouds = await sharp(output("aetherion-prime-clouds"))
    .resize(WIDTH, HEIGHT)
    .extractChannel("alpha")
    .raw()
    .toBuffer();
  await writeThermal("aetherion-prime", (longitude, latitude, [px, py, pz]) => {
    const position = ((latitude * 180) / Math.PI + 90) / 10;
    const index = Math.min(Math.floor(position), profile.length - 2);
    const [from = 0, to = 0] = [profile[index], profile[index + 1]];
    const heat = (from + (to - from) * (position - index) - coldest) / (warmest - coldest);
    const x = clamp(Math.floor((longitude / (2 * Math.PI) + 0.5) * WIDTH), 0, WIDTH - 1);
    const y = clamp(Math.floor((0.5 - latitude / Math.PI) * HEIGHT), 0, HEIGHT - 1);
    // Cloud tops are colder than the sea between them, and currents bend the bands.
    const cover = (clouds[y * WIDTH + x] ?? 0) / 255;
    return heat * 0.82 + 0.1 + (layered(px * 2.5, py * 2.5, pz * 2.5) - 0.5) * 0.35 - cover * 0.14;
  });
}

async function buildThalassa(load: LoadSource) {
  const id = "thalassa-4";
  const read = await unwrap(await load("neptune"), {
    centre: [0.5, 0.504],
    radius: [0.425, 0.432],
    lit: -0.3,
  });
  const colour = gradient(["#0a1a5c", "#1f3fb8", "#3f6df0", "#a9cdfb"].map(fromHex));
  const tone: Field = (longitude, latitude, point) => {
    const [x, y, z] = point;
    const photo = (luminance(read(longitude, latitude, point)) - 0.46) * 2.4;
    const flow = layered(x * 3, y * 3, z * 3) - 0.5;
    const bands = layered(x * 1.2, y * 11 + flow * 4, z * 1.2) - 0.5;
    return 0.48 + photo + bands * 0.75;
  };
  const cover: Field = (longitude, latitude, point) => {
    const [x, y, z] = point;
    const streaks = layered(x * 2.4 + 9, y * 22 + layered(x * 3, y * 3, z * 3) * 5, z * 2.4);
    const photo = smoothstep(0.52, 0.72, luminance(read(longitude, latitude, point)));
    return clamp(photo + smoothstep(0.56, 0.76, streaks) * 0.75);
  };
  await write(
    `${id}-albedo`,
    paint(3, (...at) => colour(tone(...at))),
    3,
  );
  await writeClouds(id, cover);
  // Ice giants glow from the inside, so dark gaps in the clouds look warmest.
  await writeThermal(id, (longitude, latitude, point) => {
    const depth = 0.5 - tone(longitude, latitude, point);
    return 0.26 + Math.cos(latitude) * 0.16 + depth * 0.4;
  });
}

async function buildSeraph(load: LoadSource) {
  const id = "seraph-9";
  const read = await unwrap(await load("venus"), {
    centre: [0.45, 0.5],
    radius: [0.43, 0.48],
    lit: -0.1,
  });
  const colour = gradient(["#1f0f33", "#5b2f86", "#b06bd0", "#f3dcf6"].map(fromHex));
  const tone: Field = (...at) => luminance(read(...at));
  await write(
    `${id}-albedo`,
    paint(3, (...at) => colour(tone(...at) * 1.05)),
    3,
  );
  await writeClouds(id, (...at) => smoothstep(0.42, 0.85, tone(...at)));
  await writeThermal(
    id,
    (longitude, latitude, point) =>
      0.4 + Math.cos(latitude) * 0.22 + (0.5 - tone(longitude, latitude, point)) * 0.5,
  );
}

async function buildCinderReach() {
  const id = "cinder-reach";
  const rock = gradient(["#0b0809", "#2a1a18", "#553229", "#8a5a45"].map(fromHex));
  const lava = gradient(["#000000", "#5a0f04", "#e2441c", "#ffb04a", "#fff0c2"].map(fromHex));
  const terrain: Field = (_longitude, _latitude, [x, y, z]) => {
    const warp = layered(x * 2.2, y * 2.2, z * 2.2);
    return layered(x * 4 + warp * 2, y * 4 + warp * 2, z * 4);
  };
  /** Cracks run where layered noise crosses its middle, in regions that are still molten. */
  const fissure: Field = (_longitude, _latitude, [x, y, z]) => {
    const warp = layered(x * 3 + 4, y * 3, z * 3) * 1.6;
    const crack = (scale: number, width: number) => {
      const value = layered(x * scale + warp, y * scale + warp, z * scale - warp, 5);
      return 1 - smoothstep(0, width, Math.abs(value - 0.5));
    };
    const molten = smoothstep(0.4, 0.62, layered(x * 1.7 + 20, y * 1.7, z * 1.7));
    return clamp((crack(2.6, 0.022) + crack(6, 0.02) * 0.55) * (0.12 + molten));
  };
  await write(
    `${id}-albedo`,
    paint(3, (...at) => rock(smoothstep(0.28, 0.74, terrain(...at)))),
    3,
  );
  await write(
    `${id}-glow`,
    paint(3, (...at) => lava(fissure(...at))),
    3,
  );
  await writeClouds(id, (_longitude, _latitude, [x, y, z]) => {
    const warp = layered(x * 2 + 30, y * 2, z * 2) * 2.4;
    return smoothstep(0.5, 0.74, layered(x * 2.6 + warp, y * 4.5 + warp, z * 2.6)) * 0.9;
  });
  await writeThermal(id, (...at) => 0.3 + (terrain(...at) - 0.5) * 0.5 + fissure(...at) * 0.62);
}

async function buildHalcyon(load: LoadSource) {
  const id = "halcyon";
  const colour = gradient(["#5d4326", "#a98350", "#d9b981", "#f0dfb8", "#c79f66"].map(fromHex));
  const bands: Field = (_longitude, _latitude, [x, y, z]) => {
    const flow = layered(x * 4, y * 9, z * 4) - 0.5;
    const wide = layered(3, y * 5 + flow * 0.5, 8, 4);
    const fine = layered(x * 0.8, y * 26 + flow * 3, z * 0.8, 4);
    return clamp(0.5 + (wide - 0.5) * 1.7 + (fine - 0.5) * 0.45);
  };
  await write(
    `${id}-albedo`,
    paint(3, (...at) => colour(bands(...at))),
    3,
  );
  await writeClouds(id, (longitude, latitude, point) => {
    const [x, y, z] = point;
    const wisps = layered(x * 3, y * 18 + layered(x * 4, y * 4, z * 4) * 4, z * 3);
    return clamp(
      smoothstep(0.5, 0.76, wisps) * 0.7 +
        smoothstep(0.55, 0.85, bands(longitude, latitude, point)) * 0.6,
    );
  });
  await writeThermal(
    id,
    (longitude, latitude, point) =>
      0.2 + Math.cos(latitude) * 0.2 + (0.6 - bands(longitude, latitude, point)) * 0.4,
  );
  await buildRings(await load("hero"), `${id}-rings`);
}

/** Planet radii covered by the ring strip. PlanetSphere draws the same span. */
const RING_SPAN = [1.12, 2.4] as const;

/** A strip from the inner to the outer edge, read along the widest part of the photographed rings. */
async function buildRings(source: Buffer, name: string) {
  const { width = 0, height = 0 } = await sharp(source).metadata();
  const planetRadius = width * 0.1656;
  const left = Math.round(width * 0.4985 + planetRadius * RING_SPAN[0]);
  const length = Math.round(planetRadius * (RING_SPAN[1] - RING_SPAN[0]));
  const strip = await sharp(source)
    .extract({ left, top: Math.round(height * 0.5) - 3, width: length, height: 6 })
    .resize(1024, 1, { fit: "fill" })
    .removeAlpha()
    .toColourspace("srgb")
    .raw()
    .toBuffer();
  const rings = Buffer.alloc(1024 * 8 * 4);
  for (let x = 0; x < 1024; x++) {
    const colour = [0, 1, 2].map((c) => strip[x * 3 + c] ?? 0);
    const peak = Math.max(...colour, 1);
    const edge = smoothstep(0, 24, x) * smoothstep(1023, 990, x);
    for (let y = 0; y < 8; y++) {
      const to = (y * 1024 + x) * 4;
      // Brightness becomes opacity, so the gaps let the stars through.
      colour.forEach((value, c) => (rings[to + c] = (value / peak) * 235));
      rings[to + 3] = clamp((peak / 255) * 1.15) * edge * 255;
    }
  }
  await sharp(rings, { raw: { width: 1024, height: 8, channels: 4 } })
    .webp({ quality: 90 })
    .toFile(output(name));
}

/** One job per world. `output` is written last, so it tells whether the job has finished. */
export const textureJobs: readonly {
  id: string;
  output: string;
  build: (load: LoadSource) => Promise<void>;
}[] = [
  { id: "aetherion-prime", output: output("aetherion-prime-thermal"), build: buildAetherionPrime },
  { id: "thalassa-4", output: output("thalassa-4-thermal"), build: buildThalassa },
  { id: "seraph-9", output: output("seraph-9-thermal"), build: buildSeraph },
  { id: "cinder-reach", output: output("cinder-reach-thermal"), build: buildCinderReach },
  { id: "halcyon", output: output("halcyon-rings"), build: buildHalcyon },
];

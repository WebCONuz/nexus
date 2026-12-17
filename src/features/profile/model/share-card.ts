import { explorer, type Profile } from "@/entities/explorer";
import type { useAchievements, useJourneyStats } from "@/features/discoveries";
import { getAsset, type AssetKey } from "@/shared/config/assets";
import { messages } from "@/shared/i18n";

const texts = messages.profile.card;

/** The size that social networks crop the least. */
export const CARD_SIZE = { width: 1200, height: 630 } as const;
const MARGIN = 72;
const PORTRAIT = { x: 200, y: 232, radius: 104 };
const TEXT_X = 360;

interface Frame {
  x: number;
  y: number;
  width: number;
  height: number;
}

async function loadImage(key: AssetKey): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = getAsset(key).src;
  await image.decode();
  return image;
}

/** Draws an image so that it covers the frame, as `object-fit: cover` does. */
function drawCover(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  position: string,
  { x, y, width, height }: Frame,
) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const cropWidth = width / scale;
  const cropHeight = height / scale;
  const [shareX = 0.5, shareY = 0.5] = position.split(" ").map((part) => parseFloat(part) / 100);
  const left = (image.naturalWidth - cropWidth) * shareX;
  const top = (image.naturalHeight - cropHeight) * shareY;
  context.drawImage(image, left, top, cropWidth, cropHeight, x, y, width, height);
}

/** The longest start of a text that fits, with "…" if something is missing. */
export function fitText(text: string, maxWidth: number, measure: (text: string) => number): string {
  if (measure(text) <= maxWidth) return text;
  const shorten = (length: number) => `${text.slice(0, length).trimEnd()}…`;
  let length = text.length;
  while (length > 0 && measure(shorten(length)) > maxWidth) length -= 1;
  return shorten(length);
}

/** Paints the Explorer card with the fonts and colours of the site. */
export async function drawShareCard(
  canvas: HTMLCanvasElement,
  profile: Profile,
  achievements: ReturnType<typeof useAchievements>,
  stats: ReturnType<typeof useJourneyStats>,
): Promise<void> {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No 2D canvas");
  const styles = getComputedStyle(document.documentElement);
  const token = (name: `--${string}`) => styles.getPropertyValue(name).trim();
  const fonts = {
    name: `500 68px ${token("--font-display")}`,
    motto: `400 26px ${token("--font-sans")}`,
    label: `500 18px ${token("--font-mono")}`,
    value: `500 44px ${token("--font-mono")}`,
  };
  const [backdrop, portrait] = await Promise.all([
    loadImage("milkyband"),
    loadImage(profile.avatar),
  ]);
  await Promise.all(Object.values(fonts).map((font) => document.fonts.load(font)));

  const { width, height } = CARD_SIZE;
  const ink = token("--text-primary");
  const quiet = token("--text-secondary");
  const signal = token("--accent-signal");
  const write = (text: string, x: number, y: number, font: string, colour: string) => {
    context.font = font;
    context.fillStyle = colour;
    const measure = (part: string) => context.measureText(part).width;
    context.fillText(fitText(text, width - MARGIN - x, measure), x, y);
  };

  context.fillStyle = token("--bg-scene");
  context.fillRect(0, 0, width, height);
  context.globalAlpha = 0.45;
  drawCover(context, backdrop, getAsset("milkyband").position, { x: 0, y: 0, width, height });
  context.globalAlpha = 1;
  const shade = context.createLinearGradient(0, 0, 0, height);
  shade.addColorStop(0, "rgb(2 4 10 / 0.35)");
  shade.addColorStop(1, "rgb(2 4 10 / 0.9)");
  context.fillStyle = shade;
  context.fillRect(0, 0, width, height);

  const { x, y, radius } = PORTRAIT;
  context.save();
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.clip();
  drawCover(context, portrait, getAsset(profile.avatar).position, {
    x: x - radius,
    y: y - radius,
    width: radius * 2,
    height: radius * 2,
  });
  context.restore();

  // The share of opened achievements, as a ring around the portrait.
  const opened = achievements.filter(({ unlocked }) => unlocked).length;
  const rings = [
    { share: 1, colour: "rgb(242 244 250 / 0.16)" },
    { share: opened / achievements.length, colour: signal },
  ];
  context.lineWidth = 5;
  context.lineCap = "round";
  for (const { share, colour } of rings) {
    context.strokeStyle = colour;
    context.beginPath();
    context.arc(x, y, radius + 14, -Math.PI / 2, (share * 2 - 0.5) * Math.PI);
    context.stroke();
  }

  write(explorer.rank, TEXT_X, 172, fonts.label, signal);
  write(profile.name, TEXT_X, 246, fonts.name, ink);
  write(profile.motto, TEXT_X, 296, fonts.motto, quiet);

  const figures = [
    { label: texts.figures.saved, value: String(stats.saved) },
    { label: texts.figures.galaxies, value: `${stats.galaxies} / ${stats.galaxyCount}` },
    { label: texts.figures.planets, value: `${stats.planets} / ${stats.planetCount}` },
    { label: texts.figures.articles, value: String(stats.articles) },
  ];
  const step = (width - 2 * MARGIN) / figures.length;
  figures.forEach(({ label, value }, index) => {
    write(label, MARGIN + index * step, 436, fonts.label, quiet);
    write(value, MARGIN + index * step, 490, fonts.value, ink);
  });

  context.fillStyle = "rgb(242 244 250 / 0.14)";
  context.fillRect(MARGIN, 530, width - 2 * MARGIN, 1);
  write("NEXUS", MARGIN, 578, fonts.label, ink);
  context.font = fonts.label;
  const { width: taglineWidth } = context.measureText(texts.tagline);
  write(texts.tagline, width - MARGIN - taglineWidth, 578, fonts.label, quiet);
}

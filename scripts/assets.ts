/**
 * Generates every logo-derived image in /public from assets-src/logo.png.
 * Run with `npm run assets` whenever the source logo changes.
 *
 * The source logo is two flat colours (navy + gold) on transparency, so the
 * dark-theme variant is produced by recolouring navy pixels to ivory while
 * keeping each pixel's alpha (anti-aliased edges stay smooth).
 */
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const SRC = 'assets-src/logo.png';
const OUT = 'public';
const IVORY = { r: 237, g: 232, b: 223 };
const NAVY_BG = { r: 12, g: 39, b: 66, alpha: 1 };
const PAPER_BG = { r: 242, g: 246, b: 249, alpha: 1 };

await mkdir(OUT, { recursive: true });

const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;

const darkData = Buffer.from(data);
for (let i = 0; i < darkData.length; i += 4) {
  // Navy pixels are blue-dominant; gold pixels are red-dominant.
  if (darkData[i + 2] > darkData[i]) {
    darkData[i] = IVORY.r;
    darkData[i + 1] = IVORY.g;
    darkData[i + 2] = IVORY.b;
  }
}
const raw = { raw: { width, height, channels: 4 as const } };
const light = () => sharp(data, raw);
const dark = () => sharp(darkData, raw);

// Header / footer logos (rendered at ~48px tall, so 520px wide covers 3x density).
await light().resize({ width: 520 }).webp({ quality: 92 }).toFile(`${OUT}/logo-light.webp`);
await dark().resize({ width: 520 }).webp({ quality: 92 }).toFile(`${OUT}/logo-dark.webp`);
// PNG for structured data (Google requires a crawlable raster logo).
await light().resize({ width: 600 }).png().toFile(`${OUT}/logo.png`);

// Shield only (left part of the logo) for favicons: ivory/gold shield on navy.
const shield = await dark()
  .extract({ left: 0, top: 0, width: 500, height })
  .png()
  .toBuffer()
  .then((b) => sharp(b).trim().png().toBuffer());

async function icon(size: number, file: string, padRatio = 0.16) {
  const inner = Math.round(size * (1 - padRatio * 2));
  const glyph = await sharp(shield)
    .resize({ width: inner, height: inner, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: NAVY_BG } })
    .composite([{ input: glyph, gravity: 'center' }])
    .png()
    .toFile(`${OUT}/${file}`);
}
await icon(48, 'favicon-48.png', 0.1);
await icon(180, 'apple-touch-icon.png');
await icon(192, 'icon-192.png');
await icon(512, 'icon-512.png');

// Open Graph image (1200x630), language-neutral: logo on paper + navy rule.
const ogLogo = await light().resize({ width: 820 }).png().toBuffer();
const rule = await sharp({ create: { width: 1200, height: 10, channels: 4, background: { r: 12, g: 39, b: 66, alpha: 1 } } })
  .png()
  .toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 4, background: PAPER_BG } })
  .composite([
    { input: ogLogo, gravity: 'center' },
    { input: rule, top: 620, left: 0 },
  ])
  .png()
  .toFile(`${OUT}/og.png`);

console.log('assets generated in /public');

// Zoom crops for the hackathon description: one claim per image, no title band.
//
// The earlier cards were 1280x720 with a 150px caption strip and were then
// displayed at 828px — a 1.5x downscale of already-resampled text, which is why
// they read soft. These are rendered directly at twice the display width and
// cropped to the part that carries the claim, so nothing is rescaled twice.
import path from 'node:path';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, '../../submission/zoom');

// Terminal captures are 1578px wide. A crop keeps that width, so rendering at
// 1578 and displaying at 700 is a clean 2.25x — text lands on whole pixels.
const DISPLAY_W = 700;

async function crop(src, { top, height, out, accent }) {
  const buf = await readFile(path.join(HERE, '../../submission/images', src));
  const meta = await sharp(buf).metadata();
  const box = {
    left: 0,
    top: Math.max(0, top),
    width: meta.width,
    height: Math.min(height, meta.height - top),
  };
  let img = sharp(buf).extract(box);

  if (accent) {
    // A 4px rule down the failing side. It does the work the caption band was
    // doing: it says where to look without adding a word.
    const rule = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${box.width}" height="${box.height}">
        <rect x="0" y="0" width="5" height="${box.height}" fill="${accent}"/>
      </svg>`,
    );
    img = sharp(await img.png().toBuffer()).composite([{ input: rule, left: 0, top: 0 }]);
  }

  const png = await img.png({ compressionLevel: 9 }).toBuffer();
  await writeFile(path.join(OUT, out), png);
  const m = await sharp(png).metadata();
  console.log(`${out}: ${m.width}x${m.height}  (shown at ${DISPLAY_W}px = ${(m.width / DISPLAY_W).toFixed(2)}x)`);
  return m;
}

await mkdir(OUT, { recursive: true });

// term-run.png: header row starts ~250, the table ends just under the failure list.
await crop('term-run.png', { top: 246, height: 470, out: 'z1-five-of-seven.png', accent: '#f85149' });
await crop('term-pass.png', { top: 246, height: 380, out: 'z2-all-seven-hold.png', accent: '#3fb950' });

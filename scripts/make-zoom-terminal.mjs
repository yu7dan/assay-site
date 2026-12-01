// Terminal zoom crops, rendered big and then reduced once.
//
// The first attempt cropped the existing 1578px captures: their text is 13.5px,
// so showing the crop at 700px left roughly 6px glyphs. These re-render the same
// SVG frames at 4x and let one high-quality downscale land them at 1400px
// (2x of the 700px display width), which keeps the strokes whole.
import path from 'node:path';
import { writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { assayJson, compose, frame } from './build-readme-assets.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, '../../submission/zoom');
const RENDER_W = 1400;          // 2x the 700px display width

async function make({ args, mechanism, out, rows, accent }) {
  const data = await assayJson(args);
  const { rows: lines, totalRows } = compose(mechanism, data.verdicts ?? [], {});
  const svg = frame({
    title: `assay · ${mechanism}`,
    lines: lines.map((f) => f.join('')),
    heightRows: totalRows,
  });

  // Rasterise the whole card at 4x, crop in that space, then reduce to RENDER_W.
  const big = await sharp(svg, { density: 288 }).png().toBuffer();
  const meta = await sharp(big).metadata();
  const scale = meta.width / 1578;               // how much bigger 4x made it
  const top = Math.round(rows.top * scale);
  const height = Math.round(rows.height * scale);

  let cropped = sharp(big).extract({ left: 0, top, width: meta.width, height });
  const shrunk = await cropped
    .resize({ width: RENDER_W, kernel: 'lanczos3' })
    .png({ compressionLevel: 9 })
    .toBuffer();

  if (accent) {
    const m2 = await sharp(shrunk).metadata();
    const rule = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${m2.width}" height="${m2.height}">
        <rect x="0" y="0" width="7" height="${m2.height}" fill="${accent}"/>
      </svg>`,
    );
    const withRule = await sharp(shrunk).composite([{ input: rule, left: 0, top: 0 }])
      .png({ compressionLevel: 9 }).toBuffer();
    await writeFile(path.join(OUT, out), withRule);
  } else {
    await writeFile(path.join(OUT, out), shrunk);
  }
  const fm = await sharp(path.join(OUT, out)).metadata();
  console.log(`${out}: ${fm.width}x${fm.height} (display 700 = 2x)`);
}

await mkdir(OUT, { recursive: true });
await make({
  args: ['run', 'examples/quality_only.py', '-f', 'json'],
  mechanism: 'quality-only',
  out: 'z1-five-of-seven.png',
  rows: { top: 246, height: 470 },
  accent: '#f85149',
});
await make({
  args: ['run', 'examples/hardened.py', '-f', 'json'],
  mechanism: 'hardened-reference',
  out: 'z2-all-seven-hold.png',
  rows: { top: 246, height: 380 },
  accent: '#3fb950',
});

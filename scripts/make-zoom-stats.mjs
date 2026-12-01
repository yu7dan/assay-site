// The coverage card: three numbers and three bars, set at the size it is shown.
//
// Drawn at 2x the display width so the type is rendered once, at its final
// pixel size — no downscale, no soft edges.
import path from 'node:path';
import { writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, '../../submission/zoom');

const W = 1400, H = 640;          // drawn at 2x: shown at 700 x 320
const PAPER = '#0d1117', INK = '#e6edf3', DIM = '#8b949e', GREEN = '#3fb950', RED = '#f85149';

const rows = [
  ['pay four miners or fewer', 8, 13, RED],
  ['one miner takes over half', 12, 20, RED],
  ['one miner takes over 90%', 5, 8, '#d29922'],
];

const F = "font-family=\"'SF Mono',Menlo,ui-monospace,monospace\"";
const bar = (pct, y, color) => {
  const full = 340;
  return `<rect x="740" y="${y}" width="${full}" height="22" rx="3" fill="#21262d"/>
          <rect x="740" y="${y}" width="${Math.round(full * pct / 100)}" height="22" rx="3" fill="${color}"/>`;
};

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="${PAPER}"/>
  <text x="60" y="96" fill="${DIM}" font-size="30" ${F} letter-spacing="3">BITTENSOR, ONE READ</text>

  <text x="60" y="196" fill="${INK}" font-size="64" font-weight="700" ${F}>119 of 130</text>
  <text x="60" y="238" fill="${DIM}" font-size="30" ${F}>subnets read · 61 with a usable sample</text>

  <text x="60" y="330" fill="${DIM}" font-size="30" ${F}>median paid miners per subnet</text>
  <text x="700" y="352" fill="${INK}" font-size="64" font-weight="700" text-anchor="end" ${F}>24</text>
  <line x1="60" y1="376" x2="1340" y2="376" stroke="#30363d" stroke-width="2"/>

  ${rows.map(([label, n, pct, color], i) => {
    const y = 420 + i * 62;
    return `<text x="60" y="${y + 20}" fill="${INK}" font-size="30" ${F}>${label}</text>
            <text x="700" y="${y + 20}" fill="${DIM}" font-size="30" text-anchor="end" ${F}>${n} · ${pct}%</text>
            ${bar(pct, y, color)}`;
  }).join('\n  ')}
</svg>`;

await mkdir(OUT, { recursive: true });
const png = await sharp(Buffer.from(svg), { density: 192 })
  .resize({ width: W * 2, height: H * 2, fit: 'fill' })
  .png({ compressionLevel: 9 }).toBuffer();
await writeFile(path.join(OUT, 'z3-coverage.png'), png);
const m = await sharp(png).metadata();
console.log(`z3-coverage.png: ${m.width}x${m.height} (shown at 700 = 2x)`);

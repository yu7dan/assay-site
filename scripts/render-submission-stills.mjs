// Still terminal images for the submission gallery, from the same renderer that
// draws the README animations — so the gallery and the README cannot show two
// different numbers for the same command.
import path from 'node:path';
import { writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { assayJson, compose, frame } from './build-readme-assets.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, '../../submission/images');

const JOBS = [
  { args: ['run', 'examples/quality_only.py', '-f', 'json'], mechanism: 'quality-only', name: 'term-run' },
  { args: ['run', 'examples/hardened.py', '-f', 'json'], mechanism: 'hardened-reference', name: 'term-pass' },
];

await mkdir(OUT, { recursive: true });
for (const job of JOBS) {
  const data = await assayJson(job.args);
  const { rows, totalRows } = compose(job.mechanism, data.verdicts ?? [], {});
  const svg = frame({
    title: `assay · ${job.mechanism}`,
    lines: rows.map((f) => f.join('')),
    heightRows: totalRows,
  });
  const png = await sharp(svg, { density: 144 }).png().toBuffer();
  const file = path.join(OUT, `${job.name}.png`);
  await writeFile(file, png);
  const m = await sharp(png).metadata();
  console.log(`${job.name}: ${m.width}x${m.height} → ${file}`);
}

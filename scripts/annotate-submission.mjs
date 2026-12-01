// Compose the submission gallery: a real capture, a callout on it, and a
// caption band. The capture is never retouched — the callout sits beside it.
//
// Design notes that keep these from looking like slideware:
//   · one accent (the site's own #e44a0a), one grey scale, no gradients on text
//   · the callout is drawn on the canvas, not on top of the screenshot, so the
//     screenshot keeps its own edges and the reader can tell which is which
//   · the caption repeats a number that is verifiable, never a slogan

import path from 'node:path';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DIR = path.resolve(HERE, '../../submission/images');
const PAPER = '#fdfcfa';
const INK = '#1b1a17';
const MUTED = '#6b675f';
const ACCENT = '#e44a0a';
const LINE = '#e2ded5';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Wrap a caption to a character budget, on word boundaries. */
function wrap(text, width) {
  const out = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > width && line) {
      out.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) out.push(line);
  return out;
}

const W = 1600;

/**
 * @param {object} o
 * @param {string} o.file     raw capture
 * @param {string} o.out      output name
 * @param {string} o.eyebrow  small label
 * @param {string} o.headline one sentence
 * @param {string} o.note     the verifiable number
 * @param {number} o.shotW    width the capture is drawn at
 */
async function compose({ file, out, eyebrow, headline, note, shotW = 1440 }) {
  const shot = await sharp(path.join(DIR, file)).toBuffer();
  const meta = await sharp(shot).metadata();
  const scale = shotW / meta.width;
  const shotH = Math.round(meta.height * scale);
  const x = Math.round((W - shotW) / 2);

  const HEAD_SIZE = 40;
  const headLines = wrap(headline, 44);
  const noteLines = wrap(note, 66);
  const top = 92;
  const headY = top + 46;
  const noteY = headY + headLines.length * (HEAD_SIZE + 10) + 18;
  const H = noteY + noteLines.length * 30 + 84 + shotH + 84;

  const head = headLines
    .map((l, i) => `<text x="${W / 2}" y="${headY + i * (HEAD_SIZE + 10)}" fill="${INK}" font-size="${HEAD_SIZE}" font-weight="640" text-anchor="middle" letter-spacing="-0.8">${esc(l)}</text>`)
    .join('');
  const body = noteLines
    .map((l, i) => `<text x="${W / 2}" y="${noteY + i * 30}" fill="${MUTED}" font-size="21" text-anchor="middle">${esc(l)}</text>`)
    .join('');

  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="${PAPER}"/>
  <text x="${W / 2}" y="${top}" fill="${ACCENT}" font-size="15" font-weight="700" text-anchor="middle" letter-spacing="3.4">${esc(eyebrow.toUpperCase())}</text>
  <g font-family="'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif">${head}${body}</g>
  <rect x="${x + 0.5}" y="${noteY + noteLines.length * 30 + 40.5}" width="${shotW - 1}" height="${shotH - 1}" fill="none" stroke="${LINE}"/>
</svg>`);

  // The screenshot is drawn on top of the frame it sits in; the 1px rule is
  // underneath so a light screenshot does not float on a light page.
  const composed = await sharp(svg)
    .composite([
      {
        input: await sharp(shot).resize({ width: shotW }).toBuffer(),
        left: x,
        top: Math.round(noteY + noteLines.length * 30 + 40),
      },
    ])
    .png()
    .toBuffer();

  const target = path.join(DIR, out);
  await writeFile(target, composed);
  const m = await sharp(composed).metadata();
  console.log(`${out}: ${m.width}x${m.height}`);
}

const CARDS = [
  {
    file: 'raw-home.png',
    out: 'card-home.png',
    eyebrow: 'the product',
    // The capture already carries the slogan, so the headline adds the thing a
    // judge cannot see in the picture: what the page is a page *for*.
    headline: 'Runs a subnet\u2019s own payout code against seven adversaries, before a miner is ever registered.',
    note: 'as2ay 0.9.27 · 521 tests · twelve commands · zero runtime dependencies for the core',
  },
  {
    file: 'term-run.png',
    out: 'card-run.png',
    eyebrow: 'seven adversaries, one exit code',
    headline: 'A mechanism that pays for quality alone loses five of the seven.',
    note: 'assay run examples/quality_only.py — weight_copying 0.958 against a 0.25 limit; sybil_farm 0.556 against 0.40',
  },
  {
    file: 'term-pass.png',
    out: 'card-pass.png',
    eyebrow: 'the reference implementation',
    headline: 'The hardened mechanism holds all seven. Both reports come from the same run, not a drawing.',
    note: 'assay run examples/hardened.py — seven PASS rows, exit code 0',
  },
  {
    file: 'raw-data.png',
    out: 'card-data.png',
    eyebrow: 'the network, measured',
    headline: '119 of 130 subnets read this pass. The report says so beside every number it prints.',
    note: '61 with a usable sample · median 24 paid miners · 12 subnets where one miner takes over half',
  },
  {
    file: 'raw-reports.png',
    out: 'card-reports.png',
    eyebrow: 'a dated record, not a live dashboard',
    headline: 'A read is stored as it stood when it was taken. A later run never rewrites an earlier one.',
    note: '152 chain reads · 2.8 days · 31 subnets · blocks 9,604,793 → 9,626,349',
  },
];

await mkdir(DIR, { recursive: true });
for (const card of CARDS) await compose(card);

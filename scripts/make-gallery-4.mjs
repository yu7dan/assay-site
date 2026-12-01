// The four gallery images HackQuest accepts, at exactly 1280x720.
//
// The form says "500x300 or 1280x720" and 4 images maximum; the earlier five
// cards were 1600px wide and one of them (the home page) repeats what the
// listing already shows. These four each make a claim a judge can check.
import path from 'node:path';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const IN = path.resolve(HERE, '../../submission/images');
const OUT = path.resolve(HERE, '../../submission/gallery-1280x720');
const W = 1280, H = 720, PAPER = '#fdfcfa';

const set = [
  { src: 'term-run.png', out: '1-five-of-seven.png', eyebrow: 'SEVEN ADVERSARIES, ONE EXIT CODE',
    title: 'A mechanism that pays for quality alone loses five of the seven.',
    note: 'weight_copying 0.958 against a 0.25 limit · sybil_farm 0.556 against 0.40' },
  { src: 'term-pass.png', out: '2-all-seven-hold.png', eyebrow: 'THE REFERENCE IMPLEMENTATION',
    title: 'The hardened mechanism holds all seven — same runner, same scenarios.',
    note: 'seven PASS rows, exit code 0 · the pair is the argument, not either alone' },
  { src: 'raw-data.png', out: '3-coverage.png', eyebrow: 'THE NETWORK, MEASURED',
    title: '119 of 130 subnets read, and the report says so beside every figure.',
    note: '61 usable samples · median 24 paid miners · 12 where one miner takes over half' },
  { src: 'raw-reports.png', out: '4-dated-series.png', eyebrow: 'A DATED RECORD, NOT A DASHBOARD',
    title: 'A read is stored as it stood. A later run never rewrites an earlier one.',
    note: '152 chain reads · 2.8 days · 31 subnets · blocks 9,604,793 -> 9,626,349' },
];

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const wrap = (t, n) => {
  const out = []; let line = '';
  for (const w of t.split(/\s+/)) {
    const next = line ? line + ' ' + w : w;
    if (next.length > n && line) { out.push(line); line = w; } else line = next;
  }
  if (line) out.push(line);
  return out;
};

await mkdir(OUT, { recursive: true });

for (const s of set) {
  const buf = await readFile(path.join(IN, s.src));
  const meta = await sharp(buf).metadata();
  // the capture goes in the top band, scaled to fit; the caption band is drawn
  const bandH = 150;
  const shotH = H - bandH;
  const shotW = Math.round(meta.width * (shotH / meta.height));
  const shot = await sharp(buf).resize({ height: shotH }).toBuffer();
  const left = Math.max(0, Math.round((W - shotW) / 2));

  const tl = wrap(s.title, 46);
  const nl = wrap(s.note, 74);
  const head = tl.map((l, i) =>
    `<text x="64" y="${44 + i * 27}" fill="#1b1a17" font-size="23" font-weight="640" letter-spacing="-0.4">${esc(l)}</text>`).join('');
  const note = nl.map((l, i) =>
    `<text x="64" y="${52 + tl.length * 27 + i * 22}" fill="#6b675f" font-size="15">${esc(l)}</text>`).join('');

  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="${PAPER}"/>
  <g font-family="'Inter','Helvetica Neue',Helvetica,Arial,sans-serif">${head}${note}</g>
  <rect x="0" y="${bandH - 1}" width="${W}" height="1" fill="#e2ded5"/>
  <text x="64" y="${bandH - 18}" fill="#e44a0a" font-size="12" font-weight="700" letter-spacing="2.6">${esc(s.eyebrow)}</text>
</svg>`);

  const out = await sharp(svg)
    .composite([
      { input: shot, left, top: bandH },
      { input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
          <rect x="0.5" y="${bandH + 0.5}" width="${W - 1}" height="${shotH - 1}" fill="none" stroke="#e2ded5"/>
        </svg>`) },
    ])
    .png({ compressionLevel: 9 })
    .toBuffer();

  const f = path.join(OUT, s.out);
  await writeFile(f, out);
  const m = await sharp(f).metadata();
  console.log(`${s.out}: ${m.width}x${m.height} ${(out.length / 1024).toFixed(0)}KB`);
}

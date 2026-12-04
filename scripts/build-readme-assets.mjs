// Build the README's animated previews by drawing them, not photographing them.
//
// Input is the JSON that `assay run -f json` already emits — the same verdicts
// the CLI prints. Each frame is laid out as SVG text on a monospace grid and
// rasterised by sharp; the frames are then packed into an animated WebP (see
// lib/animated-webp.mjs). Nothing depends on a terminal, a window size, or a
// screenshot: change the JSON and the picture follows.
//
//   node scripts/build-readme-assets.mjs run     # examples/quality_only.py — 5 of 7
//   node scripts/build-readme-assets.mjs pass    # examples/hardened.py — 7 of 7

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { animatedWebp, verifyAnimated } from './lib/animated-webp.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, '../../assay/docs/assets/readme');

// ── palette: the same one assets/terminal-*.svg already use on GitHub ──────
const C = {
  bg: '#0d1117',
  bar: '#161b22',
  line: '#30363d',
  text: '#c9d1d9',
  bright: '#e6edf3',
  dim: '#6e7681',
  green: '#3fb950',
  red: '#f85149',
  blue: '#79c0ff',
  title: '#8b949e',
};

// ── monospace grid ────────────────────────────────────────────────────────
const FONT = 13.5;
const ADV = FONT * 0.6;          // Menlo advance width
const COLS = 92;                 // the widest composed line, in character cells
const PAD_X = 22;
const PAD_Y = 16;
const BAR_H = 34;
const LINE_H = Math.round(FONT * 1.62);
const W = Math.round(COLS * ADV + PAD_X * 2);

const W_STATUS = 4, W_NAME = 18, W_CRIT = 52, W_VALUE = 8;
const COL = (() => {
  let x = 2;
  const c = {};
  c.status = x; x += W_STATUS + 2;
  c.name = x; x += W_NAME + 2;
  c.crit = x; x += W_CRIT + 2;
  c.value = x;
  return c;
})();

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const clip = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).trimEnd() + '…');

/**
 * One line of text on the character grid.
 * `col` is the left edge, or the right edge when anchor is 'end' — the anchor
 * point is the column, never the string length, or right-aligned cells drift.
 */
const at = (col, row, text, { fill = C.text, weight = 400, anchor = 'start' } = {}) => {
  const x = PAD_X + col * ADV;
  const y = BAR_H + PAD_Y + row * LINE_H + FONT;
  return `<text x="${x.toFixed(2)}" y="${y.toFixed(2)}" fill="${fill}" font-weight="${weight}"${
    anchor === 'end' ? ' text-anchor="end"' : ''
  }>${esc(text)}</text>`;
};

const rule = (row, cols = COLS - 4) =>
  at(2, row, '─'.repeat(cols), { fill: C.line });

/** Compose one frame. `rows` is the visible tail of the line list. */
export function frame({ title, lines, heightRows }) {
  const bodyH = PAD_Y * 2 + heightRows * LINE_H;
  const H = BAR_H + bodyH;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" rx="10" fill="${C.bg}"/>
  <path d="M 0 10 A 10 10 0 0 1 10 0 L ${W - 10} 0 A 10 10 0 0 1 ${W} 10 L ${W} ${BAR_H} L 0 ${BAR_H} Z" fill="${C.bar}"/>
  <line x1="0" y1="${BAR_H}" x2="${W}" y2="${BAR_H}" stroke="${C.line}"/>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="10" fill="none" stroke="${C.line}"/>
  <circle cx="18" cy="17" r="5.5" fill="#ff5f57"/>
  <circle cx="37" cy="17" r="5.5" fill="#febc2e"/>
  <circle cx="56" cy="17" r="5.5" fill="#28c840"/>
  <text x="76" y="21" fill="${C.title}" font-size="11.5" font-weight="500">${esc(title)}</text>
  <g font-family="Menlo, 'DejaVu Sans Mono', monospace" font-size="${FONT}" xml:space="preserve">
${lines.join('\n')}
  </g>
</svg>`);
}

/** Turn the JSON verdicts into rows + a frame timeline. */
export function compose(mechanism, verdicts, { pass }) {
  const rows = [];              // logical rows, each an array of svg fragments
  const push = (frags) => rows.push(frags);

  push([at(2, 0, 'assay', { fill: C.bright, weight: 700 }),
        at(8, 0, `·  mechanism: ${mechanism}`, { fill: C.dim })]);
  push([rule(1)]);
  push([
    at(COL.status, 2, 'scenario', { fill: C.dim }),
    at(COL.name, 2, '', {}),
    at(COL.crit, 2, 'criterion', { fill: C.dim }),
    at(COLS - 2, 2, 'value', { fill: C.dim, anchor: 'end' }),
  ]);
  push([rule(3)]);

  const passed = verdicts.filter((v) => v.status === 'PASS').length;
  const failed = verdicts.filter((v) => v.status !== 'PASS');

  const rowIndexOf = verdicts.map((v, i) => 4 + i);
  for (const v of verdicts) {
    const ok = v.status === 'PASS';
    const value = typeof v.value === 'number' ? v.value.toFixed(3) : String(v.value ?? '—');
    push([
      at(COL.status, 4 + verdicts.indexOf(v), ok ? 'PASS' : 'FAIL',
        { fill: ok ? C.green : C.red, weight: 700 }),
      at(COL.name, 4 + verdicts.indexOf(v), v.scenario, { fill: C.bright, weight: 600 }),
      at(COL.crit, 4 + verdicts.indexOf(v), clip(v.criterion ?? '', W_CRIT), { fill: C.dim }),
      at(COLS - 2, 4 + verdicts.indexOf(v), value,
        { fill: ok ? C.text : C.red, anchor: 'end' }),
    ]);
  }

  const afterTable = 4 + verdicts.length;
  push([rule(afterTable)]);
  push([]);

  let last = afterTable + 1;
  if (failed.length) {
    push([at(2, afterTable + 2, `${failed.length} of ${verdicts.length} scenarios broke your mechanism`,
      { fill: C.red, weight: 700 })]);
    last = afterTable + 2;
    failed.forEach((v, i) => {
      const r = afterTable + 3 + i;
      last = r;
      push([
        at(4, r, v.scenario, { fill: C.bright, weight: 600 }),
        // The detail is the sentence that explains the number, so it gets the
        // width the criterion column had above. It still has to stop short of
        // the "value vs threshold" cell on the right.
        at(24, r, clip(v.detail ?? '', COLS - 24 - 23), { fill: C.dim }),
        at(COLS - 4, r, `${typeof v.value === 'number' ? v.value.toFixed(3) : v.value} vs <= ${v.threshold}`,
          { fill: C.red, anchor: 'end' }),
      ]);
    });
  } else {
    push([at(2, afterTable + 2, 'all scenarios held.', { fill: C.green, weight: 700 })]);
    last = afterTable + 2;
  }

  return { rows, totalRows: last + 1 };
}

export async function build({ args, mechanism, name, pass }) {
  const data = await assayJson(args);
  const verdicts = data.verdicts ?? [];
  const { rows, totalRows } = compose(mechanism, verdicts, { pass });

  // Timeline: header lands first, then one row per beat, then the verdict.
  const beats = [];
  const headRows = 4;
  beats.push({ upto: headRows, ms: 260 });
  for (let r = headRows; r < 4 + verdicts.length; r++) beats.push({ upto: r + 1, ms: 95 });
  beats.push({ upto: 4 + verdicts.length + 1, ms: 140 });      // closing rule
  beats.push({ upto: totalRows, ms: 300 });                    // verdict block
  beats[beats.length - 1].ms += 2800;                          // hold

  const frames = [];
  const durations = [];
  for (const beat of beats) {
    const visible = rows.slice(0, beat.upto).map((frags, r) =>
      frags.map((f) => f.replace(/y="([\d.]+)"/, (m, y) => `y="${y}"`)).join(''));
    frames.push(await sharp(frame({ title: `assay · ${mechanism}`, lines: visible, heightRows: totalRows }),
      { density: 144 }).png().toBuffer());
    durations.push(beat.ms);
  }

  await mkdir(OUT, { recursive: true });
  const built = await animatedWebp({ frames, durations, quality: 82, posterFrame: frames.length - 1 });
  const webpPath = path.join(OUT, `${name}.webp`);
  const jpgPath = path.join(OUT, `${name}.poster.jpg`);
  await writeFile(webpPath, built.webp);
  await writeFile(jpgPath, built.poster);
  const check = await verifyAnimated(webpPath);
  console.log(
    `${name}: ${built.width}x${built.height} · ${check.pages}/${frames.length} frames · ` +
    `${(built.webp.length / 1024).toFixed(0)} KB webp · ${(built.poster.length / 1024).toFixed(0)} KB poster`,
  );
}

// The package is the source of truth: run it, do not quote a saved transcript.
const REPO = path.resolve(HERE, '../..');
const ASSAY = path.join(REPO, 'assay/.venv/bin/assay');

export async function assayJson(args) {
  try {
    const { stdout } = await run(ASSAY, args, { cwd: path.join(REPO, 'assay'), maxBuffer: 32 << 20 });
    return JSON.parse(stripAnsi(stdout));
  } catch (e) {
    // `assay run` exits non-zero when scenarios fail — that is the good case.
    if (e.stdout && e.stdout.trim().startsWith('{')) return JSON.parse(stripAnsi(e.stdout));
    throw e;
  }
}

const TARGETS = {
  run: { args: ['run', 'examples/quality_only.py', '-f', 'json'], mechanism: 'quality-only', name: 'assay-run', pass: false },
  pass: { args: ['run', 'examples/hardened.py', '-f', 'json'], mechanism: 'hardened-reference', name: 'assay-pass', pass: true },
};

async function cli() {
  const invokedDirectly =
    process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
  if (!invokedDirectly) return;

  const t = process.argv[2] ?? 'run';
  const targets = {
    check: buildCheck,
    network: buildNetwork,
    run: () => build(TARGETS.run),
    pass: () => build(TARGETS.pass),
  };
  const go = targets[t];
  if (!go) {
    console.error(`unknown target ${t}; try ${Object.keys(targets).join(' | ')}`);
    process.exit(1);
  }
  try {
    await go();
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
}

// ── `assay check`: the ranked candidates ───────────────────────────────────
//
// check's JSON carries the verdicts but not the shortlist, so the shortlist is
// parsed from the tool's own table. Format, one candidate per entry:
//
//   →  28  src/assay/mechanism.py:81 clamp_weights()
//         · reason
//       23  src/assay/mechanism.py:39 score()
//
// The CLI emits colour even when redirected, so strip escapes before parsing.
export function stripAnsi(s) {
  return s.replace(/\u001b\[[0-9;]*[A-Za-z]/g, '');
}

export function parseCandidates(text) {
  const CANDIDATE = /^\s{2,}(→\s+)?(\d{1,3})\s{2,}(\S+?):(\d+)\s+(\w+)\(\)\s*$/;
  const REASON = /^\s{6,}·\s+(.*)$/;
  const out = [];
  for (const line of stripAnsi(text).split('\n')) {
    const c = line.match(CANDIDATE);
    if (c) {
      out.push({
        picked: Boolean(c[1]),
        score: Number(c[2]),
        file: c[3],
        line: Number(c[4]),
        name: c[5],
        reasons: [],
      });
      continue;
    }
    const r = line.match(REASON);
    if (r && out.length) out[out.length - 1].reasons.push(r[1]);
  }
  return out;
}

/** The shortlist, drawn: scores land first, then reasons for the pick. */
function composeCheck(candidates, { root = '.' } = {}) {
  const rows = [];
  const push = (f) => rows.push(f);

  push([at(2, 0, 'assay check', { fill: C.bright, weight: 700 }),
        at(14, 0, `·  ${root}`, { fill: C.dim })]);
  push([rule(1)]);
  push([]);
  push([at(2, 2, 'the rest of the repository was scanned for a rule', { fill: C.dim })]);
  push([]);

  const headRow = 4;
  push([
    at(4, headRow, 'score', { fill: C.dim, anchor: 'end' }),
    at(8, headRow, 'candidate', { fill: C.dim }),
    at(COLS - 2, headRow, 'reasons', { fill: C.dim, anchor: 'end' }),
  ]);
  push([rule(headRow + 1)]);

  let r = headRow + 2;
  const rowOf = new Map();
  for (const c of candidates) {
    const picked = c.picked;
    push([
      at(2, r, picked ? '→' : ' ', { fill: C.green, weight: 700 }),
      at(4, r, String(c.score), { fill: picked ? C.green : C.dim, weight: picked ? 700 : 400, anchor: 'end' }),
      at(8, r, `${c.file}:${c.line}`, { fill: picked ? C.bright : C.text }),
      at(42, r, `${c.name}()`, { fill: picked ? C.green : C.text, weight: picked ? 700 : 400 }),
      at(COLS - 2, r, String(c.reasons.length), { fill: C.dim, anchor: 'end' }),
    ]);
    rowOf.set(c, r);
    r += 1;
  }
  push([rule(r)]);
  r += 1;
  push([]);

  // the reasons for the pick, revealed after the table
  const pick = candidates.find((c) => c.picked);
  const reasonRows = [];
  if (pick) {
    push([at(2, r, 'why it picked clamp_weights', { fill: C.dim })]);
    r += 1;
    for (const reason of pick.reasons) {
      reasonRows.push(r);
      push([at(4, r, '·', { fill: C.green }),
            at(6, r, clip(reason, COLS - 10), { fill: C.text })]);
      r += 1;
    }
  }
  return { rows, totalRows: r, reasonRows };
}

async function buildCheck() {
  let text;
  try {
    const out = await run(ASSAY, ['check', '.'], { cwd: path.join(REPO, 'assay'), maxBuffer: 32 << 20 });
    text = out.stdout + out.stderr;
  } catch (e) {
    text = (e.stdout ?? '') + (e.stderr ?? '');   // exit 2 is a valid answer
  }
  const candidates = parseCandidates(text);
  if (!candidates.length) throw new Error('no candidates parsed from check output');
  const { rows, totalRows, reasonRows } = composeCheck(candidates);

  // beats: header → each candidate → the pick's reasons
  const headEnd = 7 + candidates.length + 1;   // through the closing rule
  const beats = [{ upto: 4, ms: 300 }, { upto: 7, ms: 220 }];
  for (let i = 0; i < candidates.length; i++) beats.push({ upto: 8 + i, ms: 150 });
  beats.push({ upto: headEnd, ms: 200 });
  for (const _ of reasonRows) beats.push({ upto: 0, ms: 210 });  // filled below
  // reveal reasons cumulatively
  let k = 0;
  for (const row of reasonRows) {
    beats[beats.length - reasonRows.length + k].upto = row + 1;
    k++;
  }
  beats.push({ upto: totalRows, ms: 2600 });

  const frames = [];
  const durations = [];
  for (const beat of beats) {
    const lines = rows.slice(0, beat.upto).map((f) => f.join(''));
    frames.push(
      await sharp(frame({ title: 'assay check', lines, heightRows: totalRows }), { density: 144 })
        .png().toBuffer(),
    );
    durations.push(beat.ms);
  }

  await mkdir(OUT, { recursive: true });
  const built = await animatedWebp({ frames, durations, quality: 82, posterFrame: frames.length - 1 });
  const webpPath = path.join(OUT, 'assay-check.webp');
  const jpgPath = path.join(OUT, 'assay-check.poster.jpg');
  await writeFile(webpPath, built.webp);
  await writeFile(jpgPath, built.poster);
  const v = await verifyAnimated(webpPath);
  console.log(
    `assay-check: ${built.width}x${built.height} · ${v.pages}/${frames.length} frames · ` +
    `${(built.webp.length / 1024).toFixed(0)} KB webp · ${(built.poster.length / 1024).toFixed(0)} KB poster`,
  );
}


// ── the network snapshot: coverage + how uneven the payout is ──────────────
//
// Read straight from data/scan-<date>.json, the payload the published report is
// rendered from. `sample_reliable` is the same predicate render_network.py uses
// to decide which subnets enter the distribution, so the picture and the report
// cannot disagree.
const BAR = 26;

function networkStats(payload) {
  const reliable = (payload.subnets ?? []).filter((r) => r.sample_reliable);
  const paid = reliable.map((r) => r.earning_miners).sort((a, b) => a - b);
  const t1 = reliable.map((r) => r.top1_of_earning);
  const median = paid.length
    ? (paid.length % 2
        ? paid[(paid.length - 1) / 2]
        : (paid[paid.length / 2 - 1] + paid[paid.length / 2]) / 2)
    : 0;
  const n = reliable.length;
  const pct = (k) => (n ? Math.round((100 * k) / n) : 0);
  const few = paid.filter((p) => p <= 4).length;
  const half = t1.filter((t) => t > 0.5).length;
  const ninety = t1.filter((t) => t > 0.9).length;
  const unread = Object.values(payload.unread ?? {}).reduce((a, b) => a + b, 0);
  const read = (payload.subnets ?? []).length;
  return {
    read,
    // The denominator is the registry the scan read from, when the payload
    // carries it (0.9.47+). read + unread is what the scan *attempted*, and an
    // attempt is the network only when it was one: the 12-04 scan asked for 131
    // subnets on a chain that listed 132 and printed "131 of 131" over a picture
    // that called itself the whole network.
    total: payload.registered ?? read + unread,
    unread,
    n, median, few, half, ninety,
    pctFew: pct(few), pctHalf: pct(half), pctNinety: pct(ninety),
  };
}

const bar = (frac) => '█'.repeat(Math.round(frac * BAR));

function composeNetwork(s, { asOf, growth = 1 }) {
  const rows = [];
  const push = (f) => rows.push(f);
  const num = (n) => String(n);

  push([at(2, 0, 'assay report', { fill: C.bright, weight: 700 }),
        at(16, 0, `·  network-${asOf}`, { fill: C.dim })]);
  push([rule(1)]);
  push([]);
  push([at(2, 2, `${s.read} of ${s.total} subnets read`, { fill: C.bright, weight: 700 })]);
  push([at(4, 3, `${s.n} with a usable sample`, { fill: C.text })]);
  push([at(4, 4, `${s.unread} could not be read`, { fill: C.dim })]);
  push([]);
  push([at(2, 6, `median paid miners per subnet`, { fill: C.dim }),
        at(COLS - 2, 6, num(s.median), { fill: C.bright, weight: 700, anchor: 'end' })]);
  push([rule(7)]);
  push([]);

  const lines = [
    ['pay four miners or fewer', s.few, s.pctFew],
    ['one miner takes over half', s.half, s.pctHalf],
    ['one miner takes over 90%', s.ninety, s.pctNinety],
  ];
  lines.forEach(([label, count, pct], i) => {
    const r = 8 + i;
    // the bar grows with the beat; its cells are part of the frame, so the
    // SVG stays well-formed
    const shown = bar((pct / 100) * growth);
    push([
      at(2, r, label, { fill: C.text }),
      at(34, r, `${count}`, { fill: C.bright, weight: 600, anchor: 'end' }),
      at(38, r, `${pct}%`, { fill: pct >= 20 ? C.red : C.dim, weight: 600, anchor: 'end' }),
      at(41, r, shown, { fill: C.green }),
    ]);
  });
  return { rows, totalRows: rows.length };
}

async function buildNetwork() {
  const dir = path.join(REPO, 'assay/data');
  const files = (await (await import('node:fs/promises')).readdir(dir))
    .filter((f) => /^scan-\d{4}-\d{2}-\d{2}\.json$/.test(f))
    .sort();
  const name = files[files.length - 1];
  if (!name) throw new Error('no data/scan-*.json');
  const payload = JSON.parse(await readFile(path.join(dir, name), 'utf8'));
  const s = networkStats(payload);
  const asOf = name.match(/(\d{4}-\d{2}-\d{2})/)[1];

  // coverage lands first, then the bars grow in over four beats
  const beats = [
    { upto: 5, ms: 360, growth: 0 },
    { upto: 7, ms: 240, growth: 0 },
    { upto: 9, ms: 200, growth: 0 },
  ];
  const bodyRows = composeNetwork(s, { asOf }).totalRows;
  for (let k = 1; k <= 4; k++) beats.push({ upto: bodyRows, ms: 130, growth: k / 4 });
  beats[beats.length - 1].ms += 3000;

  const frames = [];
  const durations = [];
  for (const beat of beats) {
    const { rows, totalRows } = composeNetwork(s, { asOf, growth: beat.growth });
    const view = rows.slice(0, beat.upto).map((f) => f.join(''));
    frames.push(
      await sharp(frame({ title: 'assay report', lines: view, heightRows: totalRows }), { density: 144 })
        .png().toBuffer(),
    );
    durations.push(beat.ms);
  }

  await mkdir(OUT, { recursive: true });
  const built = await animatedWebp({ frames, durations, quality: 84, posterFrame: frames.length - 1 });
  await writeFile(path.join(OUT, 'assay-network.webp'), built.webp);
  await writeFile(path.join(OUT, 'assay-network.poster.jpg'), built.poster);
  const v = await verifyAnimated(path.join(OUT, 'assay-network.webp'));
  console.log(
    `assay-network: ${built.width}x${built.height} · ${v.pages}/${frames.length} frames · ` +
    `${(built.webp.length / 1024).toFixed(0)} KB webp · ${(built.poster.length / 1024).toFixed(0)} KB poster`,
  );
  console.log(`  ${s.read}/${s.total} read · ${s.n} usable · median ${s.median} · ${s.few}/${s.half}/${s.ninety}`);
}

await cli();

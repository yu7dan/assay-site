// Assemble an animated WebP from a timeline of PNG frames.
//
// No ffmpeg, no cwebp, no gifski on this box — so the container is written by
// hand. An animated WebP is a RIFF/WEBP file with three extra pieces:
//
//   VP8X  flags (animation bit), canvas size
//   ANIM  background colour, loop count
//   ANMF  one per frame: x/2, y/2, w-1, h-1, duration, flags, then the frame's
//         own VP8/VP8L bitstream (chunk header included)
//
// Two things make the file small enough to sit in a README:
//
//   1. Only the region that actually changed since the previous frame is
//      encoded (ANMF carries its own rectangle). A line of terminal text
//      appearing changes one horizontal band, not the whole canvas.
//   2. Frames that would repeat the previous state extend that frame's
//      duration instead of adding a new one.
//
// sharp does the VP8/VP8L encoding per region; everything else is here.

import sharp from 'sharp';

const CHUNK = (fourcc, payload) => {
  const head = Buffer.alloc(8);
  head.write(fourcc, 0, 'ascii');
  head.writeUInt32LE(payload.length, 4);
  const pad = payload.length % 2 ? Buffer.alloc(1) : Buffer.alloc(0);
  return Buffer.concat([head, payload, pad]);
};

const u24 = (value) => {
  const b = Buffer.alloc(3);
  b.writeUIntLE(value, 0, 3);
  return b;
};

/** Split a plain .webp file into its chunks, dropping VP8X (we supply our own). */
function frameChunks(webp) {
  const chunks = [];
  let offset = 12; // 'RIFF' + size + 'WEBP'
  while (offset + 8 <= webp.length) {
    const fourcc = webp.toString('ascii', offset, offset + 4);
    const size = webp.readUInt32LE(offset + 4);
    const body = webp.subarray(offset + 8, offset + 8 + size);
    if (fourcc !== 'VP8X') chunks.push({ fourcc, body: Buffer.from(body) });
    offset += 8 + size + (size % 2);
  }
  if (!chunks.length) throw new Error('encoded frame contained no image chunk');
  return chunks;
}

/** Bounding box of pixels that differ, in even coordinates (ANMF stores x/2). */
function diffBox(a, b, width, height, channels) {
  let top = Infinity, bottom = -1, left = Infinity, right = -1;
  const stride = width * channels;
  for (let y = 0; y < height; y++) {
    const row = y * stride;
    let rowDiff = false;
    for (let x = 0; x < width; x++) {
      const i = row + x * channels;
      if (
        a[i] !== b[i] || a[i + 1] !== b[i + 1] ||
        a[i + 2] !== b[i + 2] || (channels === 4 && a[i + 3] !== b[i + 3])
      ) {
        rowDiff = true;
        if (x < left) left = x;
        if (x > right) right = x;
      }
    }
    if (rowDiff) {
      if (y < top) top = y;
      bottom = y;
    }
  }
  if (bottom < 0) return null;
  // ANMF positions are stored divided by two, so they must be even, and the
  // rectangle has to stay inside the canvas.
  const x0 = left - (left % 2);
  const y0 = top - (top % 2);
  const x1 = Math.min(width, right + 1 + ((right + 1) % 2));
  const y1 = Math.min(height, bottom + 1 + ((bottom + 1) % 2));
  return { left: x0, top: y0, width: x1 - x0, height: y1 - y0 };
}

/**
 * @param {object} opts
 * @param {Buffer[]} opts.frames   PNG buffers, all the same size
 * @param {number[]} opts.durations  milliseconds per frame
 * @param {number} [opts.quality]  VP8 quality, 0-100
 * @param {number} [opts.loop]     0 = forever
 * @returns {Promise<{webp: Buffer, poster: Buffer, width: number, height: number}>}
 */
export async function animatedWebp({
  frames,
  durations,
  quality = 74,
  loop = 0,
  alpha = false,
  posterFrame = 0,
}) {
  if (frames.length !== durations.length) {
    throw new Error('frames and durations must line up');
  }
  const channels = 4; // always decode as RGBA; alpha is dropped when unused
  const first = await sharp(frames[0]).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = first.info;
  const canvas = width * height * channels;

  const anmf = [];
  let previous = null;

  for (let i = 0; i < frames.length; i++) {
    const raw = await sharp(frames[i]).ensureAlpha().raw().toBuffer();
    if (raw.length !== canvas) throw new Error(`frame ${i} is not ${width}x${height}`);

    const box = previous ? diffBox(previous, raw, width, height, channels) : null;
    if (previous && !box) {
      // Nothing moved: fold this frame's time into the one before it.
      anmf[anmf.length - 1].duration += durations[i];
      continue;
    }
    const rect = box ?? { left: 0, top: 0, width, height };

    const encoded = await sharp(raw, { raw: { width, height, channels } })
      .extract(rect)
      .webp({ quality, alphaQuality: 100, effort: 5, smartSubsample: true })
      .toBuffer();
    const parts = frameChunks(encoded);

    const payload = Buffer.concat([
      u24(rect.left / 2),
      u24(rect.top / 2),
      u24(rect.width - 1),
      u24(rect.height - 1),
      u24(Math.max(1, Math.round(durations[i]))),
      // bit1 = blending (1 = replace, do not blend), bit0 = disposal (0 = keep)
      Buffer.from([0x02]),
      ...parts.map((p) => CHUNK(p.fourcc, p.body)),
    ]);

    anmf.push({ payload, duration: Math.max(1, Math.round(durations[i])) });
    previous = raw;
  }

  const vp8x = Buffer.from([
    alpha ? 0x12 : 0x02, // animation + (alpha)
    0, 0, 0,
    ...u24(width - 1),
    ...u24(height - 1),
  ]);
  const anim = Buffer.concat([
    Buffer.from([0, 0, 0, 0]), // background colour (unused: frames are opaque)
    (() => { const b = Buffer.alloc(2); b.writeUInt16LE(loop, 0); return b; })(),
  ]);

  const body = Buffer.concat([
    Buffer.from('WEBP', 'ascii'),
    CHUNK('VP8X', vp8x),
    CHUNK('ANIM', anim),
    ...anmf.map((f) => CHUNK('ANMF', f.payload)),
  ]);
  const header = Buffer.alloc(8);
  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(body.length, 4);

  // The first frame doubles as the static fallback for clients that cannot
  // animate (or when GitHub renders the <img> instead of the <source>).
  const fallback = frames[Math.min(Math.max(posterFrame, 0), frames.length - 1)];
  const poster = await sharp(fallback).jpeg({ quality: 88, mozjpeg: true }).toBuffer();

  return { webp: Buffer.concat([header, body]), poster, width, height, frames: anmf.length };
}

/** Independent check: ask sharp to read the file back as an animation. */
export async function verifyAnimated(file) {
  const { default: fs } = await import('node:fs/promises');
  const buf = await fs.readFile(file);
  const meta = await sharp(buf, { animated: true }).metadata();
  return { pages: meta.pages ?? 1, width: meta.width, height: meta.height, bytes: buf.length };
}

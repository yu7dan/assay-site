// Capture the shots the hackathon submission gallery needs, from the live site.
//
// These are gallery images, not README previews: a still is correct here (the
// gallery does not animate), so the job is a clean, high-DPI frame of the real
// page at a real viewport — no mockups, no re-drawn UI.

import path from 'node:path';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, '../../submission/images');
const EDGE = '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge';
const BASE = process.env.SITE ?? 'https://assay-bittensor.vercel.app';

const SHOTS = [
  { name: 'raw-home', url: '/', scroll: 0, wait: 2200 },
  { name: 'raw-data', url: '/data', scroll: Number(process.env.DATA_Y ?? 900), wait: 2400 },
  { name: 'raw-reports', url: '/reports', scroll: 0, wait: 1800 },
  { name: 'raw-check', url: '/check', scroll: Number(process.env.CHECK_Y ?? 700), wait: 2000 },
];

const browser = await puppeteer.launch({
  executablePath: EDGE,
  headless: 'new',
  args: ['--force-color-profile=srgb', '--hide-scrollbars'],
});
await mkdir(OUT, { recursive: true });

for (const shot of SHOTS) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 810, deviceScaleFactor: 2 });
  await page.goto(BASE + shot.url, { waitUntil: 'networkidle2', timeout: 90000 });
  await page.evaluate(() => document.fonts.ready);
  if (shot.scroll) {
    await page.evaluate((y) => window.scrollTo(0, y), shot.scroll);
  }
  await new Promise((r) => setTimeout(r, shot.wait));
  const file = path.join(OUT, `${shot.name}.png`);
  await page.screenshot({ path: file });
  console.log(`${shot.name}: ${shot.url} @${shot.scroll} → ${file}`);
  await page.close();
}
await browser.close();

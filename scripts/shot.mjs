/**
 * Take a screenshot of a URL or a local file at a given width.
 *
 *   node scripts/shot.mjs <url-or-file> [out.png] [width] [height] [--full]
 *
 * Uses the Edge build on this machine because it is the only Chromium present;
 * `astryx experimental theme editor show --png` finds no browser and writes no
 * picture, so the theme preview is checked through this instead.
 */
import puppeteer from "puppeteer-core";
import path from "node:path";

const [, , target, out = "/tmp/shot.png", width = "1440", height = "1200", ...rest] = process.argv;
const url = /^https?:/.test(target) ? target : `file://${path.resolve(target)}`;

const browser = await puppeteer.launch({
  executablePath: "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  headless: "new",
  args: ["--no-sandbox"],
});
const page = await browser.newPage();
await page.setViewport({ width: Number(width), height: Number(height), deviceScaleFactor: 1 });
await page.goto(url, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 600));
await page.screenshot({ path: out, fullPage: rest.includes("--full") });
await browser.close();
console.log(out);

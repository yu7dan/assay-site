import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath: '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 1000 });
await page.goto('https://assay-bittensor.vercel.app/tools/cli', { waitUntil: 'domcontentloaded', timeout: 60000 });
for (let i = 0; i < 6; i++) {
  await new Promise((r) => setTimeout(r, 4000));
  const title = await page.title();
  const text = await page.evaluate(() => document.body.innerText);
  console.log(i, JSON.stringify(title), text.includes('9 of 13 cmds'), text.slice(0, 60).replace(/\n/g, ' '));
  if (text.includes('CLI Playground')) break;
}
await browser.close();
process.exit(0);

import puppeteer from 'puppeteer-core';
const url = process.argv[2] || 'https://assay-bittensor.vercel.app/tools/cli';
const browser = await puppeteer.launch({ executablePath: '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 1000 });
const res = await page.goto(url, { waitUntil: 'networkidle0', timeout: 60000 });
const text = await page.evaluate(() => document.body.innerText);
console.log('status', res?.status());
for (const probe of ['9 of 13 cmds', '10 cmds', 'CLI Playground', 'health-board.json', 'subnets read', 'v0.9.51', 'v0.9.50']) {
  console.log(probe, text.includes(probe));
}
await browser.close();
process.exit(0);

import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath: '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
const res = await page.goto('https://assay-bittensor.vercel.app/tools/cli', { waitUntil: 'domcontentloaded', timeout: 60000 });
console.log('status', res?.status(), res?.headers()['server']);
console.log((await page.evaluate(() => document.documentElement.outerHTML)).slice(0, 800));
await browser.close();
process.exit(0);

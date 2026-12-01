/**
 * Measure the site at phone width, for real.
 *
 * `edge --headless --screenshot --window-size=390,1500` renders at a desktop
 * viewport and then crops: the screenshot shows a 980px layout cut to 390px,
 * which looks exactly like a broken mobile site and is not one. Three rounds
 * were spent "fixing" a page that was already fine.
 *
 * Puppeteer sets the viewport properly, so `clientWidth` is really 390 and the
 * numbers below mean what they say.
 *
 *   node scripts/check-mobile.mjs [url]
 */
import puppeteer from 'puppeteer-core';

const url = process.argv[2] || 'http://localhost:3000/';
const browser = await puppeteer.launch({
  executablePath: '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  headless: 'new',
  args: ['--no-sandbox'],
});
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 1500, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await page.goto(url, { waitUntil: 'networkidle0' });

const report = await page.evaluate(() => {
  const de = document.documentElement;
  const h1 = document.querySelector('.hero h1');
  // An element whose right edge exceeds the viewport is a defect only if it is
  // not already inside a horizontally scrollable ancestor.
  const insideScroller = (el) => {
    let p = el.parentElement;
    while (p) {
      const ox = getComputedStyle(p).overflowX;
      if (ox === 'auto' || ox === 'scroll' || ox === 'hidden') return true;
      p = p.parentElement;
    }
    return false;
  };
  // Diagnostic only. An element wider than the viewport is a defect only when it
  // makes the page scroll. Several Astryx components sit 5px proud of a 390px
  // viewport inside a clipping ancestor — measuring their box alone reports
  // eight "failures" on a page whose scrollWidth is exactly 390. The scrollWidth
  // check below is the one that decides the exit code.
  const overflowing = [...document.querySelectorAll('*')]
    .filter((el) => el.getBoundingClientRect().right > de.clientWidth + 1 && !insideScroller(el))
    .slice(0, 10)
    .map((el) => ({
      tag: el.tagName.toLowerCase(),
      cls: String(el.className || '').slice(0, 40),
      right: Math.round(el.getBoundingClientRect().right),
    }));
  return {
    viewport: de.clientWidth,
    scrollWidth: de.scrollWidth,
    horizontalOverflow: de.scrollWidth > de.clientWidth,
    h1FontSize: h1 ? getComputedStyle(h1).fontSize : null,
    uncontainedOverflow: overflowing,
  };
});

console.log(JSON.stringify(report, null, 2));
await page.screenshot({ path: '/tmp/m-phone.png' });
await browser.close();
// scrollWidth is the user-visible truth: it is what the page can actually
// scroll to. uncontainedOverflow is reported for diagnosis, not judged.
process.exit(report.horizontalOverflow ? 1 : 0);

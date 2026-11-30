// Renders tools/og.html to og.jpg (1200×630), the image shown when someone shares a link to the site.
// Needs Node and Playwright once:  npm i -D playwright && npx playwright install chromium
// Run from the repository folder:  node tools/make-og.mjs
import { chromium } from "playwright";
import { fileURLToPath, pathToFileURL } from "url";
import path from "path";

const here = path.dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
if (process.env.FONT_CSS) {
  // Optional: serve the font from local files when Google Fonts can't be reached.
  const { readFileSync } = await import("fs");
  await page.route(/fonts\.googleapis\.com/, (r) => r.fulfill({ contentType: "text/css", body: readFileSync(process.env.FONT_CSS, "utf8") }));
}
await page.goto(pathToFileURL(path.join(here, "og.html")).href);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(here, "..", "og.jpg"), type: "jpeg", quality: 88 });
await browser.close();
console.log("wrote og.jpg");

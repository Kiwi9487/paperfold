// Pictures taken from the page itself: share images, the README overview, and the stills shown without WebGL.
//   cd docs && python3 -m http.server 8123 &   then   node tools/home/pictures.mjs   (needs Playwright and Pillow)
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");
const docs = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../docs"), tmp = mkdtempSync(path.join(tmpdir(), "pictures-"));
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });

const save = (png, out, w, h) => execFileSync("python3", ["-c", `
import sys; from PIL import Image
im = Image.open(sys.argv[1]).convert("RGB").resize((int(sys.argv[3]), int(sys.argv[4])), Image.LANCZOS)
im.save(sys.argv[2], **({"quality": 88} if sys.argv[2].endswith("jpg") else {"quality": 84, "method": 6} if sys.argv[2].endswith("webp") else {"optimize": True}))`, png, path.join(docs, out), String(w), String(h)]);

async function shoot(lang, name, w, h, scale, css, still, route = "") {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  await page.addInitScript(() => { const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = f => (/seen|step\(now\)/.test(String(f)) ? 0 : raf(f)); });
  await page.goto("http://localhost:8123/" + (lang === "zh" ? "" : lang + "/") + route);
  await page.addStyleTag({ content: "html{scroll-behavior:auto!important}" + css });
  await page.waitForFunction(() => (window.__desk || window.__flight)?.ready(), null, { polling: 100 });
  await still(page);
  const file = path.join(tmp, `${lang}-${name}.png`);
  await page.screenshot({ path: file });
  await page.close();
  return file;
}
const hero = p => p.evaluate(() => window.__desk.still(0));
const table = async p => {
  await p.evaluate(() => { document.querySelector(".pc-table").scrollIntoView(); });
  await p.waitForFunction(() => window.__transfer.ready(), null, { polling: 100 });
  await p.waitForTimeout(900);
  await p.evaluate(() => window.__transfer.still(3.1));
};
const dart = p => p.evaluate(() => window.__flight.still(0));
const full = "main>:not(.pc),.bar,.foot,.pc>.wrap{display:none!important}.pc{padding:0!important}.pc-table{height:100vh!important;max-height:none!important;margin:0!important}";
for (const lang of process.argv.length > 2 ? process.argv.slice(2) : ["zh", "en", "es"]) await Promise.all([
  shoot(lang, "og", 1200, 630, 1, ".slip,.beat--hero .get,.beat--hero .fine{display:none!important}.beat--hero{width:56%!important}", hero).then(f => save(f, `assets/og-${lang}.png`, 1200, 630)),
  shoot(lang, "wide", 1600, 900, 1, ".bar,.beats{display:none!important}", hero).then(f => save(f, `assets/sheets/${lang}/desk-wide.webp`, 1600, 900)),
  shoot(lang, "tall", 430, 932, 2, ".bar,.beats{display:none!important}", hero).then(f => save(f, `assets/sheets/${lang}/desk-tall.webp`, 860, 1864)),
  shoot(lang, "flight", 1600, 1000, 1, ".bar,.deliver-words{display:none!important}", dart, "download/").then(f => save(f, `assets/sheets/${lang}/flight.webp`, 1600, 1000)),
  shoot(lang, "table", 1600, 780, 1, full, table).then(f => save(f, `assets/sheets/${lang}/transfer.webp`, 1600, 780)),
  shoot(lang, "overview", 1600, 800, 1, full, table).then(f => save(f, `assets/overview-${lang}.jpg`, 1600, 800)),
]);
await browser.close();

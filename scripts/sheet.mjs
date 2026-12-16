/** Contact sheet for reviewing renders: node scripts/sheet.mjs <dir> <out.jpg> [name ...] */
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright-core';

const [dir, out, ...names] = process.argv.slice(2);
const files = names.length ? names.map((n) => `${n}.webp`) : (await readdir(dir)).filter((f) => f.endsWith('.webp')).sort();
const cells = await Promise.all(files.map(async (f) =>
  `<figure><img src="data:image/webp;base64,${(await readFile(path.join(dir, f))).toString('base64')}"><figcaption>${f.replace('.webp', '')}</figcaption></figure>`));
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage({ viewport: { width: 1800, height: 900 } });
await page.setContent(`<style>body{margin:0;background:#222;color:#ddd;font:13px sans-serif;display:flex;flex-wrap:wrap;gap:6px;padding:6px}figure{margin:0}img{display:block;height:400px}</style>${cells.join('')}`);
await page.screenshot({ path: out, fullPage: true, type: 'jpeg', quality: 80 });
await browser.close();

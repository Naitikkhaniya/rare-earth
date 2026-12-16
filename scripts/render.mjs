/**
 * Renders the demo photography into public/images.
 *   node scripts/render.mjs                 render everything that is missing
 *   node scripts/render.mjs hero closing    re-render specific shots
 *   node scripts/render.mjs --all           re-render everything
 * Add --draft for a fast low-resolution proof into .drafts/
 */
import { mkdir, writeFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createServer } from 'vite';
import { chromium } from 'playwright-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const draft = args.includes('--draft');
const all = args.includes('--all');
const only = args.filter((a) => !a.startsWith('--'));
const outDir = path.join(root, draft ? '.drafts' : 'public/images');
await mkdir(outDir, { recursive: true });

const server = await createServer({
  configFile: false,
  root: path.join(root, 'scripts/studio'),
  server: { port: 5199, fs: { allow: [root] } },
  logLevel: 'error',
});
await server.listen();

let browser;
let page;

/** A fresh browser per session; also used to recover after a graphics crash. */
async function open() {
  await browser?.close().catch(() => {});
  browser = await chromium.launch({
    channel: 'msedge',
    headless: true,
    args: ['--use-angle=vulkan', '--force_high_performance_gpu', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-watchdog'],
  });
  page = await browser.newPage();
  page.setDefaultTimeout(0);
  page.on('pageerror', (e) => console.error('page error:', e.message));
  page.on('console', (m) => {
    if (m.type() === 'info') console.log('  ' + m.text());
    if (m.type() === 'error' && !m.text().includes('404')) console.error('console:', m.text().slice(0, 600));
  });
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(() => window.studio, null, { timeout: 120000 });
}

await open();
const ids = only.length ? only : await page.evaluate(() => window.studio.allShots);
let failures = 0;
for (const id of ids) {
  const file = path.join(outDir, `${id}.webp`);
  if (!only.length && !all && (await access(file).then(() => true, () => false))) continue;
  const started = Date.now();
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const url = await page.evaluate(([i, o]) => window.studio.render(i, o), [id, draft ? { scale: 0.45, samples: 40 } : {}]);
      await writeFile(file, Buffer.from(url.split(',')[1], 'base64'));
      console.log(`${id}  ${((Date.now() - started) / 1000).toFixed(1)}s`);
      break;
    } catch (error) {
      console.error(`${id} attempt ${attempt} failed: ${error.message.split('\n')[0]}`);
      if (attempt === 2) failures++;
      await open();
    }
  }
  // Stop early if the graphics driver is clearly unable to continue.
  if (failures >= 3) break;
}
await browser.close();
await server.close();
process.exit(failures ? 1 : 0);

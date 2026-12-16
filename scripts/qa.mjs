/**
 * End-to-end check of the preview in Microsoft Edge.
 *   node scripts/qa.mjs          run against a fresh production build in dist/
 * Screenshots are written to .drafts/qa/.
 */
import { mkdir, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { preview } from 'vite';
import { chromium } from 'playwright-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const shots = path.join(root, '.drafts/qa');
await mkdir(shots, { recursive: true });

const server = await preview({ root, preview: { port: 4188 }, logLevel: 'error' });
const base = server.resolvedUrls.local[0].replace(/\/$/, '');
const browser = await chromium.launch({ channel: 'msedge', headless: true });

const problems = [];
let checks = 0;
const check = (ok, message) => {
  checks++;
  if (!ok) problems.push(message);
};

const routes = [
  '/', '/shop', '/products/root-chakra-oil', '/about', '/founder', '/consultation',
  '/contact', '/shipping-returns', '/privacy-policy', '/terms', '/no-such-page',
];
const viewports = { desktop: [1440, 900], laptop: [1200, 760], tablet: [820, 1100], mobile: [390, 844], small: [320, 640] };

const returning = () => sessionStorage.setItem('ritual-seen', '1');
const curtain = (page) => page.locator('#awakening').waitFor({ state: 'detached' });

async function newPage(size) {
  const context = await browser.newContext({ viewport: { width: size[0], height: size[1] }, reducedMotion: 'reduce' });
  await context.addInitScript(returning);
  const page = await context.newPage();
  page.on('pageerror', (e) => problems.push(`page error on ${page.url()}: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && problems.push(`console on ${page.url()}: ${m.text()}`));
  page.on('response', (r) => r.status() >= 400 && problems.push(`HTTP ${r.status()} ${r.url()}`));
  return page;
}

/** Route and filter updates render as transitions, so poll instead of reading once. */
async function eventually(test, ms = 3000) {
  const end = Date.now() + ms;
  while (!(await test())) {
    if (Date.now() > end) return false;
    await new Promise((r) => setTimeout(r, 50));
  }
  return true;
}

/** Loads every lazy image, then reports any that failed. */
async function settleImages(page) {
  return page.evaluate(async () => {
    const images = [...document.images];
    images.forEach((i) => (i.loading = 'eager'));
    await Promise.all(images.map((i) => i.decode().catch(() => {})));
    await document.fonts.ready;
    return images.filter((i) => i.dataset.failed || !i.naturalWidth || !i.hasAttribute('alt')).map((i) => i.dataset.failed ?? i.getAttribute('src'));
  });
}

/* ------------------------------------------- the opening sequence */

{
  // Records how opaque the loader ever got, and when it left the page.
  const record = () => {
    window.seenAt = { opacity: 0, gone: 0 };
    const tick = () => {
      const el = document.getElementById('awakening');
      if (el) window.seenAt.opacity = Math.max(window.seenAt.opacity, Number(getComputedStyle(el).opacity));
      else if (document.body?.querySelector('#root')) return void (window.seenAt.gone = performance.now());
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const visit = async (options = {}, prepare) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options });
    await context.addInitScript(record);
    const page = await context.newPage();
    page.on('pageerror', (e) => problems.push(`loader page error: ${e.message}`));
    await prepare?.(page);
    return { context, page };
  };
  const seen = (page) => page.evaluate(() => window.seenAt);
  const headline = (page) => page.locator('h1 .line').first().evaluate((e) => Number(getComputedStyle(e).opacity));

  let { context, page } = await visit();
  await page.goto(base + '/');
  await page.waitForTimeout(1200);
  check((await page.locator('#awakening.is-first').count()) === 1, 'loader: missing on first visit');
  check((await headline(page)) === 0, 'loader: headline animated behind the loader');
  await page.screenshot({ path: path.join(shots, 'loader-first.jpg'), type: 'jpeg' });
  await curtain(page);
  const first = await seen(page);
  check(first.gone > 2500 && first.gone < 5500, `loader: first visit lasted ${Math.round(first.gone)}ms`);
  await page.waitForTimeout(1500);
  check((await headline(page)) === 1, 'loader: headline not revealed afterwards');

  await page.getByRole('link', { name: 'Explore the Rituals' }).click();
  check((await page.locator('#awakening').count()) === 0, 'loader: replayed on in-site navigation');

  await page.goto(base + '/');
  await curtain(page);
  const again = await seen(page);
  check(again.opacity < 0.05, `loader: flashed on a fast repeat load (opacity ${again.opacity})`);

  await page.route('**/assets/*.js', async (route) => {
    await new Promise((r) => setTimeout(r, 1600));
    await route.continue();
  });
  await page.reload({ waitUntil: 'commit' });
  await page.waitForTimeout(1300);
  check((await page.locator('#awakening.is-return').count()) === 1, 'loader: missing on a slow repeat load');
  await page.screenshot({ path: path.join(shots, 'loader-slow-repeat.jpg'), type: 'jpeg' });
  await curtain(page);
  check((await seen(page)).opacity > 0.9, 'loader: slow repeat load never showed it');
  await context.close();

  ({ context, page } = await visit());
  await page.goto(base + '/', { waitUntil: 'load' });
  await page.waitForTimeout(500);
  await page.mouse.click(200, 700);
  await page.waitForTimeout(1500);
  check((await page.locator('#awakening').count()) === 0, 'loader: click did not skip it');
  check(new URL(page.url()).pathname === '/', 'loader: skipping click reached the page underneath');
  await context.close();

  ({ context, page } = await visit({ reducedMotion: 'reduce' }));
  await page.goto(base + '/');
  await page.waitForTimeout(300);
  const moving = await page.evaluate(() => document.getAnimations().filter((a) => a.effect.target.closest('#awakening')).length);
  check(moving === 0, `loader: ${moving} animations with reduced motion`);
  await page.screenshot({ path: path.join(shots, 'loader-reduced.jpg'), type: 'jpeg' });
  await curtain(page);
  check((await seen(page)).gone < 3500, 'loader: too slow with reduced motion');
  await context.close();

  // If the app never arrives, the visitor must not be stuck behind the loader.
  ({ context, page } = await visit({}, (p) => p.route('**/assets/*.js', (route) => route.abort())));
  await page.goto(base + '/');
  await page.locator('#awakening').waitFor({ state: 'detached', timeout: 12000 }).catch(() => {});
  check((await page.locator('#awakening').count()) === 0, 'loader: stays forever when the app fails to load');
  await context.close();
}

/* ------------------------------------------- every page at every width */

const links = new Set();
for (const [label, size] of Object.entries(viewports)) {
  const page = await newPage(size);
  for (const route of routes) {
    await page.goto(base + route, { waitUntil: 'networkidle' });
    await curtain(page);
    const broken = await settleImages(page);
    check(!broken.length, `${label} ${route}: broken or unlabelled images ${broken.join(', ')}`);
    const overflow = await page.evaluate(() => {
      const width = document.documentElement.clientWidth;
      const wide = document.documentElement.scrollWidth - width;
      return wide > 1 ? wide : 0;
    });
    check(!overflow, `${label} ${route}: ${overflow}px horizontal overflow`);
    const clipped = await page.locator('header').first().evaluate((h) =>
      [...h.querySelectorAll('a, button')].filter((e) => e.checkVisibility({ visibilityProperty: true }) && e.getBoundingClientRect().right > innerWidth + 1).length);
    check(!clipped, `${label} ${route}: header items run off the screen`);
    check((await page.locator('h1').count()) === 1, `${label} ${route}: expected exactly one h1`);
    (await page.locator('a[href^="/"]').evaluateAll((a) => a.map((x) => x.getAttribute('href')))).forEach((h) => links.add(h));

    if (label !== 'small' && label !== 'laptop') {
      const name = route === '/' ? 'home' : route.replace(/\//g, '_').slice(1);
      await page.screenshot({ path: path.join(shots, `${label}-${name}.jpg`), type: 'jpeg', quality: 70, fullPage: true });
      if (route === '/') await page.screenshot({ path: path.join(shots, `${label}-home-fold.jpg`), type: 'jpeg', quality: 85 });
    }
  }
  await page.context().close();
}

/* ------------------------------------------- every internal link resolves */

{
  const page = await newPage(viewports.desktop);
  for (const href of links) {
    await page.goto(base + href);
    await page.locator('h1').first().waitFor();
    check((await page.getByText('This path leads elsewhere.').count()) === 0, `dead link: ${href}`);
    if (href.includes('#')) {
      const id = href.split('#')[1];
      check((await page.locator(`[id="${id}"]`).count()) === 1, `missing anchor: ${href}`);
    }
  }
  console.log(`checked ${links.size} internal links`);
  await page.context().close();
}

/* ------------------------------------------- animations never leave content hidden */

for (const [label, size] of [['desktop', viewports.desktop], ['mobile', viewports.mobile]]) {
  const context = await browser.newContext({ viewport: { width: size[0], height: size[1] } });
  await context.addInitScript(returning);
  const page = await context.newPage();
  page.on('pageerror', (e) => problems.push(`page error on ${page.url()}: ${e.message}`));
  for (const route of ['/', '/about', '/founder', '/shop', '/products/root-chakra-oil']) {
    await page.goto(base + route, { waitUntil: 'networkidle' });
    await curtain(page);
    if (route === '/') {
      await page.waitForTimeout(2800);
      const unseen = await page.evaluate(() =>
        [...document.querySelectorAll('main section:first-of-type a.btn, main section:first-of-type a.link-arrow')].filter((a) => {
          for (let e = a; e; e = e.parentElement) if (Number(getComputedStyle(e).opacity) < 0.9) return true;
          return false;
        }).length);
      check(!unseen, `${label}: ${unseen} opening buttons still hidden on load`);
      await page.screenshot({ path: path.join(shots, `motion-${label}-opening.jpg`), type: 'jpeg', quality: 88 });
    }
    const height = await page.evaluate(() => document.body.scrollHeight);
    let frame = 0;
    for (let y = 0; y <= height; y += Math.round(size[1] * 0.6)) {
      await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
      await page.waitForTimeout(110);
      if (route === '/' && ++frame % 3 === 0) {
        await page.waitForTimeout(1700);
        await page.screenshot({ path: path.join(shots, `motion-${label}-${String(frame).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 80 });
      }
    }
    await page.waitForTimeout(600);
    const hidden = await page.evaluate(() =>
      [...document.querySelectorAll('[data-inview]:not(.is-visible)')]
        .filter((e) => e.checkVisibility())
        .map((e) => (e.textContent || e.className).trim().slice(0, 50)));
    check(!hidden.length, `${label} ${route}: content never revealed: ${hidden.join(' | ')}`);
    const undrawn = await page.evaluate(() =>
      [...document.querySelectorAll('.draw.is-visible .ink')].filter((e) => e.checkVisibility() && parseFloat(getComputedStyle(e).strokeDashoffset) > 0.5).length);
    check(!undrawn, `${label} ${route}: ${undrawn} line-art strokes never drawn`);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check(overflow <= 1, `${label} ${route}: ${overflow}px horizontal overflow with motion on`);
  }
  await context.close();
}

/* ------------------------------------------- desktop interactions */

{
  const page = await newPage(viewports.desktop);
  const url = () => new URL(page.url());
  const count = () => page.locator('main article').count();
  const inClearView = (text) => page.getByText(text).evaluate((e) => {
    const box = e.getBoundingClientRect();
    return box.top >= document.querySelector('header').getBoundingClientRect().bottom && box.bottom <= innerHeight;
  });
  await page.goto(base + '/');

  const header = page.locator('header').first();
  const before = await header.evaluate((e) => getComputedStyle(e).backgroundColor);
  await page.mouse.wheel(0, 1600);
  await page.waitForTimeout(700);
  const after = await header.evaluate((e) => getComputedStyle(e).backgroundColor);
  check(before !== after, 'header does not restyle on scroll');
  const top = page.getByRole('button', { name: 'Back to top' });
  await top.click();
  await page.waitForTimeout(800);
  check((await page.evaluate(() => scrollY)) < 5, 'back to top did not return to the top');

  await page.getByRole('button', { name: 'Show product categories' }).click();
  await page.locator('#shop-menu').getByRole('link', { name: 'Diffusers' }).click();
  check(url().search === '?category=diffusers', 'dropdown did not open the diffusers collection');
  check(await eventually(async () => (await count()) === 4), `diffusers filter shows ${await count()} items`);

  await page.getByRole('button', { name: /^Temple Fragrances/ }).click();
  check(await eventually(async () => (await count()) === 5), 'temple filter count wrong');

  await page.getByLabel('Search by product name').fill('mist');
  check(await eventually(async () => (await count()) === 2), `search "mist" shows ${await count()} items`);
  await page.getByLabel('Search by product name').fill('zzzz');
  check(await eventually(() => page.getByText('Nothing matches just yet.').isVisible()), 'no empty state');
  await page.getByRole('button', { name: 'Clear filters' }).first().click();
  check(await eventually(async () => (await count()) === 27 && url().search === ''), 'clear filters did not reset');

  await page.getByLabel('Sort').selectOption('name-desc');
  let names = [];
  const sorted = await eventually(async () => {
    names = await page.locator('main article h3').allTextContents();
    return names.length === 27 && names.join() === [...names].sort((a, b) => b.localeCompare(a)).join();
  });
  check(sorted, `sort Z to A is wrong: ${url().search} starts ${names.slice(0, 4).join(', ')}`);

  await page.goto(base + '/');
  await page.getByRole('link', { name: /Planetary Body Washes/ }).first().click();
  const opened = await eventually(async () => url().search === '?category=planetary-body-washes' && (await count()) === 7);
  check(opened, `collection card navigation: ${url().pathname}${url().search}, ${await count()} items`);

  await page.locator('main article').first().click();
  check(url().pathname.startsWith('/products/'), 'product card did not open a detail page');
  check((await page.evaluate(() => scrollY)) < 5, 'product page did not start at the top');

  await page.getByRole('button', { name: 'Show image 2 of 3' }).click();
  check((await page.getByRole('img', { name: /angled view/ }).count()) === 1, 'gallery did not switch');

  const product = await page.locator('h1').innerText();
  await page.getByRole('button', { name: 'Enquire About This Product' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Your name').fill('Test Visitor');
  await dialog.getByRole('button', { name: 'Prepare Enquiry' }).click();
  check((await dialog.locator('pre').innerText()).includes(product), 'enquiry message lacks the product name');
  check(await dialog.getByText('nothing has been sent').isVisible(), 'enquiry lacks the demo notice');
  await page.screenshot({ path: path.join(shots, 'state-enquiry.jpg'), type: 'jpeg' });
  await page.keyboard.press('Escape');
  check(!(await dialog.isVisible()), 'Escape did not close the enquiry');

  await page.goto(base + '/consultation');
  const submit = page.getByRole('button', { name: 'Connect With the Founder' });
  await submit.click();
  check((await page.locator('.field-error').count()) >= 5, 'empty form shows too few errors');
  check((await page.evaluate(() => document.activeElement?.id)) === 'fullName', 'focus not moved to first error');
  await page.screenshot({ path: path.join(shots, 'state-errors.jpg'), type: 'jpeg', fullPage: true });
  await page.locator('#fullName').fill('Test Visitor');
  await page.locator('#email').fill('not-an-email');
  await submit.click();
  check(await page.getByText('looks incomplete').isVisible(), 'bad email accepted');
  await page.locator('#email').fill('test@example.com');
  await page.getByText('Not sure yet', { exact: true }).click();
  await page.locator('#ritual').fill('A calm evening routine');
  await page.locator('#message').fill('Where should I begin with the oils?');
  await page.getByText('WhatsApp', { exact: true }).click();
  await submit.click();
  check(await page.getByText('Add your WhatsApp number').isVisible(), 'WhatsApp preference did not require a number');
  await page.locator('#whatsapp').fill('+91 98765 43210');
  await submit.click();
  check(await page.getByText('Thank you, Test.').isVisible(), 'no confirmation state');
  check(await page.getByText('nothing has been sent').isVisible(), 'confirmation lacks the demo notice');
  check(await eventually(() => inClearView('Thank you, Test.')), 'consultation confirmation heading is hidden after submit');
  await page.screenshot({ path: path.join(shots, 'state-confirmation.jpg'), type: 'jpeg' });
  await page.getByRole('button', { name: 'Edit my answers' }).click();
  check((await page.locator('#fullName').inputValue()) === 'Test Visitor', 'edit answers lost the input');

  await page.goto(base + '/consultation?product=sun-body-wash');
  check((await page.locator('#message').inputValue()).includes('Sun Body Wash'), 'product not carried into consultation');
  check(await page.getByRole('checkbox', { name: 'Planetary Body Washes' }).isChecked(), 'interest not preselected');

  await page.goto(base + '/contact');
  await page.getByRole('button', { name: 'Send Message' }).click();
  check((await page.locator('.field-error').count()) === 3, 'contact validation');
  await page.locator('#name').fill('Test Visitor');
  await page.locator('#email').fill('test@example.com');
  await page.locator('#message').fill('Hello, a quick question for you.');
  await page.getByRole('button', { name: 'Send Message' }).click();
  check(await page.getByText('Thank you for writing.').isVisible(), 'contact confirmation');
  check(await eventually(() => inClearView('Thank you for writing.')), 'contact confirmation heading is hidden after submit');
  await page.context().close();
}

/* ------------------------------------------- mobile menu */

{
  const page = await newPage(viewports.mobile);
  await page.goto(base + '/');
  await page.getByRole('button', { name: 'Open menu' }).click();
  const menu = page.getByRole('dialog', { name: 'Menu' });
  check(await menu.isVisible(), 'mobile menu did not open');
  await menu.locator('summary').click();
  await page.screenshot({ path: path.join(shots, 'state-mobile-menu.jpg'), type: 'jpeg' });
  await menu.getByRole('link', { name: 'Detox Kits' }).click();
  check(!(await menu.isVisible()), 'mobile menu stayed open after navigating');
  check(new URL(page.url()).search === '?category=detox-kits', 'mobile category link');
  await page.getByRole('button', { name: 'Open menu' }).click();
  await page.keyboard.press('Escape');
  check(!(await menu.isVisible()), 'Escape did not close the mobile menu');
  await page.context().close();
}

await browser.close();
await new Promise((r) => server.httpServer.close(r));
console.log(`${checks} checks, ${problems.length} problems, ${(await readdir(shots)).length} screenshots`);
[...new Set(problems)].forEach((p) => console.log(' - ' + p));
process.exit(problems.length ? 1 : 0);

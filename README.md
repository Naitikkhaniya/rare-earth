# Rare Earth Elements: website design preview

A clickable, frontend-only prototype for `rareearthelements.in`. No payments, orders, database or customer data collection.

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production files in dist/
npm run preview   # serve the built files
```

Built with React, TypeScript, Tailwind CSS and React Router.

If you host `dist/` on a static host, configure it to serve `index.html` for unknown paths, so that addresses such as `/shop` open directly.

## The home page: The Ritual Atlas

Eight sections, one component each in `src/components/home/`. Motion primitives are in `src/components/Motion.tsx` and `src/lib/motion.ts`: line, image and SVG reveals play once, and the small scroll drift is off on phones. Visitors who prefer reduced motion see everything still and complete. No animation library is used.

## The opening sequence: The Awakening of a Ritual

The markup, styles and timing are inline in `index.html`, so it paints before the app loads; `src/lib/ritual.ts` tells it when the page is ready.

- It plays in full once per browser tab session, stays at least 2.5 s (`minimum`), and any click, key or scroll skips it.
- Later loads show nothing unless the app takes more than 450 ms, and then only the finished mark.
- Moving between pages never shows it: all pages ship in one bundle, so there is nothing to wait for.
- To watch it again, open a new tab.

## Replacing the placeholders

| What | Where |
| --- | --- |
| WhatsApp number, email, Instagram | `src/data/site.ts` |
| Founder name, story, quote, portrait | `src/data/founder.ts` (set `portraitIsPlaceholder: false`) |
| Products, descriptions, prices, ingredients, usage | `src/data/products.ts` |
| Collection titles and descriptions | `src/data/categories.ts` |
| Policy wording | `src/pages/Legal.tsx` |
| Brand history and practices | `src/pages/About.tsx` (bracketed lines) |

Text awaiting confirmation is shown with a dotted gold underline.

While the contact fields are empty, enquiry forms show a demo confirmation and say that nothing was sent. Once a number or email is added, they offer "Send via WhatsApp" or "Send via Email" with the message prefilled.

## Imagery

All photography is **demo imagery rendered for this preview** (3D path-traced), not photographs of real products or packaging. Replace the files in `public/images/` with the brand's own photography, keeping the file names and proportions:

- Products: `<slug>.webp` and `<slug>--alt.webp`, 4:5
- Home opening: `hero-wide.webp`, 16:10, subject in the right half; `hero.webp`, portrait, for phones and tall screens
- Closing banner (About page): `closing.webp`, 21:10, with the subject towards the right
- Story images: `elements`, `conversation`, `philosophy`, `ritual`, `about`, `founder-study`

If any image fails to load, the site shows `public/placeholder.svg` in its place.

To re-render the demo images (needs Microsoft Edge and a GPU, and takes a while):

```bash
node scripts/render.mjs                # only missing images
node scripts/render.mjs hero closing   # specific shots
node scripts/render.mjs --all          # everything
```

## Checking the preview

```bash
npm run build && node scripts/qa.mjs
```

This opens every page at four screen widths and exercises the menus, filters, gallery and forms. Screenshots go to `.drafts/qa/`.

## Not in this preview

Razorpay and UPI payments, order processing, shipping APIs, GST invoices, transactional email, database and admin dashboard. These belong to full development.

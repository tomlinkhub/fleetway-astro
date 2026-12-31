// Post-build assertions. Run after `astro build` with the SAME env (INVENTORY_SOURCE / SITE_ENV).
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { getInventory } from '../src/data/inventory.ts';
import { NON_COMMERCIAL_STOCKS } from '../src/lib/segments.ts';
import { normalizeMoney } from '../src/lib/pricing.ts';

const root = resolve(import.meta.dirname, '..');
const dist = join(root, 'dist');
const staging = (process.env.SITE_ENV ?? '').toLowerCase() === 'staging';
const inv = await getInventory();
const active = inv.all.filter((v) => v.status === 'Active');
const listed = inv.all.filter((v) => v.status !== 'Sold');
const soon = inv.all.filter((v) => v.status === 'Coming Soon');
let failed = 0;
const ok = (name, cond, detail = '') => {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${!cond && detail ? `\n        ${detail}` : ''}`);
  if (!cond) failed++;
};
const read = (p) => readFileSync(join(dist, p), 'utf8');
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const htmlFiles = walk(dist).filter((f) => f.endsWith('.html'));
const visible = (html) =>
  html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&');
const cardStocks = (html) => [...html.matchAll(/data-card[^>]*data-stock="([^"]+)"/g)].map((m) => m[1]);
// Attribute order inside the card tag is fixed by VehicleCard.astro: data-price ... data-stock
const cards = (html) =>
  [...html.matchAll(/<article class="vcard"[^>]*?data-price="([^"]*)"[^>]*?data-stock="([^"]+)"/g)].map((m) => ({ price: m[1], stock: m[2] }));

console.log(`verify: source=${inv.source} units=${inv.all.length} active=${active.length} staging=${staging}\n`);

// 1 node
const [maj, min, pat] = process.versions.node.split('.').map(Number);
ok('Node >= 22.23.4', maj > 22 || (maj === 22 && (min > 23 || (min === 23 && pat >= 4))), process.version);

// 2 VDPs
const slugs = inv.all.map((v) => v.slug);
ok('slugs unique + lowercase-hyphen', new Set(slugs).size === slugs.length && slugs.every((s) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)));
ok('slug pattern ends with -<stock>', inv.all.every((v) => v.slug.endsWith(`-${v.stock}`) && v.slug.startsWith(`${v.year}-`)));
const missing = inv.all.filter((v) => !existsSync(join(dist, 'inventory', v.slug, 'index.html'))).map((v) => v.stock);
ok(`every unit has a VDP (${inv.all.length})`, missing.length === 0, `missing: ${missing}`);

// 3 forbidden strings in visible text (word-boundary)
const bad = [];
const forbid = [/\bDoug\b/, /\bnull\b/, /\bundefined\b/, /(?<![A-Za-z0-9])N\/A(?![A-Za-z0-9])/];
for (const f of htmlFiles) {
  const t = visible(readFileSync(f, 'utf8'));
  for (const re of forbid) if (re.test(t)) bad.push(`${f.replace(dist, '')}: ${re}`);
}
const feedText = read('feeds/meta-catalog.csv');
for (const re of forbid.slice(0, 3)) if (re.test(feedText)) bad.push(`feed: ${re}`);
ok('no Doug / null / undefined / N/A in visible text or feed', bad.length === 0, bad.slice(0, 5).join(' | '));
ok('empty-pill / broken markup absent', htmlFiles.every((f) => !/<span class="chip[^"]*">\s*<\/span>|<li class="chip[^"]*">\s*<\/li>/.test(readFileSync(f, 'utf8'))));

// 4 segments
const carsSet = new Set(inv.all.filter((v) => v.segment === 'cars-suvs').map((v) => v.stock));
if (inv.source === 'csv') ok('the 6 non-commercial stocks are Cars & SUVs', [...NON_COMMERCIAL_STOCKS].every((s) => carsSet.has(s)) && carsSet.size === 6, [...carsSet].join(','));
const commercialKeys = ['cargo-vans', 'passenger-vans', 'bucket-trucks', 'work-trucks', 'small-trucks', 'under-10k'];
const commercialPages = ['index.html', ...commercialKeys.map((k) => `${k}/index.html`)];
const leaks = commercialPages.flatMap((p) => cardStocks(read(p)).filter((s) => carsSet.has(s)).map((s) => `${p}:${s}`));
ok('Cars & SUVs never on home / commercial category pages', leaks.length === 0, leaks.join(','));
const typed = [...commercialKeys.filter((k) => k !== 'under-10k'), 'cars-suvs'].flatMap((k) => cardStocks(read(`${k}/index.html`)));
const unlisted = listed.filter((v) => !typed.includes(v.stock)).map((v) => v.stock);
ok('every listed unit is in exactly one type category', unlisted.length === 0 && new Set(typed).size === typed.length, `unlisted: ${unlisted}`);
const carsPage = new Set(cardStocks(read('cars-suvs/index.html')));
ok('/cars-suvs lists exactly the Cars & SUVs units', carsPage.size === [...carsSet].filter((s) => listed.some((v) => v.stock === s)).length && [...carsPage].every((s) => carsSet.has(s)));
ok('/inventory lists all active and coming soon units', new Set(cardStocks(read('inventory/index.html'))).size === listed.length);
const soonBad = soon.filter((v) => {
  const h = read(`inventory/${v.slug}/index.html`);
  const main = h.slice(h.indexOf('<div class="vdp"'), h.indexOf('<h2>More like this'));
  // Astro writes an empty data-price as a bare attribute.
  const card = read('inventory/index.html').match(new RegExp(`<article class="vcard"[^>]*data-stock="${v.stock}"[^>]*>`))?.[0] ?? '';
  return v.price != null || !/ data-price(="")? /.test(card) || /"@type":"Offer"/.test(h) || /\$\d/.test(visible(main)) || !/Coming soon/.test(main) || feedText.includes(v.path) || read('index.html').includes(`href="${v.path}"`);
});
ok(`Coming Soon units (${soon.length}): tagged, no price, not in feed or homepage rotation`, soonBad.length === 0, soonBad.map((v) => v.stock).join(', '));
ok('no /box-trucks route', !existsSync(join(dist, 'box-trucks')));
const u10 = cardStocks(read('under-10k/index.html'));
ok('/under-10k only < $10,000 and shows fee note up top', u10.every((s) => (active.find((v) => v.stock === s)?.price ?? Infinity) < 10000) && /\+\$489 doc fee, plus tax\/tag\/title/.test(read('under-10k/index.html').split('<article')[0]));

// 5 per-page SEO
let seoBad = [];
const soldPaths = new Set(inv.all.filter((v) => v.status === 'Sold').map((v) => `/inventory/${v.slug}/index.html`));
for (const f of htmlFiles) {
  const h = readFileSync(f, 'utf8');
  const name = f.replace(dist, '');
  if ((h.match(/<title>[^<]+<\/title>/g) ?? []).length !== 1) seoBad.push(`${name}: title`);
  if (!/<meta name="description" content="[^"]{20,}"/.test(h)) seoBad.push(`${name}: description`);
  if (!/<link rel="canonical" href="https:\/\/fleetwaytampabay\.com\/[^"]*"/.test(h)) seoBad.push(`${name}: canonical`);
  if (/FAQPage/.test(h)) seoBad.push(`${name}: FAQPage`);
  const robots = h.match(/<meta name="robots" content="([^"]+)"/)?.[1] ?? '';
  const isNoindexPage = name.startsWith('/404') || (name.startsWith('/financing') && !/financing/.test(h));
  if (staging && !robots.startsWith('noindex')) seoBad.push(`${name}: staging must be noindex`);
  // Sold units and the staff-sent trade-in form stay out of search.
  if (!staging && (soldPaths.has(name) || name.startsWith('/trade'))) { if (robots !== 'noindex, follow') seoBad.push(`${name}: must be noindex, follow (got ${robots})`); }
  else if (!staging && !name.startsWith('/404') && robots !== 'index, follow') seoBad.push(`${name}: robots=${robots}`);
  void isNoindexPage;
}
ok('every page: 1 title, meta description, canonical, no FAQPage, correct robots', seoBad.length === 0, seoBad.slice(0, 5).join(' | '));
ok(staging ? 'robots.txt disallows all (staging)' : 'robots.txt references /sitemap.xml', staging ? /Disallow: \//.test(read('robots.txt')) : /Sitemap: https:\/\/fleetwaytampabay\.com\/sitemap\.xml/.test(read('robots.txt')));

// 6 JSON-LD graph per VDP + price consistency
const dupDesc = new Map();
let ldBad = [], priceBad = [];
const invCards = new Map(cards(read('inventory/index.html')).map((c) => [c.stock, c.price]));
const feedRows = feedText.trim().split('\n').slice(1);
const feedById = new Map(feedRows.map((r) => [r.split(',')[0], r]));
for (const v of inv.all) {
  const h = read(`inventory/${v.slug}/index.html`);
  const blocks = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  if (blocks.length !== 1) { ldBad.push(`${v.stock}: ${blocks.length} ld+json blocks`); continue; }
  const g = blocks[0]['@graph'] ?? [];
  const dealer = g.find((n) => n['@type'] === 'AutoDealer');
  const car = g.find((n) => Array.isArray(n['@type']) && n['@type'].includes('Car'));
  const offer = g.find((n) => n['@type'] === 'Offer');
  if (!dealer || !car) ldBad.push(`${v.stock}: missing AutoDealer/Car`);
  if (car?.sku !== v.stock) ldBad.push(`${v.stock}: sku`);
  if (v.vin && car?.vehicleIdentificationNumber !== v.vin) ldBad.push(`${v.stock}: vin`);
  if (v.mileage != null && car?.mileageFromOdometer?.value !== Math.round(v.mileage)) ldBad.push(`${v.stock}: mileage`);
  if (v.status === 'Active' && v.price != null) {
    if (!offer) ldBad.push(`${v.stock}: no Offer`);
    else {
      if (offer.seller?.['@id'] !== dealer?.['@id'] || Object.keys(offer.seller).length !== 1) ldBad.push(`${v.stock}: seller not @id-linked`);
      if (car?.offers?.['@id'] !== offer['@id']) ldBad.push(`${v.stock}: car.offers not linked`);
      // normalized price comparison across card, VDP text, JSON-LD, feed
      const vdpPrice = normalizeMoney(h.match(/<span class="price lg">([^<]+)<\/span>/)?.[1] ?? '');
      const cardPrice = normalizeMoney(invCards.get(v.stock) ?? '');
      const feedPrice = normalizeMoney(feedById.get(v.stock)?.match(/(\d+\.\d{2}) USD/)?.[1] ?? '');
      const ldPrice = normalizeMoney(String(offer.price));
      const set = new Set([v.price, vdpPrice, cardPrice, feedPrice, ldPrice]);
      if (set.size !== 1) priceBad.push(`${v.stock}: ${[v.price, vdpPrice, cardPrice, feedPrice, ldPrice].join('/')}`);
    }
  }
  const meta = h.match(/<meta name="description" content="([^"]+)"/)?.[1] ?? '';
  if (meta.length < 60) ldBad.push(`${v.stock}: short meta description`);
  (dupDesc.get(meta) ?? dupDesc.set(meta, []).get(meta)).push(v.stock);
  // conditional UI
  const hasBadgeStrip = /aria-label="Carfax highlights"/.test(h);
  if (hasBadgeStrip !== (v.carfaxBadges.length > 0)) ldBad.push(`${v.stock}: carfax badge strip mismatch`);
  const hasFin = /Financing is available on this unit|class="promo"/.test(h);
  if (hasFin && !(v.financeable && v.status === 'Active')) ldBad.push(`${v.stock}: financing shown on non-financeable unit`);
  if (/financ/i.test(visible(h).replace(/Financing/g, '').replace(/How it works/g, '')) && !v.financeable) ldBad.push(`${v.stock}: financing copy on non-financeable unit`);
  if (/#\d{5}\b[\s\S]{0,40}HERE'?S SOME OTHERS|HERE'?S SOME OTHERS|Stock#|hit me up/i.test(visible(h))) ldBad.push(`${v.stock}: marketplace boilerplate leaked`);
}
ok('VDP JSON-LD: one connected @graph (AutoDealer <- Offer.seller @id), sku/vin/mileage match, badges/financing gates', ldBad.length === 0, ldBad.slice(0, 6).join(' | '));
ok('price identical across card, VDP, JSON-LD Offer, Meta feed (normalized)', priceBad.length === 0, priceBad.slice(0, 5).join(' | '));
ok('meta descriptions unique per VDP', [...dupDesc.values()].every((a) => a.length === 1));

// 7 redirects
const red = readFileSync(join(root, 'public/_redirects'), 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split(/\s+/));
ok('_redirects: /contact -> /about (slash safe)', red.some((r) => r[0] === '/contact' && r[1] === '/about/' && r[2] === '301') && red.some((r) => r[0] === '/contact/' && r[1] === '/about/'));
const legacy = red.filter((r) => r[0].startsWith('/trucks/'));
const sources = new Set(red.map((r) => r[0]));
if (inv.source === 'csv') {
  const csvLegacy = inv.all.filter((v) => v.legacyPath);
  ok(`_redirects: ${csvLegacy.length} legacy units, each with slash + no-slash rule`, legacy.length === csvLegacy.length * 2 && csvLegacy.every((v) => legacy.some((r) => r[0] === v.legacyPath && r[1] === v.path) && legacy.some((r) => r[0] === `${v.legacyPath}/` && r[1] === v.path)));
  ok('_redirects: every target exists in dist, no chains', legacy.every((r) => existsSync(join(dist, r[1], 'index.html')) && !sources.has(r[1])));
}
ok('_redirects: all 301', red.every((r) => r[2] === '301'));
const built = read('_redirects').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split(/\s+/));
const to = new Map(built.map((r) => [r[0], r]));
const noShort = active.filter((v) => [`/stock/${v.stock}`, `/stock/${v.stock}/`].some((s) => to.get(s)?.[1] !== v.path || to.get(s)?.[2] !== '302'));
ok('_redirects: /stock/<number> goes to every active truck (302)', noShort.length === 0, noShort.map((v) => v.stock).join(', '));
ok('_redirects: unknown /stock/ -> /inventory/, listed after the trucks', built.at(-1).join(' ') === '/stock/* /inventory/ 302' && to.get('/stock')?.[1] === '/inventory/');
ok('no internal link to /trucks/', htmlFiles.every((f) => !/href="\/trucks\//.test(readFileSync(f, 'utf8'))));

// 8 sitemap + feed
const sm = read('sitemap.xml');
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
ok('sitemap.xml only (no sitemap-index), canonical URLs, active VDPs', !existsSync(join(dist, 'sitemap-index.xml')) && locs.every((l) => /^https:\/\/fleetwaytampabay\.com\/.*\/$|^https:\/\/fleetwaytampabay\.com\/$/.test(l)) && active.every((v) => locs.includes(`https://fleetwaytampabay.com${v.path}`)));
const header = feedText.split('\n')[0].split(',');
ok('feed: required columns, one row per active unit, unique ids', ['vehicle_id', 'title', 'description', 'url', 'make', 'model', 'year', 'price', 'vin', 'state_of_vehicle'].every((c) => header.includes(c)) && feedRows.length === active.length && feedById.size === active.length);

// 9 config
const wr = JSON.parse(readFileSync(join(root, 'wrangler.jsonc'), 'utf8'));
ok('wrangler.jsonc: no main, assets ./dist, 404-page, compat 2026-12-19', !('main' in wr) && wr.assets?.directory === './dist' && wr.assets?.not_found_handling === '404-page' && wr.compatibility_date === '2026-12-19');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
ok('package.json: engines + no @astrojs/sitemap', pkg.engines?.node === '>=22.23.4' && !JSON.stringify(pkg).includes('@astrojs/sitemap') && readFileSync(join(root, '.nvmrc'), 'utf8').trim() === '22.23.4');
ok('404 page built', existsSync(join(dist, '404.html')) || existsSync(join(dist, '404/index.html')));

// 10 secrets
const SECRETS = [
  [/\bpat[A-Za-z0-9]{14}\.[a-f0-9]{64}\b/, 'Airtable PAT'],
  [/\bkey[A-Za-z0-9]{14}\b(?=["'\s,;]|$)/, 'Airtable legacy key'],
  [/https:\/\/hooks\.slack\.com\/\S+/, 'Slack webhook'],
  [/https:\/\/hook\.[a-z0-9]+\.make\.com\/\S+/, 'Make webhook'],
  [/https:\/\/api\.cloudflare\.com\/client\/v4\/pages\/webhooks\/deploy_hooks\/\S+/, 'CF deploy hook'],
  [/\bBearer\s+[A-Za-z0-9._\-]{20,}/, 'Bearer token'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'private key'],
];
const files = execSync('git ls-files --cached --others --exclude-standard', { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean);
const hits = [];
for (const f of files) {
  if (f.endsWith('.woff2') || f === 'package-lock.json' || !existsSync(join(root, f))) continue; // deleted, not yet committed
  const t = readFileSync(join(root, f), 'utf8');
  for (const [re, label] of SECRETS) if (re.test(t)) hits.push(`${f}: ${label}`);
}
ok('no secret patterns in tracked/unignored files', hits.length === 0, hits.join(' | '));
ok('.env not tracked (only .env.example)', !files.some((f) => /^\.env(\..+)?$/.test(f) && f !== '.env.example'));

// Photo weight (only meaningful when photos exist, i.e. Airtable source)
const photoDir = join(dist, 'vehicle-photos');
if (inv.source === 'airtable') {
  const missingPhotos = inv.all.filter((v) => v.photos.some((p) => !existsSync(join(dist, p.card)) || !existsSync(join(dist, p.large)))).map((v) => v.stock);
  ok('every referenced photo exists in dist', missingPhotos.length === 0, missingPhotos.slice(0, 5).join(','));
}
if (existsSync(photoDir)) {
  const all = [];
  const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const f = join(d, e.name); e.isDirectory() ? walk(f) : all.push(f); } };
  walk(photoDir);
  const sizes = all.map((f) => statSync(f).size);
  const total = sizes.reduce((a, b) => a + b, 0);
  ok(`photos optimised: ${all.length} files, ${(total / 1048576).toFixed(1)} MB (max ${Math.round(Math.max(...sizes) / 1024)} KB)`, all.every((f) => f.endsWith('.webp')) && Math.max(...sizes) <= 400 * 1024 && total <= 25 * 1048576);
}

console.log(failed ? `\n${failed} check(s) FAILED` : '\nAll checks passed');
process.exit(failed ? 1 : 0);

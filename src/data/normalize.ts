import { RawRow, parseMoney } from './schema.ts';
import type { Vehicle } from './types.ts';
import { normalizeLot } from '../lib/lot.ts';
import { classify } from '../lib/segments.ts';
import { slugify, titleMake, titleModel, titleWords } from '../lib/text.ts';
import { warn } from '../lib/warnings.ts';

function legacyPathOf(url: string): string | null {
  if (!url) return null;
  try {
    const p = new URL(url, 'https://x.invalid').pathname.replace(/\/+$/, '');
    return p.startsWith('/trucks/') ? p : null;
  } catch {
    return null;
  }
}

export function normalizeRow(input: unknown): Vehicle | null {
  const parsed = RawRow.safeParse(input);
  if (!parsed.success) return null;
  const r = parsed.data;
  const stock = r['Stock Number'];
  const year = parseInt(r.Year, 10);
  if (!stock || !Number.isFinite(year)) return null;
  const statusRaw = r['Stock Status'].trim().toLowerCase();
  if (!['active', 'sold', 'coming soon'].includes(statusRaw)) return null; // pending/recon/etc never go public
  const status = statusRaw === 'sold' ? 'Sold' : statusRaw === 'coming soon' ? 'Coming Soon' : 'Active';

  const make = titleMake(r.Make);
  const model = titleModel(r.Model);
  const trim = titleModel(r.Trim);
  const name = [year, make, model, trim].filter(Boolean).join(' ');
  const { segment, category } = classify(stock, r['Vehicle Type'], r['Config B'], r['Short Name']);
  const bodyLabel =
    [r['Config A'], r['Config B']].filter(Boolean).map((s) => titleWords(s)).join(' · ') || titleWords(r['Vehicle Type']);
  // Coming Soon trucks never carry a price (owner request), so nothing downstream can show one.
  const price = status === 'Coming Soon' ? null : parseMoney(r.Price);
  if (price == null && status === 'Active') warn('price-missing', stock);
  const badges = r['Carfax Badges'].split(/[,\n]/).map((s) => s.trim()).filter(Boolean);
  const slug = slugify(year, r.Make, r.Model, r.Trim, stock);

  return {
    stock,
    status,
    vin: r.VIN.toUpperCase(),
    year,
    make,
    model,
    trim,
    name,
    shortName: r['Short Name'] || name,
    vehicleType: r['Vehicle Type'].toUpperCase(),
    bodyLabel,
    segment,
    category,
    mileage: parseMoney(r.Mileage),
    price,
    color: titleWords(r.Color.replace(/^WHTIE$/i, 'WHITE')),
    interiorColor: titleWords(r['Interior Color']),
    drive: r.Drive.toUpperCase(),
    engine: r.Engine,
    cylinders: r.Cylinders,
    fuel: r.Fuel,
    transmission: r.Transmission,
    gvw: parseMoney(r.GVW),
    condition: r.Condition,
    cleanTitle: r['Clean Title'],
    financeable: r.Financeable,
    titleState: r['Title State'].toUpperCase(),
    carfaxBadges: badges,
    carfaxSummary: r['Carfax Summary'],
    websiteDescription: r['Website Description'],
    fbDescription: r['Final FB Description'],
    hasVideo: r['Has Video'],
    lot: normalizeLot(r.Loc, stock, status === 'Active'),
    slug,
    path: `/inventory/${slug}/`,
    legacyPath: legacyPathOf(r['Sitemap URL']),
    photos: [],
  };
}

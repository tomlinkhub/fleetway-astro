import { z } from 'astro/zod';

const text = z.preprocess(
  (v) => (v == null ? '' : Array.isArray(v) ? v.join(', ') : typeof v === 'object' ? '' : String(v).trim()),
  z.string(),
);
const bool = z.preprocess((v) => {
  if (typeof v === 'boolean') return v;
  const s = String(v ?? '').trim().toLowerCase();
  return ['checked', 'true', 'yes', 'y', '1', 'x'].includes(s);
}, z.boolean());

/** Tolerant raw row (CSV strings or Airtable typed values). Unknown keys ignored. NO enums:
 *  blank / unexpected values (esp. Loc) must never fail a build. */
export const RawRow = z.object({
  'Stock Number': text,
  'Stock Status': text.optional().default(''),
  Loc: text.optional().default(''),
  VIN: text.optional().default(''),
  Year: text,
  Make: text.optional().default(''),
  Model: text.optional().default(''),
  Trim: text.optional().default(''),
  'Short Name': text.optional().default(''),
  'Vehicle Type': text.optional().default(''),
  'Config A': text.optional().default(''),
  'Config B': text.optional().default(''),
  Color: text.optional().default(''),
  'Interior Color': text.optional().default(''),
  Mileage: text.optional().default(''),
  Drive: text.optional().default(''),
  Engine: text.optional().default(''),
  Cylinders: text.optional().default(''),
  Fuel: text.optional().default(''),
  Transmission: text.optional().default(''),
  GVW: text.optional().default(''),
  Price: text.optional().default(''),
  Condition: text.optional().default(''),
  'Clean Title': bool.optional().default(false),
  Financeable: bool.optional().default(false),
  'Title State': text.optional().default(''),
  'Carfax Badges': text.optional().default(''),
  'Carfax Summary': text.optional().default(''),
  'Website Description': text.optional().default(''),
  'Final FB Description': text.optional().default(''),
  'Has Video': bool.optional().default(false),
  'Sitemap URL': text.optional().default(''),
});
export type RawRowT = z.infer<typeof RawRow>;
export const parseMoney = (s: string): number | null => {
  const n = parseFloat(s.replace(/[^0-9.\-]/g, ''));
  return Number.isFinite(n) ? n : null;
};

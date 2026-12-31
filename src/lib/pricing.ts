// SINGLE source of truth for money. Cards, VDPs, JSON-LD and the Meta feed all use this.
import { DOC_FEE, FEE_NOTE } from '../config/site.ts';
import type { Vehicle } from '../data/types.ts';
import { usd } from './text.ts';

/** Posted headline price (the `Price` column). null = not priced. */
export const postedPrice = (v: Pick<Vehicle, 'price'>): number | null => v.price;
/** Price + doc fee (matches Airtable "All-In Price"); used only where the fee is shown explicitly. */
export const allInPrice = (v: Pick<Vehicle, 'price'>): number | null => (v.price == null ? null : v.price + DOC_FEE);
export const priceLabel = (v: Pick<Vehicle, 'price'> & { status?: Vehicle['status'] }): string =>
  v.status === 'Coming Soon' ? 'Coming soon' : v.price == null ? 'Text for price' : usd(v.price);
export const feeNote = FEE_NOTE;
/** JSON-LD Offer.price: plain number string. */
export const schemaPrice = (v: Pick<Vehicle, 'price'>): string | null => (v.price == null ? null : String(Math.round(v.price)));
/** Meta feed price: "8991.00 USD". */
export const feedPrice = (v: Pick<Vehicle, 'price'>): string => (v.price == null ? '' : `${v.price.toFixed(2)} USD`);
/** Normalizes "$8,991", "8991", "8991.00 USD" -> 8991 (used by verify script too). */
export const normalizeMoney = (s: string): number => parseFloat(s.replace(/[^0-9.]/g, ''));

import type { CommercialCategory, Segment, Vehicle } from '../data/types.ts';
import { UNDER_10K_LIMIT, type CategoryKey } from '../config/site.ts';

/** Belt-and-suspenders: these stocks are always "Cars & SUVs" even if Vehicle Type is mis-set. */
export const NON_COMMERCIAL_STOCKS = new Set(['10623', '10865', '10872', '10873', '10875', '10880']);
const NON_COMMERCIAL_TYPES = new Set(['SUV', 'SEDAN', 'COUPE', 'WAGON', 'CROSSOVER', 'HATCHBACK', 'CAR', 'CONVERTIBLE']);

export function classify(stock: string, vehicleType: string, configB: string, shortName: string): { segment: Segment; category: CommercialCategory } {
  const type = vehicleType.trim().toUpperCase();
  if (NON_COMMERCIAL_STOCKS.has(stock) || NON_COMMERCIAL_TYPES.has(type)) return { segment: 'cars-suvs', category: null };
  const cfg = configB.trim().toUpperCase();
  const hay = `${cfg} ${shortName}`.toLowerCase();
  const commercial = (category: CommercialCategory) => ({ segment: 'commercial' as const, category });
  if (type === 'VAN') return commercial(cfg === 'PASSENGER' || /passenger/.test(hay) ? 'passenger-vans' : 'cargo-vans');
  if (/bucket/.test(hay)) return commercial('bucket-trucks');
  // A small pickup carrying a utility/flatbed body is a work truck, not a "small truck".
  if (/utility|stake|flat ?bed|service body|crane|dump/.test(hay)) return commercial('work-trucks');
  if (SMALL_TRUCK.test(hay)) return commercial('small-trucks');
  return commercial(type === 'TRUCK' ? 'work-trucks' : null);
}

const SMALL_TRUCK = /\b(ranger|colorado|canyon|frontier|dakota|tacoma|ridgeline|maverick|sonoma|s-?10)\b/;

export const isUnder10k = (price: number | null) => price != null && price < UNDER_10K_LIMIT;

/** Single membership test used by category pages and homepage tiles. Price category is commercial-only. */
export function inCategory(v: Vehicle, key: CategoryKey): boolean {
  if (key === 'cars-suvs') return v.segment === 'cars-suvs';
  if (key === 'under-10k') return v.segment === 'commercial' && isUnder10k(v.price);
  return v.category === key;
}

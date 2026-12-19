import type { CommercialCategory, Segment } from '../data/types.ts';
import { UNDER_15K_LIMIT } from '../config/site.ts';

/** Belt-and-suspenders: these stocks are always "Cars & SUVs" even if Vehicle Type is mis-set. */
export const NON_COMMERCIAL_STOCKS = new Set(['10623', '10865', '10872', '10873', '10875', '10880']);
const NON_COMMERCIAL_TYPES = new Set(['SUV', 'SEDAN', 'COUPE', 'WAGON', 'CROSSOVER', 'HATCHBACK', 'CAR', 'CONVERTIBLE']);

export function classify(stock: string, vehicleType: string, configB: string, shortName: string): { segment: Segment; category: CommercialCategory } {
  const type = vehicleType.trim().toUpperCase();
  if (NON_COMMERCIAL_STOCKS.has(stock) || NON_COMMERCIAL_TYPES.has(type)) return { segment: 'cars-suvs', category: null };
  const cfg = configB.trim().toUpperCase();
  const hay = `${cfg} ${shortName}`.toLowerCase();
  if (type === 'VAN' && cfg === 'CARGO') return { segment: 'commercial', category: 'cargo-vans' };
  if (/bucket|utility|stake|flat ?bed|service body|crane|dump/.test(hay) || ['BUCKET', 'UTILITY', 'STAKE BED', 'FLAT BED'].includes(cfg))
    return { segment: 'commercial', category: 'utility-trucks' };
  return { segment: 'commercial', category: null };
}
export const isUnder15k = (price: number | null) => price != null && price < UNDER_15K_LIMIT;

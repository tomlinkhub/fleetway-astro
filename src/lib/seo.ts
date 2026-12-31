import { SITE } from '../config/site.ts';
import type { Vehicle } from '../data/types.ts';
import { priceLabel } from './pricing.ts';

export const abs = (path: string) => new URL(path, SITE.url).toString();
export const vdpTitle = (v: Vehicle) =>
  v.status === 'Sold'
    ? `Sold: ${v.name} | Stock #${v.stock} | ${SITE.name}`
    : v.status === 'Coming Soon'
    ? `${v.name} Coming Soon in Largo, FL | Stock #${v.stock}`
    : `${v.name} for Sale in Largo, FL — ${priceLabel(v)} | Stock #${v.stock}`;

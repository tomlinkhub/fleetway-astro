import { LOT_FALLBACK_LABEL, SITE, ULMERTON_ADDRESS } from '../config/site.ts';
import type { Lot } from '../data/types.ts';
import { warn } from './warnings.ts';

const main = `${SITE.mainAddress.street}, ${SITE.mainAddress.city}, ${SITE.mainAddress.state}`;

/** Normalize the raw Loc value. Never throws; unknown values map to a safe public fallback. */
export function normalizeLot(raw: string, stock: string, active = true): Lot {
  const v = (raw ?? '').trim().toLowerCase();
  if (v === 'seminole') return { key: 'seminole', badge: 'Seminole Lot', label: `Seminole lot — ${main}`, address: main };
  if (v === 'ulmerton')
    return {
      key: 'ulmerton',
      badge: 'Ulmerton Lot',
      // Street address intentionally omitted until the owner confirms it.
      label: ULMERTON_ADDRESS ? `Ulmerton lot — ${ULMERTON_ADDRESS}` : 'Ulmerton lot — Largo, FL',
      address: ULMERTON_ADDRESS,
    };
  if (active) warn('loc-fallback', stock);
  return { key: 'unknown', badge: 'Largo, FL', label: LOT_FALLBACK_LABEL };
}

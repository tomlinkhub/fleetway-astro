import type { Vehicle, Photo } from '../data/types.ts';

/** Phase 1: no photo source is wired up (Airtable attachment URLs expire; Phase 2 downloads them
 *  at build time and ships them as static assets). Returning [] renders the branded fallback. */
export function resolvePhotos(_v: Vehicle): Photo[] {
  return [];
}
export const altText = (v: Pick<Vehicle, 'year' | 'make' | 'model' | 'bodyLabel'>) =>
  `${v.year} ${v.make} ${v.model}${v.bodyLabel ? ' ' + v.bodyLabel : ''} - Largo, FL`;

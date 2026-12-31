import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { airtableConfigured, loadAirtable } from './airtable.ts';
import { loadCsv } from './csv.ts';
import { cachePhotos, photoStats } from './photos-airtable.ts';
import { MOCK_ROWS } from './mock.ts';
import { normalizeRow } from './normalize.ts';
import type { Vehicle } from './types.ts';
import { env } from '../lib/env.ts';
import { getDescription } from '../lib/description.ts';
import { resolvePhotos } from '../lib/photos.ts';
import { printWarningSummary, resetWarnings, warn } from '../lib/warnings.ts';

export type SourceName = 'airtable' | 'csv' | 'mock';
export interface Inventory { source: SourceName; all: Vehicle[] }

const CSV_PATH = resolve(process.cwd(), 'inventory.csv');
const KEY = Symbol.for('fleetway.inventory');
const g = globalThis as unknown as Record<symbol, Promise<Inventory> | undefined>;

function pickSource(): SourceName {
  const forced = env('INVENTORY_SOURCE').toLowerCase();
  if (forced === 'airtable' || forced === 'csv' || forced === 'mock') return forced;
  if (airtableConfigured()) return 'airtable';
  if (existsSync(CSV_PATH)) return 'csv';
  return 'mock';
}

async function load(): Promise<Inventory> {
  resetWarnings();
  const source = pickSource();
  const rawRows: unknown[] =
    source === 'airtable' ? await loadAirtable() : source === 'csv' ? loadCsv(CSV_PATH) : MOCK_ROWS;
  const seen = new Set<string>();
  const all: Vehicle[] = [];
  for (const raw of rawRows) {
    const v = normalizeRow(raw);
    if (!v || seen.has(v.slug)) continue;
    seen.add(v.slug);
    v.photos = source === 'airtable' ? await cachePhotos(v.stock, (raw as Record<string, unknown>)['Photos']) : resolvePhotos(v);
    if (!v.photos.length && v.status === 'Active') warn('photos-none', v.stock);
    all.push(v);
  }
  all.sort((a, b) => Number(b.stock) - Number(a.stock)); // higher stock # = newer
  for (const v of all) getDescription(v); // pre-pass: fills warnings + sanitizer counts once
  if (source === 'airtable') {
    const mb = (n: number) => (n / 1048576).toFixed(1);
    const n = photoStats.downloaded + photoStats.cached;
    console.warn(`[fleetway] photos: ${n} photos (card+large WebP) for ${photoStats.units} units (${photoStats.downloaded} downloaded, ${photoStats.cached} cached, ${photoStats.failed} failed, ${photoStats.skipped} portrait skipped), total ${mb(photoStats.bytes)} MB, avg ${n ? Math.round(photoStats.bytes / n / 1024) : 0} KB, largest ${Math.round(photoStats.maxBytes / 1024)} KB`);
  }
  if (source === 'airtable' && photoStats.near.length) console.warn(`[fleetway] photos near the 0.8-1.0 ratio threshold: ${photoStats.near.join('; ')}`);
  console.warn(`[fleetway] inventory source: ${source} (${all.length} units, ${all.filter((v) => v.status === 'Active').length} active)`);
  printWarningSummary();
  return { source, all };
}

export const getInventory = (): Promise<Inventory> => (g[KEY] ??= load());
/** Shown in listings: for sale now, plus Coming Soon (no price). */
export const listedUnits = async () => (await getInventory()).all.filter((v) => v.status !== 'Sold');
export const activeUnits = async () => (await getInventory()).all.filter((v) => v.status === 'Active');
export const commercialUnits = async () => (await activeUnits()).filter((v) => v.segment === 'commercial');
export const carsSuvsUnits = async () => (await listedUnits()).filter((v) => v.segment === 'cars-suvs');

// Build-time photo cache for Airtable attachments (their URLs expire, so never hot-link them).
// Each photo is downloaded once, then resized to two WebP variants (card + large); the original is discarded.
import { existsSync, mkdirSync, statSync, writeFileSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { env } from '../lib/env.ts';
import type { Photo } from './types.ts';

interface Attachment { id?: string; url?: string; type?: string; thumbnails?: { full?: { url?: string }; large?: { url?: string } } }
const OUT = resolve(process.cwd(), 'public/vehicle-photos');
const CARD_W = 480;
const LARGE_W = 1200;

export const photoStats = { downloaded: 0, cached: 0, failed: 0, bytes: 0, maxBytes: 0, units: 0 };
const count = (n: number) => { photoStats.bytes += n; photoStats.maxBytes = Math.max(photoStats.maxBytes, n); };

/** Resize a source image buffer into card/large WebP files. Exported for tests. */
export async function writeVariants(buf: Buffer, cardFile: string, largeFile: string): Promise<void> {
  const base = sharp(buf, { failOn: 'none' }).rotate();
  await base.clone().resize({ width: CARD_W, withoutEnlargement: true }).webp({ quality: 72 }).toFile(cardFile);
  await base.clone().resize({ width: LARGE_W, withoutEnlargement: true }).webp({ quality: 76 }).toFile(largeFile);
}

async function one(stock: string, dir: string, a: Attachment, i: number): Promise<Photo | null> {
  const src = a.thumbnails?.full?.url ?? a.url; // "full" = resized jpeg (<=3000px), lighter than originals
  if (!src) return null;
  const id = String(a.id ?? 'x').replace(/[^A-Za-z0-9]/g, '');
  const cardName = `${i}-${id}-480.webp`;
  const largeName = `${i}-${id}-1200.webp`;
  const cardFile = resolve(dir, cardName);
  const largeFile = resolve(dir, largeName);
  try {
    if (existsSync(cardFile) && existsSync(largeFile)) {
      photoStats.cached++;
    } else {
      const res = await fetch(src);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      mkdirSync(dir, { recursive: true });
      await writeVariants(Buffer.from(await res.arrayBuffer()), cardFile, largeFile);
      photoStats.downloaded++;
    }
    count(statSync(cardFile).size + statSync(largeFile).size);
    return { card: `/vehicle-photos/${stock}/${cardName}`, large: `/vehicle-photos/${stock}/${largeName}` };
  } catch (e) {
    photoStats.failed++;
    rmSync(cardFile, { force: true }); rmSync(largeFile, { force: true });
    console.warn(`[fleetway] WARN photo failed for #${stock} (${(e as Error).message})`);
    return null;
  }
}

/** Returns optimised photo paths. Never throws. Downloads one unit's photos with small concurrency. */
export async function cachePhotos(stock: string, raw: unknown): Promise<Photo[]> {
  if (!Array.isArray(raw)) return [];
  const max = Math.max(1, parseInt(env('PHOTO_MAX') || '6', 10) || 6);
  const dir = resolve(OUT, stock);
  const list = (raw as Attachment[]).filter((x) => x && (x.type ?? '').startsWith('image/')).slice(0, max);
  const results = await Promise.all(list.map((a, i) => one(stock, dir, a, i)));
  const photos = results.filter((p): p is Photo => !!p);
  if (photos.length) photoStats.units++;
  return photos;
}

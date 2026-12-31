// Build-time photo cache for Airtable attachments (their URLs expire, so never hot-link them).
// Each photo is downloaded once, then resized to two WebP variants (card + large); the original is discarded.
import { existsSync, mkdirSync, statSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { env } from '../lib/env.ts';
import type { Photo } from './types.ts';

interface Attachment { id?: string; url?: string; type?: string; thumbnails?: { full?: { url?: string }; large?: { url?: string } } }
const OUT = resolve(process.cwd(), 'public/vehicle-photos');
const SKIP_DIR = resolve(process.cwd(), '.photo-cache'); // portrait markers live outside public/ so they never ship
const CARD_W = 480;
const LARGE_W = 1200;

export const photoStats = { downloaded: 0, cached: 0, failed: 0, skipped: 0, bytes: 0, maxBytes: 0, units: 0, near: [] as string[] };
/** Photos with width/height below this are portrait/vertical (e.g. 9:16 = 0.56) and skipped. Square (1.0) and landscape are kept; cover-cropping to 4:3 is fine for squares. */
export const MIN_RATIO = 0.9;
const NEAR_LO = 0.8, NEAR_HI = 1.0; // ratios near the threshold are logged so we can confirm good shots are not dropped
const count = (n: number) => { photoStats.bytes += n; photoStats.maxBytes = Math.max(photoStats.maxBytes, n); };

/** Resize a source image buffer into card/large WebP files. Exported for tests. */
export async function writeVariants(buf: Buffer, cardFile: string, largeFile: string): Promise<void> {
  const base = sharp(buf, { failOn: 'none' }).rotate();
  await base.clone().resize({ width: CARD_W, withoutEnlargement: true }).webp({ quality: 72 }).toFile(cardFile);
  await base.clone().resize({ width: LARGE_W, withoutEnlargement: true }).webp({ quality: 76 }).toFile(largeFile);
}

type Result = { photo: Photo | null; skipped?: number };

async function one(stock: string, dir: string, a: Attachment, i: number, force = false): Promise<Result> {
  const src = a.thumbnails?.full?.url ?? a.url; // "full" = resized jpeg (<=3000px), lighter than originals
  if (!src) return { photo: null };
  const id = String(a.id ?? 'x').replace(/[^A-Za-z0-9]/g, '');
  const cardName = `${i}-${id}-480.webp`;
  const largeName = `${i}-${id}-1200.webp`;
  const cardFile = resolve(dir, cardName);
  const largeFile = resolve(dir, largeName);
  const skipFile = resolve(SKIP_DIR, `${stock}-${i}-${id}.skip`);
  try {
    if (force) rmSync(skipFile, { force: true });
    if (existsSync(skipFile)) { // previously rejected as portrait; remembered so we don't re-download
      const r = parseFloat(readFileSync(skipFile, 'utf8'));
      photoStats.skipped++;
      return { photo: null, skipped: r };
    }
    if (existsSync(cardFile) && existsSync(largeFile)) {
      photoStats.cached++;
    } else {
      const res = await fetch(src);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      mkdirSync(dir, { recursive: true });
      const buf = Buffer.from(await res.arrayBuffer());
      const m = await sharp(buf, { failOn: 'none' }).metadata();
      const swap = (m.orientation ?? 1) >= 5; // EXIF-rotated images swap width/height
      const ratio = (swap ? m.height! / m.width! : m.width! / m.height!);
      if (ratio >= NEAR_LO && ratio <= NEAR_HI) photoStats.near.push(`#${stock}/${i} ratio ${ratio.toFixed(2)} (${ratio < MIN_RATIO ? 'skipped' : 'kept'})`);
      if (!force && ratio < MIN_RATIO) {
        mkdirSync(SKIP_DIR, { recursive: true });
        writeFileSync(skipFile, ratio.toFixed(3));
        photoStats.skipped++;
        console.warn(`[fleetway] photo skipped (portrait, ratio ${ratio.toFixed(2)}): #${stock} photo ${i}`);
        return { photo: null, skipped: ratio };
      }
      await writeVariants(buf, cardFile, largeFile);
      photoStats.downloaded++;
    }
    count(statSync(cardFile).size + statSync(largeFile).size);
    return { photo: { card: `/vehicle-photos/${stock}/${cardName}`, large: `/vehicle-photos/${stock}/${largeName}` } };
  } catch (e) {
    photoStats.failed++;
    rmSync(cardFile, { force: true }); rmSync(largeFile, { force: true });
    console.warn(`[fleetway] WARN photo failed for #${stock} (${(e as Error).message})`);
    return { photo: null };
  }
}

/** Returns optimised photo paths. Never throws. Downloads one unit's photos with small concurrency. */
export async function cachePhotos(stock: string, raw: unknown): Promise<Photo[]> {
  if (!Array.isArray(raw)) return [];
  const max = Math.max(1, parseInt(env('PHOTO_MAX') || '60', 10) || 60); // default: every photo on the Airtable record
  const dir = resolve(OUT, stock);
  const list = (raw as Attachment[]).filter((x) => x && (x.type ?? '').startsWith('image/')).slice(0, max);
  const results = await Promise.all(list.map((a, i) => one(stock, dir, a, i)));
  let photos = results.map((r) => r.photo).filter((p): p is Photo => !!p);
  if (!photos.length && results.some((r) => r.skipped != null)) {
    // Every photo was portrait: keep them rather than leave the unit with the fallback panel.
    console.warn(`[fleetway] WARN all photos portrait for #${stock}; keeping them`);
    const forced = await Promise.all(list.map((a, i) => one(stock, dir, a, i, true)));
    photos = forced.map((r) => r.photo).filter((p): p is Photo => !!p);
  }
  if (photos.length) photoStats.units++;
  return photos;
}

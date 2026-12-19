// Build-time photo cache for Airtable attachments (their URLs expire, so never hot-link them).
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { env } from '../lib/env.ts';

interface Attachment { id?: string; url?: string; type?: string; thumbnails?: { full?: { url?: string }; large?: { url?: string } } }
const OUT = resolve(process.cwd(), 'public/vehicle-photos');
const EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' };

export const photoStats = { downloaded: 0, cached: 0, failed: 0, bytes: 0, maxBytes: 0, units: 0 };
const count = (n: number) => { photoStats.bytes += n; photoStats.maxBytes = Math.max(photoStats.maxBytes, n); };

/** Returns site-relative paths (/vehicle-photos/<stock>/<n>-<id>.jpg). Never throws. */
export async function cachePhotos(stock: string, raw: unknown): Promise<string[]> {
  if (!Array.isArray(raw)) return [];
  const max = Math.max(1, parseInt(env('PHOTO_MAX') || '6', 10) || 6);
  const dir = resolve(OUT, stock);
  const paths: string[] = [];
  let i = 0;
  for (const a of (raw as Attachment[]).filter((x) => x && (x.type ?? '').startsWith('image/')).slice(0, max)) {
    const src = a.thumbnails?.full?.url ?? a.url; // "full" = resized jpeg (<=3000px), much lighter than originals
    if (!src) continue;
    const ext = a.thumbnails?.full?.url ? 'jpg' : (EXT[a.type ?? ''] ?? 'jpg');
    const name = `${i++}-${String(a.id ?? 'x').replace(/[^A-Za-z0-9]/g, '')}.${ext}`;
    const file = resolve(dir, name);
    try {
      if (!existsSync(file)) {
        const res = await fetch(src);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        mkdirSync(dir, { recursive: true });
        const buf = Buffer.from(await res.arrayBuffer());
        writeFileSync(file, buf);
        photoStats.downloaded++;
        count(buf.length);
      } else {
        photoStats.cached++;
        count(statSync(file).size);
      }
      paths.push(`/vehicle-photos/${stock}/${name}`);
    } catch (e) {
      photoStats.failed++;
      console.warn(`[fleetway] WARN photo download failed for #${stock} (${(e as Error).message})`);
    }
  }
  if (paths.length) photoStats.units++;
  return paths;
}

// ONE shared description helper: VDP body AND <meta name="description"> both come from here.
// Chain: 1) Website Description  2) sanitized Final FB Description  3) auto-generated.
import type { Vehicle } from '../data/types.ts';
import { canShowFinancing } from './financing.ts';
import { priceLabel } from './pricing.ts';
import { num } from './text.ts';
import { recordStrip as record, warn } from './warnings.ts';
import type { StripKind } from './warnings.ts';

// Sold units still get a (soft-sold) page, but only Active units feed warnings/audit counts.
let tracking = true;
const recordStrip = (stock: string, kind: StripKind, n = 1) => { if (tracking) record(stock, kind, n); };

export type Block = { t: 'h'; text: string } | { t: 'p'; text: string } | { t: 'ul'; items: string[] };
export interface Description {
  tier: 1 | 2 | 3;
  blocks: Block[];
  text: string;
  meta: string;
}

const EMOJI_CLASS = '[\\p{Extended_Pictographic}\\u{FE0F}\\u{200D}\\u{20E3}]';
const EMOJI = new RegExp(EMOJI_CLASS, 'gu');
const HASHTAG = /(^|\s)#[A-Za-z][\w]*/g;
const SLANG_TAIL = /[,;—–-]?\s*\b(?:hit me up|hmu|message me|dm me|pm me|inbox me|slide in)\b[^.!?\n]*/gi;
const FINANCE_SENT = /\bfinanc|bank statements?\b/i;

/** Remove emoji/hashtags/slang from a block of text, recording counts. */
function cleanText(raw: string, stock: string, allowFinancing: boolean): string {
  let text = raw;
  const emoji = text.match(EMOJI)?.length ?? 0;
  // An emoji often ended a sentence ("...to work 🛠️ It runs"): keep the sentence break.
  text = text.replace(new RegExp(`([A-Za-z0-9)])[ \\t]*(?:${EMOJI_CLASS})+[ \\t]+(?=[A-Z])`, 'gu'), '$1. ');
  text = text.replace(EMOJI, '');
  recordStrip(stock, 'emoji', emoji);
  const tags = text.match(HASHTAG)?.length ?? 0;
  text = text.replace(HASHTAG, '$1');
  recordStrip(stock, 'hashtag', tags);

  const paras = text.split(/\n{2,}/).map((para) => {
    const sentences = para.split(/(?<=[.!?])\s+/);
    const kept: string[] = [];
    for (let s of sentences) {
      let slang = 0;
      s = s.replace(SLANG_TAIL, () => (slang++, ''));
      recordStrip(stock, 'slang', slang);
      s = s.replace(/\s{2,}/g, ' ').trim();
      if (slang && s.split(/\s+/).filter(Boolean).length < 3) continue; // was only slang
      if (!allowFinancing && FINANCE_SENT.test(s)) {
        recordStrip(stock, 'financing');
        continue;
      }
      // dangling dash from a removed tail: "... statements —" -> "... statements."
      s = s.replace(/\s*[—–-]\s*$/, '.').replace(/,\s*$/, '.');
      if (s) kept.push(s);
    }
    return kept.join(' ');
  });
  return paras.filter(Boolean).join('\n\n');
}

function toBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  for (const chunk of text.split(/\n{2,}/)) {
    const lines = chunk.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) continue;
    let para: string[] = [];
    let items: string[] = [];
    const flushP = () => { if (para.length) blocks.push({ t: 'p', text: para.join(' ') }); para = []; };
    const flushU = () => { if (items.length) blocks.push({ t: 'ul', items }); items = []; };
    for (const l of lines) {
      const bullet = l.match(/^[-•*]\s+(.*)$/);
      if (bullet) { flushP(); items.push(bullet[1]); }
      else if (/^[A-Z][A-Z0-9 &/]{2,40}$/.test(l)) { flushP(); flushU(); blocks.push({ t: 'h', text: titleCase(l) }); }
      else { flushU(); para.push(l); }
    }
    flushP(); flushU();
  }
  return blocks;
}
const titleCase = (s: string) => s.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase());

/** Tier 1: Website Description. Drops the "Title | Subtitle" lead line and (when not allowed) the financing section. */
function fromWebsite(v: Vehicle): Block[] {
  const allow = canShowFinancing(v);
  let lines = v.websiteDescription.replace(/\r/g, '').split('\n');
  if (lines[0] && lines[0].includes('|')) lines = lines.slice(1);
  const out: string[] = [];
  let skipping = false;
  let removedLines = 0;
  for (const l of lines) {
    if (/^[A-Z][A-Z0-9 &/]{2,40}$/.test(l.trim())) skipping = !allow && /FINANCING/.test(l);
    if (skipping) { if (l.trim()) removedLines++; continue; }
    out.push(l);
  }
  if (removedLines) recordStrip(v.stock, 'financing', removedLines);
  return toBlocks(cleanText(out.join('\n'), v.stock, allow));
}

/** Tier 2: Final FB Description, sanitized for the web. */
function fromFacebook(v: Vehicle): Block[] {
  const allow = canShowFinancing(v);
  let text = v.fbDescription.replace(/\r/g, '');
  // "Others you'll like" block: everything from that header on.
  const idx = text.search(/HERE'?S SOME OTHERS/i);
  if (idx >= 0) {
    const cut = text.slice(idx).split('\n').filter((l) => l.trim()).length;
    recordStrip(v.stock, 'others-block', cut);
    text = text.slice(0, idx);
  }
  const keep: string[] = [];
  for (const l of text.split('\n')) {
    if (/^\s*stock\s*#\s*\d+\s*$/i.test(l) || /^\s*VIN\s*:/i.test(l) || /^\s*(autos by tom|located in largo\.?)\s*$/i.test(l)) {
      recordStrip(v.stock, 'header');
      continue;
    }
    keep.push(l);
  }
  return toBlocks(cleanText(keep.join('\n').replace(/\n{3,}/g, '\n\n'), v.stock, allow));
}

/** Tier 3: generated from structured fields + Carfax Summary. */
function generated(v: Vehicle): Block[] {
  const bits: string[] = [];
  const engine = [v.engine && `${v.engine}${v.fuel ? ' ' + v.fuel.toLowerCase() : ''} engine`, v.drive && `${v.drive} drivetrain`].filter(Boolean).join(' and ');
  bits.push(
    `This ${v.name}${v.bodyLabel && v.bodyLabel !== 'Suv' ? ` (${v.bodyLabel.toLowerCase()})` : ''} has ${v.mileage != null ? num(v.mileage) + ' miles' : 'its mileage listed on the lot sheet'}${engine ? ` with a ${engine}` : ''}.`,
  );
  bits.push('Call or text to set up a walkaround.');
  const blocks: Block[] = [{ t: 'p', text: bits.join(' ') }];
  const items = v.carfaxSummary
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => /^(owners|title|accidents or damage|odometer|service records|recalls)\s*:/i.test(l))
    .map((l) => l.replace(/\s+/g, ' '))
    .slice(0, 5);
  if (items.length) blocks.push({ t: 'h', text: 'Vehicle history highlights' }, { t: 'ul', items });
  return blocks;
}

const plain = (blocks: Block[]) =>
  blocks.map((b) => (b.t === 'ul' ? b.items.join('. ') : b.text)).join('\n\n');

function withoutPrices(blocks: Block[]): Block[] {
  const money = /\$\s?\d/;
  return blocks.flatMap((b): Block[] => {
    if (b.t === 'ul') { const items = b.items.filter((i) => !money.test(i)); return items.length ? [{ t: 'ul', items }] : []; }
    const text = b.text.split(/(?<=[.!?])\s+/).filter((s) => !money.test(s)).join(' ');
    return text ? [{ t: b.t, text }] : [];
  });
}

function metaFor(v: Vehicle, blocks: Block[]): string {
  const lead = `${v.name} — ${priceLabel(v)}${v.mileage != null ? `, ${num(v.mileage)} mi` : ''}, Stock #${v.stock}, Largo, FL. `;
  const firstP = blocks.find((b): b is Extract<Block, { t: 'p' }> => b.t === 'p')?.text ?? '';
  const room = 158 - lead.length;
  let body = firstP;
  if (body.length > room) {
    body = body.slice(0, Math.max(0, room - 1));
    body = body.replace(/\s+\S*$/, '').replace(/[,;:\s]+$/, '') + '…';
  }
  return (lead + body).trim();
}

const cache = new WeakMap<Vehicle, Description>();
export function getDescription(v: Vehicle): Description {
  const hit = cache.get(v);
  if (hit) return hit;
  tracking = v.status === 'Active';
  let tier: 1 | 2 | 3 = 1;
  let blocks: Block[] = [];
  if (v.websiteDescription.trim()) blocks = fromWebsite(v);
  if (!blocks.some((b) => b.t === 'p')) {
    tier = 2;
    blocks = v.fbDescription.trim() ? fromFacebook(v) : [];
    if (tracking && v.fbDescription.trim() && !blocks.some((b) => b.t === 'p')) warn('desc-fb-thin', v.stock);
  }
  if (!blocks.some((b) => b.t === 'p')) {
    tier = 3;
    blocks = generated(v);
    if (tracking) warn('desc-tier3', v.stock);
  }
  // No dollar figures on a Coming Soon page, even ones typed into the description.
  if (v.status === 'Coming Soon') blocks = withoutPrices(blocks);
  const d: Description = { tier, blocks, text: plain(blocks), meta: metaFor(v, blocks) };
  cache.set(v, d);
  return d;
}

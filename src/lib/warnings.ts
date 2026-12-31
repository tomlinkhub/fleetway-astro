// Non-fatal build warnings + sanitizer audit counts. Shared via globalThis so every
// bundle chunk in the build sees the same collector.
export type StripKind = 'header' | 'emoji' | 'hashtag' | 'slang' | 'others-block' | 'financing';
type Store = {
  warnings: Map<string, Set<string>>;
  strips: Map<string, Partial<Record<StripKind, number>>>;
  printed: boolean;
};
const KEY = Symbol.for('fleetway.warnings');
const g = globalThis as unknown as Record<symbol, Store>;
const store: Store = (g[KEY] ??= { warnings: new Map(), strips: new Map(), printed: false });

export function warn(kind: string, stock: string) {
  if (!store.warnings.has(kind)) store.warnings.set(kind, new Set());
  store.warnings.get(kind)!.add(stock);
}
export function recordStrip(stock: string, kind: StripKind, n = 1) {
  if (n <= 0) return;
  const row = (store.strips.get(stock) ?? {}) as Partial<Record<StripKind, number>>;
  row[kind] = (row[kind] ?? 0) + n;
  store.strips.set(stock, row);
}
export function resetWarnings() {
  store.warnings.clear();
  store.strips.clear();
  store.printed = false;
}
export function getWarnings() {
  return Object.fromEntries([...store.warnings].map(([k, v]) => [k, [...v].sort()]));
}
export function stripTotals(): Record<StripKind, number> & { units: number } {
  const t = { header: 0, emoji: 0, hashtag: 0, slang: 0, 'others-block': 0, financing: 0, units: store.strips.size };
  for (const row of store.strips.values())
    for (const [k, n] of Object.entries(row)) t[k as StripKind] += n ?? 0;
  return t;
}
/** Print once, after all pages have rendered descriptions is not possible, so inventory
 *  calls this after a full pre-pass over every unit. */
export function printWarningSummary() {
  if (store.printed) return;
  store.printed = true;
  const w = getWarnings();
  const labels: Record<string, string> = {
    'loc-fallback': 'Lot (Loc) blank/unknown -> public fallback label',
    'desc-tier3': 'Description tier 3 (auto-generated; no Website/FB description)',
    'desc-fb-thin': 'FB description empty after sanitizing -> tier 3',
    'price-missing': 'Price missing',
    'photos-none': 'No photos resolved (branded fallback shown)',
  };
  const lines: string[] = [];
  for (const [k, stocks] of Object.entries(w))
    if (k !== 'photos-none') lines.push(`[fleetway] WARN ${labels[k] ?? k}: #${stocks.join(', #')}`);
  if (w['photos-none']) lines.push(`[fleetway] WARN ${labels['photos-none']}: ${w['photos-none'].length} unit(s)`);
  const t = stripTotals();
  lines.push(
    `[fleetway] sanitizer stripped across ${t.units} unit(s): header=${t.header} emoji=${t.emoji} hashtag=${t.hashtag} slang=${t.slang} others-block-lines=${t['others-block']} financing-sentences=${t.financing}`,
  );
  for (const l of lines) console.warn(l);
}

const ACRONYM_MAX = 3;
export function titleWords(s: string, keepShortCaps = false): string {
  return s
    .trim()
    .toLowerCase()
    .split(/(\s+|-)/)
    .map((w) => {
      if (!w || /^\s+$|^-$/.test(w)) return w;
      if (/\d/.test(w)) return w.toUpperCase();
      if (keepShortCaps && w.length <= ACRONYM_MAX) return w.toUpperCase();
      return w.charAt(0).toUpperCase() + w.slice(1);
    })
    .join('');
}
const MAKE_SPECIAL: Record<string, string> = { GMC: 'GMC', BMW: 'BMW', RAM: 'Ram', 'MERCEDES-BENZ': 'Mercedes-Benz' };
export const titleMake = (m: string) => MAKE_SPECIAL[m.trim().toUpperCase()] ?? titleWords(m);
export const titleModel = (m: string) => titleWords(m, true);
export const slugify = (...parts: (string | number | undefined)[]) =>
  parts
    .filter((p) => p !== undefined && String(p).trim() !== '')
    .join(' ')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
export const usd = (n: number) => '$' + Math.round(n).toLocaleString('en-US');
export const num = (n: number) => Math.round(n).toLocaleString('en-US');

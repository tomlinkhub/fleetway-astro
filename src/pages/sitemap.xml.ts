// The ONLY sitemap (no @astrojs/sitemap). Canonical URLs only; Active and Coming Soon units.
import { listedUnits } from '../data/inventory';
import { CATEGORIES, SHOW_FINANCING, SITE } from '../config/site';

export const GET = async () => {
  const units = await listedUnits();
  const today = new Date().toISOString().slice(0, 10);
  const pages: [string, string][] = [
    ['/', '1.0'], ['/inventory/', '0.9'],
    ...CATEGORIES.map((c) => [c.path, c.key === 'cars-suvs' ? '0.6' : '0.8'] as [string, string]),
    ['/sell/', '0.6'], ['/out-the-door/', '0.5'], ['/about/', '0.4'], ['/privacy/', '0.2'],
    ...(SHOW_FINANCING ? ([['/financing/', '0.6']] as [string, string][]) : []),
    ...units.map((v) => [v.path, '0.8'] as [string, string]),
  ];
  const body = pages
    .map(([p, pr]) => `<url><loc>${SITE.url}${p}</loc><lastmod>${today}</lastmod><priority>${pr}</priority></url>`)
    .join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};

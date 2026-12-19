// The ONLY sitemap (no @astrojs/sitemap). Canonical URLs only; Active units only.
import { activeUnits } from '../data/inventory';
import { SHOW_FINANCING, SITE } from '../config/site';

export const GET = async () => {
  const units = await activeUnits();
  const today = new Date().toISOString().slice(0, 10);
  const pages: [string, string][] = [
    ['/', '1.0'], ['/inventory/', '0.9'], ['/cargo-vans/', '0.8'], ['/utility-trucks/', '0.8'], ['/under-15k/', '0.8'],
    ['/cars-suvs/', '0.6'], ['/sell/', '0.6'], ['/about/', '0.4'],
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

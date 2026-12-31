// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import stockRedirects from './scripts/stock-redirects.mjs';

// Barlow fonts are bundled locally (OFL, src/assets/fonts) so builds never depend on a font CDN.
const face = (/** @type {string} */ file, /** @type {number} */ weight) => ({
  weight,
  style: 'normal',
  src: [`./src/assets/fonts/${file}`],
});

export default defineConfig({
  site: 'https://fleetwaytampabay.com',
  output: 'static',
  integrations: [stockRedirects()],
  trailingSlash: 'always',
  build: { format: 'directory' },
  fonts: [
    {
      name: 'Barlow Condensed',
      cssVariable: '--font-barlow-condensed',
      provider: fontProviders.local(),
      options: {
        variants: [600, 700, 800].map((w) => face(`barlow-condensed-latin-${w}-normal.woff2`, w)),
      },
      fallbacks: ['Arial Narrow', 'Impact', 'sans-serif'],
    },
    {
      name: 'Barlow',
      cssVariable: '--font-barlow',
      provider: fontProviders.local(),
      options: {
        variants: [400, 500, 600, 700].map((w) => face(`barlow-latin-${w}-normal.woff2`, w)),
      },
      fallbacks: ['system-ui', 'Arial', 'sans-serif'],
    },
  ],
});

// Appends /stock/<stock number> short links to dist/_redirects (Make's lead emails use them).
// Built from the vehicle pages this build actually produced, so it follows the live inventory.
// 302 because a truck's page changes or goes away. Anything else under /stock/ goes to /inventory/.
import { appendFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export default function stockRedirects() {
  return {
    name: 'stock-redirects',
    hooks: {
      'astro:build:done': ({ dir, pages, logger }) => {
        const rules = [];
        for (const { pathname } of pages) {
          const m = /^inventory\/[^/]*-([a-z0-9]+)\/$/.exec(pathname);
          if (m) rules.push(`/stock/${m[1]} /${pathname} 302`, `/stock/${m[1]}/ /${pathname} 302`);
        }
        const fallback = ['/stock /inventory/ 302', '/stock/* /inventory/ 302'];
        appendFileSync(fileURLToPath(new URL('_redirects', dir)), ['', '# /stock/<number> short links', ...rules, ...fallback, ''].join('\n'));
        logger.info(`${rules.length / 2} stock short links`);
      },
    },
  };
}

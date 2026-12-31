# Fleet Way / Autos By Tom — design.md

## Brand
- Co-branded: **FLEET WAY** + **AUTOS BY TOM** (same team, inventory, phone). Logo halves: "Way" and "ByTom" in yellow.
- Positioning: straightforward used work trucks, cargo vans, utility vehicles for contractors, tradesmen and small fleets in Pinellas County / Tampa Bay. No fluff, no games, prices posted upfront.
- Main location: 10998 Seminole Blvd, Largo, FL. Phone / text: 727-591-4300. Domain: https://fleetwaytampabay.com
- Second lot "Ulmerton": 9470 Ulmerton Rd, Largo, FL 33771 (`ULMERTON_ADDRESS` in `src/config/site.ts`). Seminole ZIP 33778.

## Color tokens (exact)
Light (default):
| token | value | use |
|---|---|---|
| `--accent-yellow` | `#f2a900` | primary buttons, logo halves, posted prices, header strip |
| `--accent-yellow-hover` | `#c88a00` | hover |
| `--steel` | `#232a35` | header, dark bands, "How it works" |
| `--ink` | `#14181f` | text |
| `--paper` | `#f4f2ed` | page background |
| `--card` | `#ffffff` | cards |
| `--line` | `#d9d5cb` | borders |
| `--muted` | `#5b6370` | secondary text |

Dark overrides (yellow and steel unchanged): bg `--paper #12151a`, `--card #1b2028`, border `--line #2c343f`, text `--ink #f1efe9`, `--muted #9aa3b0`.

## Typography
- Headings: **Barlow Condensed** (bold/semibold, uppercase for section kickers).
- Body / UI: **Barlow**.
- Loaded via Astro's Fonts API; CSS falls back to `system-ui` / `Arial Narrow`.

## Layout rules
- Mobile-first. Tap-to-call (`tel:+17275914300`) and text-first (`sms:`) CTA above the fold on every page.
- Commercial inventory leads nav and homepage. `Cars & SUVs` (never "Retail") comes after the truck and van categories, just before Under $10K.
- Desktop header: utility links beside the logo, category row beneath. Desktop hero: text column left, full 4:3 photo right. Homepage hero is `--hero` slate (#2b3441), identical in light and dark mode: headline, one short line, search (desktop also Call / Text us; phones rely on the sticky bar).
- A light band ("How it works", class `.lightband`) sits above Come see us on category pages, /inventory and VDPs, and stays light in dark mode. The "Ask about this unit" lead form (`AskForm.astro`) is under the price/Carfax/call card in the VDP right column on desktop, and above "More like this" on phones. No copy offering to go find a buyer a vehicle (owner request).
- Accessibility target WCAG 2.2 AA: tap targets at least 24px; anything that auto-moves has a visible pause control; yellow text only on dark surfaces.
- Every vehicle card shows: price, mileage, body/trim config, public lot badge, Stock #. "+$489 doc fee, plus tax/tag/title" shown beside posted prices.
- No fake stock photos. Missing photos -> branded steel/yellow panel: "Photos coming soon — text 727-591-4300 for a walkaround video".
- Sold units: soft-sold state ("Sold — see similar work trucks on the lot"), never a hard 404.
- Never render empty pills, `null`, `undefined`, `N/A`, or internal lot names (e.g. "Doug").
- Light default; dark via `prefers-color-scheme`. Minimal client JS.

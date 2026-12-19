// Central site configuration. No secrets here.
export const SITE = {
  name: 'Fleet Way',
  altName: 'Autos By Tom',
  legalLine: 'Fleet Way / Autos By Tom',
  url: 'https://fleetwaytampabay.com',
  phone: '727-519-5955',
  phoneTel: '+17275195955',
  mainAddress: { street: '10998 Seminole Blvd', city: 'Largo', state: 'FL' },
  tagline:
    'Straightforward used work trucks, cargo vans, and utility vehicles for contractors, tradesmen, and small fleets in Pinellas County and Tampa Bay. Prices posted upfront.',
} as const;

/** Doc fee added to Price to get All-In Price. */
export const DOC_FEE = 489;
export const FEE_NOTE = '+$489 doc fee, plus tax/tag/title';

/** Financing UI shows only when this is true AND vehicle.financeable === true. */
export const SHOW_FINANCING = true;

/** Ulmerton street address is NOT confirmed. Leave undefined until the owner provides it. */
export const ULMERTON_ADDRESS: string | undefined = undefined;

export const LOT_FALLBACK_LABEL = 'Largo, FL — text to confirm lot location';

export const IS_STAGING = (process.env.SITE_ENV ?? '').toLowerCase() === 'staging';

export const smsHref = (body?: string) =>
  `sms:${SITE.phoneTel}${body ? `?&body=${encodeURIComponent(body)}` : ''}`;
export const telHref = `tel:${SITE.phoneTel}`;

export type CategoryKey = 'cargo-vans' | 'utility-trucks' | 'under-15k';
export const CATEGORIES: { key: CategoryKey; path: string; label: string; blurb: string }[] = [
  { key: 'cargo-vans', path: '/cargo-vans/', label: 'Cargo Vans', blurb: 'Express, Transit, Econoline and more — priced upfront.' },
  { key: 'utility-trucks', path: '/utility-trucks/', label: 'Utility & Bucket Trucks', blurb: 'Bucket trucks, service bodies, flatbeds and stake beds.' },
  { key: 'under-15k', path: '/under-15k/', label: 'Under $15K', blurb: 'Work-ready trucks and vans at $15,000 or less.' },
];
export const UNDER_15K_LIMIT = 15000;

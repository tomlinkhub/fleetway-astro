// Central site configuration. No secrets here.
export const SITE = {
  name: 'Fleet Way',
  altName: 'Autos By Tom',
  legalLine: 'Fleet Way / Autos By Tom',
  url: 'https://fleetwaytampabay.com',
  phone: '727-591-4300',
  phoneTel: '+17275914300',
  mainAddress: { street: '10998 Seminole Blvd', city: 'Largo', state: 'FL', zip: '33778' },
  tagline:
    'Straightforward used work trucks, cargo vans, and utility vehicles for contractors, tradesmen, and small fleets in Pinellas County and Tampa Bay. Prices posted upfront.',
} as const;

/** Doc fee added to Price to get All-In Price. */
export const DOC_FEE = 489;
export const FEE_NOTE = '+$489 doc fee, plus tax/tag/title';

/** Financing UI shows only when this is true AND vehicle.financeable === true. */
export const SHOW_FINANCING = true;

/** Ulmerton lot address, confirmed by the owner. */
export const ULMERTON_ADDRESS: string | undefined = '9470 Ulmerton Rd, Largo, FL 33771';

export const LOT_FALLBACK_LABEL = 'Largo, FL — text to confirm lot location';

export const IS_STAGING = (process.env.SITE_ENV ?? '').toLowerCase() === 'staging';

export const smsHref = (body?: string) =>
  `sms:${SITE.phoneTel}${body ? `?&body=${encodeURIComponent(body)}` : ''}`;
/** Prefilled vehicle text and form message. Keep "Stock #<number>" exactly: texts are matched to the truck by it. */
export const askMessage = (v: { name: string; stock: string; status?: string }) =>
  v.status === 'Coming Soon'
    ? `Hi, I saw the ${v.name} (Stock #${v.stock}) coming soon on the Fleet Way website. When will it be ready to see?`
    : `Hi, I saw the ${v.name} (Stock #${v.stock}) on the Fleet Way website. Is it still available?`;

export const telHref = `tel:${SITE.phoneTel}`;

export type CategoryKey =
  | 'cargo-vans' | 'passenger-vans' | 'bucket-trucks' | 'work-trucks' | 'small-trucks' | 'cars-suvs' | 'under-10k';

export interface Category {
  key: CategoryKey;
  path: string;
  /** Homepage tile label. */
  label: string;
  /** Shorter header/footer menu label. */
  nav: string;
  h1: string;
  title: string;
  intro: string;
  description: string;
}

/** Shop categories, in menu order. /cars-suvs has its own page; the rest render through src/pages/[category].astro. */
export const CATEGORIES: Category[] = [
  { key: 'cargo-vans', path: '/cargo-vans/', label: 'Cargo Vans', nav: 'Cargo Vans', h1: 'Cargo vans',
    title: 'Cargo Vans for Sale in Largo, FL | Fleet Way',
    intro: 'Used cargo vans — Chevy Express, Ford Transit, Econoline and more — with prices posted upfront. Pinellas County and Tampa Bay.',
    description: 'Used cargo vans for sale in Largo, FL: Express, Transit, Econoline and more with posted prices. Call or text 727-591-4300.' },
  { key: 'passenger-vans', path: '/passenger-vans/', label: 'Passenger Vans', nav: 'Passenger Vans', h1: 'Passenger vans',
    title: 'Passenger Vans for Sale in Largo, FL | Fleet Way',
    intro: 'Used passenger vans for crews, churches and shuttle work, with prices posted upfront.',
    description: 'Used passenger vans for sale in Largo, FL for crews, churches and shuttle work, with posted prices. Call or text 727-591-4300.' },
  { key: 'bucket-trucks', path: '/bucket-trucks/', label: 'Bucket Trucks', nav: 'Bucket Trucks', h1: 'Bucket trucks',
    title: 'Bucket Trucks for Sale in Largo, FL | Fleet Way',
    intro: 'Used bucket trucks for tree, sign, lighting and utility work, with prices posted upfront.',
    description: 'Used bucket trucks for sale in Largo, FL for tree, sign, lighting and utility crews, with posted prices. Call or text 727-591-4300.' },
  { key: 'work-trucks', path: '/work-trucks/', label: 'Work Trucks & Service Bodies', nav: 'Work & Service Trucks', h1: 'Work trucks & service bodies',
    title: 'Work Trucks & Service Body Trucks in Largo, FL | Fleet Way',
    intro: 'Full-size pickups, duallys, utility and service bodies, flatbeds and stake beds.',
    description: 'Used work trucks in Largo, FL: full-size pickups, duallys, service bodies, flatbeds and stake beds with posted prices. Call or text 727-591-4300.' },
  { key: 'small-trucks', path: '/small-trucks/', label: 'Small Trucks', nav: 'Small Trucks', h1: 'Small trucks',
    title: 'Small Pickup Trucks for Sale in Largo, FL | Fleet Way',
    intro: 'Rangers, Colorados, Frontiers, Dakotas and other small pickups, with prices posted upfront.',
    description: 'Used small pickup trucks in Largo, FL: Ranger, Colorado, Frontier, Dakota and more with posted prices. Call or text 727-591-4300.' },
  { key: 'cars-suvs', path: '/cars-suvs/', label: 'Cars & SUVs', nav: 'Cars & SUVs', h1: 'Cars & SUVs',
    title: 'Cars & SUVs for Sale in Largo, FL | Autos By Tom',
    intro: 'Clean sedans, crossovers, and SUVs on our Largo lot—also part of the Autos By Tom inventory.',
    description: 'Used cars, crossovers and SUVs for sale in Largo, FL from Autos By Tom, with prices posted upfront. Call or text 727-591-4300.' },
  { key: 'under-10k', path: '/under-10k/', label: 'Under $10K', nav: 'Under $10K', h1: 'Work trucks & vans under $10K',
    title: 'Work Trucks & Vans Under $10,000 in Largo, FL | Fleet Way',
    intro: 'Commercial trucks and vans priced under $10,000. Posted price, no games.',
    description: 'Used work trucks and vans under $10,000 in Largo, FL. Prices posted upfront (+$489 doc fee, plus tax/tag/title). Call or text 727-591-4300.' },
];
export const UNDER_10K_LIMIT = 10000;

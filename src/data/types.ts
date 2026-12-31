export type Segment = 'commercial' | 'cars-suvs';
export type CommercialCategory = 'cargo-vans' | 'passenger-vans' | 'bucket-trucks' | 'work-trucks' | 'small-trucks' | null;
export type LotKey = 'seminole' | 'ulmerton' | 'unknown';

export interface Lot {
  key: LotKey;
  /** Short badge text, safe for public display. */
  badge: string;
  /** Longer public location line. */
  label: string;
  address?: string;
}

export interface Vehicle {
  stock: string;
  status: 'Active' | 'Sold' | 'Coming Soon';
  vin: string;
  year: number;
  make: string;
  model: string;
  trim: string;
  name: string; // "2012 Ford F450 Super Duty"
  shortName: string;
  vehicleType: string;
  bodyLabel: string;
  segment: Segment;
  category: CommercialCategory;
  mileage: number | null;
  price: number | null;
  color: string;
  interiorColor: string;
  drive: string;
  engine: string;
  cylinders: string;
  fuel: string;
  transmission: string;
  gvw: number | null;
  condition: string;
  cleanTitle: boolean;
  financeable: boolean;
  titleState: string;
  carfaxBadges: string[];
  carfaxSummary: string;
  websiteDescription: string;
  fbDescription: string;
  hasVideo: boolean;
  lot: Lot;
  slug: string;
  path: string; // /inventory/<slug>/
  legacyPath: string | null; // /trucks/<old slug> (from Sitemap URL), for redirects only
  photos: Photo[];
}

/** Optimised WebP variants: card (~480w) for grids/thumbs, large (~1200w) for VDP hero, JSON-LD and feed. */
export interface Photo { card: string; large: string }

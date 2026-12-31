import { SITE } from '../config/site.ts';
import type { Vehicle } from '../data/types.ts';
import { getDescription } from './description.ts';
import { schemaPrice } from './pricing.ts';
import { abs } from './seo.ts';

export const DEALER_ID = `${SITE.url}/#dealer`;

/** Seminole is the main address; Ulmerton (owner-confirmed) is listed as a second Place. */
export function dealerNode() {
  return {
    '@type': 'AutoDealer',
    '@id': DEALER_ID,
    name: `${SITE.name} / ${SITE.altName}`,
    alternateName: [SITE.name, SITE.altName],
    url: SITE.url,
    telephone: `+1-${SITE.phone}`,
    description: SITE.tagline,
    areaServed: ['Pinellas County, FL', 'Tampa Bay, FL'],
    address: {
      '@type': 'PostalAddress',
      streetAddress: SITE.mainAddress.street,
      addressLocality: SITE.mainAddress.city,
      addressRegion: SITE.mainAddress.state,
      postalCode: SITE.mainAddress.zip,
      addressCountry: 'US',
    },
    location: [
      { '@type': 'Place', name: 'Ulmerton lot', address: { '@type': 'PostalAddress', streetAddress: '9470 Ulmerton Rd', addressLocality: 'Largo', addressRegion: 'FL', postalCode: '33771', addressCountry: 'US' } },
    ],
  };
}

export const siteGraph = () => ({ '@context': 'https://schema.org', '@graph': [dealerNode()] });

/** One connected @graph: AutoDealer <- Offer.seller (via @id) <- Product/Car.offers (via @id). */
export function vehicleGraph(v: Vehicle) {
  const url = abs(v.path);
  const offerId = `${url}#offer`;
  const vehicleId = `${url}#vehicle`;
  const price = schemaPrice(v);
  const car: Record<string, unknown> = {
    '@type': ['Product', 'Car'],
    '@id': vehicleId,
    name: v.name,
    sku: v.stock,
    mpn: v.stock,
    url,
    description: getDescription(v).meta,
    brand: { '@type': 'Brand', name: v.make },
    model: v.model,
    vehicleModelDate: String(v.year),
    itemCondition: 'https://schema.org/UsedCondition',
  };
  if (v.vin) car.vehicleIdentificationNumber = v.vin;
  if (v.mileage != null) car.mileageFromOdometer = { '@type': 'QuantitativeValue', value: Math.round(v.mileage), unitCode: 'SMI' };
  if (v.color) car.color = v.color;
  if (v.fuel) car.fuelType = v.fuel;
  if (v.transmission) car.vehicleTransmission = v.transmission;
  if (v.drive) car.driveWheelConfiguration = v.drive;
  if (v.bodyLabel) car.bodyType = v.bodyLabel;
  if (v.photos.length) car.image = v.photos.map((p) => abs(p.large));
  const graph: Record<string, unknown>[] = [dealerNode(), car];
  if (v.status === 'Active' && price) {
    car.offers = { '@id': offerId };
    graph.push({
      '@type': 'Offer',
      '@id': offerId,
      url,
      price,
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/UsedCondition',
      seller: { '@id': DEALER_ID },
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

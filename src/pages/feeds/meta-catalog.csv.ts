// Meta (Facebook) vehicle catalog feed, generated from the same inventory + pricing helpers.
// DO NOT attach Meta Commerce Manager to this feed until Phase 2 photo URLs are live.
import { activeUnits } from '../../data/inventory';
import { SITE } from '../../config/site';
import { getDescription } from '../../lib/description';
import { feedPrice } from '../../lib/pricing';
import { abs } from '../../lib/seo';

const COLS = ['vehicle_id', 'title', 'description', 'url', 'make', 'model', 'year', 'mileage.value', 'mileage.unit', 'image[0].url', 'price', 'state_of_vehicle', 'body_style', 'vin', 'exterior_color', 'transmission', 'fuel_type', 'address', 'availability', 'dealer_name', 'dealer_phone'];
const esc = (s: unknown) => {
  const t = String(s ?? '');
  return /[",\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
};
export const GET = async () => {
  const units = await activeUnits();
  const rows = units.map((v) => {
    const desc = getDescription(v);
    return [
      v.stock, v.name, `${desc.text.replace(/\s+/g, ' ').slice(0, 4900)}${v.price != null ? ' (+$489 doc fee, plus tax/tag/title)' : ''}`, abs(v.path), v.make, v.model, v.year,
      v.mileage ?? '', 'MI', v.photos[0] ? abs(v.photos[0].large) : '', feedPrice(v), 'Used', v.bodyLabel, v.vin, v.color, v.transmission, v.fuel,
      JSON.stringify({ addr1: SITE.mainAddress.street, city: SITE.mainAddress.city, region: 'Florida', postal_code: SITE.mainAddress.zip, country: 'US' }),
      'available', `${SITE.name} / ${SITE.altName}`, SITE.phone,
    ].map(esc).join(',');
  });
  return new Response([COLS.join(','), ...rows].join('\n') + '\n', { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
};

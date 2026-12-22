// Runs BEFORE `astro build`: loads inventory once so Airtable photos are downloaded/resized into
// public/vehicle-photos/. Astro copies public/ into dist/ early in the build, so photos fetched
// during the build itself would never be deployed. The in-build load then hits this cache.
import { getInventory } from '../src/data/inventory.ts';
const inv = await getInventory();
console.log(`[fleetway] prefetch-photos: source=${inv.source}, ${inv.all.filter((v) => v.photos.length).length} units with photos`);

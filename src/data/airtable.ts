import { env } from '../lib/env.ts';

export const airtableConfigured = () =>
  Boolean(env('AIRTABLE_API_KEY') && env('AIRTABLE_BASE_ID') && env('AIRTABLE_TABLE_NAME'));

/** Build-time pull of the Inventory & Recon table (Active + Sold). Credentials come from env only. */
export async function loadAirtable(): Promise<Record<string, unknown>[]> {
  const key = env('AIRTABLE_API_KEY');
  const base = env('AIRTABLE_BASE_ID');
  const table = env('AIRTABLE_TABLE_NAME');
  const out: Record<string, unknown>[] = [];
  let offset: string | undefined;
  do {
    const url = new URL(`https://api.airtable.com/v0/${encodeURIComponent(base)}/${encodeURIComponent(table)}`);
    url.searchParams.set('pageSize', '100');
    url.searchParams.set('filterByFormula', "OR({Stock Status}='Active',{Stock Status}='Sold',{Stock Status}='Coming Soon')");
    if (offset) url.searchParams.set('offset', offset);
    const res = await fetch(url, { headers: { Authorization: `Bearer ${key}` } });
    if (!res.ok) throw new Error(`Airtable request failed: HTTP ${res.status}`); // never echo the key/url
    const json = (await res.json()) as { records: { fields: Record<string, unknown> }[]; offset?: string };
    for (const rec of json.records) out.push(rec.fields); // includes `Photos` attachment objects
    offset = json.offset;
  } while (offset);
  return out;
}

// Vercel serverless function — returns burn ban data
// Currently returns mock data. Real data integration goes here.
// Cache-Control: 24hr so Vercel edge caches it between cron refreshes.

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate');

  try {
    const data = await fetchRestrictions();
    res.status(200).json(data);
  } catch (err) {
    console.error('Restrictions fetch failed:', err);
    res.status(500).json({ error: 'Failed to fetch restrictions', features: [] });
  }
}

async function fetchRestrictions() {
  // ── MOCK DATA (replace with real source once confirmed) ──────────────
  // Shape: { lastUpdated: ISO string, features: Feature[] }
  // Each feature: { id, name, state, stage: 1|2, type: 'National Forest'|'County'|'State', geometry: null }
  // geometry will be GeoJSON polygon when real data is wired in

  return {
    lastUpdated: new Date().toISOString(),
    source: 'mock',
    features: MOCK_BANS,
  };
}

// Representative mock data covering realistic Stage 1 + Stage 2 scenarios
// Coordinates are approximate centroids — will be replaced with real polygons
const MOCK_BANS = [
  { id: 'co-pike',     name: 'Pike National Forest',        state: 'CO', stage: 2, type: 'National Forest', lat: 38.9,  lng: -105.5 },
  { id: 'co-arapaho',  name: 'Arapaho National Forest',     state: 'CO', stage: 1, type: 'National Forest', lat: 39.8,  lng: -105.8 },
  { id: 'co-boulder',  name: 'Boulder County',              state: 'CO', stage: 2, type: 'County',          lat: 40.01, lng: -105.27 },
  { id: 'ut-wasatch',  name: 'Wasatch-Cache National Forest',state: 'UT', stage: 2, type: 'National Forest', lat: 40.6,  lng: -111.5 },
  { id: 'ut-bryce',    name: 'Dixie National Forest',       state: 'UT', stage: 1, type: 'National Forest', lat: 37.8,  lng: -112.1 },
  { id: 'mt-gallatin', name: 'Gallatin National Forest',    state: 'MT', stage: 2, type: 'National Forest', lat: 45.4,  lng: -110.9 },
  { id: 'mt-lewis',    name: 'Lewis and Clark National Forest', state: 'MT', stage: 1, type: 'National Forest', lat: 47.0, lng: -110.3 },
  { id: 'id-boise',    name: 'Boise National Forest',       state: 'ID', stage: 2, type: 'National Forest', lat: 44.2,  lng: -115.7 },
  { id: 'or-deschutes',name: 'Deschutes National Forest',   state: 'OR', stage: 1, type: 'National Forest', lat: 43.9,  lng: -121.6 },
  { id: 'wa-okanogan', name: 'Okanogan-Wenatchee Nat. Forest',state: 'WA', stage: 2, type: 'National Forest', lat: 48.3, lng: -120.2 },
  { id: 'az-coconino', name: 'Coconino National Forest',    state: 'AZ', stage: 2, type: 'National Forest', lat: 35.2,  lng: -111.7 },
  { id: 'az-prescott', name: 'Prescott National Forest',    state: 'AZ', stage: 1, type: 'National Forest', lat: 34.5,  lng: -112.5 },
  { id: 'nm-santa-fe', name: 'Santa Fe National Forest',    state: 'NM', stage: 2, type: 'National Forest', lat: 35.8,  lng: -106.2 },
  { id: 'wy-bridger',  name: 'Bridger-Teton National Forest',state: 'WY', stage: 1, type: 'National Forest', lat: 43.3,  lng: -110.2 },
  { id: 'ca-sierra',   name: 'Sierra National Forest',      state: 'CA', stage: 2, type: 'National Forest', lat: 37.2,  lng: -119.2 },
  { id: 'ca-angeles',  name: 'Angeles National Forest',     state: 'CA', stage: 2, type: 'National Forest', lat: 34.3,  lng: -118.0 },
  { id: 'tx-hill',     name: 'Hill Country (Kerr County)',  state: 'TX', stage: 1, type: 'County',          lat: 30.0,  lng: -99.3  },
  { id: 'sd-black',    name: 'Black Hills National Forest', state: 'SD', stage: 1, type: 'National Forest', lat: 44.0,  lng: -103.7 },
  // Stage 3 examples
  { id: 'co-jefferson', name: 'Jefferson County',           state: 'CO', stage: 3, type: 'County',          lat: 39.6,  lng: -105.1 },
  { id: 'co-douglas',   name: 'Douglas County',             state: 'CO', stage: 3, type: 'County',          lat: 39.3,  lng: -104.9 },
  { id: 'az-tonto',     name: 'Tonto National Forest',      state: 'AZ', stage: 3, type: 'National Forest', lat: 33.8,  lng: -111.0 },
  { id: 'nm-lincoln',   name: 'Lincoln National Forest',    state: 'NM', stage: 3, type: 'National Forest', lat: 32.9,  lng: -105.6 },
];

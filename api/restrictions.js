// Vercel serverless function — returns burn ban data from NWS fire weather alerts
// Red Flag Warning → Stage 2 (all fires banned)
// Fire Weather Watch → Stage 1 (open fires restricted)
// Cache-Control: 24hr so Vercel edge caches between cron refreshes.

const NWS_BASE = 'https://api.weather.gov';
const NWS_HEADERS = {
  'User-Agent': 'HowlBurnBanMap/1.0 (contact@howlcampfires.com)',
  Accept: 'application/geo+json',
};

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate');

  try {
    const data = await fetchRestrictions();
    res.status(200).json(data);
  } catch (err) {
    console.error('Restrictions fetch failed:', err);
    // Fall back to empty so the map still loads
    res.status(200).json({ error: err.message, lastUpdated: new Date().toISOString(), source: 'error', features: [] });
  }
}

async function fetchRestrictions() {
  // Fetch both alert types in parallel
  const [warningsRes, watchesRes] = await Promise.all([
    fetch(`${NWS_BASE}/alerts/active?event=Red+Flag+Warning&status=actual`, { headers: NWS_HEADERS }),
    fetch(`${NWS_BASE}/alerts/active?event=Fire+Weather+Watch&status=actual`, { headers: NWS_HEADERS }),
  ]);

  const [warnings, watches] = await Promise.all([
    warningsRes.json(),
    watchesRes.json(),
  ]);

  // Build a map of zoneId → stage (Stage 2 wins if a zone has both)
  const zoneStageMap = new Map(); // zoneId (e.g. "COZ089") → stage number

  for (const alert of watches.features || []) {
    const zones = extractZoneIds(alert);
    for (const zoneId of zones) {
      if (!zoneStageMap.has(zoneId)) zoneStageMap.set(zoneId, 1);
    }
  }

  for (const alert of warnings.features || []) {
    const zones = extractZoneIds(alert);
    for (const zoneId of zones) {
      zoneStageMap.set(zoneId, 2); // Stage 2 overwrites Stage 1
    }
  }

  if (zoneStageMap.size === 0) {
    return { lastUpdated: new Date().toISOString(), source: 'nws', features: [] };
  }

  // Fetch zone geometries in parallel (batched to avoid overwhelming NWS)
  const zoneIds = [...zoneStageMap.keys()];
  const BATCH_SIZE = 20;
  const features = [];

  for (let i = 0; i < zoneIds.length; i += BATCH_SIZE) {
    const batch = zoneIds.slice(i, i + BATCH_SIZE);
    const results = await Promise.all(
      batch.map(zoneId => fetchZoneFeature(zoneId, zoneStageMap.get(zoneId)))
    );
    for (const f of results) {
      if (f) features.push(f);
    }
  }

  return {
    lastUpdated: new Date().toISOString(),
    source: 'nws',
    features,
  };
}

function extractZoneIds(alert) {
  const ids = new Set();

  // From affectedZones URLs: "https://api.weather.gov/zones/fire/COZ089"
  for (const url of alert.properties?.affectedZones || []) {
    const match = url.match(/\/zones\/fire\/([A-Z]{2}Z\d+)$/);
    if (match) ids.add(match[1]);
  }

  // Fallback: from geocode.UGC array
  for (const code of alert.properties?.geocode?.UGC || []) {
    if (/^[A-Z]{2}Z\d+$/.test(code)) ids.add(code);
  }

  return ids;
}

async function fetchZoneFeature(zoneId, stage) {
  try {
    const res = await fetch(`${NWS_BASE}/zones/fire/${zoneId}`, { headers: NWS_HEADERS });
    if (!res.ok) return null;

    const data = await res.json();
    const props = data.properties || {};
    const coords = data.geometry?.coordinates?.[0];

    // Compute centroid from polygon ring
    let lat, lng;
    if (coords && coords.length > 0) {
      const flat = coords.flat(1);
      lng = flat.reduce((s, c) => s + c[0], 0) / flat.length;
      lat = flat.reduce((s, c) => s + c[1], 0) / flat.length;
    } else {
      return null; // No geometry — skip
    }

    const state = props.state || zoneId.slice(0, 2);
    const name = props.name || zoneId;

    return {
      id: zoneId,
      name,
      state,
      stage,
      type: 'Fire Weather Zone',
      lat,
      lng,
    };
  } catch {
    return null;
  }
}

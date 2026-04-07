// Vercel serverless function — returns burn ban data from NWS fire weather alerts
// Red Flag Warning → Stage 2 (all fires banned)
// Fire Weather Watch → Stage 1 (open fires restricted)
// Cache-Control: 24hr so Vercel edge caches between cron refreshes.

const NWS_BASE = 'https://api.weather.gov';
const NWS_HEADERS = {
  'User-Agent': 'HowlBurnBanMap/1.0 (contact@howlcampfires.com)',
  Accept: 'application/geo+json',
};
const ZONE_TIMEOUT_MS = 4000;  // per-zone fetch timeout
const MAX_ZONES = 60;          // cap to stay well within function timeout

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=21600, stale-while-revalidate=86400');

  try {
    const data = await fetchRestrictions();
    res.status(200).json(data);
  } catch (err) {
    console.error('Restrictions fetch failed:', err);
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

  // Build map of zoneId → stage (Stage 2 wins)
  const zoneStageMap = new Map();

  for (const alert of watches.features || []) {
    for (const zoneId of extractZoneIds(alert)) {
      if (!zoneStageMap.has(zoneId)) zoneStageMap.set(zoneId, 1);
    }
  }
  for (const alert of warnings.features || []) {
    for (const zoneId of extractZoneIds(alert)) {
      zoneStageMap.set(zoneId, 2); // Stage 2 overwrites Stage 1
    }
  }

  if (zoneStageMap.size === 0) {
    return { lastUpdated: new Date().toISOString(), source: 'nws', features: [] };
  }

  // Cap zone count and fetch ALL in parallel (fastest approach)
  const zoneIds = [...zoneStageMap.keys()].slice(0, MAX_ZONES);
  const features = await Promise.all(
    zoneIds.map(zoneId => fetchZoneFeature(zoneId, zoneStageMap.get(zoneId)))
  );

  return {
    lastUpdated: new Date().toISOString(),
    source: 'nws',
    features: features.filter(Boolean),
  };
}

function extractZoneIds(alert) {
  const ids = new Set();
  for (const url of alert.properties?.affectedZones || []) {
    const match = url.match(/\/zones\/fire\/([A-Z]{2}Z\d+)$/);
    if (match) ids.add(match[1]);
  }
  for (const code of alert.properties?.geocode?.UGC || []) {
    if (/^[A-Z]{2}Z\d+$/.test(code)) ids.add(code);
  }
  return ids;
}

async function fetchZoneFeature(zoneId, stage) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ZONE_TIMEOUT_MS);

    const res = await fetch(`${NWS_BASE}/zones/fire/${zoneId}`, {
      headers: NWS_HEADERS,
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) return null;

    const data = await res.json();
    const props = data.properties || {};
    const coords = data.geometry?.coordinates?.[0];

    if (!coords || coords.length === 0) return null;

    // Flatten multi-ring polygons and compute centroid
    const flat = Array.isArray(coords[0][0]) ? coords.flat(1) : coords;
    const lat = flat.reduce((s, c) => s + c[1], 0) / flat.length;
    const lng = flat.reduce((s, c) => s + c[0], 0) / flat.length;

    return {
      id: zoneId,
      name: props.name || zoneId,
      state: props.state || zoneId.slice(0, 2),
      stage,
      type: 'Fire Weather Zone',
      lat,
      lng,
    };
  } catch {
    return null; // timeout or fetch error — skip this zone
  }
}

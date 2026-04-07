// Called daily by Vercel Cron (see vercel.json) to warm the restrictions cache.

export default async function handler(req, res) {
  if (req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    // Hit the restrictions endpoint so it re-fetches NWS data and warms the edge cache
    const base = process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : 'http://localhost:3000';

    const r = await fetch(`${base}/api/restrictions`, {
      headers: { 'Cache-Control': 'no-cache' },
    });

    const data = await r.json();
    res.status(200).json({
      ok: true,
      refreshed: new Date().toISOString(),
      featureCount: data.features?.length ?? 0,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

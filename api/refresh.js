// Called daily by Vercel Cron (see vercel.json)
// Will trigger re-fetch and cache-bust when real data source is wired in

export default async function handler(req, res) {
  // Verify this is a cron call (Vercel sets this header)
  if (req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  // For now just acknowledge — cache-bust logic goes here once data is live
  res.status(200).json({ ok: true, refreshed: new Date().toISOString() });
}

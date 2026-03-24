export default async function handler(req, res) {
  const { path } = req.query;
  const yahooPath = Array.isArray(path) ? path.join('/') : path;

  // Forward query params (except 'path' which is the catch-all)
  const params = new URLSearchParams(req.query);
  params.delete('path');
  const qs = params.toString();

  const url = `https://query2.finance.yahoo.com/${yahooPath}${qs ? `?${qs}` : ''}`;

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
      },
    });

    const data = await response.text();

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
    res.setHeader('Content-Type', response.headers.get('content-type') || 'application/json');
    res.status(response.status).send(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

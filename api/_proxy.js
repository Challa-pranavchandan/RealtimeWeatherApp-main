/**
 * Shared Vercel Serverless Function proxy for OpenWeatherMap endpoints.
 * Injects OPENWEATHER_API_KEY from environment variables server-side.
 */
export async function proxyToOpenWeather(req, res, upstreamBase) {
  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: 'OPENWEATHER_API_KEY is not configured' });
    return;
  }

  const reqUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const upstreamUrl = new URL(upstreamBase);

  for (const [key, value] of reqUrl.searchParams.entries()) {
    if (key.toLowerCase() !== 'appid') {
      upstreamUrl.searchParams.append(key, value);
    }
  }
  upstreamUrl.searchParams.set('appid', apiKey);

  try {
    const upstreamRes = await fetch(upstreamUrl);
    const body = await upstreamRes.text();
    res
      .status(upstreamRes.status)
      .setHeader('Content-Type', upstreamRes.headers.get('content-type') || 'application/json')
      .send(body);
  } catch {
    res.status(502).json({ error: 'Upstream weather request failed' });
  }
}

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 8000;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

const API_ROUTES = {
  '/api/weather': 'https://api.openweathermap.org/data/2.5/weather',
  '/api/forecast': 'https://api.openweathermap.org/data/2.5/forecast',
  '/api/air_pollution': 'https://api.openweathermap.org/data/2.5/air_pollution',
  '/api/reverse': 'https://api.openweathermap.org/geo/1.0/reverse',
  '/api/geo': 'https://api.openweathermap.org/geo/1.0/direct',
};

/**
 * Loads key=value pairs from .env into process.env if not already defined.
 */
function loadEnv(envPath) {
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

/**
 * Proxies a request to an allowlisted OpenWeatherMap endpoint with the server-side API key.
 */
async function handleApiProxy(reqUrl, res, apiKey) {
  const upstreamBase = API_ROUTES[reqUrl.pathname];
  if (!upstreamBase) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Unknown API endpoint' }));
    return;
  }

  if (!apiKey) {
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'OPENWEATHER_API_KEY is not configured in .env' }));
    return;
  }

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
    res.writeHead(upstreamRes.status, {
      'Content-Type': upstreamRes.headers.get('content-type') || 'application/json',
    });
    res.end(body);
  } catch (err) {
    res.writeHead(502, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Upstream weather request failed' }));
  }
}

/**
 * Serves static project files while blocking dotfiles (such as .env) and path traversal.
 */
function handleStatic(pathname, res) {
  const relativePath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const segments = relativePath.split('/').filter(Boolean);
  if (segments.some((seg) => seg.startsWith('.'))) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('Forbidden');
    return;
  }

  const filePath = path.resolve(__dirname, relativePath);
  if (!filePath.startsWith(__dirname + path.sep) && filePath !== path.join(__dirname, 'index.html')) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(err.code === 'ENOENT' ? 404 : 500, { 'Content-Type': 'text/plain' });
      res.end(err.code === 'ENOENT' ? 'Not Found' : 'Internal Server Error');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(data);
  });
}

loadEnv(path.join(__dirname, '.env'));

const server = http.createServer((req, res) => {
  const reqUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (reqUrl.pathname.startsWith('/api/')) {
    handleApiProxy(reqUrl, res, process.env.OPENWEATHER_API_KEY);
    return;
  }
  handleStatic(reqUrl.pathname, res);
});

server.listen(PORT, () => {
  console.log(`Weather app running at http://localhost:${PORT}`);
});

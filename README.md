# RealtimeWeatherApp (`weatherio` / `weatherRI`)

A client-side weather dashboard built with vanilla HTML, CSS, and JavaScript (ES modules) that fetches live weather, air quality, and forecast data from the OpenWeatherMap API.

## Features

- **Current Weather**: Displays temperature (`°C`), weather condition description, weather icon, formatted local date, and city/country name (via reverse geocoding).
- **City Search**: Debounced (`500 ms`) live city search powered by the OpenWeatherMap Geocoding API, returning up to 5 matching locations with state and country details.
- **Geolocation & Routing**: Uses the browser's `navigator.geolocation.getCurrentPosition` on `#/current-location`, with automatic fallback to London (`lat=51.5073219`, `lon=-0.1276474`) if location access is unavailable or denied.
- **Today's Highlights**:
  - **Air Quality Index (AQI)**: Displays `PM2.5`, `SO2`, `NO2`, and `O3` concentrations along with a 1–5 AQI badge (`Good` to `Very Poor`) and health advisory tooltip.
  - **Sunrise & Sunset**: Local sunrise and sunset times adjusted by the location's timezone offset.
  - **Atmospheric Metrics**: Humidity (`%`), Pressure (`hPa`), Visibility (`km`), and Feels Like temperature (`°C`).
- **Hourly Forecast ("Today at")**: 3-hour interval cards for the next 8 forecast slots (24 hours), showing temperature with weather icons and wind speed (`km/h`) with rotated direction arrows.
- **5-Day Forecast**: Daily forecast cards sampled every 8th 3-hour entry from the OpenWeatherMap 5-day/3-hour forecast endpoint.
- **404 Error View**: Displays an error state with a button to return to `#/current-location` for unknown hash routes.

## Project Structure

```text
RealtimeWeatherApp-main/
├── .env                     # Local environment variables (OPENWEATHER_API_KEY, gitignored)
├── .env.example             # Example environment variable template
├── .gitignore               # Ignores .env
├── dev-server.js            # Zero-dependency Node.js static server & OpenWeatherMap API proxy
├── index.html               # App shell, header/search UI, dashboard containers, and 404 view
├── favicon.svg              # App favicon
├── README.md                # Project documentation
└── assets/
    ├── css/
    │   └── style.css        # Responsive layout, theme variables, and component styles
    ├── font/                # Material Symbols Rounded icon font
    ├── images/              # Logo, OpenWeather badge, and weather/direction icons
    └── js/
        ├── api.js           # Local /api/* endpoint builders and fetchData helper
        ├── app.js           # Search debouncing, DOM rendering, and updateWeather orchestration
        ├── module.js        # Date/time formatting, m/s to km/h conversion, and AQI text map
        └── route.js         # Hash-based router (#/current-location and #/weather)
```

## How It Works

1. **Startup (`route.js`)**: On `load`, if `window.location.hash` is empty, it sets `#/current-location`; otherwise it runs `checkHash()`.
2. **Location Resolution (`route.js`)**:
   - `#/current-location` calls `navigator.geolocation.getCurrentPosition` and passes `lat` and `lon` to `updateWeather(lat, lon)`.
   - `#/weather?lat=...&lon=...` parses the coordinates from the URL hash and calls `updateWeather(lat, lon)`.
3. **Data Fetching (`api.js`, `app.js`, `dev-server.js`)**: `updateWeather` clears the dashboard, shows the loading overlay, and calls `fetchData()` against local proxy routes (`/api/weather`, `/api/reverse`, `/api/air_pollution`, `/api/forecast`, `/api/geo`). `dev-server.js` reads `OPENWEATHER_API_KEY` from `.env` and forwards requests to OpenWeatherMap without exposing the key to the browser.
4. **Rendering (`app.js` & `module.js`)**: Responses are formatted using timezone-adjusted helpers (`getDate`, `getTime`, `getHours`, `mps_to_kmh`, `aqiText`) and injected into the DOM.

## Running Locally

1. Ensure `.env` exists in the project root (you can copy `.env.example` to `.env`) and set your key:

   ```env
   OPENWEATHER_API_KEY=your_openweathermap_api_key_here
   ```

2. Start the Node.js server (requires Node.js; no `npm install` needed):

   ```bash
   node dev-server.js
   ```

3. Open `http://localhost:8000` in your browser.

## Deploying to Vercel

This project includes Vercel Serverless Functions in `api/` (`weather.js`, `forecast.js`, `air_pollution.js`, `reverse.js`, `geo.js`) so the OpenWeatherMap API key stays server-side in production as well.

1. Push the repository to GitHub/GitLab/Bitbucket or deploy directly with the Vercel CLI (`npx vercel`).
2. In your Vercel project settings, add the environment variable:
   - `OPENWEATHER_API_KEY` = your OpenWeatherMap API key
3. Deploy (no build step or `npm install` required; static files are served from the root and `/api/*` routes map to `api/*.js`).

## CI/CD Pipeline (GitHub Actions)

[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) automatically runs a syntax check and deploys to Vercel whenever code is pushed to `main` (production) or opened in a pull request targeting `main` (preview).

To enable it in your GitHub repository, add these **Repository Secrets** (`Settings → Secrets and variables → Actions`):
- `VERCEL_TOKEN` — Your Vercel personal/team token
- `VERCEL_ORG_ID` — Your Vercel team/org ID (from `.vercel/project.json`)
- `VERCEL_PROJECT_ID` — Your Vercel project ID (from `.vercel/project.json`)

# RealtimeWeatherApp (`weatherio` / `weatherRI`)

A weather dashboard built with vanilla HTML, CSS, and JavaScript (ES modules) that fetches live weather, air quality, and forecast data from the OpenWeatherMap API through a server-side proxy so the API key is never exposed to the browser.

**Live App:** [realtime-weather-app-psi.vercel.app](https://realtime-weather-app-psi.vercel.app)

## Features

- **Current Weather**: Displays temperature (`°C`), weather condition description, weather icon, formatted local date, and city/country name (via reverse geocoding).
- **City Search**: Debounced (`500 ms`) live city search powered by the OpenWeatherMap Geocoding API, returning up to 5 matching locations with state and country details.
- **Geolocation & Routing**: Uses `navigator.geolocation.getCurrentPosition` on `#/current-location`, with automatic fallback to London (`lat=51.5073219`, `lon=-0.1276474`) if location access is unavailable or denied. Clicking the header logo also fetches/refreshes the present location's weather.
- **Today's Highlights**:
  - **Air Quality Index (AQI)**: Displays `PM2.5`, `SO2`, `NO2`, and `O3` concentrations along with a 1–5 AQI badge (`Good` to `Very Poor`) and health advisory tooltip.
  - **Sunrise & Sunset**: Local sunrise and sunset times adjusted by the location's timezone offset.
  - **Atmospheric Metrics**: Humidity (`%`), Pressure (`hPa`), Visibility (`km`), and Feels Like temperature (`°C`).
- **Hourly Forecast ("Today at")**: 3-hour interval cards for the next 8 forecast slots (24 hours), showing temperature with weather icons and wind speed (`km/h`) with rotated direction arrows.
- **5-Day Forecast**: Daily forecast cards sampled every 8th 3-hour entry from the OpenWeatherMap 5-day/3-hour forecast endpoint.
- **Server-Side API Proxy**: Keeps `OPENWEATHER_API_KEY` in `.env` locally (`dev-server.js`) and in Vercel Environment Variables in production (`api/*.js`).
- **404 Error View**: Displays an error state with a button to return to `#/current-location` for unknown hash routes.

## Project Structure

```text
RealtimeWeatherApp-main/
├── .env                     # Local environment variables (OPENWEATHER_API_KEY, gitignored)
├── .env.example             # Example environment variable template
├── .gitignore               # Ignores .env
├── .github/
│   └── workflows/
│       └── deploy.yml       # GitHub Actions CI/CD workflow for Vercel
├── api/                     # Vercel Serverless Functions (OpenWeatherMap proxy)
│   ├── _proxy.js            # Shared proxy helper injecting OPENWEATHER_API_KEY
│   ├── air_pollution.js     # /api/air_pollution
│   ├── forecast.js          # /api/forecast
│   ├── geo.js               # /api/geo
│   ├── reverse.js           # /api/reverse
│   └── weather.js           # /api/weather
├── dev-server.js            # Zero-dependency Node.js local server & API proxy
├── favicon.svg              # App favicon
├── index.html               # App shell, header/search UI, dashboard containers, and 404 view
├── package.json             # ESM configuration and local start script
├── vercel.json              # Vercel static root + serverless API configuration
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
   - `#/current-location` (or clicking the header logo) calls `navigator.geolocation.getCurrentPosition` and passes `lat` and `lon` to `updateWeather(lat, lon)`.
   - `#/weather?lat=...&lon=...` parses the coordinates from the URL hash and calls `updateWeather(lat, lon)`.
3. **Data Fetching (`api.js`, `app.js`, `dev-server.js` / `api/*.js`)**: `updateWeather` clears the dashboard, shows the loading overlay, and calls `fetchData()` against `/api/weather`, `/api/reverse`, `/api/air_pollution`, `/api/forecast`, and `/api/geo`. Locally, `dev-server.js` reads `OPENWEATHER_API_KEY` from `.env`; on Vercel, `api/*.js` reads `OPENWEATHER_API_KEY` from Vercel Environment Variables.
4. **Rendering (`app.js` & `module.js`)**: Responses are formatted using timezone-adjusted helpers (`getDate`, `getTime`, `getHours`, `mps_to_kmh`, `aqiText`) and injected into the DOM.

## Running Locally

1. Ensure `.env` exists in the project root (copy `.env.example` to `.env`) and set your OpenWeatherMap key:

   ```env
   OPENWEATHER_API_KEY=your_openweathermap_api_key_here
   ```

2. Start the local Node.js server (requires Node.js; no `npm install` needed):

   ```bash
   npm start
   # or
   node dev-server.js
   ```

3. Open `http://localhost:8000` in your browser.

## Deploying to Vercel & CI/CD

- **Vercel Project**: Static files are served from the root (`vercel.json`) and `/api/*` routes map to `api/*.js`.
- **Environment Variable**: Set `OPENWEATHER_API_KEY` in Vercel **Project Settings → Environment Variables**.
- **Auto-Deploy**: Connect `Challa-pranavchandan/RealtimeWeatherApp-main` in Vercel **Settings → Git**, or use [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) by adding `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID` to GitHub **Settings → Secrets and variables → Actions**.

import { proxyToOpenWeather } from './_proxy.js';

export default function handler(req, res) {
  return proxyToOpenWeather(req, res, 'https://api.openweathermap.org/data/2.5/air_pollution');
}

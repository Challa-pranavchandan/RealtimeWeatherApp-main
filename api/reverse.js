import { proxyToOpenWeather } from './_proxy.js';

export default function handler(req, res) {
  return proxyToOpenWeather(req, res, 'https://api.openweathermap.org/geo/1.0/reverse');
}

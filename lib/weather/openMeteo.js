// Client for the free Open-Meteo forecast API (https://open-meteo.com).
//   - no API key needed
//   - free for NON-COMMERCIAL use (limits per IP: 600/min, 5,000/hour, 10,000/day)
//   - data licence CC BY 4.0 -> the app must show "Open-Meteo.com" (see WeatherCard)
// The request is made from the visitor's browser, so every visitor counts against their own IP limit.

export const BASE_URL = 'https://api.open-meteo.com/v1/forecast';
export const FORECAST_DAYS = 4; // today + 3 days

const CURRENT_VARIABLES = [
  'temperature_2m',
  'apparent_temperature',
  'relative_humidity_2m',
  'precipitation',
  'weather_code',
  'wind_speed_10m',
  'wind_gusts_10m',
];

const DAILY_VARIABLES = [
  'weather_code',
  'temperature_2m_max',
  'temperature_2m_min',
  'precipitation_sum',
  'precipitation_probability_max',
  'wind_gusts_10m_max',
];

export function buildForecastUrl({ lat, lon, days = FORECAST_DAYS }) {
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) throw new RangeError('Invalid latitude');
  if (!Number.isFinite(lon) || lon < -180 || lon > 180) throw new RangeError('Invalid longitude');

  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: CURRENT_VARIABLES.join(','),
    daily: DAILY_VARIABLES.join(','),
    timezone: 'auto', // dates and times in the local time of the place
    forecast_days: String(days),
    wind_speed_unit: 'ms', // metres per second (temperature is °C and rain mm by default)
  });
  return `${BASE_URL}?${params.toString()}`;
}

const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/** Turns the raw API answer into a small, predictable object. Missing numbers become null. */
export function normalizeForecast(json) {
  const c = json?.current;
  const d = json?.daily;
  if (!c || !d || !Array.isArray(d.time) || d.time.length === 0) {
    throw new Error('bad-response');
  }

  return {
    timezone: json.timezone ?? null,
    current: {
      time: c.time ?? null,
      temp: num(c.temperature_2m),
      feelsLike: num(c.apparent_temperature),
      humidity: num(c.relative_humidity_2m),
      precipitation: num(c.precipitation),
      code: num(c.weather_code),
      wind: num(c.wind_speed_10m),
      gust: num(c.wind_gusts_10m),
    },
    days: d.time.map((date, i) => ({
      date,
      code: num(d.weather_code?.[i]),
      tMax: num(d.temperature_2m_max?.[i]),
      tMin: num(d.temperature_2m_min?.[i]),
      precipSum: num(d.precipitation_sum?.[i]),
      precipProb: num(d.precipitation_probability_max?.[i]),
      gustMax: num(d.wind_gusts_10m_max?.[i]),
    })),
  };
}

/** Fetches and normalizes the forecast. `fetchImpl` can be replaced in tests. */
export async function fetchForecast({ lat, lon, signal, fetchImpl } = {}) {
  const doFetch = fetchImpl ?? fetch;
  const res = await doFetch(buildForecastUrl({ lat, lon }), { signal });
  if (!res.ok) throw new Error(`http-${res.status}`);
  return normalizeForecast(await res.json());
}

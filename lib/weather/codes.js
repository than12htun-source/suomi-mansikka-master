// WMO weather codes used by Open-Meteo -> text (FI/EN) and an emoji icon.
const W = (fi, en, icon) => ({ fi, en, icon });

const TABLE = {
  0: W('Selkeää', 'Clear sky', '☀️'),
  1: W('Enimmäkseen selkeää', 'Mainly clear', '🌤️'),
  2: W('Puolipilvistä', 'Partly cloudy', '⛅'),
  3: W('Pilvistä', 'Overcast', '☁️'),
  45: W('Sumua', 'Fog', '🌫️'),
  48: W('Huurresumua', 'Rime fog', '🌫️'),
  51: W('Heikkoa tihkua', 'Light drizzle', '🌦️'),
  53: W('Tihkusadetta', 'Drizzle', '🌦️'),
  55: W('Sakeaa tihkua', 'Dense drizzle', '🌧️'),
  56: W('Jäätävää tihkua', 'Light freezing drizzle', '🌧️'),
  57: W('Voimakasta jäätävää tihkua', 'Dense freezing drizzle', '🌧️'),
  61: W('Heikkoa sadetta', 'Slight rain', '🌦️'),
  63: W('Sadetta', 'Rain', '🌧️'),
  65: W('Rankkaa sadetta', 'Heavy rain', '🌧️'),
  66: W('Jäätävää vesisadetta', 'Light freezing rain', '🌧️'),
  67: W('Voimakasta jäätävää vesisadetta', 'Heavy freezing rain', '🌧️'),
  71: W('Heikkoa lumisadetta', 'Slight snowfall', '🌨️'),
  73: W('Lumisadetta', 'Snowfall', '🌨️'),
  75: W('Runsasta lumisadetta', 'Heavy snowfall', '❄️'),
  77: W('Lumijyväsiä', 'Snow grains', '🌨️'),
  80: W('Heikkoja sadekuuroja', 'Slight rain showers', '🌦️'),
  81: W('Sadekuuroja', 'Rain showers', '🌧️'),
  82: W('Voimakkaita sadekuuroja', 'Violent rain showers', '🌧️'),
  85: W('Lumikuuroja', 'Snow showers', '🌨️'),
  86: W('Voimakkaita lumikuuroja', 'Heavy snow showers', '❄️'),
  95: W('Ukkosta', 'Thunderstorm', '⛈️'),
  96: W('Ukkosta ja rakeita', 'Thunderstorm with slight hail', '⛈️'),
  97: W('Voimakasta ukkosta', 'Heavy thunderstorm', '⛈️'),
  99: W('Ukkosta ja voimakkaita rakeita', 'Thunderstorm with heavy hail', '⛈️'),
};

const UNKNOWN = W('Tuntematon', 'Unknown', '❔');

/** @returns {{ fi: string, en: string, icon: string }} */
export function describeWeather(code) {
  return TABLE[code] ?? UNKNOWN;
}

import { describeWeather } from './codes';
import { formatTemp } from '../format';
import { THRESHOLDS } from './advice';

const known = (values) => values.filter((v) => v !== null && v !== undefined && Number.isFinite(v));

/**
 * One short summary sentence in Finnish and English, e.g.
 * "Now 8°C, slight rain. 3-day outlook: -2°C to 9°C, 12 mm of rain in total."
 * @returns {{ fi: string, en: string }}
 */
export function buildSummary(forecast) {
  const days = (forecast?.days ?? []).slice(0, THRESHOLDS.LOOKAHEAD_DAYS);
  const c = forecast?.current ?? {};
  const desc = describeWeather(c.code);

  const mins = known(days.map((d) => d.tMin));
  const maxs = known(days.map((d) => d.tMax));
  const rain = known(days.map((d) => d.precipSum));
  const rainTotal = Math.round(rain.reduce((a, b) => a + b, 0));

  const fi = [];
  const en = [];

  if (c.temp !== null && c.temp !== undefined) {
    fi.push(`Nyt ${formatTemp(c.temp)}, ${desc.fi.toLowerCase()}.`);
    en.push(`Now ${formatTemp(c.temp)}, ${desc.en.toLowerCase()}.`);
  }

  if (mins.length && maxs.length) {
    const lo = formatTemp(Math.min(...mins));
    const hi = formatTemp(Math.max(...maxs));
    fi.push(`3 päivän ennuste: ${lo} … ${hi}, ${rainTotal > 0 ? `sadetta yhteensä ${rainTotal} mm` : 'ei merkittävää sadetta'}.`);
    en.push(`3-day outlook: ${lo} to ${hi}, ${rainTotal > 0 ? `${rainTotal} mm of rain in total` : 'no significant rain'}.`);
  }

  return { fi: fi.join(' '), en: en.join(' ') };
}

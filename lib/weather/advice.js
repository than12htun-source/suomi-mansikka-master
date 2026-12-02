import { HEAT_THRESHOLD_C } from '../water';
import { formatTemp } from '../format';

// Simple weather-caution rules for strawberry growing.
//
// IMPORTANT: the threshold numbers are general STARTING VALUES, not verified agronomic limits.
// They should be reviewed with agricultural advisors (see the SPIKE issue about weather thresholds).
// The UI therefore always tells the grower to contact the regional agricultural officers for details.

export const THRESHOLDS = {
  LOOKAHEAD_DAYS: 3, // today + the next 2 days
  GROWING_MONTHS: [4, 5, 6, 7, 8, 9, 10], // April–October
  WINTER_MONTHS: [11, 12, 1, 2, 3], // November–March
  WET_MONTHS: [6, 7, 8, 9], // grey mould season
  FROST_C: 0, // growing season: minimum at or below this -> frost caution
  WINTER_COLD_C: -15, // winter: minimum at or below this -> check winter fleece
  HEAT_C: HEAT_THRESHOLD_C, // same threshold as the water calculator (above 24°C)
  WET_SPELL_MM: 15, // total rain in the look-ahead period
  HEAVY_RAIN_MM: 20, // rain in one day
  STRONG_GUST_MS: 14, // wind gust in metres per second
};

const known = (values) => values.filter((v) => v !== null && v !== undefined && Number.isFinite(v));

/**
 * @param forecast result of normalizeForecast()
 * @returns {{ id: string, text: {fi: string, en: string}, link: string }[]}
 */
export function getWeatherAdvice(forecast) {
  const days = (forecast?.days ?? []).slice(0, THRESHOLDS.LOOKAHEAD_DAYS);
  if (days.length === 0) return [];

  const month = Number(String(days[0].date).slice(5, 7)); // month at the place itself
  const growing = THRESHOLDS.GROWING_MONTHS.includes(month);
  const winter = THRESHOLDS.WINTER_MONTHS.includes(month);

  const mins = known(days.map((d) => d.tMin));
  const maxs = known(days.map((d) => d.tMax));
  const gusts = known(days.map((d) => d.gustMax));
  const rain = known(days.map((d) => d.precipSum));

  const minT = mins.length ? Math.min(...mins) : null;
  const maxT = maxs.length ? Math.max(...maxs) : null;
  const maxGust = gusts.length ? Math.max(...gusts) : null;
  const rainTotal = rain.reduce((a, b) => a + b, 0);
  const rainMaxDay = rain.length ? Math.max(...rain) : 0;

  const out = [];

  if (growing && minT !== null && minT <= THRESHOLDS.FROST_C) {
    out.push({
      id: 'frost',
      link: '/calendar',
      text: {
        fi: `Hallavaara: yölämpötila voi laskea arvoon ${formatTemp(minT)}. Halla vaurioittaa kukkia ja nuoria taimia – suojaa kasvusto harsolla.`,
        en: `Frost risk: night temperature may fall to ${formatTemp(minT)}. Frost can damage flowers and young plants – cover the crop with fleece.`,
      },
    });
  }

  if (winter && minT !== null && minT <= THRESHOLDS.WINTER_COLD_C) {
    out.push({
      id: 'cold',
      link: '/calendar',
      text: {
        fi: `Kova pakkanen (${formatTemp(minT)}). Tarkista, että talviharso on paikallaan ja tukevasti kiinnitetty.`,
        en: `Very cold weather (${formatTemp(minT)}). Check that the winter fleece is in place and well secured.`,
      },
    });
  }

  if (maxGust !== null && maxGust >= THRESHOLDS.STRONG_GUST_MS) {
    const g = Math.round(maxGust);
    out.push({
      id: 'wind',
      link: '/calendar',
      text: {
        fi: `Kova tuuli: puuskia jopa ${g} m/s. Kiinnitä tunnelit ja harsot.`,
        en: `Strong wind: gusts up to ${g} m/s. Secure tunnel covers and fleece.`,
      },
    });
  }

  if (growing && maxT !== null && maxT > THRESHOLDS.HEAT_C) {
    out.push({
      id: 'heat',
      link: '/soil-water',
      text: {
        fi: `Kuumaa säätä: ylin lämpötila ${formatTemp(maxT)}. Tuuleta tunnelit ja tarkista kastelu.`,
        en: `Hot weather: highest temperature ${formatTemp(maxT)}. Ventilate the tunnels and check irrigation.`,
      },
    });
  }

  if (growing && rainMaxDay >= THRESHOLDS.HEAVY_RAIN_MM) {
    const mm = Math.round(rainMaxDay);
    out.push({
      id: 'heavy-rain',
      link: '/soil-water',
      text: {
        fi: `Runsasta sadetta (${mm} mm vuorokaudessa). Tarkista kohopenkkien vedenpoisto.`,
        en: `Heavy rain (${mm} mm in one day). Check the drainage of the raised beds.`,
      },
    });
  }

  if (THRESHOLDS.WET_MONTHS.includes(month) && rainTotal >= THRESHOLDS.WET_SPELL_MM) {
    const mm = Math.round(rainTotal);
    out.push({
      id: 'wet',
      link: '/protection',
      text: {
        fi: `Sateinen jakso: ${mm} mm kolmen päivän aikana. Harmaahomeen riski kasvaa – tuuleta, kerää marjat usein ja poista mätänevät marjat.`,
        en: `Wet spell: ${mm} mm of rain over 3 days. Grey mould risk increases – ventilate, harvest often and remove rotting berries.`,
      },
    });
  }

  return out;
}

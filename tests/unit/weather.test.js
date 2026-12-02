import { describe, expect, it, vi } from 'vitest';
import { buildForecastUrl, normalizeForecast, fetchForecast } from '@/lib/weather/openMeteo';
import { getWeatherAdvice } from '@/lib/weather/advice';
import { buildSummary } from '@/lib/weather/summary';
import { describeWeather } from '@/lib/weather/codes';
import { PRESET_LOCATIONS, getPresetLocation, DEFAULT_LOCATION_ID } from '@/lib/weather/locations';
import { formatTemp, formatWeekday } from '@/lib/format';

const day = (date, o = {}) => ({ date, code: 1, tMax: 15, tMin: 5, precipSum: 0, precipProb: 0, gustMax: 5, ...o });
const fc = (days, current = {}) => ({
  timezone: 'Europe/Helsinki',
  current: { temp: 8, feelsLike: 6, humidity: 70, precipitation: 0, code: 61, wind: 3, gust: 6, ...current },
  days,
});
const ids = (f) => getWeatherAdvice(f).map((a) => a.id);

const rawResponse = {
  timezone: 'Europe/Helsinki',
  current: {
    time: '2026-06-10T12:00',
    temperature_2m: 14.4,
    apparent_temperature: 12.1,
    relative_humidity_2m: 66,
    precipitation: 0,
    weather_code: 3,
    wind_speed_10m: 4.2,
    wind_gusts_10m: 8.8,
  },
  daily: {
    time: ['2026-06-10', '2026-06-11'],
    weather_code: [3, 61],
    temperature_2m_max: [16, 'x'],
    temperature_2m_min: [6, 7],
    precipitation_sum: [0, 4.5],
    precipitation_probability_max: [10, 80],
    wind_gusts_10m_max: [9, 11],
  },
};

describe('buildForecastUrl', () => {
  it('builds an Open-Meteo URL with the needed parameters', () => {
    const u = new URL(buildForecastUrl({ lat: 60.17, lon: 24.94 }));
    expect(u.origin).toBe('https://api.open-meteo.com');
    expect(u.searchParams.get('latitude')).toBe('60.17');
    expect(u.searchParams.get('longitude')).toBe('24.94');
    expect(u.searchParams.get('timezone')).toBe('auto');
    expect(u.searchParams.get('wind_speed_unit')).toBe('ms');
    expect(u.searchParams.get('current')).toContain('temperature_2m');
    expect(u.searchParams.get('daily')).toContain('precipitation_sum');
  });

  it.each([[NaN, 24], [91, 24], [60, 181], [undefined, undefined]])('rejects invalid coordinates (%s, %s)', (lat, lon) => {
    expect(() => buildForecastUrl({ lat, lon })).toThrow(RangeError);
  });
});

describe('normalizeForecast', () => {
  it('maps the API response and turns non-numbers into null', () => {
    const f = normalizeForecast(rawResponse);
    expect(f.current.temp).toBe(14.4);
    expect(f.current.code).toBe(3);
    expect(f.days).toHaveLength(2);
    expect(f.days[0]).toMatchObject({ date: '2026-06-10', tMax: 16, tMin: 6 });
    expect(f.days[1].tMax).toBeNull();
  });

  it('throws bad-response for broken data', () => {
    expect(() => normalizeForecast(null)).toThrow('bad-response');
    expect(() => normalizeForecast({})).toThrow('bad-response');
  });
});

describe('fetchForecast', () => {
  it('returns a normalised forecast (fetch is mocked, no network)', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({ ok: true, json: async () => rawResponse });
    const f = await fetchForecast({ lat: 60.17, lon: 24.94, fetchImpl });
    expect(fetchImpl).toHaveBeenCalledOnce();
    expect(f.days).toHaveLength(2);
  });

  it('throws http-<status> on an error response', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({ ok: false, status: 429, json: async () => ({}) });
    await expect(fetchForecast({ lat: 60, lon: 24, fetchImpl })).rejects.toThrow('http-429');
  });
});

describe('getWeatherAdvice', () => {
  it('gives no cautions for calm summer weather', () => {
    expect(ids(fc([day('2026-06-10'), day('2026-06-11'), day('2026-06-12')]))).toEqual([]);
  });

  it('warns about frost in the growing season, but not in winter', () => {
    const cold = [day('2026-05-10', { tMin: -2 }), day('2026-05-11'), day('2026-05-12')];
    expect(ids(fc(cold))).toContain('frost');
    const winter = [day('2026-12-10', { tMin: -2 }), day('2026-12-11'), day('2026-12-12')];
    expect(ids(fc(winter))).not.toContain('frost');
  });

  it('warns about severe winter cold only in winter', () => {
    const w = [day('2026-01-10', { tMin: -20 }), day('2026-01-11'), day('2026-01-12')];
    expect(ids(fc(w))).toContain('cold');
    const s = [day('2026-07-10', { tMin: -20 }), day('2026-07-11'), day('2026-07-12')];
    expect(ids(fc(s))).not.toContain('cold');
  });

  it('warns about heat only above the threshold (24°C)', () => {
    expect(ids(fc([day('2026-07-10', { tMax: 24 }), day('2026-07-11'), day('2026-07-12')]))).not.toContain('heat');
    expect(ids(fc([day('2026-07-10', { tMax: 24.1 }), day('2026-07-11'), day('2026-07-12')]))).toContain('heat');
  });

  it('warns about strong wind and heavy rain', () => {
    expect(ids(fc([day('2026-07-10', { gustMax: 15 }), day('2026-07-11'), day('2026-07-12')]))).toContain('wind');
    expect(ids(fc([day('2026-07-10', { precipSum: 22 }), day('2026-07-11'), day('2026-07-12')]))).toContain('heavy-rain');
  });

  it('warns about a wet spell (grey mould) in the wet season only', () => {
    const rain = [day('2026-07-10', { precipSum: 6 }), day('2026-07-11', { precipSum: 6 }), day('2026-07-12', { precipSum: 6 })];
    expect(ids(fc(rain))).toContain('wet');
    const spring = rain.map((d) => ({ ...d, date: d.date.replace('-07-', '-04-') }));
    expect(ids(fc(spring))).not.toContain('wet');
  });

  it('ignores missing values and empty forecasts', () => {
    expect(getWeatherAdvice(null)).toEqual([]);
    expect(getWeatherAdvice(fc([]))).toEqual([]);
    expect(ids(fc([day('2026-07-10', { tMax: null, tMin: null, gustMax: null, precipSum: null })]))).toEqual([]);
  });

  it('every caution has Finnish and English text and an internal link', () => {
    const f = fc([day('2026-07-10', { tMax: 30, gustMax: 20, precipSum: 25 }), day('2026-07-11'), day('2026-07-12')]);
    for (const a of getWeatherAdvice(f)) {
      expect(a.text.fi.length).toBeGreaterThan(5);
      expect(a.text.en.length).toBeGreaterThan(5);
      expect(a.link.startsWith('/')).toBe(true);
    }
  });
});

describe('buildSummary', () => {
  it('describes now and the 3-day outlook in both languages', () => {
    const s = buildSummary(fc([day('2026-06-10', { tMin: -2, precipSum: 5 }), day('2026-06-11', { tMax: 9, precipSum: 7 }), day('2026-06-12')]));
    expect(s.en).toContain('Now 8°C');
    expect(s.en).toContain('12 mm');
    expect(s.fi).toContain('Nyt 8°C');
    expect(s.fi).toContain('12 mm');
  });

  it('says there is no significant rain when the total is zero', () => {
    const s = buildSummary(fc([day('2026-06-10'), day('2026-06-11'), day('2026-06-12')]));
    expect(s.en).toContain('no significant rain');
    expect(s.fi).toContain('ei merkittävää sadetta');
  });

  it('leaves out the "now" part when the temperature is missing', () => {
    const s = buildSummary(fc([day('2026-06-10')], { temp: null }));
    expect(s.en.startsWith('3-day')).toBe(true);
  });
});

describe('weather helpers', () => {
  it('describeWeather knows common WMO codes and has a fallback', () => {
    expect(describeWeather(0).en).toBeTruthy();
    expect(describeWeather(95).icon).toBeTruthy();
    expect(describeWeather(12345).en).toBe('Unknown');
  });

  it('preset locations are valid and include the default', () => {
    expect(getPresetLocation(DEFAULT_LOCATION_ID)).toBeTruthy();
    expect(getPresetLocation('nowhere')).toBeFalsy();
    for (const l of PRESET_LOCATIONS) {
      expect(l.lat).toBeGreaterThan(59);
      expect(l.lat).toBeLessThan(71);
      expect(l.name.fi && l.name.en).toBeTruthy();
    }
  });

  it('formatTemp and formatWeekday', () => {
    expect(formatTemp(8.4)).toBe('8°C');
    expect(formatTemp(-0.2)).toBe('0°C');
    expect(formatTemp(null)).toBe('–');
    expect(formatWeekday('2026-06-10', 'en')).toBe('Wed');
    expect(formatWeekday('bad', 'en')).toBe('');
  });
});

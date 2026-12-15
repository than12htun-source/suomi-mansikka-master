'use client';

import Link from 'next/link';
import { AlertTriangle, CheckCircle2, CloudSun, LocateFixed, Phone, RefreshCw } from 'lucide-react';
import { useLang } from '../providers/LanguageProvider';
import { useWeather } from './useWeather';
import { PRESET_LOCATIONS, getPresetLocation } from '@/lib/weather/locations';
import { describeWeather } from '@/lib/weather/codes';
import { getWeatherAdvice } from '@/lib/weather/advice';
import { buildSummary } from '@/lib/weather/summary';
import { formatTemp, formatWeekday } from '@/lib/format';

const T = {
  title: { fi: 'Sää sijainnissasi', en: 'Weather at your location' },
  place: { fi: 'Paikkakunta', en: 'Place' },
  useMyLocation: { fi: 'Käytä sijaintiani', en: 'Use my location' },
  locating: { fi: 'Haetaan sijaintia…', en: 'Finding your location…' },
  yourLocation: { fi: 'Sijaintisi', en: 'Your location' },
  geoDenied: {
    fi: 'Sijaintilupaa ei annettu. Valitse paikkakunta listasta.',
    en: 'Location permission was not granted. Choose a place from the list.',
  },
  geoUnavailable: {
    fi: 'Sijaintia ei voitu hakea. Valitse paikkakunta listasta.',
    en: 'Could not get your location. Choose a place from the list.',
  },
  loading: { fi: 'Haetaan säätietoja…', en: 'Loading weather…' },
  error: {
    fi: 'Säätietoja ei voitu hakea. Tarkista yhteys ja yritä uudelleen.',
    en: 'Could not load the weather. Check your connection and try again.',
  },
  retry: { fi: 'Yritä uudelleen', en: 'Try again' },
  feelsLike: { fi: 'Tuntuu kuin', en: 'Feels like' },
  wind: { fi: 'Tuuli', en: 'Wind' },
  gusts: { fi: 'puuskat', en: 'gusts' },
  humidity: { fi: 'Ilmankosteus', en: 'Humidity' },
  today: { fi: 'Tänään', en: 'Today' },
  summary: { fi: 'Yhteenveto', en: 'Summary' },
  cautionsTitle: { fi: 'Säähuomiot mansikkatilalle', en: 'Weather cautions for strawberry farms' },
  noCautions: {
    fi: 'Ei erityisiä säävaroituksia seuraavan kolmen päivän aikana.',
    en: 'No special weather cautions for the next 3 days.',
  },
  more: { fi: 'Lisätietoja', en: 'More' },
  officers: {
    fi: 'Tarkemmat tiedot: ota yhteyttä alueesi maatalousviranomaisiin.',
    en: 'For details, please contact your regional agricultural officers.',
  },
  disclaimer: {
    fi: 'Automaattinen yleisohje, ei virallinen varoitus.',
    en: 'Automatic general guidance, not an official warning.',
  },
  source: { fi: 'Säätiedot:', en: 'Weather data:' },
};

const ms = (v) => (v === null || v === undefined ? '–' : `${Math.round(v)} m/s`);

export default function WeatherCard({ compact = false }) {
  const { tr, lang } = useLang();
  const w = useWeather(lang);

  const preset = w.selection.type === 'preset' ? getPresetLocation(w.selection.id) : null;
  const placeLabel = preset
    ? tr(preset.name)
    : `${tr(T.yourLocation)}${w.locationName ? ` — ${w.locationName}` : ''} (${w.selection.lat?.toFixed(2)}, ${w.selection.lon?.toFixed(2)})`;

  const forecast = w.forecast;
  const warnings = forecast ? getWeatherAdvice(forecast) : [];
  const summary = forecast ? buildSummary(forecast) : null;
  const desc = forecast ? describeWeather(forecast.current.code) : null;

  const geoMessage = w.geoError === 'denied' ? T.geoDenied : w.geoError === 'unavailable' ? T.geoUnavailable : null;

  return (
    <section aria-labelledby="weather-title" className={`bg-white/90 rounded-2xl ${compact ? 'p-4' : 'p-6'} border border-emerald-200 shadow-sm`}>
      <div className={`flex flex-wrap items-center justify-between gap-3 ${compact ? 'mb-3' : 'mb-4'}`}>
        <h2 id="weather-title" className={`${compact ? 'text-lg' : 'text-xl'} font-bold text-emerald-900 flex items-center gap-2`}>
          <CloudSun size={compact ? 20 : 22} className="text-emerald-700" />
          {tr(T.title)}
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="weather-place" className="sr-only">
            {tr(T.place)}
          </label>
          <select
            id="weather-place"
            value={w.selection.type === 'gps' ? 'gps' : w.selection.id}
            onChange={(e) => w.selectPreset(e.target.value)}
            className="bg-emerald-50 border border-emerald-300 rounded-xl px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            {w.selection.type === 'gps' && <option value="gps">{tr(T.yourLocation)}</option>}
            {PRESET_LOCATIONS.map((l) => (
              <option key={l.id} value={l.id}>
                {tr(l.name)}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={w.useMyLocation}
            disabled={w.locating}
            className="flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white px-3.5 py-2 rounded-xl text-sm font-bold shadow-sm"
          >
            <LocateFixed size={16} />
            {tr(w.locating ? T.locating : T.useMyLocation)}
          </button>
        </div>
      </div>

      {geoMessage && (
        <p role="status" className="text-sm text-amber-900 bg-amber-50 border border-amber-300 rounded-xl px-3 py-2 mb-4">
          {tr(geoMessage)}
        </p>
      )}

      {w.status === 'loading' && (
        <div role="status" className="py-10 text-center text-slate-600">
          <RefreshCw size={28} className="animate-spin text-emerald-600 mx-auto mb-2" />
          <p className="text-sm font-medium">{tr(T.loading)}</p>
        </div>
      )}

      {w.status === 'error' && (
        <div role="alert" className="py-8 text-center">
          <p className="text-sm text-rose-800 font-medium mb-3">{tr(T.error)}</p>
          <button
            type="button"
            onClick={w.retry}
            className="inline-flex items-center gap-2 border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-bold px-4 py-2 rounded-xl text-sm"
          >
            <RefreshCw size={16} />
            {tr(T.retry)}
          </button>
        </div>
      )}

      {w.status === 'ok' && forecast && (
        <>
          <div className={`grid ${compact ? 'gap-3' : 'md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-6'}`}>
            {/* Right now */}
            <div>
              <p className="text-sm font-semibold text-slate-600" data-testid="weather-place-label">
                {placeLabel}
              </p>
              <div className="flex items-center gap-3 mt-1">
                <span className={`${compact ? 'text-4xl' : 'text-6xl'}`} aria-hidden="true">
                  {desc.icon}
                </span>
                <div>
                  <div className={`${compact ? 'text-3xl' : 'text-4xl'} font-extrabold text-emerald-900`} data-testid="weather-temp">
                    {formatTemp(forecast.current.temp)}
                  </div>
                  <div className="text-slate-700 font-medium">{tr(desc)}</div>
                </div>
              </div>
              <dl className={`grid grid-cols-2 gap-x-3 gap-y-1 ${compact ? 'text-xs mt-2' : 'text-sm mt-4'} text-slate-700`}>
                <dt className="text-slate-500">{tr(T.feelsLike)}</dt>
                <dd className="font-semibold">{formatTemp(forecast.current.feelsLike)}</dd>
                <dt className="text-slate-500">{tr(T.wind)}</dt>
                <dd className="font-semibold">
                  {ms(forecast.current.wind)} ({tr(T.gusts)} {ms(forecast.current.gust)})
                </dd>
                <dt className="text-slate-500">{tr(T.humidity)}</dt>
                <dd className="font-semibold">
                  {forecast.current.humidity === null ? '–' : `${Math.round(forecast.current.humidity)} %`}
                </dd>
              </dl>
            </div>

            {/* Next days */}
            <ul className="grid grid-cols-3 gap-2 content-start">
              {forecast.days.slice(0, 3).map((d, i) => (
                <li key={d.date} className={`bg-emerald-50/70 border border-emerald-200 rounded-xl ${compact ? 'p-2' : 'p-3'} text-center`}>
                  <div className="text-xs font-bold text-emerald-800 uppercase">
                    {i === 0 ? tr(T.today) : formatWeekday(d.date, lang)}
                  </div>
                  <div className={`${compact ? 'text-2xl' : 'text-3xl'} my-1`} aria-hidden="true">
                    {describeWeather(d.code).icon}
                  </div>
                  <div className="text-sm font-bold text-slate-900">{formatTemp(d.tMax)}</div>
                  <div className="text-xs text-slate-600">{formatTemp(d.tMin)}</div>
                  <div className="text-xs text-sky-800 mt-1">
                    {d.precipSum === null ? '–' : `${Math.round(d.precipSum * 10) / 10} mm`}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Summary, then the cautions directly under it */}
          <div className="mt-6 border-t border-emerald-200 pt-4">
            <p className="text-sm text-slate-800" data-testid="weather-summary">
              <strong className="text-emerald-900">{tr(T.summary)}: </strong>
              {tr(summary)}
            </p>

            <div className="mt-3" aria-live="polite">
              {warnings.length > 0 ? (
                <>
                  <h3 className="text-sm font-bold text-amber-900 mb-2">{tr(T.cautionsTitle)}</h3>
                  <ul className="space-y-2">
                    {warnings.map((c) => (
                      <li
                        key={c.id}
                        data-testid={`caution-${c.id}`}
                        className="flex items-start gap-2 bg-amber-50 border border-amber-300 rounded-xl px-3 py-2 text-sm text-amber-950"
                      >
                        <AlertTriangle size={18} className="text-amber-700 shrink-0 mt-0.5" />
                        <span>
                          {tr(c.text)}{' '}
                          <Link href={c.link} className="font-bold underline text-emerald-800 whitespace-nowrap">
                            {tr(T.more)}
                          </Link>
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="flex items-center gap-2 text-sm text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                  <CheckCircle2 size={18} className="text-emerald-700 shrink-0" />
                  {tr(T.noCautions)}
                </p>
              )}
            </div>

            <p
              data-testid="officer-note"
              className="mt-3 flex items-start gap-2 text-sm font-medium text-emerald-950 bg-emerald-100/70 border border-emerald-300 rounded-xl px-3 py-2"
            >
              <Phone size={18} className="text-emerald-700 shrink-0 mt-0.5" />
              {tr(T.officers)}
            </p>
          </div>

          <p className="text-xs text-slate-500 mt-4">
            {tr(T.disclaimer)} {tr(T.source)}{' '}
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="underline">
              Open-Meteo.com
            </a>{' '}
            (CC BY 4.0)
          </p>
        </>
      )}
    </section>
  );
}

'use client';

import { useCallback, useEffect, useState } from 'react';
import { STORAGE_KEYS } from '@/lib/config';
import { DEFAULT_LOCATION_ID, getPresetLocation } from '@/lib/weather/locations';
import { fetchForecast } from '@/lib/weather/openMeteo';
import { fetchPlaceName } from '@/lib/weather/reverseGeocode';

// State and data loading for the home-page weather card.
//
// Privacy notes
//  - The browser location is requested ONLY when the visitor presses "Use my location"
//    (or when they already allowed it before and the browser reports "granted").
//  - The position is rounded to 2 decimals (about 1 km) before it is sent to weather and geocoding APIs.
//  - Only the choice ("gps" or a city id) is remembered in localStorage — never coordinates.

const round2 = (n) => Math.round(n * 100) / 100;

const remember = (value) => {
  try {
    localStorage.setItem(STORAGE_KEYS.weather, value);
  } catch {}
};

export function useWeather(language = 'en') {
  const [selection, setSelection] = useState({ type: 'preset', id: DEFAULT_LOCATION_ID });
  const [ready, setReady] = useState(false); // true once the saved choice has been read
  const [state, setState] = useState({ status: 'loading', forecast: null, error: null });
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState(null); // 'denied' | 'unavailable' | null
  const [locationName, setLocationName] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Ask the browser for the position. Resolves when finished (success or failure).
  const requestPosition = useCallback(
    () =>
      new Promise((resolve) => {
        if (typeof navigator === 'undefined' || !navigator.geolocation) {
          setGeoError('unavailable');
          resolve();
          return;
        }
        setGeoError(null);
        setLocating(true);
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            setSelection({ type: 'gps', lat: round2(pos.coords.latitude), lon: round2(pos.coords.longitude) });
            remember('gps');
            setLocating(false);
            resolve();
          },
          (err) => {
            setGeoError(err?.code === 1 ? 'denied' : 'unavailable');
            setLocating(false);
            resolve();
          },
          { timeout: 10000, maximumAge: 10 * 60 * 1000 }
        );
      }),
    []
  );

  // Restore the last choice once, then allow loading.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      let saved = null;
      try {
        saved = localStorage.getItem(STORAGE_KEYS.weather);
      } catch {}

      if (saved === 'gps') {
        try {
          const perm = await navigator.permissions?.query({ name: 'geolocation' });
          if (perm?.state === 'granted' && !cancelled) await requestPosition();
        } catch {}
      } else if (saved && getPresetLocation(saved)) {
        setSelection({ type: 'preset', id: saved });
      }
      if (!cancelled) setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [requestPosition]);

  const coords = selection.type === 'gps' ? selection : getPresetLocation(selection.id);
  const lat = coords?.lat;
  const lon = coords?.lon;

  // Resolve a readable city/locality for GPS coordinates. This is best effort;
  // weather still works and the coordinate label remains available if lookup fails.
  useEffect(() => {
    if (selection.type !== 'gps' || lat === undefined || lon === undefined) {
      setLocationName(null);
      return;
    }
    const controller = new AbortController();
    setLocationName(null);
    fetchPlaceName({ lat, lon, language, signal: controller.signal })
      .then(setLocationName)
      .catch((err) => {
        if (err?.name !== 'AbortError') setLocationName(null);
      });
    return () => controller.abort();
  }, [selection.type, lat, lon, language]);

  // Load the forecast whenever the place changes (or "Try again" is pressed).
  useEffect(() => {
    if (!ready || lat === undefined || lon === undefined) return;
    const controller = new AbortController();
    setState((s) => ({ ...s, status: 'loading', error: null }));
    fetchForecast({ lat, lon, signal: controller.signal })
      .then((forecast) => setState({ status: 'ok', forecast, error: null }))
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        setState({ status: 'error', forecast: null, error: err?.message ?? 'error' });
      });
    return () => controller.abort();
  }, [ready, lat, lon, reloadKey]);

  const selectPreset = useCallback((id) => {
    if (!getPresetLocation(id)) return;
    setGeoError(null);
    setSelection({ type: 'preset', id });
    remember(id);
  }, []);

  const retry = useCallback(() => setReloadKey((k) => k + 1), []);

  return {
    selection,
    lat,
    lon,
    status: state.status,
    forecast: state.forecast,
    locating,
    geoError,
    locationName,
    selectPreset,
    useMyLocation: requestPosition,
    retry,
  };
}

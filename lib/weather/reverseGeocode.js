const BASE_URL = 'https://api.bigdatacloud.net/data/reverse-geocode-client';

/** Resolve browser-provided coordinates to a city or locality name. */
export async function fetchPlaceName({ lat, lon, language = 'en', signal, fetchImpl } = {}) {
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) throw new RangeError('Invalid latitude');
  if (!Number.isFinite(lon) || lon < -180 || lon > 180) throw new RangeError('Invalid longitude');

  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    localityLanguage: language,
  });
  const doFetch = fetchImpl ?? fetch;
  const response = await doFetch(`${BASE_URL}?${params}`, { signal });
  if (!response.ok) throw new Error(`http-${response.status}`);

  const result = await response.json();
  const name = result?.city || result?.locality;
  return typeof name === 'string' && name.trim() ? name.trim() : null;
}

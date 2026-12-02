const LOCALES = { fi: 'fi-FI', en: 'en-GB' };

/**
 * Format a number of liters for display in the chosen language.
 * Finnish uses a (non-breaking) space as thousands separator: 10 000, English uses a comma: 10,000.
 */
export function formatLiters(value, lang = 'fi') {
  const n = Number(value);
  if (!Number.isFinite(n)) return '–';
  return n.toLocaleString(LOCALES[lang] ?? LOCALES.en);
}

/** "8°C", "-2°C" — rounded to whole degrees; a dash if the value is missing. */
export function formatTemp(value) {
  if (value === null || value === undefined) return '–';
  const n = Number(value);
  if (!Number.isFinite(n)) return '–';
  return `${Math.round(n) || 0}°C`; // `|| 0` avoids "-0"
}

/** Short weekday for a "YYYY-MM-DD" date, e.g. "ke" (fi) or "Wed" (en). Not affected by the device time zone. */
export function formatWeekday(dateString, lang = 'fi') {
  const d = new Date(`${dateString}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat(LOCALES[lang] ?? LOCALES.en, { weekday: 'short', timeZone: 'UTC' }).format(d);
}

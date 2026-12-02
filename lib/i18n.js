/**
 * Pick the text for a language from an object like { fi: '…', en: '…' }.
 * Falls back to English, then to an empty string, so a missing translation never crashes the UI.
 */
export function pick(obj, lang) {
  return obj?.[lang] ?? obj?.en ?? '';
}

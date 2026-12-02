import { describe, expect, it } from 'vitest';
import { formatLiters } from '@/lib/format';
import { pick } from '@/lib/i18n';

// Finnish number formatting uses a non-breaking space; compare with a normal space.
const plain = (s) => s.replace(/\s/g, ' ');

describe('formatLiters', () => {
  it.each([
    [500, 'en', '500'],
    [500, 'fi', '500'],
    [10000, 'en', '10,000'],
    [10000, 'fi', '10 000'],
    [1234567, 'en', '1,234,567'],
    [1234567, 'fi', '1 234 567'],
    [0, 'fi', '0'],
  ])('%i in "%s" -> "%s"', (value, lang, expected) => {
    expect(plain(formatLiters(value, lang))).toBe(expected);
  });

  it('shows a dash for values that are not numbers', () => {
    expect(formatLiters(NaN, 'fi')).toBe('–');
    expect(formatLiters(undefined, 'en')).toBe('–');
    expect(formatLiters(Infinity, 'en')).toBe('–');
  });

  it('defaults to Finnish formatting and falls back to English for unknown languages', () => {
    expect(plain(formatLiters(10000))).toBe('10 000');
    expect(formatLiters(10000, 'sv')).toBe('10,000');
  });
});

describe('pick (translation helper)', () => {
  const text = { fi: 'Kalenteri', en: 'Calendar' };

  it('returns the text of the chosen language', () => {
    expect(pick(text, 'fi')).toBe('Kalenteri');
    expect(pick(text, 'en')).toBe('Calendar');
  });

  it('falls back to English when the language is missing', () => {
    expect(pick(text, 'sv')).toBe('Calendar');
    expect(pick({ en: 'Only English' }, 'fi')).toBe('Only English');
  });

  it('returns an empty string instead of crashing when nothing is available', () => {
    expect(pick({}, 'fi')).toBe('');
    expect(pick(undefined, 'en')).toBe('');
    expect(pick(null, 'fi')).toBe('');
  });
});

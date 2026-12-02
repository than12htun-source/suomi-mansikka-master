import { describe, expect, it } from 'vitest';
import { emailSchema, findingSchema, PATHOGEN_IDS, waterInputSchema } from '@/lib/schemas';

// Helper: the first problem Zod found, as { path, message }.
const firstIssue = (result) => {
  const issue = result.error.issues[0];
  return { path: issue.path.join('.'), message: issue.message };
};

describe('emailSchema', () => {
  it.each([
    ['Test@Example.com', 'test@example.com'], // lower-cased
    ['  grower@mail.fi  ', 'grower@mail.fi'], // trimmed
    ['a.b+c@sub.domain.org', 'a.b+c@sub.domain.org'],
  ])('accepts "%s" and returns "%s"', (input, expected) => {
    const result = emailSchema.safeParse(input);
    expect(result.success).toBe(true);
    expect(result.data).toBe(expected);
  });

  it.each([
    [''],
    ['   '],
    ['plain'],
    ['@no-user.com'],
    ['no-at.com'],
    ['a@b'],
    ['a b@c.com'],
  ])('rejects "%s" with the code "invalid-email"', (input) => {
    const result = emailSchema.safeParse(input);
    expect(result.success).toBe(false);
    expect(result.error.issues[0].message).toBe('invalid-email');
  });

  it.each([[undefined], [null], [123], [{}]])('rejects a non-string value (%s)', (input) => {
    expect(emailSchema.safeParse(input).success).toBe(false);
  });
});

describe('waterInputSchema', () => {
  const valid = { plants: 10000, stage: 'fruiting', temp: 22 };

  it.each([
    ['default inputs', valid],
    ['zero plants', { ...valid, plants: 0 }],
    ['lowest temperature', { ...valid, temp: 10 }],
    ['highest temperature', { ...valid, temp: 32 }],
    ['each stage: vegetative', { ...valid, stage: 'vegetative' }],
    ['each stage: flowering', { ...valid, stage: 'flowering' }],
  ])('accepts %s', (_name, input) => {
    expect(waterInputSchema.safeParse(input).success).toBe(true);
  });

  // [description, changed fields, expected path, expected error code]
  it.each([
    ['negative plants', { plants: -1 }, 'plants', 'plants-min'],
    ['too many plants', { plants: 10_000_001 }, 'plants', 'plants-max'],
    ['unknown stage', { stage: 'ripe' }, 'stage', 'stage-invalid'],
    ['temperature below 10', { temp: 9 }, 'temp', 'temp-min'],
    ['temperature above 32', { temp: 33 }, 'temp', 'temp-max'],
  ])('rejects %s', (_name, change, path, message) => {
    const result = waterInputSchema.safeParse({ ...valid, ...change });
    expect(result.success).toBe(false);
    expect(firstIssue(result)).toEqual({ path, message });
  });

  it.each([
    ['NaN plants', { plants: NaN }, 'plants'],
    ['plants given as text', { plants: '100' }, 'plants'],
    ['missing temperature', { temp: undefined }, 'temp'],
  ])('rejects %s on the right field', (_name, change, path) => {
    const result = waterInputSchema.safeParse({ ...valid, ...change });
    expect(result.success).toBe(false);
    expect(firstIssue(result).path).toBe(path);
  });
});

describe('findingSchema (saved pest/disease finding)', () => {
  const valid = { field_name: 'North field', pathogen_id: 'botrytis', confidence: 94.2, notes: 'After rain' };

  it('knows the pest and disease ids from the data file', () => {
    expect(PATHOGEN_IDS).toContain('botrytis');
    expect(PATHOGEN_IDS.length).toBeGreaterThanOrEqual(7);
  });

  it.each([
    ['full record', valid],
    ['without notes', { field_name: 'Tunnel 2', pathogen_id: 'mildew', confidence: 91 }],
    ['confidence 0', { ...valid, confidence: 0 }],
    ['confidence 100', { ...valid, confidence: 100 }],
    ['60-character field name', { ...valid, field_name: 'x'.repeat(60) }],
    ['500-character notes', { ...valid, notes: 'n'.repeat(500) }],
  ])('accepts %s', (_name, input) => {
    expect(findingSchema.safeParse(input).success).toBe(true);
  });

  it('trims spaces around text fields', () => {
    const result = findingSchema.safeParse({ ...valid, field_name: '  Tunnel 2  ', notes: '  ok  ' });
    expect(result.data.field_name).toBe('Tunnel 2');
    expect(result.data.notes).toBe('ok');
  });

  // [description, changed fields, expected path, expected error code]
  it.each([
    ['empty field name', { field_name: '' }, 'field_name', 'field-required'],
    ['field name of only spaces', { field_name: '   ' }, 'field_name', 'field-required'],
    ['field name over 60 characters', { field_name: 'x'.repeat(61) }, 'field_name', 'field-too-long'],
    ['unknown pest/disease', { pathogen_id: 'covid' }, 'pathogen_id', 'unknown-pathogen'],
    ['confidence below 0', { confidence: -0.1 }, 'confidence', 'confidence-range'],
    ['confidence above 100', { confidence: 100.1 }, 'confidence', 'confidence-range'],
    ['notes over 500 characters', { notes: 'n'.repeat(501) }, 'notes', 'notes-too-long'],
  ])('rejects %s', (_name, change, path, message) => {
    const result = findingSchema.safeParse({ ...valid, ...change });
    expect(result.success).toBe(false);
    expect(firstIssue(result)).toEqual({ path, message });
  });

  it('rejects a missing field name and a text confidence on the right fields', () => {
    const noName = findingSchema.safeParse({ ...valid, field_name: undefined });
    expect(noName.success).toBe(false);
    expect(firstIssue(noName).path).toBe('field_name');

    const textConfidence = findingSchema.safeParse({ ...valid, confidence: '95' });
    expect(textConfidence.success).toBe(false);
    expect(firstIssue(textConfidence).path).toBe('confidence');
  });

  it('reports every invalid field at once', () => {
    const result = findingSchema.safeParse({ field_name: '', pathogen_id: 'nope', confidence: 500 });
    expect(result.success).toBe(false);
    const paths = result.error.issues.map((i) => i.path.join('.')).sort();
    expect(paths).toEqual(['confidence', 'field_name', 'pathogen_id']);
  });
});

import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { CROPPING_CALENDAR, CULTIVARS, LINKS, PATHOGENS_DB, ZONES_EXPLANATION } from '@/lib/data';
import { SECTIONS } from '@/lib/sections';

const publicDir = path.join(process.cwd(), 'public');
const hasText = (v) => typeof v === 'string' && v.trim().length > 0;
const hasBothLanguages = (o) => hasText(o?.fi) && hasText(o?.en);

describe('cultivar data', () => {
  it('contains exactly 20 varieties with unique ids', () => {
    expect(CULTIVARS).toHaveLength(20);
    expect(new Set(CULTIVARS.map((c) => c.id)).size).toBe(20);
  });

  it.each(CULTIVARS.map((c) => [c.name, c]))('%s is complete and well-formed', (_name, c) => {
    expect(hasText(c.name)).toBe(true);
    expect(hasText(c.origin)).toBe(true);
    expect(hasBothLanguages(c.season)).toBe(true);
    expect(hasBothLanguages(c.desc)).toBe(true);
    expect(c.hardiness).toMatch(/^-\d{2}°C$/);
    expect(c.rating).toBeGreaterThanOrEqual(0);
    expect(c.rating).toBeLessThanOrEqual(5);
  });

  it('marks at least one variety as LUKE recommended', () => {
    expect(CULTIVARS.some((c) => c.standard)).toBe(true);
  });
});

describe('pest and disease data', () => {
  it('has unique ids', () => {
    expect(new Set(PATHOGENS_DB.map((p) => p.id)).size).toBe(PATHOGENS_DB.length);
  });

  it.each(PATHOGENS_DB.map((p) => [p.id, p]))('%s has FI+EN texts, a type and an existing picture', (_id, p) => {
    expect(['pest', 'disease']).toContain(p.type);
    expect(hasBothLanguages(p.name)).toBe(true);
    expect(hasBothLanguages(p.symptoms)).toBe(true);
    expect(hasBothLanguages(p.protection)).toBe(true);
    const file = path.join(publicDir, p.img.replace(/^\//, ''));
    expect(existsSync(file), `missing picture ${p.img}`).toBe(true);
  });
});

describe('calendar, zones, links and sections', () => {
  it('has 4 calendar periods with FI+EN texts', () => {
    expect(CROPPING_CALENDAR).toHaveLength(4);
    for (const item of CROPPING_CALENDAR) {
      expect(hasBothLanguages(item.month)).toBe(true);
      expect(hasBothLanguages(item.title)).toBe(true);
      expect(hasBothLanguages(item.actions)).toBe(true);
    }
  });

  it('has 8 official hardiness zones with FI+EN area and description text', () => {
    expect(ZONES_EXPLANATION).toHaveLength(8);
    for (const z of ZONES_EXPLANATION) {
      expect(hasBothLanguages(z.area)).toBe(true);
      expect(hasBothLanguages(z.desc)).toBe(true);
    }
  });

  it('uses https for every external link', () => {
    for (const l of LINKS) expect(l.href).toMatch(/^https:\/\//);
  });

  it('has 5 sections with unique ids/paths and FI+EN titles', () => {
    expect(SECTIONS).toHaveLength(5);
    expect(new Set(SECTIONS.map((s) => s.id)).size).toBe(5);
    expect(new Set(SECTIONS.map((s) => s.href)).size).toBe(5);
    for (const s of SECTIONS) {
      expect(s.href).toBe(`/${s.id}`);
      expect(hasBothLanguages(s.title)).toBe(true);
      expect(hasBothLanguages(s.desc)).toBe(true);
    }
  });
});

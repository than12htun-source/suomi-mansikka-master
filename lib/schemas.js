import { z } from 'zod';
import { PATHOGENS_DB } from './data';
import { WATER_STAGES } from './water';

// Zod schemas = the rules for what input is valid.
// The error `message` values are short codes (not sentences) so the UI can translate them.

// 1. Login email — used by AuthProvider. Trims spaces and lower-cases the address.
export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email({ message: 'invalid-email' });

// 2. Drip-irrigation calculator inputs — used by SoilWaterContent.
export const waterInputSchema = z.object({
  plants: z.number().min(0, { message: 'plants-min' }).max(10_000_000, { message: 'plants-max' }),
  stage: z.enum(WATER_STAGES, { message: 'stage-invalid' }),
  temp: z.number().min(10, { message: 'temp-min' }).max(32, { message: 'temp-max' }),
});

// 3. A saved pest/disease finding (planned feature US-18 "Keep a log of my findings").
export const PATHOGEN_IDS = PATHOGENS_DB.map((p) => p.id);

export const findingSchema = z.object({
  field_name: z
    .string()
    .trim()
    .min(1, { message: 'field-required' })
    .max(60, { message: 'field-too-long' }),
  pathogen_id: z.enum(PATHOGEN_IDS, { message: 'unknown-pathogen' }),
  confidence: z.number().min(0, { message: 'confidence-range' }).max(100, { message: 'confidence-range' }),
  notes: z.string().trim().max(500, { message: 'notes-too-long' }).optional(),
});

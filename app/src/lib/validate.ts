import type { AppData, Baby, DiaperLog, FeedingPlan, GrowthLog, Settings } from './types';

export const DEFAULT_PLAN: FeedingPlan = {
  milkType: 'both',
  formulaName: '',
  volumePerFeedMl: 60,
  intervalHours: 3,
  intervalFrom: 'start',
  remindersEnabled: true,
  reminderStyle: 'notification',
  reminderLeadMin: 10,
  breastMethod: 'latching',
  pumpRemindersEnabled: false,
  pumpIntervalHours: 3,
  topUpCalcEnabled: false,
  latchRateMlPerMin: 2,
};

export const DEFAULT_SETTINGS: Settings = {
  units: { volume: 'ml', weight: 'kg', length: 'cm' },
  autoBackup: false,
  onboarded: false,
  disclaimerAccepted: false,
};

export const EMPTY_DATA: AppData = {
  babies: [],
  feeds: [],
  pumps: [],
  diapers: [],
  growth: [],
  vaccines: [],
  settings: DEFAULT_SETTINGS,
};

const inRange = (v: number | undefined, min: number, max: number) => v != null && Number.isFinite(v) && v >= min && v <= max;
const positiveOrEmpty = (v: number | undefined) => v == null || (Number.isFinite(v) && v > 0);

/** Returns a list of human-readable problems; empty means valid. */
export function validateBaby(b: Partial<Baby>, today: string): string[] {
  const e: string[] = [];
  const name = b.name?.trim() ?? '';
  if (name.length < 1 || name.length > 40) e.push('Name must be 1–40 characters.');
  if (b.sex !== 'boy' && b.sex !== 'girl') e.push('Choose boy or girl (growth charts are sex-specific).');
  if (!b.birthDate || !/^\d{4}-\d{2}-\d{2}$/.test(b.birthDate)) e.push('Birth date is required.');
  else if (b.birthDate > today) e.push('Birth date cannot be in the future.');
  if (!inRange(b.gestationWeeks, 22, 44)) e.push('Gestation weeks must be between 22 and 44.');
  if (!inRange(b.gestationDays, 0, 6)) e.push('Gestation days must be between 0 and 6.');
  if (!positiveOrEmpty(b.birthWeightKg) || !positiveOrEmpty(b.birthLengthCm) || !positiveOrEmpty(b.birthHeadCm))
    e.push('Birth measurements must be positive numbers.');
  if (b.feeding) e.push(...validatePlan(b.feeding));
  return e;
}

export function validatePlan(p: FeedingPlan): string[] {
  const e: string[] = [];
  if (!inRange(p.volumePerFeedMl, 5, 300)) e.push('Volume per feed must be between 5 and 300 ml (≈0.2–10 oz).');
  if (!inRange(p.intervalHours, 0.5, 8)) e.push('Feed interval must be between 0.5 and 8 hours.');
  if (!inRange(p.reminderLeadMin, 0, 60)) e.push('Reminder lead time must be 0–60 minutes.');
  if (p.milkType !== 'formula' && p.breastMethod && p.breastMethod !== 'latching' && !inRange(p.pumpIntervalHours, 1, 8))
    e.push('Pump interval must be between 1 and 8 hours.');
  if (p.topUpCalcEnabled && !inRange(p.latchRateMlPerMin, 0.5, 15)) e.push('Latch rate must be 0.5–15 ml/min.');
  return e;
}

export function validateDiaper(d: Pick<DiaperLog, 'wet' | 'poop' | 'photoUri'>): string[] {
  const e: string[] = [];
  if (!d.wet && !d.poop) e.push('Pick wet, poop, or both.');
  if (d.photoUri && !d.poop) e.push('Photos can only be attached to poop diapers.');
  return e;
}

export function validateGrowth(g: Pick<GrowthLog, 'weightKg' | 'lengthCm' | 'headCm'>): string[] {
  const vals = [g.weightKg, g.lengthCm, g.headCm];
  if (vals.every((v) => v == null)) return ['Enter at least one measurement.'];
  if (!vals.every(positiveOrEmpty)) return ['Measurements must be positive numbers.'];
  return [];
}

/** Normalises a plan for the chosen milk type so irrelevant options are switched off. */
export function normalisePlan(p: FeedingPlan): FeedingPlan {
  const hasBreast = p.milkType !== 'formula';
  const method = hasBreast ? p.breastMethod ?? 'latching' : undefined;
  return {
    ...p,
    formulaName: p.milkType === 'breast' ? undefined : p.formulaName?.trim() || undefined,
    breastMethod: method,
    pumpRemindersEnabled: !!method && method !== 'latching' && p.pumpRemindersEnabled,
    topUpCalcEnabled: !!method && method !== 'pumping' && p.milkType === 'both' && p.topUpCalcEnabled,
  };
}

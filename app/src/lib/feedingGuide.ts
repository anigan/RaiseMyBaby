import { correctedAgeDays } from './age';
import type { Baby, FeedingPlan, PlanChange } from './types';

const DAY_MS = 86_400_000;

export interface GuideBand {
  /** Inclusive upper bound of (corrected) age in days for this band. */
  maxDays: number;
  label: string;
  minMl: number;
  maxMl: number;
  minHours: number;
  maxHours: number;
  /** Suggested interval within the band. */
  hours: number;
}

/**
 * Typical bottle volumes for healthy term babies (AAP/NHS ranges). Breastfed babies feed on cue; these are
 * a starting point only and the user's care team overrides them.
 */
export const FEEDING_GUIDE: GuideBand[] = [
  { maxDays: 1, label: 'First day', minMl: 5, maxMl: 15, minHours: 2, maxHours: 3, hours: 2.5 },
  { maxDays: 3, label: 'Days 2–3', minMl: 15, maxMl: 30, minHours: 2, maxHours: 3, hours: 2.5 },
  { maxDays: 7, label: 'Days 4–7', minMl: 30, maxMl: 60, minHours: 2, maxHours: 3, hours: 3 },
  { maxDays: 30, label: 'Weeks 2–4', minMl: 60, maxMl: 90, minHours: 2.5, maxHours: 3.5, hours: 3 },
  { maxDays: 60, label: '1–2 months', minMl: 90, maxMl: 120, minHours: 3, maxHours: 4, hours: 3 },
  { maxDays: 120, label: '2–4 months', minMl: 120, maxMl: 150, minHours: 3, maxHours: 4, hours: 3.5 },
  { maxDays: 180, label: '4–6 months', minMl: 150, maxMl: 210, minHours: 4, maxHours: 5, hours: 4 },
  { maxDays: Infinity, label: '6–12 months (with solids)', minMl: 180, maxMl: 240, minHours: 4, maxHours: 5, hours: 4 },
];

/** Typical total daily intake from milk alone, ml per kg per day, capped at ~1 litre. */
const ML_PER_KG_DAY = 150;
const MAX_DAILY_ML = 1000;

export interface PlanSuggestion {
  band: GuideBand;
  ageDays: number;
  volumePerFeedMl: number;
  intervalHours: number;
  /** 'weight' when derived from the latest weight, 'age' otherwise. */
  basis: 'weight' | 'age';
}

const round5 = (n: number) => Math.round(n / 5) * 5;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export function guideBand(ageDays: number): GuideBand {
  return FEEDING_GUIDE.find((b) => Math.max(0, ageDays) <= b.maxDays) ?? FEEDING_GUIDE[FEEDING_GUIDE.length - 1];
}

/** Suggests a plan from corrected age, refined by weight when known (kept inside the age band). */
export function suggestPlan(
  baby: Pick<Baby, 'birthDate' | 'gestationWeeks' | 'gestationDays'>,
  at: Date = new Date(),
  weightKg?: number,
): PlanSuggestion {
  const ageDays = Math.max(0, correctedAgeDays(baby, at));
  const band = guideBand(ageDays);
  const intervalHours = band.hours;
  let volume = (band.minMl + band.maxMl) / 2;
  let basis: PlanSuggestion['basis'] = 'age';
  // Weight-based intake only makes sense once milk supply/intake has ramped up (after the first week).
  if (weightKg && weightKg > 0 && ageDays > 7) {
    const daily = Math.min(MAX_DAILY_ML, weightKg * ML_PER_KG_DAY);
    volume = clamp(daily / (24 / intervalHours), band.minMl, band.maxMl);
    basis = 'weight';
  }
  return { band, ageDays, volumePerFeedMl: Math.max(5, round5(volume)), intervalHours, basis };
}

export function snapshotPlan(plan: FeedingPlan, date: string): PlanChange {
  return {
    date,
    milkType: plan.milkType,
    formulaName: plan.formulaName,
    volumePerFeedMl: plan.volumePerFeedMl,
    intervalHours: plan.intervalHours,
    intervalFrom: plan.intervalFrom,
  };
}

const KEYS = ['milkType', 'formulaName', 'volumePerFeedMl', 'intervalHours', 'intervalFrom'] as const;
type PlanCore = Pick<FeedingPlan, (typeof KEYS)[number]>;

export function planChanged(a: PlanCore, b: PlanCore): boolean {
  return KEYS.some((k) => (a[k] ?? '') !== (b[k] ?? ''));
}

/**
 * Applies a saved plan to a baby: appends to the plan history when the schedule changed (seeding the
 * history with the previous plan for profiles created before history existed) and marks the plan reviewed.
 */
export function withPlan(prev: Baby | undefined, next: Baby, now: Date = new Date()): Baby {
  const iso = now.toISOString();
  const history = [...(prev?.planHistory ?? [])];
  if (!history.length && prev) history.push(snapshotPlan(prev.feeding, prev.createdAt));
  const last = history[history.length - 1];
  if (!last) history.push(snapshotPlan(next.feeding, next.createdAt));
  else if (planChanged(last, next.feeding)) history.push(snapshotPlan(next.feeding, iso));
  return { ...next, planHistory: history, planReviewedAt: iso };
}

export const DEFAULT_REVIEW_WEEKS = 2;

/** When the next plan review is due, or undefined when reviews are switched off. */
export function planReviewDue(baby: Pick<Baby, 'planReviewWeeks' | 'planReviewedAt' | 'createdAt'>): Date | undefined {
  const weeks = baby.planReviewWeeks ?? DEFAULT_REVIEW_WEEKS;
  if (!weeks) return undefined;
  const from = new Date(baby.planReviewedAt ?? baby.createdAt).getTime();
  return new Date(from + weeks * 7 * DAY_MS);
}

export function isPlanReviewDue(baby: Pick<Baby, 'planReviewWeeks' | 'planReviewedAt' | 'createdAt'>, now: Date = new Date()) {
  const due = planReviewDue(baby);
  return !!due && due.getTime() <= now.getTime();
}

export const planReviewReminderId = (babyId: string) => `plan-review-${babyId}`;

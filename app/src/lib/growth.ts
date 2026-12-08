import {
  BOYS_HCFA, BOYS_LFA, BOYS_WFA, GIRLS_HCFA, GIRLS_LFA, GIRLS_WFA, type LMS,
} from '../data/who';
import type { GrowthLog, Sex } from './types';

export type Metric = 'weight' | 'length' | 'head';
export const MAX_MONTHS = 60;

const TABLES: Record<Sex, Record<Metric, LMS[]>> = {
  boy: { weight: BOYS_WFA, length: BOYS_LFA, head: BOYS_HCFA },
  girl: { weight: GIRLS_WFA, length: GIRLS_LFA, head: GIRLS_HCFA },
};

/** Linearly interpolates LMS parameters for a fractional age in months (0–60). */
export function lmsAt(sex: Sex, metric: Metric, months: number): LMS | undefined {
  if (!(months >= 0) || months > MAX_MONTHS) return undefined;
  const table = TABLES[sex][metric];
  const lo = Math.floor(months);
  const hi = Math.min(lo + 1, MAX_MONTHS);
  const t = months - lo;
  const a = table[lo];
  const b = table[hi];
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

export function valueAtZ([L, M, S]: LMS, z: number): number {
  return L === 0 ? M * Math.exp(S * z) : M * (1 + L * S * z) ** (1 / L);
}

/** WHO LMS z-score with the WHO restricted adjustment beyond ±3 SD. */
export function zScore(lms: LMS, x: number): number {
  const [L, M, S] = lms;
  const z = L === 0 ? Math.log(x / M) / S : ((x / M) ** L - 1) / (L * S);
  if (z > 3) {
    const sd3 = valueAtZ(lms, 3);
    return 3 + (x - sd3) / (sd3 - valueAtZ(lms, 2));
  }
  if (z < -3) {
    const sd3 = valueAtZ(lms, -3);
    return -3 + (x - sd3) / (valueAtZ(lms, -2) - sd3);
  }
  return z;
}

/** Standard normal CDF (Abramowitz–Stegun 7.1.26, error < 1.5e-7). */
export function normalCdf(z: number): number {
  const sign = z < 0 ? -1 : 1;
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return 0.5 * (1 + sign * y);
}

export function percentileFor(sex: Sex, metric: Metric, months: number, value: number): number | undefined {
  const lms = lmsAt(sex, metric, months);
  if (!lms || !(value > 0)) return undefined;
  return normalCdf(zScore(lms, value)) * 100;
}

export const CURVE_PERCENTILES = [3, 15, 50, 85, 97] as const;
export type CurvePercentile = (typeof CURVE_PERCENTILES)[number];
const Z_FOR: Record<CurvePercentile, number> = { 3: -1.8808, 15: -1.0364, 50: 0, 85: 1.0364, 97: 1.8808 };

/** Percentile curves as arrays of [months, value] sampled every `step` months. */
export function percentileCurves(sex: Sex, metric: Metric, maxMonths = MAX_MONTHS, step = 0.25) {
  const curves = {} as Record<CurvePercentile, [number, number][]>;
  for (const p of CURVE_PERCENTILES) {
    const pts: [number, number][] = [];
    for (let m = 0; m <= maxMonths + 1e-9; m += step) {
      pts.push([m, valueAtZ(lmsAt(sex, metric, Math.min(m, MAX_MONTHS))!, Z_FOR[p])]);
    }
    curves[p] = pts;
  }
  return curves;
}

export function ordinal(n: number): string {
  const r = Math.round(n);
  const s = ['th', 'st', 'nd', 'rd'];
  const v = r % 100;
  return r + (s[(v - 20) % 10] || s[v] || s[0]);
}

export function describePercentile(p: number | undefined): string {
  if (p == null) return 'outside chart range';
  if (p < 0.1) return '<0.1st percentile';
  if (p > 99.9) return '>99.9th percentile';
  return `${ordinal(Math.min(99, Math.max(1, p)))} percentile`;
}

/** Most recent recorded weight for a baby, if any. */
export function latestWeight(growth: Pick<GrowthLog, 'babyId' | 'date' | 'weightKg'>[], babyId: string): number | undefined {
  let best: { date: string; w: number } | undefined;
  for (const g of growth) {
    if (g.babyId !== babyId || g.weightKg == null) continue;
    if (!best || g.date > best.date) best = { date: g.date, w: g.weightKg };
  }
  return best?.w;
}

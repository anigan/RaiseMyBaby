import type { Baby } from './types';

const DAY_MS = 86_400_000;
export const DAYS_PER_MONTH = 30.4375;
/** 40 weeks is considered term for corrected-age calculations. */
const TERM_DAYS = 280;
/** Babies born before 37 weeks are preterm. */
const PRETERM_LIMIT_DAYS = 259;

function dayNumber(d: Date): number {
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY_MS;
}

/** Parses a yyyy-mm-dd string as a local date (not UTC) to avoid off-by-one errors. */
export function parseLocalDate(isoDate: string): Date {
  const [y, m, d] = isoDate.slice(0, 10).split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function toLocalDateString(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function gestationTotalDays(baby: Pick<Baby, 'gestationWeeks' | 'gestationDays'>): number {
  return baby.gestationWeeks * 7 + (baby.gestationDays ?? 0);
}

export function isPreterm(baby: Pick<Baby, 'gestationWeeks' | 'gestationDays'>): boolean {
  return gestationTotalDays(baby) < PRETERM_LIMIT_DAYS;
}

export function actualAgeDays(birthDate: string, at: Date = new Date()): number {
  return Math.round(dayNumber(at) - dayNumber(parseLocalDate(birthDate)));
}

/**
 * Corrected (adjusted) age = chronological age − weeks born early (relative to 40 weeks).
 * Equals the actual age for term babies. May be negative before the due date.
 */
export function correctedAgeDays(
  baby: Pick<Baby, 'birthDate' | 'gestationWeeks' | 'gestationDays'>,
  at: Date = new Date(),
): number {
  const actual = actualAgeDays(baby.birthDate, at);
  if (!isPreterm(baby)) return actual;
  return actual - (TERM_DAYS - gestationTotalDays(baby));
}

export function describeAge(days: number): string {
  if (days < 0) {
    const w = Math.floor(-days / 7);
    const d = -days % 7;
    return `${w}w ${d}d before due date`;
  }
  if (days < 14) return `${days} day${days === 1 ? '' : 's'}`;
  if (days < 98) {
    const w = Math.floor(days / 7);
    const d = days % 7;
    return d ? `${w}w ${d}d` : `${w} weeks`;
  }
  const months = Math.floor(days / DAYS_PER_MONTH);
  const w = Math.floor((days - months * DAYS_PER_MONTH) / 7);
  return w ? `${months}m ${w}w` : `${months} months`;
}

export function daysToMonths(days: number): number {
  return days / DAYS_PER_MONTH;
}

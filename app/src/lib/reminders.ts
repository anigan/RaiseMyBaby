import type { FeedingPlan, PumpLog } from './types';

const HOUR_MS = 3_600_000;

export function latestPump(pumps: PumpLog[], babyId: string): PumpLog | undefined {
  let best: PumpLog | undefined;
  for (const p of pumps) if (p.babyId === babyId && (!best || p.time > best.time)) best = p;
  return best;
}

export function nextPumpDue(last: PumpLog | undefined, plan: Pick<FeedingPlan, 'pumpIntervalHours'>): Date | undefined {
  if (!last) return undefined;
  return new Date(new Date(last.time).getTime() + plan.pumpIntervalHours * HOUR_MS);
}

/** Vaccine reminders: the evening before at 18:00 and 2 hours before the appointment. */
export function vaccineReminderTimes(due: Date): { eve: Date; twoHours: Date } {
  const eve = new Date(due);
  eve.setDate(eve.getDate() - 1);
  eve.setHours(18, 0, 0, 0);
  return { eve, twoHours: new Date(due.getTime() - 2 * HOUR_MS) };
}

export const feedReminderId = (babyId: string) => `feed-${babyId}`;
export const pumpReminderId = (babyId: string) => `pump-${babyId}`;
export const vaccineReminderIds = (vaccineId: string) => [`vax-${vaccineId}-eve`, `vax-${vaccineId}-2h`];

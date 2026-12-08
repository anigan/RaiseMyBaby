import { parseLocalDate } from './age';
import type { ScheduleDose, VaccineSchedule } from '../data/vaccineSchedules';
import type { AppointmentKind, Vaccine } from './types';

export const isCheckup = (v: Pick<Vaccine, 'kind'>) => v.kind === 'checkup';

export const DEFAULT_VACCINE_HOUR = 9;

/** Due date = birth date + months + weeks + days (chronological age, even for preterm babies), at 09:00. */
export function doseDueDate(birthDate: string, at: ScheduleDose['at'], hour = DEFAULT_VACCINE_HOUR): Date {
  const b = parseLocalDate(birthDate);
  const months = at.months ?? 0;
  const target = new Date(b.getFullYear(), b.getMonth() + months, 1);
  // Clamp e.g. 31 Jan + 1 month to the last day of February.
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(b.getDate(), lastDay) + (at.weeks ?? 0) * 7 + (at.days ?? 0));
  target.setHours(hour, 0, 0, 0);
  return target;
}

export const scheduleKey = (scheduleId: string, doseKey: string) => `${scheduleId}:${doseKey}`;

export interface GenerateOptions {
  babyId: string;
  birthDate: string;
  existing: Pick<Vaccine, 'babyId' | 'scheduleKey'>[];
  now?: Date;
  /** Mark doses whose due date has already passed as done. */
  markPastDone?: boolean;
  includeConditional?: boolean;
  newId: () => string;
}

/** Builds vaccine (or well-child check-up) entries for a schedule, skipping doses this baby already has. */
export function generateFromSchedule(
  schedule: Pick<VaccineSchedule, 'doses'> & { id: string },
  o: GenerateOptions & { kind?: AppointmentKind },
): Vaccine[] {
  const now = o.now ?? new Date();
  const have = new Set(o.existing.filter((v) => v.babyId === o.babyId && v.scheduleKey).map((v) => v.scheduleKey));
  const out: Vaccine[] = [];
  for (const dose of schedule.doses) {
    if (dose.conditional && !o.includeConditional) continue;
    const key = scheduleKey(schedule.id, dose.key);
    if (have.has(key)) continue;
    const due = doseDueDate(o.birthDate, dose.at);
    const past = due.getTime() < now.getTime();
    const done = !!o.markPastDone && past;
    out.push({
      id: o.newId(),
      babyId: o.babyId,
      kind: o.kind ?? 'vaccine',
      name: dose.name,
      due: due.toISOString(),
      done,
      doneDate: done ? due.toISOString() : undefined,
      notes: [dose.age, dose.note].filter(Boolean).join(' · ') || undefined,
      source: 'schedule',
      scheduleKey: key,
    });
  }
  return out;
}

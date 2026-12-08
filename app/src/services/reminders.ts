import { format } from 'date-fns';
import { latestFeed, nextFeedDue } from '@/lib/feeding';
import { planReviewDue, planReviewReminderId } from '@/lib/feedingGuide';
import {
  feedReminderId,
  latestPump,
  nextPumpDue,
  pumpReminderId,
  vaccineReminderIds,
  vaccineReminderTimes,
} from '@/lib/reminders';
import type { Vaccine } from '@/lib/types';
import { formatVolume } from '@/lib/units';
import { getData, useStore } from '@/store';
import { setSystemAlarm } from './alarm';
import { cancelReminder, scheduleAt } from './notifications';

/** Recomputes the next feed reminder for a baby. Returns the due time (if any). */
export async function rescheduleFeed(babyId: string, opts: { setClockAlarm?: boolean } = {}): Promise<Date | undefined> {
  const { babies, feeds, settings } = getData();
  const baby = babies.find((b) => b.id === babyId);
  await cancelReminder(feedReminderId(babyId));
  if (!baby) return undefined;
  const plan = baby.feeding;
  const last = latestFeed(feeds, babyId);
  // While a latch feed counted from its end is still running, there is no due time yet.
  if (last && !last.end && last.kind === 'latch' && plan.intervalFrom === 'end') return undefined;
  const due = nextFeedDue(last, plan);
  if (!due || !plan.remindersEnabled) return due;
  const fireAt = new Date(due.getTime() - plan.reminderLeadMin * 60_000);
  const lead = plan.reminderLeadMin;
  await scheduleAt(
    feedReminderId(babyId),
    'feeds',
    fireAt,
    lead ? `🍼 ${baby.name}'s feed in ${lead} min` : `🍼 Time to feed ${baby.name}`,
    `Due at ${format(due, 'h:mm a')} · ${formatVolume(plan.volumePerFeedMl, settings.units)}`,
    `/feed?babyId=${babyId}`,
  );
  if (opts.setClockAlarm && plan.reminderStyle === 'alarm' && fireAt.getTime() > Date.now()) {
    await setSystemAlarm(fireAt, `Feed ${baby.name}`, true);
  }
  return due;
}

export async function reschedulePump(babyId: string): Promise<Date | undefined> {
  const { babies, pumps } = getData();
  const baby = babies.find((b) => b.id === babyId);
  await cancelReminder(pumpReminderId(babyId));
  if (!baby) return undefined;
  const due = nextPumpDue(latestPump(pumps, babyId), baby.feeding);
  if (!due || !baby.feeding.pumpRemindersEnabled) return due;
  await scheduleAt(pumpReminderId(babyId), 'pumps', due, '🧴 Time to pump', `It has been ${baby.feeding.pumpIntervalHours} h since your last session.`, `/pump?babyId=${babyId}`);
  return due;
}

export async function scheduleVaccine(v: Vaccine): Promise<string[]> {
  await cancelVaccine(v);
  if (v.done) return [];
  const baby = getData().babies.find((b) => b.id === v.babyId);
  const due = new Date(v.due);
  const { eve, twoHours } = vaccineReminderTimes(due);
  const [eveId, twoId] = vaccineReminderIds(v.id);
  const who = baby?.name ?? 'Baby';
  const e = v.kind === 'checkup' ? '🩺' : '💉';
  const ids = await Promise.all([
    scheduleAt(eveId, 'vaccines', eve, `${e} ${who}'s ${v.name} is tomorrow`, `Appointment at ${format(due, 'EEE d MMM, h:mm a')}`, '/vaccines'),
    scheduleAt(twoId, 'vaccines', twoHours, `${e} ${v.name} in 2 hours`, `${who}'s appointment at ${format(due, 'h:mm a')}`, '/vaccines'),
  ]);
  return ids.filter((x): x is string => !!x);
}

export async function cancelVaccine(v: Pick<Vaccine, 'id'>) {
  await Promise.all(vaccineReminderIds(v.id).map(cancelReminder));
}

/** Reminds the parent (at 10:00 on the due day) to review the feeding plan as baby grows. */
export async function schedulePlanReview(babyId: string): Promise<void> {
  await cancelReminder(planReviewReminderId(babyId));
  const baby = getData().babies.find((b) => b.id === babyId);
  if (!baby) return;
  const due = planReviewDue(baby);
  if (!due) return;
  const at = new Date(due);
  at.setHours(10, 0, 0, 0);
  if (at.getTime() < due.getTime()) at.setDate(at.getDate() + 1);
  await scheduleAt(
    planReviewReminderId(babyId),
    'feeds',
    at,
    `📈 Time to review ${baby.name}'s feeding plan`,
    `Babies' needs change fast — check volume and timing (currently ${formatVolume(baby.feeding.volumePerFeedMl, getData().settings.units)} every ${baby.feeding.intervalHours} h).`,
    `/plan?babyId=${babyId}`,
  );
}

/** Rebuilds every reminder from stored data (app start, after restore, after plan changes). */
export async function rescheduleAll() {
  const { babies, vaccines } = getData();
  for (const b of babies) {
    await rescheduleFeed(b.id);
    await reschedulePump(b.id);
    await schedulePlanReview(b.id);
  }
  const upsert = useStore.getState().upsert;
  for (const v of vaccines) {
    if (v.done) continue;
    const ids = await scheduleVaccine(v);
    upsert('vaccines', { ...v, notificationIds: ids });
  }
}

import { actualAgeDays, correctedAgeDays, daysToMonths, isPreterm } from './age';
import type { MilestoneStage } from '../data/milestones';
import type { Baby } from './types';

type AgeBaby = Pick<Baby, 'birthDate' | 'gestationWeeks' | 'gestationDays'>;

/** Corrected age is used for babies born before 37 weeks until their second birthday (actual age). */
export function milestoneAge(baby: AgeBaby, at: Date = new Date()): { months: number; corrected: boolean } {
  const actual = daysToMonths(actualAgeDays(baby.birthDate, at));
  if (isPreterm(baby) && actual < 24) return { months: Math.max(0, daysToMonths(correctedAgeDays(baby, at))), corrected: true };
  return { months: actual, corrected: false };
}

/** Index of the checklist to show: the latest stage the child has reached, or the first one for young babies. */
export function currentStageIndex(stages: Pick<MilestoneStage, 'months'>[], months: number): number {
  let idx = 0;
  stages.forEach((s, i) => {
    if (s.months <= months + 1e-9) idx = i;
  });
  return idx;
}

export function stageProgress(stage: Pick<MilestoneStage, 'milestones'>, achieved: Record<string, string> | undefined) {
  const total = stage.milestones.length;
  const done = stage.milestones.filter((m) => !!achieved?.[m.key]).length;
  return { done, total };
}

/** Returns a new map with the milestone ticked (on `date`) or unticked. */
export function toggleMilestone(achieved: Record<string, string> | undefined, key: string, date: string): Record<string, string> {
  const next = { ...(achieved ?? {}) };
  if (next[key]) delete next[key];
  else next[key] = date;
  return next;
}

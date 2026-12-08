import type { FeedLog, FeedingPlan } from './types';

const HOUR_MS = 3_600_000;

export function feedVolumeMl(f: FeedLog): number {
  return (f.breastMilkMl ?? 0) + (f.formulaMl ?? 0) + (f.latchTransferMl ?? 0);
}

export function latestFeed(feeds: FeedLog[], babyId: string): FeedLog | undefined {
  let best: FeedLog | undefined;
  for (const f of feeds) {
    if (f.babyId !== babyId) continue;
    if (!best || f.start > best.start) best = f;
  }
  return best;
}

/** The next feed is due `intervalHours` after the start or end of the previous feed. */
export function nextFeedDue(
  last: FeedLog | undefined,
  plan: Pick<FeedingPlan, 'intervalHours' | 'intervalFrom'>,
): Date | undefined {
  if (!last) return undefined;
  const anchor = plan.intervalFrom === 'end' && last.end ? last.end : last.start;
  return new Date(new Date(anchor).getTime() + plan.intervalHours * HOUR_MS);
}

export interface TopUpInput {
  targetMl: number;
  /** Test-weigh: baby weight before and after the feed in grams (1 g ≈ 1 ml breast milk). */
  weightBeforeG?: number;
  weightAfterG?: number;
  /** Fallback estimate: minutes of effective latching × rate. */
  latchMinutes?: number;
  rateMlPerMin?: number;
}

export interface TopUpResult {
  transferredMl: number;
  method: 'weighed' | 'estimated';
  topUpMl: number;
}

/** Formula top-up after latching = target volume − milk transferred, rounded up to the nearest 5 ml. */
export function calcTopUp(input: TopUpInput): TopUpResult {
  let transferred: number;
  let method: TopUpResult['method'];
  if (input.weightBeforeG != null && input.weightAfterG != null) {
    transferred = Math.max(0, input.weightAfterG - input.weightBeforeG);
    method = 'weighed';
  } else {
    transferred = Math.max(0, (input.latchMinutes ?? 0) * (input.rateMlPerMin ?? 0));
    method = 'estimated';
  }
  const raw = Math.max(0, input.targetMl - transferred);
  return { transferredMl: Math.round(transferred), method, topUpMl: Math.ceil(raw / 5) * 5 };
}

export function minutesBetween(a: string, b: string): number {
  return Math.max(0, Math.round((new Date(b).getTime() - new Date(a).getTime()) / 60000));
}

export function formatDuration(ms: number): string {
  const total = Math.floor(Math.abs(ms) / 60000);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return h ? `${h}h ${m}m` : `${m}m`;
}

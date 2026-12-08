/// <reference types="jest" />
import { isPlanReviewDue, planReviewDue, suggestPlan, withPlan } from '../lib/feedingGuide';
import { searchFormulas } from '../lib/formulaSearch';
import { latestWeight, percentileFor } from '../lib/growth';
import type { Baby } from '../lib/types';
import { DEFAULT_PLAN } from '../lib/validate';

const baby = (over: Partial<Baby> = {}): Baby => ({
  id: 'b',
  name: 'Bean',
  sex: 'girl',
  birthDate: '2025-01-01',
  gestationWeeks: 40,
  gestationDays: 0,
  avatar: '🐣',
  color: '#fff',
  feeding: { ...DEFAULT_PLAN },
  createdAt: '2025-01-01T08:00:00.000Z',
  ...over,
});

describe('feeding guide', () => {
  it('suggests by age band', () => {
    const s = suggestPlan(baby(), new Date(2025, 0, 3));
    expect(s.band.label).toBe('Days 2–3');
    expect(s.basis).toBe('age');
  });
  it('uses corrected age for preterm babies', () => {
    const s = suggestPlan(baby({ gestationWeeks: 34 }), new Date(2025, 1, 20));
    expect(s.ageDays).toBe(50 - 42);
  });
  it('refines by weight but stays within the band', () => {
    const s = suggestPlan(baby(), new Date(2025, 1, 15), 10);
    expect(s.basis).toBe('weight');
    expect(s.volumePerFeedMl).toBe(s.band.maxMl);
  });
  it('records plan history only when the schedule changes', () => {
    const v1 = baby();
    const first = withPlan(undefined, v1, new Date('2025-01-02T00:00:00Z'));
    expect(first.planHistory).toHaveLength(1);
    const same = withPlan(first, { ...first }, new Date('2025-01-10T00:00:00Z'));
    expect(same.planHistory).toHaveLength(1);
    expect(same.planReviewedAt).toBe('2025-01-10T00:00:00.000Z');
    const changed = withPlan(same, { ...same, feeding: { ...same.feeding, volumePerFeedMl: 90 } }, new Date('2025-01-20T00:00:00Z'));
    expect(changed.planHistory?.map((p) => p.volumePerFeedMl)).toEqual([60, 90]);
  });
  it('seeds history for profiles created before history existed', () => {
    const old = baby();
    const next = withPlan(old, { ...old, feeding: { ...old.feeding, intervalHours: 4 } });
    expect(next.planHistory?.map((p) => p.intervalHours)).toEqual([3, 4]);
  });
  it('knows when a review is due', () => {
    const b = baby({ planReviewWeeks: 2, planReviewedAt: '2025-01-01T00:00:00.000Z' });
    expect(planReviewDue(b)?.toISOString()).toBe('2025-01-15T00:00:00.000Z');
    expect(isPlanReviewDue(b, new Date('2025-01-14T00:00:00Z'))).toBe(false);
    expect(isPlanReviewDue(b, new Date('2025-01-16T00:00:00Z'))).toBe(true);
    expect(planReviewDue({ ...b, planReviewWeeks: 0 })).toBeUndefined();
  });
});

describe('formula search', () => {
  const labels = (q: string) => searchFormulas(q, 20).map((f) => `${f.brand} ${f.name}`);
  it('prefix-matches brands', () => {
    expect(labels('apta').length).toBeGreaterThan(0);
    expect(labels('apta').every((l) => l.startsWith('Aptamil'))).toBe(true);
  });
  it('matches punctuation-insensitively and by type', () => {
    expect(labels('enfamil a.r.')).toContain('Enfamil A.R.');
    expect(labels('reflux')).toEqual(expect.arrayContaining(['Enfamil A.R.', 'SMA PRO Anti-Reflux']));
    expect(labels('cow &').some((l) => l.startsWith('Cow & Gate'))).toBe(true);
  });
  it('returns nothing for empty or unknown queries', () => {
    expect(searchFormulas('  ')).toEqual([]);
    expect(searchFormulas('zzzzqq')).toEqual([]);
  });
});

describe('growth', () => {
  it('puts the WHO median near the 50th percentile', () => {
    expect(percentileFor('boy', 'weight', 0, 3.35)).toBeGreaterThan(45);
    expect(percentileFor('boy', 'weight', 0, 3.35)).toBeLessThan(55);
  });
  it('finds the latest weight', () => {
    const g = [
      { babyId: 'b', date: '2025-01-01', weightKg: 3.2 },
      { babyId: 'b', date: '2025-02-01', weightKg: 4.1 },
      { babyId: 'b', date: '2025-03-01' },
      { babyId: 'x', date: '2025-04-01', weightKg: 9 },
    ];
    expect(latestWeight(g, 'b')).toBe(4.1);
    expect(latestWeight(g, 'none')).toBeUndefined();
  });
});

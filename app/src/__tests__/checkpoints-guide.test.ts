/// <reference types="jest" />
import { CHECKUP_SCHEDULE } from '../data/checkups';
import { GUIDE_ARTICLES } from '../data/guide';
import { MILESTONE_STAGES } from '../data/milestones';
import { VACCINE_SCHEDULES } from '../data/vaccineSchedules';
import { BOYS_WFA, GIRLS_LFA } from '../data/who';
import { articlesForAge, searchGuide } from '../lib/guide';
import { lmsAt, percentileFor } from '../lib/growth';
import { currentStageIndex, milestoneAge, stageProgress, toggleMilestone } from '../lib/milestones';
import { generateFromSchedule } from '../lib/vaccineSchedule';

let n = 0;
const newId = () => `x${n++}`;

describe('growth standards to 5 years', () => {
  it('has 61 monthly LMS rows and known WHO medians at 60 months', () => {
    expect(BOYS_WFA).toHaveLength(61);
    expect(lmsAt('boy', 'weight', 60)![1]).toBeCloseTo(18.3, 0);
    expect(GIRLS_LFA[60][1]).toBeCloseTo(109.4, 0);
    expect(percentileFor('girl', 'length', 60, GIRLS_LFA[60][1])).toBeCloseTo(50, 0);
    expect(lmsAt('boy', 'weight', 61)).toBeUndefined();
  });
});

describe('schedules to 5 years', () => {
  it('has unique dose keys and reaches 4+ years in every country', () => {
    for (const s of [...VACCINE_SCHEDULES, CHECKUP_SCHEDULE]) {
      const keys = s.doses.map((d) => d.key);
      expect(new Set(keys).size).toBe(keys.length);
      expect(Math.max(...s.doses.map((d) => d.at.months ?? 0))).toBeGreaterThanOrEqual(40);
    }
  });

  it('generates check-ups with kind=checkup and does not duplicate on re-apply', () => {
    const o = { babyId: 'b', birthDate: '2026-01-10', existing: [], newId, kind: 'checkup' as const, now: new Date(2026, 6, 1) };
    const first = generateFromSchedule(CHECKUP_SCHEDULE, { ...o, markPastDone: true });
    expect(first).toHaveLength(CHECKUP_SCHEDULE.doses.length);
    expect(first.every((v) => v.kind === 'checkup' && v.scheduleKey?.startsWith('checkups:'))).toBe(true);
    expect(first.find((v) => v.scheduleKey === 'checkups:m4')!.done).toBe(true);
    expect(first.find((v) => v.scheduleKey === 'checkups:y5')!.done).toBe(false);
    expect(generateFromSchedule(CHECKUP_SCHEDULE, { ...o, existing: first })).toHaveLength(0);
  });
});

describe('milestones', () => {
  const at = new Date(2026, 6, 1);
  it('uses corrected age for preterm babies before 2 years', () => {
    const preterm = { birthDate: '2026-01-01', gestationWeeks: 32, gestationDays: 0 };
    const a = milestoneAge(preterm, at);
    expect(a.corrected).toBe(true);
    expect(a.months).toBeCloseTo(4, 0);
    expect(milestoneAge({ ...preterm, birthDate: '2023-01-01' }, at).corrected).toBe(false);
    expect(milestoneAge({ ...preterm, gestationWeeks: 39 }, at)).toEqual({ months: expect.any(Number), corrected: false });
  });

  it('picks the reached stage and tracks progress', () => {
    expect(currentStageIndex(MILESTONE_STAGES, 1)).toBe(0);
    expect(MILESTONE_STAGES[currentStageIndex(MILESTONE_STAGES, 10)].months).toBe(9);
    expect(MILESTONE_STAGES[currentStageIndex(MILESTONE_STAGES, 70)].months).toBe(60);
    const stage = MILESTONE_STAGES[0];
    const k = stage.milestones[0].key;
    const on = toggleMilestone(undefined, k, '2026-03-01');
    expect(stageProgress(stage, on).done).toBe(1);
    expect(toggleMilestone(on, k, '2026-03-02')[k]).toBeUndefined();
  });

  it('has unique milestone keys', () => {
    const keys = MILESTONE_STAGES.flatMap((s) => s.milestones.map((m) => m.key));
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe('guide', () => {
  it('has unique ids and the requested topics', () => {
    const ids = GUIDE_ARTICLES.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ['starting-solids', 'burping', 'holding-baby', 'startle-reflex']) expect(ids).toContain(id);
  });

  it('finds articles by synonym and ranks title hits first', () => {
    expect(searchGuide(GUIDE_ARTICLES, 'moro')[0].id).toBe('startle-reflex');
    expect(searchGuide(GUIDE_ARTICLES, 'startle')[0].id).toBe('startle-reflex');
    expect(searchGuide(GUIDE_ARTICLES, 'Burping')[0].id).toBe('burping');
    expect(searchGuide(GUIDE_ARTICLES, 'zzqqxx')).toHaveLength(0);
    expect(searchGuide(GUIDE_ARTICLES, '', 'sleep').every((a) => a.category === 'sleep')).toBe(true);
  });

  it('suggests age-relevant articles', () => {
    expect(articlesForAge(GUIDE_ARTICLES, 5, 50).map((a) => a.id)).toContain('starting-solids');
    expect(articlesForAge(GUIDE_ARTICLES, 30, 50).map((a) => a.id)).not.toContain('startle-reflex');
  });
});

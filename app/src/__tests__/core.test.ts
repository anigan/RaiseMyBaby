/// <reference types="jest" />
import { actualAgeDays, correctedAgeDays, describeAge, isPreterm, parseLocalDate, toLocalDateString } from '../lib/age';
import { cmTo, formatWeight, mlTo, parseNum, toKg, toMl } from '../lib/units';
import { calcTopUp, nextFeedDue } from '../lib/feeding';
import type { FeedLog } from '../lib/types';

describe('units', () => {
  it('round-trips volume', () => {
    expect(mlTo(toMl(4, 'oz'), 'oz')).toBe(4);
    expect(mlTo(120, 'ml')).toBe(120);
  });
  it('formats lb + oz', () => {
    expect(formatWeight(toKg(7.5, 'lb'), { volume: 'oz', weight: 'lb', length: 'in' })).toBe('7 lb 8 oz');
  });
  it('converts length', () => expect(cmTo(50.8, 'in')).toBe(20));
  it('parses comma decimals', () => {
    expect(parseNum('3,5')).toBe(3.5);
    expect(parseNum('')).toBeUndefined();
    expect(parseNum('abc')).toBeUndefined();
  });
});

describe('age', () => {
  const preterm = { birthDate: '2025-01-01', gestationWeeks: 32, gestationDays: 0 };
  it('parses local dates without timezone shift', () => {
    expect(toLocalDateString(parseLocalDate('2025-03-09'))).toBe('2025-03-09');
  });
  it('computes actual and corrected age', () => {
    const at = parseLocalDate('2025-03-12');
    expect(actualAgeDays('2025-01-01', at)).toBe(70);
    expect(isPreterm(preterm)).toBe(true);
    expect(correctedAgeDays(preterm, at)).toBe(70 - 56);
    expect(correctedAgeDays({ ...preterm, gestationWeeks: 39 }, at)).toBe(70);
  });
  it('describes age', () => {
    expect(describeAge(1)).toBe('1 day');
    expect(describeAge(23)).toBe('3w 2d');
    expect(describeAge(-10)).toBe('1w 3d before due date');
  });
});

describe('feeding', () => {
  const feed = { id: 'f', babyId: 'b', kind: 'bottle', start: '2025-01-01T10:00:00.000Z', end: '2025-01-01T10:30:00.000Z' } as FeedLog;
  it('counts the next feed from start or end', () => {
    expect(nextFeedDue(feed, { intervalHours: 3, intervalFrom: 'start' })?.toISOString()).toBe('2025-01-01T13:00:00.000Z');
    expect(nextFeedDue(feed, { intervalHours: 3, intervalFrom: 'end' })?.toISOString()).toBe('2025-01-01T13:30:00.000Z');
    expect(nextFeedDue(undefined, { intervalHours: 3, intervalFrom: 'start' })).toBeUndefined();
  });
  it('calculates formula top-up', () => {
    expect(calcTopUp({ targetMl: 90, weightBeforeG: 4000, weightAfterG: 4042 })).toEqual({ transferredMl: 42, method: 'weighed', topUpMl: 50 });
    expect(calcTopUp({ targetMl: 60, latchMinutes: 15, rateMlPerMin: 2 })).toEqual({ transferredMl: 30, method: 'estimated', topUpMl: 30 });
    expect(calcTopUp({ targetMl: 60, latchMinutes: 40, rateMlPerMin: 2 }).topUpMl).toBe(0);
  });
});

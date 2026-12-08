/// <reference types="jest" />
import { getSchedule, VACCINE_SCHEDULES } from '../data/vaccineSchedules';
import { buildBackup, parseBackup } from '../lib/backup';
import { findDate, parsePrescription } from '../lib/prescription';
import { vaccineReminderTimes } from '../lib/reminders';
import type { AppData } from '../lib/types';
import { DEFAULT_SETTINGS } from '../lib/validate';
import { doseDueDate, generateFromSchedule } from '../lib/vaccineSchedule';

let n = 0;
const newId = () => `id${n++}`;

describe('vaccine schedules', () => {
  it('have unique dose keys', () => {
    for (const s of VACCINE_SCHEDULES) {
      const keys = s.doses.map((d) => d.key);
      expect(new Set(keys).size).toBe(keys.length);
    }
  });
  it('clamps month-end due dates', () => {
    const d = doseDueDate('2025-01-31', { months: 1 });
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours()]).toEqual([2025, 1, 28, 9]);
    const w = doseDueDate('2025-01-01', { weeks: 6 });
    expect(w.getDate()).toBe(12);
    expect(w.getMonth()).toBe(1);
  });
  it('skips existing doses, conditional doses and marks past ones done', () => {
    const us = getSchedule('us')!;
    const all = generateFromSchedule(us, { babyId: 'b', birthDate: '2025-01-01', existing: [], newId, includeConditional: true, now: new Date(2025, 2, 1) });
    const base = generateFromSchedule(us, { babyId: 'b', birthDate: '2025-01-01', existing: [], newId, now: new Date(2025, 2, 1), markPastDone: true });
    expect(base.length).toBeLessThan(all.length);
    expect(base.every((v) => v.done === new Date(v.due).getTime() < new Date(2025, 2, 1).getTime())).toBe(true);
    const again = generateFromSchedule(us, { babyId: 'b', birthDate: '2025-01-01', existing: base, newId });
    expect(again).toEqual([]);
    const otherBaby = generateFromSchedule(us, { babyId: 'c', birthDate: '2025-01-01', existing: base, newId });
    expect(otherBaby.length).toBe(base.length);
  });
  it('reminds the evening before and two hours before', () => {
    const { eve, twoHours } = vaccineReminderTimes(new Date(2025, 4, 10, 9, 0));
    expect([eve.getDate(), eve.getHours()]).toEqual([9, 18]);
    expect([twoHours.getDate(), twoHours.getHours()]).toEqual([10, 7]);
  });
});

describe('prescription parsing', () => {
  it('reads common date formats', () => {
    expect(findDate('Next visit 15/03/2025')?.getMonth()).toBe(2);
    expect(findDate('on 2025-06-01')?.getDate()).toBe(1);
    expect(findDate('12 Aug 2025')?.getMonth()).toBe(7);
    expect(findDate('nothing here')).toBeUndefined();
    const after = findDate('repeat after 4 weeks', new Date(2025, 0, 1));
    expect(after?.getDate()).toBe(29);
  });
  it('extracts vaccines with their dates', () => {
    const out = parsePrescription('Dr. Smith\nPentavalent 1 - 12/02/2025\nOPV\n20/02/2025\nRotavirus 12/02/2025');
    expect(out.map((v) => v.name)).toEqual(['Pentavalent (DTP-Hib-HepB)', 'Oral polio (OPV)', 'Rotavirus']);
    expect(out[1].date?.getDate()).toBe(20);
  });
});

describe('backup', () => {
  const data: AppData = {
    babies: [{ id: 'b', name: 'Bean', birthDate: '2025-01-01' } as AppData['babies'][number]],
    feeds: [],
    pumps: [],
    diapers: [],
    growth: [],
    vaccines: [{ id: 'v', babyId: 'b', name: 'BCG', due: '2025-01-02', done: false, source: 'manual', notificationIds: ['x'], calendarEventId: 'c' }],
    settings: { ...DEFAULT_SETTINGS, calendarId: 'cal', onboarded: true },
  };
  it('strips device-local ids and round-trips', () => {
    const file = buildBackup(data, { 'p.jpg': 'AAA' }, 1);
    expect(file.data.settings.calendarId).toBeUndefined();
    expect(file.data.vaccines[0].notificationIds).toBeUndefined();
    const parsed = parseBackup(JSON.parse(JSON.stringify(file)));
    expect(parsed.data.babies[0].name).toBe('Bean');
    expect(parsed.photos['p.jpg']).toBe('AAA');
  });
  it('rejects foreign or newer files', () => {
    expect(() => parseBackup({ app: 'other' })).toThrow();
    expect(() => parseBackup({ ...buildBackup(data, {}), schemaVersion: 99 })).toThrow(/newer version/);
  });
});

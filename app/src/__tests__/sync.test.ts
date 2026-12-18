import { diffCollection, fingerprint, hasAnyData, mergeRemote, mergeSettings, sortForStore, toCloud, toCloudSettings, unionById } from '../lib/sync';
import type { Settings, Vaccine } from '../lib/types';
import { DEFAULT_SETTINGS, EMPTY_DATA } from '../lib/validate';

const vaccine = (over: Partial<Vaccine> = {}): Vaccine => ({
  id: 'v1',
  babyId: 'b1',
  name: 'BCG',
  due: '2026-01-01T10:00:00.000Z',
  done: false,
  source: 'schedule',
  ...over,
});

describe('cloud sync helpers', () => {
  it('never sends device-local reminder ids or undefined values to the cloud', () => {
    const doc = toCloud('vaccines', vaccine({ notificationIds: ['n1'], calendarEventId: 'c1', alarmSet: true, notes: undefined }));
    expect(doc).toEqual({ id: 'v1', babyId: 'b1', name: 'BCG', due: '2026-01-01T10:00:00.000Z', done: false, source: 'schedule' });
  });

  it('treats a change to device-local fields only as no change', () => {
    expect(fingerprint('vaccines', vaccine())).toBe(fingerprint('vaccines', vaccine({ notificationIds: ['x'] })));
    expect(fingerprint('vaccines', vaccine())).not.toBe(fingerprint('vaccines', vaccine({ done: true })));
  });

  it('diffs collections by reference and id', () => {
    const a = { id: 'a' };
    const b = { id: 'b' };
    const b2 = { id: 'b', x: 1 };
    const c = { id: 'c' };
    const { changed, removed } = diffCollection([a, b], [b2, c]);
    expect(changed).toEqual([b2, c]);
    expect(removed).toEqual(['a']);
  });

  it('keeps this phone\'s reminder ids when the cloud copy of a vaccine arrives', () => {
    const merged = mergeRemote('vaccines', [vaccine({ done: true })], [vaccine({ notificationIds: ['n1'] })]);
    expect(merged[0]).toMatchObject({ done: true, notificationIds: ['n1'] });
  });

  it('lets cloud settings win but keeps the calendar id and onboarding on this phone', () => {
    const local: Settings = { ...DEFAULT_SETTINGS, calendarId: 'cal', onboarded: true };
    const merged = mergeSettings(local, { units: { volume: 'oz', weight: 'lb', length: 'in' }, onboarded: false });
    expect(merged.units.volume).toBe('oz');
    expect(merged.calendarId).toBe('cal');
    expect(merged.onboarded).toBe(true);
    expect(toCloudSettings(merged)).not.toHaveProperty('calendarId');
  });

  it('sorts cloud records oldest first and unions with local items', () => {
    const items = sortForStore([{ id: 'b', start: '2026-02-01' }, { id: 'a', start: '2026-01-01' }]);
    expect(items.map((x) => x.id)).toEqual(['a', 'b']);
    expect(unionById([{ id: 'a' }], [{ id: 'a' }, { id: 'z' }]).map((x) => x.id)).toEqual(['a', 'z']);
  });

  it('detects whether there is anything to migrate', () => {
    expect(hasAnyData(EMPTY_DATA)).toBe(false);
    expect(hasAnyData({ ...EMPTY_DATA, feeds: [{ id: 'f', babyId: 'b', kind: 'bottle', start: '' }] })).toBe(true);
  });
});

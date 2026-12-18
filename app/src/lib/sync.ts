import type { AppData, Settings, Vaccine } from './types';

/** Collections that are stored one document per item under users/{uid}/{key}/{id}. */
export const SYNC_KEYS = ['babies', 'feeds', 'pumps', 'diapers', 'growth', 'vaccines'] as const;
export type SyncKey = (typeof SYNC_KEYS)[number];
export type SyncItem = { id: string };

/** Settings that follow the account to every device. Everything else (calendarId) stays on this phone. */
export type CloudSettings = Pick<Settings, 'units' | 'activeBabyId' | 'onboarded' | 'disclaimerAccepted'>;

/** Firestore rejects `undefined`, so drop it (and anything else JSON can't hold). */
const clean = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

/** Vaccine fields that point at notifications/calendar events on one particular phone. */
const VACCINE_LOCAL_FIELDS = ['notificationIds', 'calendarEventId', 'alarmSet'] as const;

/** The document written to the cloud for an item: device-local fields removed, no undefined values. */
export function toCloud(key: SyncKey, item: SyncItem): Record<string, unknown> {
  if (key === 'vaccines') {
    const { notificationIds: _n, calendarEventId: _c, alarmSet: _a, ...rest } = item as Vaccine;
    return clean(rest);
  }
  return clean(item) as Record<string, unknown>;
}

export function toCloudSettings(s: Settings): CloudSettings {
  return clean({
    units: s.units,
    activeBabyId: s.activeBabyId,
    onboarded: s.onboarded,
    disclaimerAccepted: s.disclaimerAccepted,
  });
}

/** Stable fingerprint of what an item looks like in the cloud; used to skip writes that change nothing. */
export const fingerprint = (key: SyncKey, item: SyncItem) => stableStringify(toCloud(key, item));

export function stableStringify(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stableStringify).join(',')}]`;
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    return `{${Object.keys(o)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stableStringify(o[k])}`)
      .join(',')}}`;
  }
  return JSON.stringify(v);
}

/** Items added/changed (by reference) and ids removed between two versions of a collection. */
export function diffCollection<T extends SyncItem>(prev: readonly T[], next: readonly T[]) {
  const before = new Map(prev.map((x) => [x.id, x]));
  const after = new Set(next.map((x) => x.id));
  const changed = next.filter((x) => before.get(x.id) !== x);
  const removed = prev.filter((x) => !after.has(x.id)).map((x) => x.id);
  return { changed, removed };
}

/**
 * Takes the cloud's version of a collection and re-attaches this phone's device-local fields
 * (reminder and calendar ids) from the matching local items, so reminders keep working.
 */
export function mergeRemote<T extends SyncItem>(key: SyncKey, remote: T[], local: readonly T[]): T[] {
  if (key !== 'vaccines') return remote;
  const byId = new Map(local.map((x) => [x.id, x as unknown as Vaccine]));
  return remote.map((r) => {
    const l = byId.get(r.id);
    if (!l) return r;
    const extra: Partial<Vaccine> = {};
    for (const f of VACCINE_LOCAL_FIELDS) if (l[f] !== undefined) (extra as Record<string, unknown>)[f] = l[f];
    return { ...r, ...extra };
  });
}

/** Settings after cloud values arrive: cloud wins for synced fields, device-local fields are kept. */
export function mergeSettings(local: Settings, cloud: Partial<CloudSettings> | undefined): Settings {
  if (!cloud) return local;
  return {
    ...local,
    ...cloud,
    units: { ...local.units, ...(cloud.units ?? {}) },
    // Never fall back to "not onboarded" because one side hasn't finished it.
    onboarded: !!(cloud.onboarded || local.onboarded),
    disclaimerAccepted: !!(cloud.disclaimerAccepted || local.disclaimerAccepted),
  };
}

export const hasAnyData = (d: Pick<AppData, SyncKey>) => SYNC_KEYS.some((k) => d[k].length > 0);

/** Firestore returns documents in id order; keep the oldest-first order the app has always used. */
export function sortForStore<T extends SyncItem>(items: T[]): T[] {
  const at = (x: SyncItem) => {
    const o = x as { createdAt?: string; start?: string; time?: string; date?: string; due?: string };
    return o.createdAt ?? o.start ?? o.time ?? o.date ?? o.due ?? '';
  };
  return [...items].sort((a, b) => at(a).localeCompare(at(b)) || a.id.localeCompare(b.id));
}

/** A first snapshot after migrating can arrive before the upload lands in the cache; keep local items it lacks. */
export function unionById<T extends SyncItem>(remote: T[], local: readonly T[]): T[] {
  const ids = new Set(remote.map((x) => x.id));
  return [...remote, ...local.filter((x) => !ids.has(x.id))];
}

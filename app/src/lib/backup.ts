import { DEFAULT_SETTINGS } from './validate';
import type { AppData } from './types';

export const APP_ID = 'com.raisemybaby.com';
export const SCHEMA_VERSION = 1;
export const BACKUP_FILE_NAME = 'rmb-backup.json';

export interface BackupFile {
  app: string;
  schemaVersion: number;
  exportedAt: number;
  data: AppData;
  photos: Record<string, string>;
}

/** Builds a backup document. Device-local ids (notifications, calendar) are stripped. */
export function buildBackup(data: AppData, photos: Record<string, string>, now = Date.now()): BackupFile {
  const { calendarId: _calendarId, ...settings } = data.settings;
  return {
    app: APP_ID,
    schemaVersion: SCHEMA_VERSION,
    exportedAt: now,
    data: {
      ...data,
      settings,
      vaccines: data.vaccines.map(({ notificationIds: _n, calendarEventId: _c, alarmSet: _a, ...v }) => v),
    },
    photos,
  };
}

const ARRAY_KEYS = ['babies', 'feeds', 'pumps', 'diapers', 'growth', 'vaccines'] as const;

/** Validates and normalises a parsed backup; throws an Error with a friendly message when invalid. */
export function parseBackup(raw: unknown): BackupFile {
  if (!raw || typeof raw !== 'object') throw new Error('This file is not a RaiseMyBaby backup.');
  const b = raw as Partial<BackupFile>;
  if (b.app !== APP_ID) throw new Error('This file is not a RaiseMyBaby backup.');
  if (typeof b.schemaVersion !== 'number' || b.schemaVersion > SCHEMA_VERSION)
    throw new Error('This backup was made by a newer version of the app. Please update the app first.');
  const d = b.data as Partial<AppData> | undefined;
  if (!d || typeof d !== 'object') throw new Error('Backup is missing data.');
  for (const k of ARRAY_KEYS) {
    if (d[k] != null && !Array.isArray(d[k])) throw new Error(`Backup field "${k}" is corrupted.`);
  }
  const data: AppData = {
    babies: d.babies ?? [],
    feeds: d.feeds ?? [],
    pumps: d.pumps ?? [],
    diapers: d.diapers ?? [],
    growth: d.growth ?? [],
    vaccines: d.vaccines ?? [],
    settings: { ...DEFAULT_SETTINGS, ...(d.settings ?? {}), onboarded: true },
  };
  for (const baby of data.babies) {
    if (!baby?.id || !baby.name || !baby.birthDate) throw new Error('Backup contains an invalid baby profile.');
  }
  const photos = b.photos && typeof b.photos === 'object' ? (b.photos as Record<string, string>) : {};
  return { app: APP_ID, schemaVersion: b.schemaVersion, exportedAt: b.exportedAt ?? 0, data, photos };
}

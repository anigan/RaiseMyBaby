import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { BACKUP_FILE_NAME, buildBackup, parseBackup, type BackupFile } from '@/lib/backup';
import { getData, useStore } from '@/store';
import { clearPhotos, readPhotosBase64, writePhotosBase64 } from './photos';
import { rescheduleAll } from './reminders';

async function makeBackupJson(): Promise<string> {
  const data = getData();
  const names = data.diapers.map((d) => d.photoUri).filter((x): x is string => !!x);
  return JSON.stringify(buildBackup(data, await readPhotosBase64(names)));
}

async function applyBackup(b: BackupFile) {
  // Notification/calendar ids are device-local and are rebuilt below. Cloud sync picks up the change.
  clearPhotos();
  writePhotosBase64(b.photos);
  const current = useStore.getState().settings;
  useStore.getState().replaceAll({
    ...b.data,
    settings: { ...b.data.settings, calendarId: current.calendarId },
  });
  await rescheduleAll();
}

/** Saves a copy of all data as a JSON file the person can keep anywhere. Cloud sync is the main safety net. */
export async function exportToFile() {
  const f = new File(Paths.cache, `raisemybaby-${new Date().toISOString().slice(0, 10)}.json`);
  f.create({ overwrite: true });
  f.write(await makeBackupJson());
  await Sharing.shareAsync(f.uri, { mimeType: 'application/json', dialogTitle: 'Save your backup' });
}

export async function importFromFile(): Promise<boolean> {
  const r = await DocumentPicker.getDocumentAsync({ type: ['application/json', '*/*'], copyToCacheDirectory: true });
  if (r.canceled || !r.assets?.[0]) return false;
  const text = await new File(r.assets[0].uri).text();
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error('This file is not a RaiseMyBaby backup.');
  }
  await applyBackup(parseBackup(json));
  return true;
}

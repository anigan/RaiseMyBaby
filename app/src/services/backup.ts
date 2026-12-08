import { GoogleSignin, isSuccessResponse } from '@react-native-google-signin/google-signin';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { BACKUP_FILE_NAME, buildBackup, parseBackup, type BackupFile } from '@/lib/backup';
import { getData, useStore } from '@/store';
import { clearPhotos, readPhotosBase64, writePhotosBase64 } from './photos';
import { rescheduleAll } from './reminders';

const SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
const API = 'https://www.googleapis.com/drive/v3';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3';

let configured = false;
function configure() {
  if (configured) return;
  configured = true;
  GoogleSignin.configure({
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    scopes: [SCOPE],
    offlineAccess: false,
  });
}

export const driveConfigured = () => !!process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;

/** Signs in (interactive if needed) and returns an access token with the Drive appData scope. */
async function getAccessToken(interactive: boolean): Promise<string> {
  configure();
  if (!GoogleSignin.hasPreviousSignIn()) {
    if (!interactive) throw new Error('Not signed in to Google.');
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const res = await GoogleSignin.signIn();
    if (!isSuccessResponse(res)) throw new Error('Google sign-in was cancelled.');
    useStore.getState().updateSettings({ backupAccount: res.data.user.email });
  } else if (!GoogleSignin.getCurrentUser()) {
    const res = await GoogleSignin.signInSilently();
    if (res.type !== 'success') {
      if (!interactive) throw new Error('Google session expired. Please sign in again.');
      const r2 = await GoogleSignin.signIn();
      if (!isSuccessResponse(r2)) throw new Error('Google sign-in was cancelled.');
    }
  }
  const user = GoogleSignin.getCurrentUser();
  if (user && !user.scopes?.includes(SCOPE)) {
    if (!interactive) throw new Error('Drive permission missing.');
    const r = await GoogleSignin.addScopes({ scopes: [SCOPE] });
    if (!r || !isSuccessResponse(r)) throw new Error('Drive permission was not granted.');
  }
  const { accessToken } = await GoogleSignin.getTokens();
  return accessToken;
}

async function drive(token: string, url: string, init: RequestInit = {}) {
  const res = await fetch(url, { ...init, headers: { Authorization: `Bearer ${token}`, ...(init.headers ?? {}) } });
  if (res.status === 401) {
    await GoogleSignin.clearCachedAccessToken(token);
    throw new Error('Google session expired. Please try again.');
  }
  if (!res.ok) throw new Error(`Google Drive error (${res.status}).`);
  return res;
}

async function findBackupFile(token: string): Promise<{ id: string; modifiedTime: string } | undefined> {
  const q = encodeURIComponent(`name='${BACKUP_FILE_NAME}'`);
  const res = await drive(token, `${API}/files?spaces=appDataFolder&q=${q}&fields=files(id,modifiedTime)&orderBy=modifiedTime desc`);
  const json = (await res.json()) as { files?: { id: string; modifiedTime: string }[] };
  return json.files?.[0];
}

async function makeBackupJson(): Promise<string> {
  const data = getData();
  const names = data.diapers.map((d) => d.photoUri).filter((x): x is string => !!x);
  return JSON.stringify(buildBackup(data, await readPhotosBase64(names)));
}

async function applyBackup(b: BackupFile) {
  // Notification/calendar ids are device-local and are rebuilt below.
  clearPhotos();
  writePhotosBase64(b.photos);
  const current = useStore.getState().settings;
  useStore.getState().replaceAll({
    ...b.data,
    settings: { ...b.data.settings, calendarId: current.calendarId, backupAccount: current.backupAccount, lastBackupAt: current.lastBackupAt },
  });
  await rescheduleAll();
}

export async function backupToDrive(interactive = true): Promise<Date> {
  const token = await getAccessToken(interactive);
  const body = await makeBackupJson();
  const existing = await findBackupFile(token);
  if (existing) {
    await drive(token, `${UPLOAD}/files/${existing.id}?uploadType=media`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body,
    });
  } else {
    const boundary = 'rmb' + Date.now();
    const meta = JSON.stringify({ name: BACKUP_FILE_NAME, parents: ['appDataFolder'], mimeType: 'application/json' });
    const multipart =
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n` +
      `--${boundary}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${boundary}--`;
    await drive(token, `${UPLOAD}/files?uploadType=multipart`, {
      method: 'POST',
      headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
      body: multipart,
    });
  }
  const now = new Date();
  useStore.getState().updateSettings({ lastBackupAt: now.toISOString() });
  return now;
}

/** Returns the backup's timestamp, or undefined if there is no backup in Drive. */
export async function peekDriveBackup(): Promise<Date | undefined> {
  const token = await getAccessToken(true);
  const f = await findBackupFile(token);
  return f ? new Date(f.modifiedTime) : undefined;
}

export async function restoreFromDrive(): Promise<void> {
  const token = await getAccessToken(true);
  const f = await findBackupFile(token);
  if (!f) throw new Error('No backup found in this Google account.');
  const res = await drive(token, `${API}/files/${f.id}?alt=media`);
  await applyBackup(parseBackup(await res.json()));
}

export async function signOutGoogle() {
  configure();
  try {
    await GoogleSignin.signOut();
  } finally {
    useStore.getState().updateSettings({ backupAccount: undefined, autoBackup: false });
  }
}

/** Best-effort silent backup used when auto-backup is on (at most once every 12 h). */
export async function maybeAutoBackup() {
  const s = useStore.getState().settings;
  if (!s.autoBackup || !driveConfigured()) return;
  if (s.lastBackupAt && Date.now() - new Date(s.lastBackupAt).getTime() < 12 * 3_600_000) return;
  try {
    await backupToDrive(false);
  } catch (e) {
    console.warn('Auto-backup skipped', e);
  }
}

/** Offline fallback: share a backup file (e.g. save to Files, email, or Drive app). */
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

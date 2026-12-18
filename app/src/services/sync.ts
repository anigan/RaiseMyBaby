import * as Notifications from 'expo-notifications';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  serverTimestamp,
  waitForPendingWrites,
  writeBatch,
  type DocumentReference,
  type WriteBatch,
} from '@react-native-firebase/firestore';
import { create } from 'zustand';
import {
  SYNC_KEYS,
  fingerprint,
  diffCollection,
  hasAnyData,
  mergeRemote,
  mergeSettings,
  sortForStore,
  stableStringify,
  toCloud,
  toCloudSettings,
  unionById,
  type CloudSettings,
  type SyncItem,
  type SyncKey,
} from '@/lib/sync';
import type { AppData, DiaperLog } from '@/lib/types';
import { getData, useStore } from '@/store';
import { firestore } from './firebase';
import { clearPhotos, hasPhoto, readPhotoForUpload, writePhotosBase64 } from './photos';
import { rescheduleAll } from './reminders';

/**
 * Cloud sync. The zustand store stays the app's in-memory source of truth (and a fast on-device
 * cache); this module mirrors it to Firestore under users/{uid} and applies changes made on other
 * phones. Firestore's own offline cache queues writes while offline and sends them later.
 *
 *   users/{uid}                      { settings, updatedAt }
 *   users/{uid}/{babies|feeds|…}/{id} one document per record
 *   users/{uid}/photos/{fileName}    { data: base64 JPEG }  (diaper photos, shrunk to fit)
 */

export type SyncPhase = 'idle' | 'loading' | 'ready';

interface SyncState {
  phase: SyncPhase;
  /** Changes saved on this phone that the server hasn't confirmed yet (e.g. while offline). */
  pending: boolean;
  error?: string;
}

export const useSync = create<SyncState>(() => ({ phase: 'idle', pending: false }));

let uid: string | undefined;
let unsubs: (() => void)[] = [];
let applyingRemote = false;
/** What we last saw in (or sent to) the cloud for each `${key}/${id}`, to skip no-op writes and echoes. */
const known = new Map<string, string>();
let knownSettings: string | undefined;
const uploadedPhotos = new Set<string>();
const fetchingPhotos = new Set<string>();
let rescheduleTimer: ReturnType<typeof setTimeout> | undefined;

const userRef = (id: string) => doc(firestore(), 'users', id);
const itemRef = (id: string, key: SyncKey | 'photos', itemId: string) => doc(firestore(), 'users', id, key, itemId);

const MAX_BATCH = 450;

/** Writes in chunks (Firestore batches hold at most 500 operations). Does not wait for the server. */
function commitChunked(ops: ((b: WriteBatch) => void)[]) {
  for (let i = 0; i < ops.length; i += MAX_BATCH) {
    const b = writeBatch(firestore());
    ops.slice(i, i + MAX_BATCH).forEach((op) => op(b));
    b.commit().catch((e) => {
      console.warn('Sync write failed', e);
      useSync.setState({ error: e instanceof Error ? e.message : String(e) });
    });
  }
  if (ops.length) trackPending();
}

function trackPending() {
  useSync.setState({ pending: true });
  waitForPendingWrites(firestore())
    .then(() => useSync.setState({ pending: false, error: undefined }))
    .catch(() => undefined);
}

function scheduleReschedule() {
  if (rescheduleTimer) clearTimeout(rescheduleTimer);
  rescheduleTimer = setTimeout(() => {
    rescheduleAll().catch((e) => console.warn('Reschedule after sync failed', e));
  }, 1500);
}

async function uploadPhoto(owner: string, name: string) {
  if (uploadedPhotos.has(name)) return;
  uploadedPhotos.add(name);
  try {
    const data = await readPhotoForUpload(name);
    if (!data || owner !== uid) return;
    commitChunked([(b) => b.set(itemRef(owner, 'photos', name), { data })]);
  } catch (e) {
    uploadedPhotos.delete(name);
    console.warn('Photo upload failed', e);
  }
}

async function downloadMissingPhotos(owner: string, diapers: DiaperLog[]) {
  for (const d of diapers) {
    const name = d.photoUri;
    if (!name || fetchingPhotos.has(name) || hasPhoto(name)) continue;
    fetchingPhotos.add(name);
    try {
      const snap = await getDoc(itemRef(owner, 'photos', name));
      const data = snap.data()?.data;
      if (typeof data === 'string' && owner === uid) {
        writePhotosBase64({ [name]: data });
        uploadedPhotos.add(name);
      }
    } catch (e) {
      console.warn('Photo download failed', e);
    } finally {
      fetchingPhotos.delete(name);
    }
  }
}

/** Mirrors local edits (from any screen) to the cloud. */
function pushLocalChanges(next: AppData, prev: AppData) {
  const owner = uid;
  if (!owner || applyingRemote) return;
  const ops: ((b: WriteBatch) => void)[] = [];
  for (const key of SYNC_KEYS) {
    if (next[key] === prev[key]) continue;
    const { changed, removed } = diffCollection<SyncItem>(prev[key], next[key]);
    for (const item of changed) {
      const k = `${key}/${item.id}`;
      const fp = fingerprint(key, item);
      if (known.get(k) === fp) continue;
      known.set(k, fp);
      const data = toCloud(key, item);
      ops.push((b) => b.set(itemRef(owner, key, item.id), data));
    }
    for (const id of removed) {
      known.delete(`${key}/${id}`);
      ops.push((b) => b.delete(itemRef(owner, key, id)));
    }
    if (key === 'diapers') {
      const before = new Map(prev.diapers.map((d) => [d.id, d.photoUri]));
      const now = new Map(next.diapers.map((d) => [d.id, d.photoUri]));
      for (const [id, photo] of before) {
        if (photo && now.get(id) !== photo) {
          uploadedPhotos.delete(photo);
          ops.push((b) => b.delete(itemRef(owner, 'photos', photo)));
        }
      }
      for (const photo of now.values()) if (photo) void uploadPhoto(owner, photo);
    }
  }
  if (next.settings !== prev.settings) {
    const cloud = toCloudSettings(next.settings);
    const fp = stableStringify(cloud);
    if (fp !== knownSettings) {
      knownSettings = fp;
      ops.push((b) => b.set(userRef(owner), { settings: cloud, updatedAt: serverTimestamp() }, { merge: true }));
    }
  }
  commitChunked(ops);
}

/** First sign-in on a phone that already has data from before cloud sync: upload all of it. */
function uploadEverything(owner: string, data: AppData) {
  const ops: ((b: WriteBatch) => void)[] = [];
  for (const key of SYNC_KEYS) {
    for (const item of data[key] as SyncItem[]) {
      known.set(`${key}/${item.id}`, fingerprint(key, item));
      const d = toCloud(key, item);
      ops.push((b) => b.set(itemRef(owner, key, item.id), d));
    }
  }
  commitChunked(ops);
  for (const d of data.diapers) if (d.photoUri) void uploadPhoto(owner, d.photoUri);
}

function applyRemote(fn: () => void) {
  applyingRemote = true;
  try {
    fn();
  } finally {
    applyingRemote = false;
  }
}

/** Starts syncing the signed-in account. Safe to call again for the same uid. */
export async function startSync(newUid: string): Promise<void> {
  if (uid === newUid && useSync.getState().phase !== 'idle') return;
  stopSync();
  uid = newUid;
  useSync.setState({ phase: 'loading', error: undefined });

  const store = useStore.getState();
  if (store.ownerUid && store.ownerUid !== newUid) {
    // A different account used this phone before: don't mix their data in.
    store.resetLocal();
    clearPhotos();
    await Notifications.cancelAllScheduledNotificationsAsync().catch(() => undefined);
  }

  const returning = useStore.getState().ownerUid === newUid;
  const ref: DocumentReference = userRef(newUid);
  let migrated = false;

  if (!returning) {
    // First time on this phone for this account: fetch the account's settings (server first,
    // falling back to the cache when offline) and upload any data made before sign-in existed.
    let cloudSettings: Partial<CloudSettings> | undefined;
    try {
      const snap = await getDoc(ref);
      cloudSettings = snap.exists() ? (snap.data()?.settings as Partial<CloudSettings> | undefined) : undefined;
    } catch (e) {
      console.warn('Could not read account settings', e);
    }
    if (uid !== newUid) return;
    const local = getData();
    if (hasAnyData(local)) {
      uploadEverything(newUid, local);
      migrated = true;
    }
    const merged = mergeSettings(local.settings, cloudSettings);
    applyRemote(() => useStore.setState({ settings: merged, ownerUid: newUid }));
    knownSettings = stableStringify(cloudSettings ?? null);
    const fp = stableStringify(toCloudSettings(merged));
    if (fp !== knownSettings) {
      knownSettings = fp;
      commitChunked([(b) => b.set(ref, { settings: toCloudSettings(merged), updatedAt: serverTimestamp() }, { merge: true })]);
    }
  } else {
    knownSettings = stableStringify(toCloudSettings(store.settings));
  }

  // Remote → local.
  for (const key of SYNC_KEYS) {
    let first = true;
    unsubs.push(
      onSnapshot(
        collection(ref, key),
        (snap) => {
          if (uid !== newUid) return;
          const remote = snap.docs.map((d) => ({ ...(d.data() as object), id: d.id }) as SyncItem);
          for (const item of remote) known.set(`${key}/${item.id}`, fingerprint(key, item));
          applyRemote(() =>
            useStore.setState((s) => {
              const local = s[key] as SyncItem[];
              let next = mergeRemote(key, sortForStore(remote), local);
              if (first && migrated) next = unionById(next, local);
              return { [key]: next } as Partial<AppData>;
            }),
          );
          first = false;
          if (key === 'diapers') void downloadMissingPhotos(newUid, remote as DiaperLog[]);
          if (!snap.metadata.hasPendingWrites && snap.docChanges().length) scheduleReschedule();
        },
        (e) => {
          console.warn(`Sync listener for ${key} failed`, e);
          useSync.setState({ error: e.message });
        },
      ),
    );
  }
  unsubs.push(
    onSnapshot(
      ref,
      (snap) => {
        if (uid !== newUid || !snap.exists()) return;
        const cloud = snap.data()?.settings as Partial<CloudSettings> | undefined;
        if (!cloud) return;
        knownSettings = stableStringify(cloud);
        applyRemote(() => useStore.setState((s) => ({ settings: mergeSettings(s.settings, cloud) })));
      },
      (e) => console.warn('Settings listener failed', e),
    ),
  );

  // Local → remote.
  unsubs.push(useStore.subscribe((next, prev) => pushLocalChanges(next, prev)));

  useSync.setState({ phase: 'ready' });
  if (!returning) scheduleReschedule();
}

export function stopSync() {
  unsubs.forEach((u) => u());
  unsubs = [];
  uid = undefined;
  known.clear();
  knownSettings = undefined;
  uploadedPhotos.clear();
  if (rescheduleTimer) clearTimeout(rescheduleTimer);
  useSync.setState({ phase: 'idle', pending: false, error: undefined });
}

/** Clears everything this account left on the phone (data, photos, reminders). */
export async function wipeThisPhone() {
  stopSync();
  useStore.getState().resetLocal();
  clearPhotos();
  await Notifications.cancelAllScheduledNotificationsAsync().catch(() => undefined);
}

/** Permanently deletes every document the account has in the cloud. */
export async function deleteCloudData(owner: string) {
  stopSync();
  const db = firestore();
  for (const key of [...SYNC_KEYS, 'photos'] as const) {
    const snap = await getDocs(collection(db, 'users', owner, key));
    for (let i = 0; i < snap.docs.length; i += MAX_BATCH) {
      const b = writeBatch(db);
      snap.docs.slice(i, i + MAX_BATCH).forEach((d) => b.delete(d.ref));
      await b.commit();
    }
  }
  await writeBatch(db).delete(userRef(owner)).commit();
}

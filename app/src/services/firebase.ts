import { getApp } from '@react-native-firebase/app';
import { CACHE_SIZE_UNLIMITED, getFirestore, initializeFirestore, type Firestore } from '@react-native-firebase/firestore';

let db: Firestore | undefined;

/**
 * Firestore with its on-device cache switched on and never trimmed, so the app keeps working
 * offline: reads come from the cache and writes queue up until the phone is back online.
 */
export function firestore(): Firestore {
  if (db) return db;
  try {
    db = initializeFirestore(getApp(), { persistence: true, cacheSizeBytes: CACHE_SIZE_UNLIMITED });
  } catch {
    // Already initialised (e.g. after a fast refresh in development).
    db = getFirestore();
  }
  return db;
}

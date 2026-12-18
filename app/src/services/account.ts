import { deleteFirebaseUser, reauthenticate, signOutEverywhere } from './auth';
import { deleteCloudData, useSync, wipeThisPhone } from './sync';

/** True when some changes are still waiting to reach the cloud (signing out now would lose them). */
export const hasUnsyncedChanges = () => useSync.getState().pending;

/** Signs out and clears this phone. The account's data stays safe in the cloud. */
export async function signOut() {
  await wipeThisPhone();
  await signOutEverywhere();
}

/** Deletes the account and all of its data, everywhere. Asks Google to confirm who it is first. */
export async function deleteAccount() {
  const user = await reauthenticate();
  await deleteCloudData(user.uid);
  await deleteFirebaseUser(user);
  await wipeThisPhone();
  await signOutEverywhere().catch(() => undefined);
}

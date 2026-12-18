import {
  deleteUser,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  signInWithCredential,
  signOut as firebaseSignOut,
  type User,
} from '@react-native-firebase/auth';
import {
  GoogleSignin,
  isErrorWithCode,
  isSuccessResponse,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import { create } from 'zustand';

export interface Account {
  uid: string;
  email?: string;
  name?: string;
  photoURL?: string;
}

interface AuthState {
  /** True until Firebase has told us whether someone is signed in (it remembers the user offline). */
  initializing: boolean;
  user?: Account;
}

export const useAuth = create<AuthState>(() => ({ initializing: true, user: undefined }));

const toAccount = (u: User): Account => ({
  uid: u.uid,
  email: u.email ?? undefined,
  name: u.displayName ?? undefined,
  photoURL: u.photoURL ?? undefined,
});

let configured = false;
function configure() {
  if (configured) return;
  configured = true;
  GoogleSignin.configure({ webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID });
}

/** Starts listening to Firebase Auth. Call once at app start; returns an unsubscribe function. */
export function watchAuth(): () => void {
  configure();
  return onAuthStateChanged(getAuth(), (u) => {
    useAuth.setState({ initializing: false, user: u ? toAccount(u) : undefined });
  });
}

/** Thrown when the person closes the Google account picker; callers can ignore it. */
export class SignInCancelled extends Error {
  constructor() {
    super('Sign-in was cancelled.');
  }
}

async function googleCredential() {
  configure();
  if (!process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID) {
    throw new Error('Google sign-in is not set up in this build (EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID is missing).');
  }
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const res = await GoogleSignin.signIn();
    if (!isSuccessResponse(res)) throw new SignInCancelled();
    const idToken = res.data.idToken;
    if (!idToken) throw new Error('Google did not return a sign-in token. Check the web client ID.');
    return GoogleAuthProvider.credential(idToken);
  } catch (e) {
    if (e instanceof SignInCancelled) throw e;
    if (isErrorWithCode(e)) {
      if (e.code === statusCodes.SIGN_IN_CANCELLED) throw new SignInCancelled();
      if (e.code === statusCodes.IN_PROGRESS) throw new Error('Sign-in is already in progress.');
      if (e.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) throw new Error('Google Play services is not available on this phone.');
    }
    throw new Error(friendlyAuthError(e));
  }
}

function friendlyAuthError(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e);
  if (/network|offline|unavailable/i.test(msg)) return 'You appear to be offline. Connect to the internet to sign in.';
  if (/DEVELOPER_ERROR|10:/i.test(msg)) return 'Google sign-in is misconfigured (check the SHA-1 fingerprint and web client ID).';
  return msg;
}

export async function signInWithGoogle(): Promise<Account> {
  const cred = await googleCredential();
  try {
    const { user } = await signInWithCredential(getAuth(), cred);
    return toAccount(user);
  } catch (e) {
    throw new Error(friendlyAuthError(e));
  }
}

export async function signOutEverywhere(): Promise<void> {
  configure();
  try {
    await GoogleSignin.signOut();
  } catch (e) {
    console.warn('Google sign-out failed', e);
  }
  await firebaseSignOut(getAuth());
}

/** Asks Google again (Firebase requires a fresh sign-in before deleting an account). */
export async function reauthenticate(): Promise<User> {
  const user = getAuth().currentUser;
  if (!user) throw new Error('You are not signed in.');
  configure();
  try {
    await GoogleSignin.signOut();
  } catch {
    // Not signed in to Google on this phone; signIn below will ask.
  }
  await reauthenticateWithCredential(user, await googleCredential());
  return user;
}

export async function deleteFirebaseUser(user: User): Promise<void> {
  await deleteUser(user);
  try {
    await GoogleSignin.revokeAccess();
  } catch {
    // Best effort.
  }
}

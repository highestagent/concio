import {useSyncExternalStore} from 'react';
import {GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, type User} from 'firebase/auth';
import {startCloudSync, stopCloudSync, type CloudSyncStatus} from './cloudSync';
import {auth} from './firebase';
import {resetLocalPdfMetadataAndNotes} from './pdfStore';
import {resetLocalFiguresAndQuizzes} from './store';

export interface AuthState {
  user: User | null;
  loading: boolean;
  busy: boolean;
  error: string | null;
  syncStatus: 'local' | CloudSyncStatus;
  syncError: string | null;
}

const GUEST_KEY = 'concio.guest.v1';

let state: AuthState = {
  user: null,
  loading: true,
  busy: false,
  error: null,
  syncStatus: 'local',
  syncError: null,
};

const listeners = new Set<() => void>();

function emit(patch: Partial<AuthState>) {
  state = {...state, ...patch};
  for (const l of listeners) l();
}

let initialized = false;

function ensureAuthListener() {
  if (initialized) return;
  initialized = true;
  onAuthStateChanged(auth, (user) => {
    if (user) {
      clearGuestMode();
      emit({user, loading: false, error: null, syncStatus: 'syncing', syncError: null});
      startCloudSync(user, (syncStatus, syncError) => {
        emit({syncStatus, syncError: syncError ?? null});
      });
    } else {
      stopCloudSync();
      emit({user: null, loading: false, syncStatus: 'local', syncError: null});
    }
  });
}

function subscribe(listener: () => void) {
  ensureAuthListener();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): AuthState {
  ensureAuthListener();
  return state;
}

export function useAuth(): AuthState {
  return useSyncExternalStore(subscribe, getSnapshot);
}

export function getCurrentUser(): User | null {
  return state.user;
}

export function clearAuthError() {
  if (state.error) emit({error: null});
}

export function markGuestMode() {
  try {
    sessionStorage.setItem(GUEST_KEY, '1');
  } catch {
    // ignore storage restrictions
  }
}

export function clearGuestMode() {
  try {
    sessionStorage.removeItem(GUEST_KEY);
  } catch {
    // ignore
  }
}

export function isGuestMode(): boolean {
  try {
    return sessionStorage.getItem(GUEST_KEY) === '1';
  } catch {
    return false;
  }
}

function mapAuthError(err: unknown): string {
  const code = (err as {code?: string} | null)?.code ?? '';
  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Sign-in was cancelled before finishing.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google sign-in popup. Allow popups for this site and try again.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized for Google Sign-In in Firebase Console yet.';
    case 'auth/operation-not-allowed':
    case 'auth/configuration-not-found':
      return 'Google Sign-In is not enabled in Firebase Authentication yet.';
    case 'auth/network-request-failed':
      return 'Network error while contacting Google Sign-In. Check your connection and retry.';
    default:
      return err instanceof Error ? err.message : 'Could not sign in with Google.';
  }
}

export async function signInWithGoogle(): Promise<User | null> {
  ensureAuthListener();
  emit({busy: true, error: null});
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({prompt: 'select_account'});
  try {
    const cred = await signInWithPopup(auth, provider);
    emit({busy: false, error: null});
    return cred.user;
  } catch (err) {
    emit({busy: false, error: mapAuthError(err)});
    return null;
  }
}

export async function signOutUser(): Promise<void> {
  emit({busy: true, error: null});
  stopCloudSync();
  clearGuestMode();
  resetLocalFiguresAndQuizzes();
  resetLocalPdfMetadataAndNotes();
  try {
    await signOut(auth);
  } finally {
    emit({busy: false, user: null, syncStatus: 'local', syncError: null});
  }
}

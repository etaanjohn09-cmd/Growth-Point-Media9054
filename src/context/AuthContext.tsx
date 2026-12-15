import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import {
  ensureUserProfile,
  fetchSavedJobs,
  saveJobForUser,
  unsaveJobForUser,
} from '../lib/jobsService';
import type { Job, SavedJob, UserProfile } from '../types';

const BOOTSTRAP_ADMIN_EMAIL = 'etaanjohn09@gmail.com';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  profile: UserProfile | null;
  savedJobs: SavedJob[];
  savedJobIds: Set<string>;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  refreshSavedJobs: () => Promise<void>;
  toggleSaveJob: (job: Job) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadUserData = useCallback(async (firebaseUser: User) => {
    try {
      const emailMatch =
        firebaseUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL &&
        firebaseUser.emailVerified;

      let adminDocExists = false;
      if (!emailMatch) {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', firebaseUser.uid));
          adminDocExists = adminSnap.exists();
        } catch {
          adminDocExists = false;
        }
      }
      setIsAdmin(Boolean(emailMatch || adminDocExists));

      if (firebaseUser.emailVerified) {
        const userProf = await ensureUserProfile({
          uid: firebaseUser.uid,
          displayName: firebaseUser.displayName || 'Job Seeker',
          email: firebaseUser.email || '',
        });
        setProfile(userProf);

        const saved = await fetchSavedJobs(firebaseUser.uid);
        setSavedJobs(saved);
      } else {
        setProfile(null);
        setSavedJobs([]);
      }
    } catch (err) {
      console.error('Failed loading user data:', err);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await loadUserData(firebaseUser);
      } else {
        setIsAdmin(false);
        setProfile(null);
        setSavedJobs([]);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [loadUserData]);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    setAuthError(null);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const result = await signInWithPopup(auth, provider);
      return result.user;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to complete Google sign-in.';
      if (!message.includes('popup-closed-by-user')) {
        setAuthError(message);
      }
      return null;
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    await loadUserData(user);
  }, [user, loadUserData]);

  const refreshSavedJobs = useCallback(async () => {
    if (!user || !user.emailVerified) return;
    const saved = await fetchSavedJobs(user.uid);
    setSavedJobs(saved);
  }, [user]);

  const savedJobIds = new Set(savedJobs.map((j) => j.jobId));

  const toggleSaveJob = useCallback(
    async (job: Job): Promise<boolean> => {
      if (!user || !user.emailVerified) {
        return false;
      }
      const alreadySaved = savedJobs.some((s) => s.jobId === job.id);
      if (alreadySaved) {
        await unsaveJobForUser(user.uid, job.id);
        setSavedJobs((prev) => prev.filter((s) => s.jobId !== job.id));
        return false;
      } else {
        await saveJobForUser(user.uid, job);
        await refreshSavedJobs();
        return true;
      }
    },
    [user, savedJobs, refreshSavedJobs]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        profile,
        savedJobs,
        savedJobIds,
        authError,
        clearAuthError: () => setAuthError(null),
        signInWithGoogle,
        signOutUser,
        refreshProfile,
        refreshSavedJobs,
        toggleSaveJob,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}

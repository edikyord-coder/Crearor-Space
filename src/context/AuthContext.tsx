import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  ADMIN_EMAIL,
  OperationType,
  handleFirestoreError,
} from '../lib/firebase';
import { isValidUsername, sanitizeUsername } from '../lib/studioUtils';
import type { CreatorProfile, ExecutionCapabilities } from '../types';

interface AuthContextValue {
  user: User | null;
  profile: CreatorProfile | null;
  authReady: boolean;
  isAdmin: boolean;
  capabilities: ExecutionCapabilities;
  authModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  checkUsernameAvailable: (username: string) => Promise<boolean>;
  updateProfileData: (patch: Partial<Pick<CreatorProfile, 'displayName' | 'bio' | 'avatarUrl' | 'coverUrl' | 'country' | 'skills' | 'socialLinks' | 'portfolioLayout'>>) => Promise<void>;
  claimUsername: (rawUsername: string) => Promise<void>;
  deleteAccountData: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const DEFAULT_CAPABILITIES: ExecutionCapabilities = {
  browserPreview: true,
  isolatedRunnerConfigured: false,
  debuggerConfigured: false,
  supportedLanguages: ['html', 'css', 'javascript', 'typescript', 'python', 'c', 'cpp'],
  runnerProtocol: 'Piston/container-compatible HTTP API',
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<CreatorProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [capabilities, setCapabilities] = useState<ExecutionCapabilities>(DEFAULT_CAPABILITIES);

  // Fetch backend execution capabilities once at startup
  useEffect(() => {
    let active = true;
    fetch('/api/capabilities')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && typeof data.browserPreview === 'boolean') {
          setCapabilities(data as ExecutionCapabilities);
        }
      })
      .catch(() => {
        // Keep safe defaults (isolatedRunnerConfigured: false)
      });
    return () => {
      active = false;
    };
  }, []);

  const ensureUserRecords = useCallback(async (firebaseUser: User) => {
    const uid = firebaseUser.uid;
    try {
      const userDocRef = doc(db, 'users', uid);
      const userSnap = await getDoc(userDocRef);
      if (!userSnap.exists() && firebaseUser.email) {
        await setDoc(userDocRef, {
          uid,
          email: firebaseUser.email,
          country: '',
          interests: [],
          role: 'user',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      const profileRef = doc(db, 'profiles', uid);
      const profileSnap = await getDoc(profileRef);
      if (profileSnap.exists()) {
        setProfile(profileSnap.data() as CreatorProfile);
      } else {
        const baseHandle =
          sanitizeUsername((firebaseUser.email || '').split('@')[0] || 'creator') || 'creator';
        const fallbackUsername = `${baseHandle.slice(0, 20)}_${uid.slice(0, 6).toLowerCase()}`;
        const safeUsername = isValidUsername(fallbackUsername)
          ? fallbackUsername
          : `creator_${uid.slice(0, 8).toLowerCase()}`;

        const newProfile: CreatorProfile = {
          uid,
          username: safeUsername,
          displayName: firebaseUser.displayName || safeUsername,
          bio: '',
          avatarUrl: firebaseUser.photoURL || '',
          coverUrl: '',
          country: '',
          skills: [],
          socialLinks: {},
          portfolioLayout: 'grid',
          followersCount: 0,
          followingCount: 0,
          projectsCount: 0,
          challengePoints: 0,
          level: 1,
        };

        await setDoc(profileRef, {
          ...newProfile,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        try {
          await setDoc(doc(db, 'usernames', safeUsername), {
            uid,
            createdAt: serverTimestamp(),
          });
        } catch {
          // Username claim already exists; profile remains valid
        }
        setProfile(newProfile);
      }

      // Check admin status against verified email or admins/{uid}
      if (firebaseUser.emailVerified && firebaseUser.email === ADMIN_EMAIL) {
        setIsAdmin(true);
      } else {
        const adminSnap = await getDoc(doc(db, 'admins', uid));
        setIsAdmin(adminSnap.exists());
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `profiles/${uid}`);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          await ensureUserRecords(nextUser);
        } catch (err) {
          console.error('Could not initialize user records:', err);
        }
      } else {
        setProfile(null);
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [ensureUserRecords]);

  const signInWithGoogle = useCallback(async () => {
    const cred = await signInWithPopup(auth, googleProvider);
    if (cred.user) {
      setAuthModalOpen(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
    setProfile(null);
    setIsAdmin(false);
  }, []);

  const checkUsernameAvailable = useCallback(async (raw: string): Promise<boolean> => {
    const clean = sanitizeUsername(raw);
    if (!isValidUsername(clean)) return false;
    try {
      const snap = await getDoc(doc(db, 'usernames', clean));
      if (!snap.exists()) return true;
      return snap.data()?.uid === auth.currentUser?.uid;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `usernames/${clean}`);
    }
  }, []);

  const claimUsername = useCallback(async (raw: string) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('You must be signed in.');
    const clean = sanitizeUsername(raw);
    if (!isValidUsername(clean)) {
      throw new Error('Username must be 3-32 lowercase letters, numbers, underscores, or hyphens.');
    }
    const existing = await getDoc(doc(db, 'usernames', clean));
    if (existing.exists() && existing.data()?.uid !== uid) {
      throw new Error('That username is already taken.');
    }
    try {
      await setDoc(doc(db, 'usernames', clean), {
        uid,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `usernames/${clean}`);
    }
  }, []);

  const updateProfileData = useCallback(
    async (
      patch: Partial<
        Pick<
          CreatorProfile,
          'displayName' | 'bio' | 'avatarUrl' | 'coverUrl' | 'country' | 'skills' | 'socialLinks' | 'portfolioLayout'
        >
      >
    ) => {
      const uid = auth.currentUser?.uid;
      if (!uid) throw new Error('Sign in required.');
      const path = `profiles/${uid}`;
      try {
        await updateDoc(doc(db, 'profiles', uid), {
          ...patch,
          updatedAt: serverTimestamp(),
        });
        setProfile((prev) => (prev ? { ...prev, ...patch } : prev));
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    []
  );

  const deleteAccountData = useCallback(async () => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Sign in required.');
    try {
      await deleteDoc(doc(db, 'profiles', uid));
      await deleteDoc(doc(db, 'users', uid));
      await firebaseSignOut(auth);
      setProfile(null);
      setIsAdmin(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${uid}`);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) return;
    await ensureUserRecords(auth.currentUser);
  }, [ensureUserRecords]);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        isAdmin,
        capabilities,
        authModalOpen,
        openAuthModal: () => setAuthModalOpen(true),
        closeAuthModal: () => setAuthModalOpen(false),
        signInWithGoogle,
        signOut,
        checkUsernameAvailable,
        updateProfileData,
        claimUsername,
        deleteAccountData,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider.');
  return ctx;
}

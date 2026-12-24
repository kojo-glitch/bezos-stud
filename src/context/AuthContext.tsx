import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { AuthUser, Profile } from '../types';
import { fetchProfile, updateProfile as updateProfileApi } from '../lib/dataService';
import {
  demoGetSession,
  demoSignIn,
  demoSignOut,
  demoSignUp,
} from '../lib/demoStore';
import { isDemoMode, supabase } from '../lib/supabase';

interface SignUpPayload {
  email: string;
  password: string;
  name: string;
  school: string;
  level: string;
  avatar: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  profile: Profile | null;
  loading: boolean;
  isDemoMode: boolean;
  isPasswordRecovery: boolean;
  signUp: (payload: SignUpPayload) => Promise<{ needsEmailConfirmation: boolean }>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  completePasswordUpdate: (newPassword: string) => Promise<void>;
  updateProfile: (
    updates: Pick<Profile, 'name' | 'school' | 'level' | 'avatar'>,
  ) => Promise<Profile>;
  refreshProfile: () => Promise<void>;
  setProfileState: (profile: Profile) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  const loadUserProfile = useCallback(async (userId: string) => {
    try {
      const p = await fetchProfile(userId);
      setProfile(p);
    } catch (err) {
      console.error('Failed to load profile:', err);
      setProfile(null);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      if (isDemoMode || !supabase) {
        const sessionUser = await demoGetSession();
        if (!active) return;
        setUser(sessionUser);
        if (sessionUser) {
          await loadUserProfile(sessionUser.id);
        }
        setLoading(false);
        return;
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!active) return;
      if (session?.user) {
        setUser({ id: session.user.id, email: session.user.email ?? '' });
        await loadUserProfile(session.user.id);
      } else {
        setUser(null);
        setProfile(null);
      }
      setLoading(false);
    }

    init();

    if (!isDemoMode && supabase) {
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((event, session) => {
        if (event === 'PASSWORD_RECOVERY') {
          setIsPasswordRecovery(true);
        }
        if (session?.user) {
          setUser({ id: session.user.id, email: session.user.email ?? '' });
          void loadUserProfile(session.user.id);
        } else {
          setUser(null);
          setProfile(null);
        }
      });

      return () => {
        active = false;
        subscription.unsubscribe();
      };
    }

    return () => {
      active = false;
    };
  }, [loadUserProfile]);

  const signUp = useCallback(async (payload: SignUpPayload) => {
    if (isDemoMode || !supabase) {
      const { user: newUser, profile: newProfile } = await demoSignUp(
        payload.email,
        payload.password,
        {
          name: payload.name,
          school: payload.school,
          level: payload.level,
          avatar: payload.avatar,
        },
      );
      setUser(newUser);
      setProfile(newProfile);
      return { needsEmailConfirmation: false };
    }

    const { data, error } = await supabase.auth.signUp({
      email: payload.email.trim(),
      password: payload.password,
      options: {
        data: {
          name: payload.name.trim(),
          school: payload.school.trim(),
          level: payload.level,
          avatar: payload.avatar,
        },
      },
    });

    if (error) throw error;

    const needsEmailConfirmation = !data.session;
    if (data.user && data.session) {
      setUser({ id: data.user.id, email: data.user.email ?? '' });
      await loadUserProfile(data.user.id);
    }
    return { needsEmailConfirmation };
  }, [loadUserProfile]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (isDemoMode || !supabase) {
        const loggedIn = await demoSignIn(email, password);
        setUser(loggedIn);
        await loadUserProfile(loggedIn.id);
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) throw error;
      if (data.user) {
        setUser({ id: data.user.id, email: data.user.email ?? '' });
        await loadUserProfile(data.user.id);
      }
    },
    [loadUserProfile],
  );

  const signOut = useCallback(async () => {
    if (isDemoMode || !supabase) {
      await demoSignOut();
      setUser(null);
      setProfile(null);
      return;
    }

    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
    setProfile(null);
    setIsPasswordRecovery(false);
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    if (isDemoMode || !supabase) {
      if (!email.trim().includes('@')) {
        throw new Error('Please enter a valid email address.');
      }
      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth?mode=reset`,
    });
    if (error) throw error;
  }, []);

  const completePasswordUpdate = useCallback(async (newPassword: string) => {
    if (isDemoMode || !supabase) {
      setIsPasswordRecovery(false);
      return;
    }

    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
    setIsPasswordRecovery(false);
  }, []);

  const updateProfile = useCallback(
    async (updates: Pick<Profile, 'name' | 'school' | 'level' | 'avatar'>) => {
      if (!user) throw new Error('You must be signed in to update your profile.');
      const updated = await updateProfileApi(user.id, updates);
      setProfile(updated);
      return updated;
    },
    [user],
  );

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    await loadUserProfile(user.id);
  }, [user, loadUserProfile]);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isDemoMode,
        isPasswordRecovery,
        signUp,
        signIn,
        signOut,
        sendPasswordReset,
        completePasswordUpdate,
        updateProfile,
        refreshProfile,
        setProfileState: setProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

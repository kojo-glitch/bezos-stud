import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import type { AuthUser, Profile } from '../types';
import { ensureProfile, updateProfile as updateProfileApi } from '../lib/dataService';
import { requireSupabase, supabase, supabaseConfigError } from '../lib/supabase';

interface SignUpPayload {
  email: string;
  password: string;
  fullName: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  profile: Profile | null;
  profileError: string | null;
  loading: boolean;
  configError: string | null;
  isPasswordRecovery: boolean;
  signUp: (payload: SignUpPayload) => Promise<{ needsEmailConfirmation: boolean }>;
  resendConfirmationEmail: (email: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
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
  const [authUserObj, setAuthUserObj] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  const loadOrCreateProfile = useCallback(async (sbUser: User) => {
    try {
      setProfileError(null);
      const p = await ensureProfile(sbUser);
      setProfile(p);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load or create profile.';
      console.error('Failed to load or create profile:', err);
      setProfileError(msg);
      setProfile(null);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      if (!supabase) {
        if (active) setLoading(false);
        return;
      }

      try {
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        if (!active) return;
        if (error) {
          console.error('Failed to restore session:', error.message);
        }

        if (session?.user) {
          setAuthUserObj(session.user);
          setUser({ id: session.user.id, email: session.user.email ?? '' });
          await loadOrCreateProfile(session.user);
        } else {
          setAuthUserObj(null);
          setUser(null);
          setProfile(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    init();

    if (!supabase) {
      return () => {
        active = false;
      };
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
      }

      if (session?.user) {
        setAuthUserObj(session.user);
        setUser({ id: session.user.id, email: session.user.email ?? '' });
        // Defer DB call outside the synchronous auth callback to avoid lock contention
        setTimeout(() => {
          if (active) {
            void loadOrCreateProfile(session.user);
          }
        }, 0);
      } else {
        setAuthUserObj(null);
        setUser(null);
        setProfile(null);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadOrCreateProfile]);

  const signUp = useCallback(
    async (payload: SignUpPayload) => {
      const client = requireSupabase();
      const trimmedName = payload.fullName.trim();

      const { data, error } = await client.auth.signUp({
        email: payload.email.trim(),
        password: payload.password,
        options: {
          data: {
            full_name: trimmedName,
            name: trimmedName,
          },
          emailRedirectTo: window.location.origin,
        },
      });

      if (error) throw error;

      const needsEmailConfirmation = !data.session;
      if (data.user && data.session) {
        setAuthUserObj(data.user);
        setUser({ id: data.user.id, email: data.user.email ?? '' });
        await loadOrCreateProfile(data.user);
      }
      return { needsEmailConfirmation };
    },
    [loadOrCreateProfile],
  );

  const resendConfirmationEmail = useCallback(async (email: string) => {
    const client = requireSupabase();
    const { error } = await client.auth.resend({
      type: 'signup',
      email: email.trim(),
      options: {
        emailRedirectTo: window.location.origin,
      },
    });
    if (error) throw error;
  }, []);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const client = requireSupabase();
      const { data, error } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) throw error;
      if (data.user) {
        setAuthUserObj(data.user);
        setUser({ id: data.user.id, email: data.user.email ?? '' });
        await loadOrCreateProfile(data.user);
      }
    },
    [loadOrCreateProfile],
  );

  const signInWithGoogle = useCallback(async () => {
    const client = requireSupabase();
    const { error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (error) throw error;
  }, []);

  const signOut = useCallback(async () => {
    const client = requireSupabase();
    const { error } = await client.auth.signOut();
    if (error) throw error;
    setAuthUserObj(null);
    setUser(null);
    setProfile(null);
    setIsPasswordRecovery(false);
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    const client = requireSupabase();
    const { error } = await client.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw error;
  }, []);

  const completePasswordUpdate = useCallback(async (newPassword: string) => {
    const client = requireSupabase();
    const { error } = await client.auth.updateUser({ password: newPassword });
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
    if (!authUserObj) return;
    await loadOrCreateProfile(authUserObj);
  }, [authUserObj, loadOrCreateProfile]);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        profileError,
        loading,
        configError: supabaseConfigError,
        isPasswordRecovery,
        signUp,
        resendConfirmationEmail,
        signIn,
        signInWithGoogle,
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

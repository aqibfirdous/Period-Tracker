import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import {
  fetchUserCyclesFromSupabase,
  fetchUserSymptomsFromSupabase,
  isSupabaseConfigured,
  supabase,
  upsertUserProfile,
} from '../services/SupabaseService';
import { storageService } from '../services/StorageService';

interface AuthResult {
  error: string | null;
  needsEmailConfirmation?: boolean;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  isGuest: boolean;
  isConfigured: boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (
    email: string,
    password: string,
    fullName?: string
  ) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  continueAsGuest: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(!isSupabaseConfigured);

  const pullRemoteHealthData = async (userId: string) => {
    try {
      const [remoteCycles, remoteSymptoms] = await Promise.all([
        fetchUserCyclesFromSupabase(userId),
        fetchUserSymptomsFromSupabase(userId),
      ]);

      await Promise.all([
        storageService.mergeRemoteCycles(
          remoteCycles.map((c) => ({
            id: c.id,
            startDate: c.start_date,
            endDate: c.end_date,
            flowIntensity: c.flow_intensity,
            anomalies: c.anomalies ?? [],
            notes: c.notes ?? undefined,
            createdAt: c.created_at,
            updatedAt: c.updated_at,
          }))
        ),
        storageService.mergeRemoteSymptoms(
          remoteSymptoms.map((s) => ({
            id: s.id,
            cycleId: s.cycle_id,
            date: s.date,
            symptoms: s.symptoms ?? {},
            mood: s.mood ?? undefined,
            energy: s.energy ?? undefined,
            notes: s.notes ?? undefined,
            createdAt: s.created_at,
          }))
        ),
      ]);
    } catch {
      // Non-blocking sync
    }
  };

  useEffect(() => {
    if (!supabase) {
      setIsLoading(false);
      return;
    }

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) {
        return;
      }
      setSession(data.session ?? null);
      if (data.session) {
        setIsGuest(false);
        pullRemoteHealthData(data.session.user.id);
      }
      setIsLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession);
        if (nextSession) {
          setIsGuest(false);
          pullRemoteHealthData(nextSession.user.id);
        }
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) {
      return {
        error:
          'Supabase is not configured yet. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to .env.',
      };
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      return { error: error.message };
    }

    setIsGuest(false);
    return { error: null };
  };

  const signUp = async (
    email: string,
    password: string,
    fullName?: string
  ): Promise<AuthResult> => {
    if (!supabase) {
      return {
        error:
          'Supabase is not configured yet. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to .env.',
      };
    }

    const trimmedEmail = email.trim();
    const { data, error } = await supabase.auth.signUp({
      email: trimmedEmail,
      password,
      options: {
        data: {
          full_name: fullName?.trim() || undefined,
        },
      },
    });

    if (error) {
      return { error: error.message };
    }

    if (data.user && data.session) {
      await upsertUserProfile(data.user.id, trimmedEmail, fullName?.trim()).catch(
        () => undefined
      );
      setIsGuest(false);
      return { error: null, needsEmailConfirmation: false };
    }

    return { error: null, needsEmailConfirmation: true };
  };

  const signOut = async (): Promise<void> => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setIsGuest(true);
  };

  const continueAsGuest = () => {
    setIsGuest(true);
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        isLoading,
        isGuest,
        isConfigured: isSupabaseConfigured,
        signIn,
        signUp,
        signOut,
        continueAsGuest,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}

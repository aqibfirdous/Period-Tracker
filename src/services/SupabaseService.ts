import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim() ?? '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('your-project-id') &&
    !supabaseAnonKey.includes('your-anon-public-key')
);

const ssrSafeStorage = {
  getItem: async (key: string): Promise<string | null> => {
    if (Platform.OS === 'web' && typeof window === 'undefined') {
      return null;
    }
    return AsyncStorage.getItem(key);
  },
  setItem: async (key: string, value: string): Promise<void> => {
    if (Platform.OS === 'web' && typeof window === 'undefined') {
      return;
    }
    await AsyncStorage.setItem(key, value);
  },
  removeItem: async (key: string): Promise<void> => {
    if (Platform.OS === 'web' && typeof window === 'undefined') {
      return;
    }
    await AsyncStorage.removeItem(key);
  },
};

const isBrowserOrNative = Platform.OS !== 'web' || typeof window !== 'undefined';

let client: SupabaseClient | null = null;

if (isSupabaseConfigured) {
  client = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      storage: ssrSafeStorage,
      autoRefreshToken: isBrowserOrNative,
      persistSession: isBrowserOrNative,
      detectSessionInUrl: Platform.OS === 'web' && typeof window !== 'undefined',
    },
  });
}

export const supabase = client;

export interface RemoteCycleInput {
  startDate: string;
  endDate: string;
  flowIntensity: 'light' | 'medium' | 'heavy';
  anomalies: string[];
  notes?: string;
}

export async function syncCycleToSupabase(
  userId: string,
  cycle: RemoteCycleInput
): Promise<void> {
  if (!supabase) {
    return;
  }

  const { error } = await supabase.from('cycles').insert({
    user_id: userId,
    start_date: cycle.startDate,
    end_date: cycle.endDate,
    flow_intensity: cycle.flowIntensity,
    anomalies: cycle.anomalies,
    notes: cycle.notes ?? null,
  });

  if (error) {
    throw error;
  }
}

export async function syncSymptomToSupabase(
  userId: string,
  entry: {
    cycleId: string;
    date: string;
    symptoms: Record<string, number | string>;
    notes?: string;
  }
): Promise<void> {
  if (!supabase) {
    return;
  }

  const { error } = await supabase.from('symptoms').insert({
    user_id: userId,
    cycle_id: entry.cycleId,
    date: entry.date,
    symptoms: entry.symptoms,
    notes: entry.notes ?? null,
  });

  if (error) {
    throw error;
  }
}

export async function upsertUserProfile(
  userId: string,
  email: string | undefined,
  fullName?: string
): Promise<void> {
  if (!supabase) {
    return;
  }

  const { error } = await supabase.from('profiles').upsert({
    id: userId,
    email: email ?? null,
    full_name: fullName ?? null,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    throw error;
  }
}

export interface SupabaseDoctorRow {
  id: string;
  name: string;
  gender: 'female' | 'male';
  specialty: string;
  clinic_name: string;
  address: string;
  city: string;
  phone: string | null;
  latitude: number;
  longitude: number;
  hours: string | null;
  is_open_24_hours: boolean;
  accepts_walk_ins: boolean;
  languages: string[];
}

export async function fetchDoctorsFromSupabase(): Promise<SupabaseDoctorRow[]> {
  if (!supabase) {
    return [];
  }

  const { data, error } = await supabase.from('doctors').select('*');
  if (error || !data) {
    return [];
  }
  return data as SupabaseDoctorRow[];
}

export async function insertDoctorToSupabase(
  doctor: Omit<SupabaseDoctorRow, 'id'>
): Promise<SupabaseDoctorRow> {
  if (!supabase) {
    throw new Error('Supabase is not configured');
  }

  const id = `doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const row: SupabaseDoctorRow = { id, ...doctor };

  const { data, error } = await supabase
    .from('doctors')
    .insert(row)
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return (data as SupabaseDoctorRow) ?? row;
}

export interface RemoteCycleRow {
  id: string;
  start_date: string;
  end_date: string;
  flow_intensity: 'light' | 'medium' | 'heavy';
  anomalies: string[];
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface RemoteSymptomRow {
  id: string;
  cycle_id: string;
  date: string;
  symptoms: Record<string, number | string>;
  mood: string | null;
  energy: number | null;
  notes: string | null;
  created_at: string;
}

export async function fetchUserCyclesFromSupabase(
  userId: string
): Promise<RemoteCycleRow[]> {
  if (!supabase) {
    return [];
  }

  const { data, error } = await supabase
    .from('cycles')
    .select('*')
    .eq('user_id', userId)
    .order('start_date', { ascending: false });

  if (error || !data) {
    return [];
  }
  return data as RemoteCycleRow[];
}

export async function fetchUserSymptomsFromSupabase(
  userId: string
): Promise<RemoteSymptomRow[]> {
  if (!supabase) {
    return [];
  }

  const { data, error } = await supabase
    .from('symptoms')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: false });

  if (error || !data) {
    return [];
  }
  return data as RemoteSymptomRow[];
}

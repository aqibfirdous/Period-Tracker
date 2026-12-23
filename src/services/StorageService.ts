/**
 * Offline-First Local Storage Service
 * Uses AsyncStorage + SQLite for persistent data
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  currentSchemaVersion,
  runSchemaMigrations,
  type MigrationStorage,
} from './storage-migrations';

export interface StorageKeys {
  CYCLES: 'CYCLES';
  SYMPTOMS: 'SYMPTOMS';
  SETTINGS: 'SETTINGS';
  PROFILE: 'PROFILE';
  REMINDERS: 'REMINDERS';
  WEARABLE_DATA: 'WEARABLE_DATA';
  FERTILITY_LOGS: 'FERTILITY_LOGS';
  MEDICATIONS: 'MEDICATIONS';
  DOSE_LOGS: 'DOSE_LOGS';
  PREGNANCY_RECORDS: 'PREGNANCY_RECORDS';
  INSIGHTS: 'INSIGHTS';
  SCHEMA_VERSION: 'SCHEMA_VERSION';
}

export const SCHEMA_VERSION: 'SCHEMA_VERSION' = 'SCHEMA_VERSION';

export interface CycleRecord {
  id: string;
  startDate: string;
  endDate: string;
  flowIntensity: 'light' | 'medium' | 'heavy';
  anomalies: string[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SymptomRecord {
  id: string;
  cycleId: string;
  date: string;
  symptoms: Record<string, number | string>; // symptom name -> value
  mood?: string;
  energy?: number;
  notes?: string;
  createdAt: string;
}

export interface AppSettings {
  cycleProfileType: 'standard' | 'pcos' | 'irregular' | 'menopause';
  remindersEnabled: boolean;
  reminderTime: string; // HH:mm format
  notificationsEnabled: boolean;
  privacyMode: boolean;
  cloudSyncEnabled: boolean;
  language: string;
  theme: 'light' | 'dark' | 'system';
  customSymptoms: string[];
  mode: 'cycle' | 'fertility' | 'pregnancy' | 'perimenopause';
  lastPeriodStart?: string;
  cycleLengthPreset?: number;
  pregnancyDefaults?: { dueDate?: string };
  fertilityPrefs?: { testsUsed: string[]; target: 'conceive' | 'avoid' };
  createdAt: string;
  updatedAt: string;
}

export interface FertilityLog {
  id: string;
  date: string;
  lh?: number;
  bbt?: number;
  opkPositive?: boolean;
  symptomSignals: string[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MedicationRecord {
  id: string;
  name: string;
  type: 'birthControl' | 'supplement' | 'rx';
  schedule: { times: string[]; days?: number[] };
  startDate: string;
  endDate?: string;
  reminderEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DoseLog {
  id: string;
  medicationId: string;
  date: string;
  time: string;
  taken: boolean;
  createdAt: string;
}

export interface PregnancyRecord {
  id: string;
  startDate: string;
  dueDate?: string;
  milestones: { name: string; date: string; done: boolean }[];
  checkedOff: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Insight {
  id: string;
  type: string;
  severity: 'info' | 'warning' | 'alert';
  message: string;
  dateGenerated: string;
  dismissed: boolean;
  relatedDates: string[];
  createdAt: string;
}

export interface UserProfile {
  id: string;
  email?: string; // Optional
  name?: string;
  dateOfBirth?: string;
  conditions: string[]; // PCOS, endometriosis, PMDD, etc.
  medications: string[];
  profileCreatedAt: string;
}

export class StorageService {
  private readonly STORAGE_PREFIX = '@PeriodTracker/';

  /**
   * Initialize storage (create defaults if needed)
   */
  async initialize(): Promise<void> {
    try {
      // Check if this is first launch
      const hasInitialized = await AsyncStorage.getItem(
        this.getKey('INITIALIZED')
      );
      if (!hasInitialized) {
        await this.initializeDefaults();
        await AsyncStorage.setItem(this.getKey('INITIALIZED'), 'true');
      }
      await this.runMigrations();
    } catch (error) {
      console.error('Storage initialization error:', error);
    }
  }

  /**
   * Set default settings on first launch
   */
  private async initializeDefaults(): Promise<void> {
    const defaultSettings = this.buildDefaultSettings();

    const defaultProfile: UserProfile = {
      id: this.generateId(),
      conditions: [],
      medications: [],
      profileCreatedAt: new Date().toISOString(),
    };

    await this.saveSetting(defaultSettings);
    await this.saveProfile(defaultProfile);
    await AsyncStorage.setItem(
      this.getKey(SCHEMA_VERSION),
      String(currentSchemaVersion)
    );
  }

  /**
   * Build the default app settings
   */
  private buildDefaultSettings(): AppSettings {
    const now = new Date().toISOString();
    return {
      cycleProfileType: 'standard',
      mode: 'cycle',
      cycleLengthPreset: 28,
      remindersEnabled: true,
      reminderTime: '09:00',
      notificationsEnabled: true,
      privacyMode: false,
      cloudSyncEnabled: false,
      language: 'en',
      theme: 'system',
      customSymptoms: [],
      createdAt: now,
      updatedAt: now,
    };
  }

  /**
   * Save a cycle
   */
  async saveCycle(cycle: Omit<CycleRecord, 'id' | 'createdAt' | 'updatedAt'>): Promise<CycleRecord> {
    const record: CycleRecord = {
      ...cycle,
      id: this.generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const cycles = await this.getCycles();
    cycles.push(record);
    await AsyncStorage.setItem(
      this.getKey('CYCLES'),
      JSON.stringify(cycles)
    );

    return record;
  }

  /**
   * Get all cycles
   */
  async getCycles(): Promise<CycleRecord[]> {
    try {
      const data = await AsyncStorage.getItem(this.getKey('CYCLES'));
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error retrieving cycles:', error);
      return [];
    }
  }

  /**
   * Get cycle by ID
   */
  async getCycleById(id: string): Promise<CycleRecord | null> {
    const cycles = await this.getCycles();
    return cycles.find((c) => c.id === id) || null;
  }

  /**
   * Merge remote cycles from Supabase without creating duplicates
   */
  async mergeRemoteCycles(remoteCycles: CycleRecord[]): Promise<number> {
    if (!remoteCycles.length) return 0;
    const local = await this.getCycles();
    const seenIds = new Set(local.map((c) => c.id));
    const seenStarts = new Set(local.map((c) => c.startDate.slice(0, 10)));
    let added = 0;

    for (const remote of remoteCycles) {
      const startKey = remote.startDate.slice(0, 10);
      if (!seenIds.has(remote.id) && !seenStarts.has(startKey)) {
        local.push(remote);
        seenIds.add(remote.id);
        seenStarts.add(startKey);
        added += 1;
      }
    }

    if (added > 0) {
      await AsyncStorage.setItem(this.getKey('CYCLES'), JSON.stringify(local));
    }
    return added;
  }

  /**
   * Merge remote symptoms from Supabase without creating duplicates
   */
  async mergeRemoteSymptoms(remoteSymptoms: SymptomRecord[]): Promise<number> {
    if (!remoteSymptoms.length) return 0;
    const local = await this.getSymptoms();
    const seenIds = new Set(local.map((s) => s.id));
    const seenDates = new Set(local.map((s) => s.date));
    let added = 0;

    for (const remote of remoteSymptoms) {
      if (!seenIds.has(remote.id) && !seenDates.has(remote.date)) {
        local.push(remote);
        seenIds.add(remote.id);
        seenDates.add(remote.date);
        added += 1;
      }
    }

    if (added > 0) {
      await AsyncStorage.setItem(this.getKey('SYMPTOMS'), JSON.stringify(local));
    }
    return added;
  }

  /**
   * Update cycle
   */
  async updateCycle(id: string, updates: Partial<CycleRecord>): Promise<CycleRecord | null> {
    const cycles = await this.getCycles();
    const index = cycles.findIndex((c) => c.id === id);

    if (index === -1) return null;

    cycles[index] = {
      ...cycles[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    await AsyncStorage.setItem(
      this.getKey('CYCLES'),
      JSON.stringify(cycles)
    );

    return cycles[index];
  }

  /**
   * Delete cycle
   */
  async deleteCycle(id: string): Promise<boolean> {
    const cycles = await this.getCycles();
    const filtered = cycles.filter((c) => c.id !== id);

    if (filtered.length === cycles.length) return false;

    await AsyncStorage.setItem(
      this.getKey('CYCLES'),
      JSON.stringify(filtered)
    );

    return true;
  }

  /**
   * Save symptom entry
   */
  async saveSymptom(symptom: Omit<SymptomRecord, 'id' | 'createdAt'>): Promise<SymptomRecord> {
    const record: SymptomRecord = {
      ...symptom,
      id: this.generateId(),
      createdAt: new Date().toISOString(),
    };

    const symptoms = await this.getSymptoms();
    symptoms.push(record);
    await AsyncStorage.setItem(
      this.getKey('SYMPTOMS'),
      JSON.stringify(symptoms)
    );

    return record;
  }

  /**
   * Get all symptoms
   */
  async getSymptoms(): Promise<SymptomRecord[]> {
    try {
      const data = await AsyncStorage.getItem(this.getKey('SYMPTOMS'));
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error retrieving symptoms:', error);
      return [];
    }
  }

  /**
   * Get symptoms for a specific cycle
   */
  async getSymptomsByCycleId(cycleId: string): Promise<SymptomRecord[]> {
    const symptoms = await this.getSymptoms();
    return symptoms.filter((s) => s.cycleId === cycleId);
  }

  /**
   * Save a fertility log entry (append-only; dedupe per date with getFertilityLogByDate)
   */
  async saveFertilityLog(
    entry: Omit<FertilityLog, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<FertilityLog> {
    const record: FertilityLog = {
      ...entry,
      id: this.generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const logs = await this.getFertilityLogs();
    logs.push(record);
    await AsyncStorage.setItem(
      this.getKey('FERTILITY_LOGS'),
      JSON.stringify(logs)
    );

    return record;
  }

  /**
   * Get all fertility log entries
   */
  async getFertilityLogs(): Promise<FertilityLog[]> {
    try {
      const data = await AsyncStorage.getItem(this.getKey('FERTILITY_LOGS'));
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error retrieving fertility logs:', error);
      return [];
    }
  }

  /**
   * Get the fertility log entry for a specific date, or null if none exist
   */
  async getFertilityLogByDate(date: string): Promise<FertilityLog | null> {
    const logs = await this.getFertilityLogs();
    return logs.find((log) => log.date === date) || null;
  }

  /**
   * Save a medication
   */
  async saveMedication(
    medication: Omit<MedicationRecord, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<MedicationRecord> {
    const record: MedicationRecord = {
      ...medication,
      id: this.generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const medications = await this.getMedications();
    medications.push(record);
    await AsyncStorage.setItem(
      this.getKey('MEDICATIONS'),
      JSON.stringify(medications)
    );

    return record;
  }

  /**
   * Get all medications
   */
  async getMedications(): Promise<MedicationRecord[]> {
    try {
      const data = await AsyncStorage.getItem(this.getKey('MEDICATIONS'));
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error retrieving medications:', error);
      return [];
    }
  }

  /**
   * Save a dose log entry
   */
  async saveDoseLog(entry: Omit<DoseLog, 'id' | 'createdAt'>): Promise<DoseLog> {
    const record: DoseLog = {
      ...entry,
      id: this.generateId(),
      createdAt: new Date().toISOString(),
    };

    const logs = await this.getDoseLogs();
    logs.push(record);
    await AsyncStorage.setItem(
      this.getKey('DOSE_LOGS'),
      JSON.stringify(logs)
    );

    return record;
  }

  /**
   * Get all dose log entries
   */
  async getDoseLogs(): Promise<DoseLog[]> {
    try {
      const data = await AsyncStorage.getItem(this.getKey('DOSE_LOGS'));
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error retrieving dose logs:', error);
      return [];
    }
  }

  /**
   * Save a pregnancy record
   */
  async savePregnancyRecord(
    record: Omit<PregnancyRecord, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<PregnancyRecord> {
    const fullRecord: PregnancyRecord = {
      ...record,
      id: this.generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const records = await this.getPregnancyRecords();
    records.push(fullRecord);
    await AsyncStorage.setItem(
      this.getKey('PREGNANCY_RECORDS'),
      JSON.stringify(records)
    );

    return fullRecord;
  }

  /**
   * Get all pregnancy records
   */
  async getPregnancyRecords(): Promise<PregnancyRecord[]> {
    try {
      const data = await AsyncStorage.getItem(this.getKey('PREGNANCY_RECORDS'));
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error retrieving pregnancy records:', error);
      return [];
    }
  }

  /**
   * Get the most recent pregnancy record by start date, or null if none exist
   */
  async getPregnancyRecord(): Promise<PregnancyRecord | null> {
    const records = await this.getPregnancyRecords();
    const byStartDate = records
      .slice()
      .sort((a, b) => b.startDate.localeCompare(a.startDate));
    return byStartDate.length > 0 ? byStartDate[0] : null;
  }

  /**
   * Update a pregnancy record
   */
  async updatePregnancyRecord(
    id: string,
    updates: Partial<PregnancyRecord>
  ): Promise<PregnancyRecord | null> {
    const records = await this.getPregnancyRecords();
    const index = records.findIndex((r) => r.id === id);

    if (index === -1) return null;

    records[index] = {
      ...records[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    await AsyncStorage.setItem(
      this.getKey('PREGNANCY_RECORDS'),
      JSON.stringify(records)
    );

    return records[index];
  }

  /**
   * Delete a pregnancy record
   */
  async deletePregnancyRecord(id: string): Promise<boolean> {
    const records = await this.getPregnancyRecords();
    const filtered = records.filter((r) => r.id !== id);

    if (filtered.length === records.length) return false;

    await AsyncStorage.setItem(
      this.getKey('PREGNANCY_RECORDS'),
      JSON.stringify(filtered)
    );

    return true;
  }

  /**
   * Save an insight
   */
  async saveInsight(
    insight: Omit<Insight, 'id' | 'createdAt'>
  ): Promise<Insight> {
    const record: Insight = {
      ...insight,
      id: this.generateId(),
      createdAt: new Date().toISOString(),
    };

    const insights = await this.getInsights();
    insights.push(record);
    await AsyncStorage.setItem(
      this.getKey('INSIGHTS'),
      JSON.stringify(insights)
    );

    return record;
  }

  /**
   * Get all insights
   */
  async getInsights(): Promise<Insight[]> {
    try {
      const data = await AsyncStorage.getItem(this.getKey('INSIGHTS'));
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error retrieving insights:', error);
      return [];
    }
  }

  /**
   * Update an insight
   */
  async updateInsight(
    id: string,
    updates: Partial<Insight>
  ): Promise<Insight | null> {
    const insights = await this.getInsights();
    const index = insights.findIndex((i) => i.id === id);

    if (index === -1) return null;

    insights[index] = {
      ...insights[index],
      ...updates,
    };

    await AsyncStorage.setItem(
      this.getKey('INSIGHTS'),
      JSON.stringify(insights)
    );

    return insights[index];
  }

  /**
   * Get settings
   */
  async getSettings(): Promise<AppSettings | null> {
    try {
      const data = await AsyncStorage.getItem(this.getKey('SETTINGS'));
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error retrieving settings:', error);
      return null;
    }
  }

  /**
   * Save settings
   */
  async saveSetting(settings: AppSettings): Promise<void> {
    settings.updatedAt = new Date().toISOString();
    await AsyncStorage.setItem(
      this.getKey('SETTINGS'),
      JSON.stringify(settings)
    );
  }

  /**
   * Get user profile
   */
  async getProfile(): Promise<UserProfile | null> {
    try {
      const data = await AsyncStorage.getItem(this.getKey('PROFILE'));
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error retrieving profile:', error);
      return null;
    }
  }

  /**
   * Save user profile
   */
  async saveProfile(profile: UserProfile): Promise<void> {
    await AsyncStorage.setItem(
      this.getKey('PROFILE'),
      JSON.stringify(profile)
    );
  }

  /**
   * Export all data as JSON (for backup/sharing)
   */
  async exportData(): Promise<{
    cycles: CycleRecord[];
    symptoms: SymptomRecord[];
    fertilityLogs: FertilityLog[];
    medications: MedicationRecord[];
    doseLogs: DoseLog[];
    pregnancyRecords: PregnancyRecord[];
    insights: Insight[];
    settings: AppSettings | null;
    profile: UserProfile | null;
    exportedAt: string;
  }> {
    return {
      cycles: await this.getCycles(),
      symptoms: await this.getSymptoms(),
      fertilityLogs: await this.getFertilityLogs(),
      medications: await this.getMedications(),
      doseLogs: await this.getDoseLogs(),
      pregnancyRecords: await this.getPregnancyRecords(),
      insights: await this.getInsights(),
      settings: await this.getSettings(),
      profile: await this.getProfile(),
      exportedAt: new Date().toISOString(),
    };
  }

  /**
   * Import data from JSON (restore from backup)
   */
  async importData(data: {
    cycles?: CycleRecord[];
    symptoms?: SymptomRecord[];
    fertilityLogs?: FertilityLog[];
    medications?: MedicationRecord[];
    doseLogs?: DoseLog[];
    pregnancyRecords?: PregnancyRecord[];
    insights?: Insight[];
    settings?: AppSettings;
    profile?: UserProfile;
  }): Promise<void> {
    if (data.cycles) {
      await AsyncStorage.setItem(
        this.getKey('CYCLES'),
        JSON.stringify(data.cycles)
      );
    }
    if (data.symptoms) {
      await AsyncStorage.setItem(
        this.getKey('SYMPTOMS'),
        JSON.stringify(data.symptoms)
      );
    }
    if (data.fertilityLogs) {
      await AsyncStorage.setItem(
        this.getKey('FERTILITY_LOGS'),
        JSON.stringify(data.fertilityLogs)
      );
    }
    if (data.medications) {
      await AsyncStorage.setItem(
        this.getKey('MEDICATIONS'),
        JSON.stringify(data.medications)
      );
    }
    if (data.doseLogs) {
      await AsyncStorage.setItem(
        this.getKey('DOSE_LOGS'),
        JSON.stringify(data.doseLogs)
      );
    }
    if (data.pregnancyRecords) {
      await AsyncStorage.setItem(
        this.getKey('PREGNANCY_RECORDS'),
        JSON.stringify(data.pregnancyRecords)
      );
    }
    if (data.insights) {
      await AsyncStorage.setItem(
        this.getKey('INSIGHTS'),
        JSON.stringify(data.insights)
      );
    }
    if (data.settings) {
      await this.saveSetting(data.settings);
    }
    if (data.profile) {
      await this.saveProfile(data.profile);
    }
  }

  /**
   * Clear all data (nuclear option - requires confirmation)
   */
  async clearAllData(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const prefixedKeys = keys.filter((key) =>
        key.startsWith(this.STORAGE_PREFIX)
      );
      await AsyncStorage.multiRemove(prefixedKeys);
    } catch (error) {
      console.error('Error clearing data:', error);
    }
  }

  /**
   * Get storage size estimate
   */
  async getStorageSize(): Promise<number> {
    try {
      const data = await this.exportData();
      return JSON.stringify(data).length;
    } catch {
      return 0;
    }
  }

  /**
   * Apply pending schema migrations to existing data
   */
  private async runMigrations(): Promise<void> {
    const storageAdapter: MigrationStorage = {
      getItem: (key) => AsyncStorage.getItem(key),
      setItem: (key, value) => AsyncStorage.setItem(key, value),
    };

    await runSchemaMigrations(storageAdapter, {
      schemaVersionKey: this.getKey(SCHEMA_VERSION),
      defaults: this.buildDefaultSettings(),
      getSettings: () => this.getSettings(),
      saveSettings: (settings) => this.saveSetting(settings as AppSettings),
    });
  }

  /**
   * Private helper: Generate unique ID
   */
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Private helper: Get prefixed storage key
   */
  private getKey(key: string): string {
    return `${this.STORAGE_PREFIX}${key}`;
  }
}

// Export singleton instance
export const storageService = new StorageService();

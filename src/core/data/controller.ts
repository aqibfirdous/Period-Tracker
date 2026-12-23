import type {
  AppSettings,
  CycleRecord,
  DoseLog,
  FertilityLog,
  Insight,
  MedicationRecord,
  PregnancyRecord,
  SymptomRecord,
  UserProfile,
} from '../../services/StorageService';

export interface AppData {
  cycles: CycleRecord[];
  symptoms: SymptomRecord[];
  fertilityLogs: FertilityLog[];
  medications: MedicationRecord[];
  doseLogs: DoseLog[];
  pregnancy: PregnancyRecord | null;
  insights: Insight[];
  settings: AppSettings | null;
  profile: UserProfile | null;
}

export interface DataStorage {
  getCycles: () => Promise<CycleRecord[]>;
  getSymptoms: () => Promise<SymptomRecord[]>;
  getFertilityLogs: () => Promise<FertilityLog[]>;
  getMedications: () => Promise<MedicationRecord[]>;
  getDoseLogs: () => Promise<DoseLog[]>;
  getPregnancyRecord: () => Promise<PregnancyRecord | null>;
  getInsights: () => Promise<Insight[]>;
  getSettings: () => Promise<AppSettings | null>;
  getProfile: () => Promise<UserProfile | null>;
}

export type DataWrite = (storage: DataStorage) => Promise<unknown>;

export interface DataController {
  getData: () => AppData;
  refresh: () => Promise<void>;
  write: (fn: DataWrite) => Promise<void>;
}

export const EMPTY_DATA: AppData = {
  cycles: [],
  symptoms: [],
  fertilityLogs: [],
  medications: [],
  doseLogs: [],
  pregnancy: null,
  insights: [],
  settings: null,
  profile: null,
};

function loadAllData(storage: DataStorage): Promise<AppData> {
  return Promise.all([
    storage.getCycles(),
    storage.getSymptoms(),
    storage.getFertilityLogs(),
    storage.getMedications(),
    storage.getDoseLogs(),
    storage.getPregnancyRecord(),
    storage.getInsights(),
    storage.getSettings(),
    storage.getProfile(),
  ]).then(
    ([
      cycles,
      symptoms,
      fertilityLogs,
      medications,
      doseLogs,
      pregnancy,
      insights,
      settings,
      profile,
    ]) => ({
      cycles,
      symptoms,
      fertilityLogs,
      medications,
      doseLogs,
      pregnancy,
      insights,
      settings,
      profile,
    })
  );
}

/**
 * Create the app-data controller: serializes writes on a single promise chain
 * and guards every refresh with a monotonic generation so a stale snapshot
 * that resolves late never clobbers a fresher one.
 */
export function createDataController(storage: DataStorage): DataController {
  let current: AppData = EMPTY_DATA;
  let generation = 0;
  let writeChain: Promise<unknown> = Promise.resolve();

  const applyIfLatest = (snapshot: AppData, gen: number): void => {
    if (gen === generation) {
      current = snapshot;
    }
  };

  const getData = (): AppData => current;

  const refresh = (): Promise<void> => {
    const gen = ++generation;
    return loadAllData(storage).then(
      (snapshot) => {
        applyIfLatest(snapshot, gen);
      },
      (error) => {
        console.error('Failed to refresh app data:', error);
      }
    );
  };

  const write = (fn: DataWrite): Promise<void> => {
    const op = writeChain.then(() =>
      fn(storage).then(() => {
        const gen = ++generation;
        return loadAllData(storage).then((snapshot) => {
          applyIfLatest(snapshot, gen);
        });
      })
    );
    writeChain = op.then(
      () => undefined,
      () => undefined
    );
    return op.then(
      () => undefined,
      (error) => {
        console.error('App data write failed:', error);
        throw error;
      }
    );
  };

  return { getData, refresh, write };
}

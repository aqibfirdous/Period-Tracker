import type { AppSettings } from './StorageService';

export const currentSchemaVersion = 1;

export interface Migration {
  version: number;
  run: (state: {
    settings?: Partial<AppSettings>;
  }) => Promise<{ settings: Partial<AppSettings> }>;
}

export const MIGRATIONS: Migration[] = [
  {
    version: 1,
    async run(state) {
      return {
        settings: {
          ...state.settings,
          mode: state.settings?.mode ?? 'cycle',
          cycleLengthPreset: state.settings?.cycleLengthPreset ?? 28,
          remindersEnabled: state.settings?.remindersEnabled ?? true,
        },
      };
    },
  },
];

export interface MigrationStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

export interface RunSchemaMigrationsOptions {
  schemaVersionKey: string;
  migrations?: Migration[];
  currentVersion?: number;
  defaults?: Partial<AppSettings>;
  getSettings: () => Promise<Partial<AppSettings> | null>;
  saveSettings: (settings: Partial<AppSettings>) => Promise<void>;
}

/**
 * Apply pending schema migrations in order, then record the schema version only
 * after the merged settings save has succeeded. Returns true when migrations
 * were applied and the schema version advanced, false when there was nothing to do.
 */
export async function runSchemaMigrations(
  storage: MigrationStorage,
  options: RunSchemaMigrationsOptions
): Promise<boolean> {
  const migrations = options.migrations ?? MIGRATIONS;
  const currentVersion = options.currentVersion ?? currentSchemaVersion;

  const storedRaw = await storage.getItem(options.schemaVersionKey);
  const storedVersion = storedRaw ? parseInt(storedRaw, 10) : 0;

  if (storedVersion >= currentVersion) {
    return false;
  }

  const currentSettings = await options.getSettings();
  let state: { settings?: Partial<AppSettings> } = {
    settings: currentSettings ?? {},
  };

  for (const migration of migrations) {
    if (migration.version <= storedVersion) {
      continue;
    }
    state = await migration.run(state);
  }

  await options.saveSettings({
    ...(options.defaults ?? {}),
    ...(currentSettings ?? {}),
    ...state.settings,
  });
  await storage.setItem(options.schemaVersionKey, String(currentVersion));

  return true;
}
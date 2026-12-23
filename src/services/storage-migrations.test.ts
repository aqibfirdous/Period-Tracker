import { describe, expect, it } from 'vitest';
import type { AppSettings } from './StorageService';
import {
  MIGRATIONS,
  currentSchemaVersion,
  runSchemaMigrations,
  type Migration,
  type MigrationStorage,
} from './storage-migrations';

describe('storage migrations', () => {
  it('exports an ordered migration list up to the current version', () => {
    expect(MIGRATIONS.length).toBe(currentSchemaVersion);
    expect(MIGRATIONS[0].version).toBe(1);
  });

  it('exposes migrations with strictly ascending unique versions', () => {
    const versions = MIGRATIONS.map((migration) => migration.version);
    expect(new Set(versions).size).toBe(versions.length);
    for (let i = 1; i < versions.length; i += 1) {
      expect(versions[i]).toBeGreaterThan(versions[i - 1]);
    }
  });

  it('migration v1 fills new settings defaults', async () => {
    const result = await MIGRATIONS[0].run({});
    expect(result.settings).toMatchObject({
      mode: 'cycle',
      cycleLengthPreset: 28,
      remindersEnabled: true,
    });
  });
});

describe('runSchemaMigrations', () => {
  const makeMigration = (
    version: number,
    apply: (settings: Partial<AppSettings>) => Partial<AppSettings>,
    onRun?: () => void
  ): Migration => ({
    version,
    async run(state) {
      onRun?.();
      return { settings: apply(state.settings ?? {}) };
    },
  });

  const makeStorage = (events: string[] = []) => {
    const store = new Map<string, string>();
    const storage: MigrationStorage = {
      async getItem(key) {
        events.push(`get:${key}`);
        return store.get(key) ?? null;
      },
      async setItem(key, value) {
        events.push(`set:${key}`);
        store.set(key, value);
      },
    };
    return { storage, store };
  };

  it('runs all pending migrations in order when no schema version is stored', async () => {
    const events: string[] = [];
    const { storage } = makeStorage(events);
    const ran: number[] = [];
    const migrations = [1, 2, 3].map((version) =>
      makeMigration(
        version,
        (settings) => ({ ...settings, cycleLengthPreset: version }),
        () => {
          ran.push(version);
        }
      )
    );

    const upgraded = await runSchemaMigrations(storage, {
      schemaVersionKey: 'SCHEMA_VERSION',
      migrations,
      currentVersion: 3,
      getSettings: async () => null,
      saveSettings: async () => {
        events.push('save-settings');
      },
    });

    expect(upgraded).toBe(true);
    expect(ran).toEqual([1, 2, 3]);
    expect(events.filter((event) => event.startsWith('set:'))).toEqual([
      'set:SCHEMA_VERSION',
    ]);
    expect(events.indexOf('save-settings')).toBeLessThan(
      events.indexOf('set:SCHEMA_VERSION')
    );
  });

  it('applies only migrations newer than the stored version', async () => {
    const { storage } = makeStorage();
    await storage.setItem('SCHEMA_VERSION', '1');

    const ran: number[] = [];
    const migrations = [1, 2, 3].map((version) =>
      makeMigration(
        version,
        (settings) => ({ ...settings, cycleLengthPreset: version }),
        () => {
          ran.push(version);
        }
      )
    );

    const upgraded = await runSchemaMigrations(storage, {
      schemaVersionKey: 'SCHEMA_VERSION',
      migrations,
      currentVersion: 3,
      getSettings: async () => null,
      saveSettings: async () => {},
    });

    expect(upgraded).toBe(true);
    expect(ran).toEqual([2, 3]);
  });

  it('preserves existing user settings while filling only missing defaults', async () => {
    const { storage } = makeStorage();
    const saved: Partial<AppSettings>[] = [];

    const upgraded = await runSchemaMigrations(storage, {
      schemaVersionKey: 'SCHEMA_VERSION',
      currentVersion: currentSchemaVersion,
      defaults: { mode: 'cycle', cycleLengthPreset: 28, remindersEnabled: true },
      getSettings: async () => ({
        cycleProfileType: 'pcos',
        mode: 'fertility',
        cycleLengthPreset: 31,
        remindersEnabled: false,
        customSymptoms: ['Bloating'],
      }),
      saveSettings: async (settings) => {
        saved.push(settings);
      },
    });

    expect(upgraded).toBe(true);
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({
      cycleProfileType: 'pcos',
      mode: 'fertility',
      cycleLengthPreset: 31,
      remindersEnabled: false,
      customSymptoms: ['Bloating'],
    });
  });

  it('does not advance the schema version when saving merged settings fails', async () => {
    const events: string[] = [];
    const { storage } = makeStorage(events);

    await expect(
      runSchemaMigrations(storage, {
        schemaVersionKey: 'SCHEMA_VERSION',
        currentVersion: currentSchemaVersion,
        getSettings: async () => null,
        saveSettings: async () => {
          throw new Error('save failed');
        },
      })
    ).rejects.toThrow('save failed');

    expect(events.filter((event) => event.startsWith('set:'))).toEqual([]);
  });

  it('does nothing when the stored schema version is already current', async () => {
    const { storage } = makeStorage();
    await storage.setItem('SCHEMA_VERSION', String(currentSchemaVersion));

    let getSettingsCalled = false;
    let saveSettingsCalled = false;

    const upgraded = await runSchemaMigrations(storage, {
      schemaVersionKey: 'SCHEMA_VERSION',
      currentVersion: currentSchemaVersion,
      getSettings: async () => {
        getSettingsCalled = true;
        return null;
      },
      saveSettings: async () => {
        saveSettingsCalled = true;
      },
    });

    expect(upgraded).toBe(false);
    expect(getSettingsCalled).toBe(false);
    expect(saveSettingsCalled).toBe(false);
  });
});
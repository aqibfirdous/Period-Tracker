import { describe, expect, it, vi } from 'vitest';
import type { AppSettings } from '../../services/StorageService';
import { createModeController } from './controller';
import type { ModeStorage } from './controller';
import type { AppMode } from './types';

const makeSettings = (mode: AppMode): AppSettings => ({
  cycleProfileType: 'standard',
  mode,
  remindersEnabled: true,
  reminderTime: '09:00',
  notificationsEnabled: true,
  privacyMode: false,
  cloudSyncEnabled: false,
  language: 'en',
  theme: 'system',
  customSymptoms: [],
  createdAt: '2026-09-20T00:00:00.000Z',
  updatedAt: '2026-09-20T00:00:00.000Z',
});

const makeFakeStorage = (initial: AppSettings | null) => {
  let settings = initial;
  const storage: ModeStorage = {
    async getSettings() {
      return settings;
    },
    async saveSetting(next) {
      settings = next;
    },
  };
  return { storage };
};

const makeDeferredStorage = (initial: AppSettings | null) => {
  let stored = initial;
  const reads: {
    resolve: (settings: AppSettings | null) => void;
    snapshot: AppSettings | null;
  }[] = [];
  const storage: ModeStorage = {
    getSettings() {
      const snapshot = stored;
      return new Promise<AppSettings | null>((resolve) => {
        reads.push({ resolve, snapshot });
      });
    },
    async saveSetting(next) {
      stored = next;
    },
  };
  return {
    storage,
    reads,
    releaseRead(index: number) {
      const read = reads[index];
      if (read) {
        read.resolve(read.snapshot);
      }
    },
    get storedSettings() {
      return stored;
    },
  };
};

describe('createModeController', () => {
  it('hydrates the stored mode', async () => {
    const { storage } = makeFakeStorage(makeSettings('pregnancy'));
    const controller = createModeController(storage);

    expect(await controller.hydrate()).toBe('pregnancy');
    expect(controller.getMode()).toBe('pregnancy');
  });

  it('hydrates to cycle mode when none is stored', async () => {
    const { storage } = makeFakeStorage(null);
    const controller = createModeController(storage);

    expect(await controller.hydrate()).toBe('cycle');
    expect(controller.getMode()).toBe('cycle');
  });

  it('lets a setMode issued during in-flight hydration win', async () => {
    const fake = makeDeferredStorage(makeSettings('cycle'));
    const controller = createModeController(fake.storage);

    const hydrating = controller.hydrate();
    const setting = controller.setMode('perimenopause');

    await Promise.resolve();
    expect(fake.reads).toHaveLength(2);

    fake.releaseRead(1);
    expect(await setting).toBe('perimenopause');

    fake.releaseRead(0);
    const hydrated = await hydrating;
    expect(hydrated).toBe('perimenopause');
    expect(controller.getMode()).toBe('perimenopause');
    expect(fake.storedSettings?.mode).toBe('perimenopause');
  });

  it('does not advance state or reject when persistence fails', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const storage: ModeStorage = {
      async getSettings() {
        return makeSettings('cycle');
      },
      async saveSetting() {
        throw new Error('disk full');
      },
    };
    const controller = createModeController(storage);

    let unhandled: unknown = null;
    const onUnhandled = (reason: unknown) => {
      unhandled = reason;
    };
    process.on('unhandledRejection', onUnhandled);
    try {
      const result = await controller.setMode('pregnancy');
      expect(result).toBeNull();
      expect(controller.getMode()).toBe('cycle');
      expect(errorSpy).toHaveBeenCalled();
    } finally {
      process.off('unhandledRejection', onUnhandled);
      errorSpy.mockRestore();
    }
    expect(unhandled).toBeNull();
  });

  it('serializes rapid setMode calls so final state and storage match', async () => {
    const { storage } = makeFakeStorage(makeSettings('cycle'));
    const controller = createModeController(storage);

    const first = controller.setMode('fertility');
    const second = controller.setMode('pregnancy');

    expect(await first).toBeNull();
    expect(await second).toBe('pregnancy');
    expect(controller.getMode()).toBe('pregnancy');
    expect((await storage.getSettings())?.mode).toBe('pregnancy');
  });
});

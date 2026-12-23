import type { AppSettings } from '../../services/StorageService';
import { resolveEffectiveMode } from './types';
import type { AppMode } from './types';

export interface ModeStorage {
  getSettings: () => Promise<AppSettings | null>;
  saveSetting: (settings: AppSettings) => Promise<void>;
}

export interface ModeController {
  getMode: () => AppMode;
  hydrate: () => Promise<AppMode>;
  /**
   * Resolve `next` once it is in effect, or `null` when superseded or persistence failed.
   */
  setMode: (next: AppMode) => Promise<AppMode | null>;
}

/**
 * Create the app-mode controller: serializes mode writes, guards hydration
 * against clobbering newer manual changes, and only advances state once
 * persistence has been confirmed.
 */
export function createModeController(storage: ModeStorage): ModeController {
  let current: AppMode = 'cycle';
  let generation = 0;
  let writeChain: Promise<unknown> = Promise.resolve();

  const getMode = (): AppMode => current;

  const hydrate = (): Promise<AppMode> => {
    const genAtStart = generation;
    return storage
      .getSettings()
      .then((settings) => {
        if (genAtStart !== generation) {
          return current;
        }
        current = resolveEffectiveMode(settings?.mode);
        return current;
      })
      .catch((error) => {
        console.error('Failed to hydrate app mode:', error);
        return current;
      });
  };

  const setMode = (next: AppMode): Promise<AppMode | null> => {
    const gen = ++generation;
    const op = writeChain.then(() =>
      storage
        .getSettings()
        .then((settings) => {
          if (!settings) {
            throw new Error('no stored settings to persist mode into');
          }
          return storage.saveSetting({ ...settings, mode: next }).then(() => next);
        })
    );
    writeChain = op.then(
      () => undefined,
      () => undefined
    );
    return op.then(
      (resolved) => {
        if (gen === generation) {
          current = resolved;
          return resolved;
        }
        return null;
      },
      (error) => {
        console.error('Failed to persist app mode:', error);
        return null;
      }
    );
  };

  return { getMode, hydrate, setMode };
}

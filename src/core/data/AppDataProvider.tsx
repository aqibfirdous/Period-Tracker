import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';

import { storageService } from '../../services/StorageService';
import { createDataController, EMPTY_DATA } from './controller';
import type { AppData, DataController, DataWrite } from './controller';

export interface AppDataContextValue {
  data: AppData;
  refresh: () => Promise<void>;
  write: (fn: DataWrite) => Promise<void>;
  ready: boolean;
}

const AppDataContext = createContext<AppDataContextValue | undefined>(undefined);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(EMPTY_DATA);
  const [ready, setReady] = useState(false);
  const [controller] = useState<DataController>(() =>
    createDataController(storageService)
  );

  const sync = useCallback((next: AppData): void => {
    setData(next);
  }, []);

  const refresh = useCallback(async (): Promise<void> => {
    await controller.refresh();
    sync(controller.getData());
  }, [controller, sync]);

  const write = useCallback(
    async (fn: DataWrite): Promise<void> => {
      await controller.write(fn);
      sync(controller.getData());
    },
    [controller, sync]
  );

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        await controller.refresh();
      } catch (error) {
        console.error('Failed to load app data:', error);
      }
      if (!cancelled) {
        sync(controller.getData());
        setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [controller, sync]);

  const value = useMemo(
    () => ({ data, refresh, write, ready }),
    [data, refresh, write, ready]
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

/**
 * Access the app data context value ({ data, refresh, write, ready }).
 */
export function useAppData(): AppDataContextValue {
  const context = useContext(AppDataContext);
  if (context === undefined) {
    throw new Error('useAppData must be used within an AppDataProvider');
  }
  return context;
}

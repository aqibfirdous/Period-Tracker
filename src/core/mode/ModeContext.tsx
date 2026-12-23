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
import { createModeController } from './controller';
import type { ModeController } from './controller';
import type { AppMode } from './types';

export interface ModeContextValue {
  mode: AppMode;
  setMode: (mode: AppMode) => void;
}

const ModeContext = createContext<ModeContextValue | undefined>(undefined);

export function ModeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<AppMode>('cycle');
  const [controller] = useState<ModeController>(() =>
    createModeController(storageService)
  );

  useEffect(() => {
    controller.hydrate().then(setModeState);
  }, [controller]);

  const setMode = useCallback(
    (nextMode: AppMode): void => {
      controller.setMode(nextMode).then((applied) => {
        if (applied !== null) {
          setModeState(applied);
        }
      });
    },
    [controller]
  );

  const value = useMemo(
    () => ({ mode, setMode }),
    [mode, setMode]
  );

  return <ModeContext.Provider value={value}>{children}</ModeContext.Provider>;
}

/**
 * Access the active app mode and its setter within the ModeProvider tree.
 */
export function useMode(): ModeContextValue {
  const context = useContext(ModeContext);
  if (context === undefined) {
    throw new Error('useMode must be used within a ModeProvider');
  }
  return context;
}

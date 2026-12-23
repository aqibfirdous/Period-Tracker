import { useMemo } from 'react';

import { useAppData } from './AppDataProvider';
import { PredictionEngine } from '../../services/PredictionEngine';
import type { CycleData, PredictionResult } from '../../services/PredictionEngine';
import type { CycleRecord } from '../../services/StorageService';
import { getCycleLength } from '../../utils/cycle-data';
import type { AppData } from './controller';

function toCycleData(cycle: CycleRecord): CycleData {
  return {
    id: cycle.id,
    startDate: new Date(cycle.startDate),
    endDate: new Date(cycle.endDate),
    flowIntensity: cycle.flowIntensity,
    anomalies: cycle.anomalies,
    cycleLength: getCycleLength(cycle.startDate, cycle.endDate),
    notes: cycle.notes,
  };
}

/**
 * All recorded cycles, most recent first.
 */
export function useCycles(): AppData['cycles'] {
  const { data } = useAppData();
  return useMemo(() => data.cycles, [data]);
}

/**
 * All logged symptom entries.
 */
export function useSymptoms(): AppData['symptoms'] {
  const { data } = useAppData();
  return useMemo(() => data.symptoms, [data]);
}

/**
 * All fertility log entries.
 */
export function useFertilityLogs(): AppData['fertilityLogs'] {
  const { data } = useAppData();
  return useMemo(() => data.fertilityLogs, [data]);
}

/**
 * All medication records.
 */
export function useMedications(): AppData['medications'] {
  const { data } = useAppData();
  return useMemo(() => data.medications, [data]);
}

/**
 * All dose log entries.
 */
export function useDoseLogs(): AppData['doseLogs'] {
  const { data } = useAppData();
  return useMemo(() => data.doseLogs, [data]);
}

/**
 * The most recent pregnancy record, or null when none is active.
 */
export function usePregnancy(): AppData['pregnancy'] {
  const { data } = useAppData();
  return useMemo(() => data.pregnancy, [data]);
}

/**
 * All generated insights.
 */
export function useInsights(): AppData['insights'] {
  const { data } = useAppData();
  return useMemo(() => data.insights, [data]);
}

/**
 * The active app settings, or null before provisioning.
 */
export function useSettings(): AppData['settings'] {
  const { data } = useAppData();
  return useMemo(() => data.settings, [data]);
}

/**
 * The user profile, or null before provisioning.
 */
export function useProfile(): AppData['profile'] {
  const { data } = useAppData();
  return useMemo(() => data.profile, [data]);
}

/**
 * Prediction for the next period from cycle history and profile type.
 */
export function usePrediction(): PredictionResult {
  const { data } = useAppData();
  return useMemo(() => {
    const cycleData = data.cycles.map(toCycleData);
    const profileType = data.settings?.cycleProfileType ?? 'standard';
    return new PredictionEngine(profileType, cycleData).predict();
  }, [data.cycles, data.settings]);
}

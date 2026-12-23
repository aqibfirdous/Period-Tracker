import { type CycleRecord } from '../services/StorageService';

export type CyclePhase = 'menstrual' | 'follicular' | 'ovulatory' | 'luteal';

export interface CyclePhaseInfo {
  cycleDay: number;
  cycleLength: number;
  phase: CyclePhase;
  phaseLabel: string;
  phaseColor: string;
  phaseBg: string;
  pregnancyChance: 'Low' | 'Medium' | 'High';
  dailyTip: string;
  progressPercent: number;
}

const MS_PER_DAY = 1000 * 60 * 60 * 24;

/**
 * Computes current cycle day, phase, fertility chance, and daily tip.
 */
export function getCyclePhaseInfo(
  cycles: CycleRecord[],
  cycleLengthEstimate = 28,
  referenceDate: Date = new Date()
): CyclePhaseInfo {
  const safeLength = Math.max(21, Math.min(45, Math.round(cycleLengthEstimate)));

  if (!cycles.length) {
    return {
      cycleDay: 1,
      cycleLength: safeLength,
      phase: 'follicular',
      phaseLabel: 'Ready to Track',
      phaseColor: '#FF4D6D',
      phaseBg: '#FFF0F3',
      pregnancyChance: 'Low',
      dailyTip:
        'Log your last period start date to unlock personalized phase insights and predictions.',
      progressPercent: 8,
    };
  }

  const sorted = [...cycles].sort(
    (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
  );
  const latestStart = new Date(sorted[0].startDate);
  const rawDay =
    Math.floor((referenceDate.getTime() - latestStart.getTime()) / MS_PER_DAY) +
    1;
  const cycleDay = Math.max(1, ((rawDay - 1) % safeLength) + 1);
  const progressPercent = Math.min(
    100,
    Math.max(5, Math.round((cycleDay / safeLength) * 100))
  );

  const ovulationDay = Math.max(10, safeLength - 14);

  if (cycleDay <= 5) {
    return {
      cycleDay,
      cycleLength: safeLength,
      phase: 'menstrual',
      phaseLabel: 'Menstrual Phase',
      phaseColor: '#E11D48',
      phaseBg: '#FFE4E6',
      pregnancyChance: 'Low',
      dailyTip:
        'Prioritize rest, warm fluids, and iron-rich foods like leafy greens and lentils.',
      progressPercent,
    };
  }

  if (cycleDay < ovulationDay - 2) {
    return {
      cycleDay,
      cycleLength: safeLength,
      phase: 'follicular',
      phaseLabel: 'Follicular Phase',
      phaseColor: '#7C3AED',
      phaseBg: '#EDE9FE',
      pregnancyChance: cycleDay >= ovulationDay - 5 ? 'Medium' : 'Low',
      dailyTip:
        'Estrogen is rising—great time for higher-energy workouts and focused projects.',
      progressPercent,
    };
  }

  if (cycleDay <= ovulationDay + 1) {
    return {
      cycleDay,
      cycleLength: safeLength,
      phase: 'ovulatory',
      phaseLabel: 'Ovulatory Window',
      phaseColor: '#059669',
      phaseBg: '#D1FAE5',
      pregnancyChance: 'High',
      dailyTip:
        'Peak fertility window. Stay hydrated and note any cervical mucus or energy shifts.',
      progressPercent,
    };
  }

  return {
    cycleDay,
    cycleLength: safeLength,
    phase: 'luteal',
    phaseLabel: 'Luteal Phase',
    phaseColor: '#D97706',
    phaseBg: '#FEF3C7',
    pregnancyChance: 'Low',
    dailyTip:
      'Magnesium-rich snacks, light stretching, and steady sleep help ease PMS symptoms.',
    progressPercent,
  };
}

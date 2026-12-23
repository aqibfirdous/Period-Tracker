import { describe, expect, it } from 'vitest';
import type { CycleRecord } from '../services/StorageService';
import { getCyclePhaseInfo } from './cycle-phase';

const makeCycle = (daysAgo: number): CycleRecord => {
  const start = new Date('2026-12-11T00:00:00.000Z');
  start.setDate(start.getDate() - daysAgo);
  const end = new Date(start);
  end.setDate(end.getDate() + 5);
  return {
    id: `c-${daysAgo}`,
    startDate: start.toISOString(),
    endDate: end.toISOString(),
    flowIntensity: 'medium',
    anomalies: [],
    createdAt: start.toISOString(),
    updatedAt: start.toISOString(),
  };
};

describe('getCyclePhaseInfo', () => {
  const ref = new Date('2026-12-11T12:00:00.000Z');

  it('returns default tracking state when no cycles exist', () => {
    const info = getCyclePhaseInfo([], 28, ref);
    expect(info.phaseLabel).toBe('Ready to Track');
    expect(info.cycleDay).toBe(1);
  });

  it('detects menstrual phase on cycle day 2', () => {
    const info = getCyclePhaseInfo([makeCycle(1)], 28, ref);
    expect(info.cycleDay).toBe(2);
    expect(info.phase).toBe('menstrual');
  });

  it('detects ovulatory window around day 14 of a 28-day cycle', () => {
    const info = getCyclePhaseInfo([makeCycle(13)], 28, ref);
    expect(info.cycleDay).toBe(14);
    expect(info.phase).toBe('ovulatory');
    expect(info.pregnancyChance).toBe('High');
  });

  it('detects luteal phase on day 22 of a 28-day cycle', () => {
    const info = getCyclePhaseInfo([makeCycle(21)], 28, ref);
    expect(info.cycleDay).toBe(22);
    expect(info.phase).toBe('luteal');
  });
});

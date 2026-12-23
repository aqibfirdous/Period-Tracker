import { describe, expect, it } from 'vitest';

import { buildMonthDays, getCycleLength, getSymptomSummary } from './cycle-data';

describe('cycle data helpers', () => {
  it('returns an inclusive period duration', () => {
    expect(getCycleLength('2026-09-01', '2026-09-05')).toBe(5);
  });

  it('builds every day in a calendar month', () => {
    const days = buildMonthDays(new Date(2026, 1, 1));

    expect(days).toHaveLength(28);
    expect(days[0]).toBe('2026-02-01');
    expect(days.at(-1)).toBe('2026-02-28');
  });

  it('counts selected symptoms across records', () => {
    expect(
      getSymptomSummary([
        { symptoms: { Cramping: 3, Fatigue: 2 } },
        { symptoms: { Cramping: 4 } },
      ])
    ).toEqual([
      { name: 'Cramping', count: 2, averageSeverity: 3.5 },
      { name: 'Fatigue', count: 1, averageSeverity: 2 },
    ]);
  });
});

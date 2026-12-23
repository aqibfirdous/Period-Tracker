import { describe, expect, it } from 'vitest';
import { resolveEffectiveMode, modeTabSet } from './types';

const TABS = ['today', 'calendar', 'insights', 'settings'] as const;

describe('mode helpers', () => {
  it('defaults to cycle mode', () => {
    expect(resolveEffectiveMode(undefined)).toBe('cycle');
    expect(resolveEffectiveMode('fertility')).toBe('fertility');
  });
  it('fertility mode replaces the symptoms tab with fertility', () => {
    expect(modeTabSet('fertility')).toEqual([
      'today',
      'calendar',
      'fertility',
      'insights',
      'settings',
    ]);
  });
  it('pregnancy mode has today/calendar/symptoms/insights/settings', () => {
    expect(modeTabSet('pregnancy')).toEqual([
      ...TABS.slice(0, 2),
      'symptoms',
      ...TABS.slice(2),
    ]);
  });
  it('cycle and perimenopause show symptoms as the third tab', () => {
    expect(modeTabSet('cycle')).toEqual([
      'today',
      'calendar',
      'symptoms',
      'insights',
      'settings',
    ]);
    expect(modeTabSet('perimenopause')).toEqual([
      'today',
      'calendar',
      'symptoms',
      'insights',
      'settings',
    ]);
  });
});

import { describe, expect, it } from 'vitest';
import { getActiveHealthArticles } from '../data/health-articles';
import { findJkLocation, JK_LOCATIONS } from '../data/jk-locations';
import { askLocalAssistant } from '../services/LocalAssistantService';

describe('Jammu & Kashmir locations', () => {
  it('includes districts, tehsils, and villages across Jammu & Kashmir', () => {
    expect(JK_LOCATIONS.length).toBeGreaterThanOrEqual(100);
    expect(findJkLocation('Handwara')?.district).toBe('Kupwara');
    expect(findJkLocation('Machil')?.district).toBe('Kupwara');
    expect(findJkLocation('Gurez')?.district).toBe('Bandipora');
    expect(findJkLocation('Srinagar')?.district).toBe('Srinagar');
    expect(findJkLocation('Katra')?.district).toBe('Reasi');
    expect(findJkLocation('Bhaderwah')?.district).toBe('Doda');
    expect(findJkLocation('Kishtwar')?.district).toBe('Kishtwar');
    expect(findJkLocation('Loran')?.district).toBe('Poonch');
  });
});

describe('Offline Local Assistant', () => {
  it('answers cramp and heavy bleeding questions offline', () => {
    const crampReply = askLocalAssistant('How do I relieve period cramps?');
    expect(crampReply.topic).toContain('Cramps');
    expect(crampReply.paragraphs.length).toBeGreaterThan(0);

    const heavyReply = askLocalAssistant('I am soaking a pad every hour with clots');
    expect(heavyReply.isUrgent).toBe(true);
    expect(heavyReply.suggestNearbyCare).toBe(true);
  });
});

describe('2-day Health Library rotation', () => {
  it('rotates featured articles every 2 days', () => {
    const day0 = new Date('2026-12-10T10:00:00.000Z');
    const day2 = new Date('2026-12-12T10:00:00.000Z');
    const batchA = getActiveHealthArticles(4, day0).map((a) => a.id);
    const batchB = getActiveHealthArticles(4, day2).map((a) => a.id);

    expect(batchA).toHaveLength(4);
    expect(batchB).toHaveLength(4);
    expect(batchA).not.toEqual(batchB);
  });
});

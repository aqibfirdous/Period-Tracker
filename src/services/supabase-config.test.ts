import { describe, expect, it, vi } from 'vitest';

vi.mock('react-native', () => ({
  Platform: { OS: 'web' },
}));

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: vi.fn(async () => null),
    setItem: vi.fn(async () => undefined),
    removeItem: vi.fn(async () => undefined),
  },
}));

import { isSupabaseConfigured, supabase } from './SupabaseService';

describe('SupabaseService', () => {
  it('stays safely disabled when env vars are not configured', () => {
    expect(typeof isSupabaseConfigured).toBe('boolean');
    if (!isSupabaseConfigured) {
      expect(supabase).toBeNull();
    }
  });
});

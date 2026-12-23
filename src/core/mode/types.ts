export type AppMode = 'cycle' | 'fertility' | 'pregnancy' | 'perimenopause';
export type ModeTabId =
  | 'today'
  | 'calendar'
  | 'symptoms'
  | 'insights'
  | 'settings'
  | 'fertility';

const BASE_TABS: ModeTabId[] = ['today', 'calendar', 'insights', 'settings'];

/**
 * Resolve the effective app mode, defaulting to 'cycle' when unset.
 */
export function resolveEffectiveMode(userMode?: AppMode): AppMode {
  return userMode ?? 'cycle';
}

/**
 * Return the ordered set of tabs visible for a given app mode.
 */
export function modeTabSet(mode: AppMode): ModeTabId[] {
  switch (mode) {
    case 'fertility':
      return [...BASE_TABS.slice(0, 2), 'fertility', ...BASE_TABS.slice(2)];
    case 'cycle':
    case 'perimenopause':
      return [
        'today',
        'calendar',
        'symptoms',
        'insights',
        'settings',
      ];
    case 'pregnancy':
      return [...BASE_TABS.slice(0, 2), 'symptoms', ...BASE_TABS.slice(2)];
  }
}

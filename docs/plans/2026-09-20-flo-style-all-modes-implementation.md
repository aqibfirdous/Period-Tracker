# Flo-Style All-Modes Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Turn the existing Period Tracker MVP into a Flo-competitive app covering all four modes (cycle, fertility, pregnancy, perimenopause) plus offline-first differentiators: rule-based local insights, medication tracking, and doctor reports.

**Architecture:** Add an `AppMode` context that drives expo-router tabs and the "Today" screen. Extend the AsyncStorage-backed `StorageService` with new typed collections and a `SCHEMA_VERSION` migration. Add pure, unit-tested engines (`InsightEngine`, fertility/pregnancy/medication helpers, report generator) and thin screen wrappers that reuse existing `ThemedText`/`ThemedView`/`Spacing` patterns. No cloud, no subscription.

**Tech Stack:** Expo SDK 57, React Native 0.86, TypeScript, Expo Router (native tabs), AsyncStorage, vitest, `expo-notifications`, `expo-sharing`.

> **IMPORTANT — Expo docs:** Per AGENTS.md, read the exact versioned docs before writing Expo code: https://docs.expo.dev/versions/v57.0.0/ (see `notifications`, `sharing`). Use `npx expo install expo-notifications expo-sharing` instead of `npm install` so versions match SDK 57.

**Verification for every task:** `npx tsc --noEmit` then `npm test` (plus `expo lint` for UI-only tasks).

**Design doc:** `docs/plans/2026-09-20-flo-style-all-modes-design.md`

---

## Phase 1 — Foundations

### Task 1: Storage schema versioning and new entity CRUD

**Files:**
- Modify: `src/services/StorageService.ts` (add SCHEMA_VERSION constant, migration runner, new types + CRUD)
- Create: `src/services/storage-migrations.ts`
- Create: `src/services/storage-migrations.test.ts`

**Step 1: Write the failing tests**

`src/services/storage-migrations.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { MIGRATIONS, currentSchemaVersion } from './storage-migrations';

describe('storage migrations', () => {
  it('exports an ordered migration list up to the current version', () => {
    expect(MIGRATIONS.length).toBe(currentSchemaVersion);
    expect(MIGRATIONS[0].version).toBe(1);
  });

  it('migration v1 fills new settings defaults', async () => {
    const result = await MIGRATIONS[0].run({});
    expect(result.settings).toMatchObject({
      mode: 'cycle',
      cycleLengthPreset: 28,
      remindersEnabled: true,
    });
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npx vitest run src/services/storage-migrations.test.ts`
Expected: FAIL — `storage-migrations` module does not exist.

**Step 3: Implement the migration module**

`src/services/storage-migrations.ts`:

```ts
import type { AppSettings } from './StorageService';

export const currentSchemaVersion = 1;

interface Migration {
  version: number;
  run: (state: {
    settings?: Partial<AppSettings>;
  }) => Promise<{ settings: Partial<AppSettings> }>;
}

export const MIGRATIONS: Migration[] = [
  {
    version: 1,
    async run(state) {
      return {
        settings: {
          ...state.settings,
          mode: state.settings?.mode ?? 'cycle',
          cycleLengthPreset: state.settings?.cycleLengthPreset ?? 28,
          remindersEnabled: state.settings?.remindersEnabled ?? true,
        },
      };
    },
  },
];
```

**Step 4: Extend `StorageService` types**

Add to `AppSettings` in `src/services/StorageService.ts`:

```ts
mode: 'cycle' | 'fertility' | 'pregnancy' | 'perimenopause';
lastPeriodStart?: string;
cycleLengthPreset?: number;
pregnancyDefaults?: { dueDate?: string };
fertilityPrefs?: { testsUsed: string[]; target: 'conceive' | 'avoid' };
```

Add new exported interfaces + a `SCHEMA_VERSION` key const. New collections (each with `id`, `createdAt`, `updatedAt`):

```ts
export interface FertilityLog {
  id: string; date: string; lh?: number; bbt?: number;
  opkPositive?: boolean; symptomSignals: string[];
  notes?: string; createdAt: string; updatedAt: string;
}
export interface MedicationRecord {
  id: string; name: string;
  type: 'birthControl' | 'supplement' | 'rx';
  schedule: { times: string[]; days?: number[] };
  startDate: string; endDate?: string; reminderEnabled: boolean;
  createdAt: string; updatedAt: string;
}
export interface DoseLog {
  id: string; medicationId: string; date: string; time: string; taken: boolean;
  createdAt: string;
}
export interface PregnancyRecord {
  id: string; startDate: string; dueDate?: string;
  milestones: { name: string; date: string; done: boolean }[];
  checkedOff: string[]; createdAt: string; updatedAt: string;
}
export interface Insight {
  id: string; type: string; severity: 'info' | 'warning' | 'alert';
  message: string; dateGenerated: string; dismissed: boolean; relatedDates: string[];
  createdAt: string;
}
```

**Step 5: Add CRUD methods** (mirroring `saveCycle`/`getCycles` patterns):
`saveFertilityLog`/`getFertilityLogs`/`saveMedication`/`getMedications`/`saveDoseLog`/`getDoseLogs`/`savePregnancyRecord`/`getPregnancyRecord`/`saveInsight`/`getInsights`/`updateInsight`. Also update `exportData`/`importData`/`getStorageSize` to include the new collections.

**Step 6: Wire versioning into `initialize()`**

In `initialize()`: read `SCHEMA_VERSION`; if absent or `< currentSchemaVersion`, load current settings, run `MIGRATIONS` applied in order after the stored version, save merged settings, write new version. Wrap in the existing try/catch.

**Step 7: Run tests to verify they pass**

Run: `npx vitest run src/services/storage-migrations.test.ts`
Expected: PASS (2 tests).

**Step 8: Commit**

```bash
git add src/services/StorageService.ts src/services/storage-migrations.ts src/services/storage-migrations.test.ts
git commit -m "feat: add storage schema versioning and new entity CRUD"
```

### Task 2: Mode context

**Files:**
- Create: `src/core/mode/types.ts`
- Create: `src/core/mode/ModeContext.tsx`
- Create: `src/core/mode/mode-provider.test.ts` (pure helper test)
- Modify: `src/core/mode/index.ts`

**Step 1: Write the failing tests**

Verify a pure helper `resolveEffectiveMode(userMode: AppMode | undefined, settings): AppMode` returns `'cycle'` default, and `modeTabSet(mode): TabId[]` returns correct tab lists:

```ts
// src/core/mode/mode-provider.test.ts
import { describe, expect, it } from 'vitest';
import { resolveEffectiveMode, modeTabSet } from './types';

const TABS = ['today', 'calendar', 'insights', 'settings'] as const;

describe('mode helpers', () => {
  it('defaults to cycle mode', () => {
    expect(resolveEffectiveMode(undefined)).toBe('cycle');
    expect(resolveEffectiveMode('fertility')).toBe('fertility');
  });
  it('pregnancy mode has today/calendar/insights/settings + symptoms', () => {
    expect(modeTabSet('pregnancy')).toEqual([...TABS, 'symptoms']);
  });
});
```

**Step 2: Run test to verify it fails**

Run: `npx vitest run src/core/mode/mode-provider.test.ts`
Expected: FAIL — module missing.

**Step 3: Implement**

`src/core/mode/types.ts`:

```ts
export type AppMode = 'cycle' | 'fertility' | 'pregnancy' | 'perimenopause';
export type ModeTabId = 'today' | 'calendar' | 'symptoms' | 'insights' | 'settings' | 'fertility';

const BASE_TABS: ModeTabId[] = ['today', 'calendar', 'insights', 'settings'];

export function resolveEffectiveMode(userMode?: AppMode): AppMode {
  return userMode ?? 'cycle';
}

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
```

`src/core/mode/ModeContext.tsx`: `ModeProvider` holds `{ mode, setMode }` via `useState`, hydrates from `storageService.getSettings()` in `useEffect`, and `setMode` writes `settings.mode` through `storageService.saveSetting`. Export `useMode()` hook. `src/core/mode/index.ts` re-exports types + provider + hook.

**Step 4: Run test to verify it passes**

Run: `npx vitest run src/core/mode/mode-provider.test.ts`
Expected: PASS.

**Step 5: Commit**

```bash
git add src/core/mode
git commit -m "feat: add app mode context with tab-set helpers"
```

### Task 3: App data provider and typed hooks

**Files:**
- Create: `src/core/data/AppDataProvider.tsx`
- Create: `src/core/data/hooks.ts`
- Create: `src/core/data/index.ts`

**Step 1: Write no tests yet (pure wrapper); implement**

`src/core/data/AppDataProvider.tsx` — a context that loads all collections once on mount (`useEffect`), exposes `{ data, refresh, write }`:
- `data` = `{ cycles, symptoms, fertilityLogs, medications, doseLogs, pregnancy, insights, settings, profile }`
- `refresh()` reloads everything from `storageService`
- `write(fn)` applies an async storage write then calls `refresh()`

`src/core/data/hooks.ts` — memoized selectors typed over `data`:
`useCycles()`, `useSymptoms()`, `useFertilityLogs()`, `useMedications()`, `useDoseLogs()`, `usePregnancy()`, `useInsights()`, `useSettings()`, `useProfile()`, and `usePrediction()` (builds `CycleData[]` from cycles + settings.cycleProfileType and calls `PredictionEngine.predict()`, memoized). All hooks throw a helpful error if used outside the provider.

**Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: clean.

**Step 3: Commit**

```bash
git add src/core/data
git commit -m "feat: add app data provider and typed hooks"
```

---

## Phase 2 — Navigation and Today

### Task 4: Mode-driven tab navigation

**Files:**
- Modify: `src/app/_layout.tsx`
- Create: `src/app/today.tsx`
- Create: `src/app/calendar.tsx` → replace route body with `CalendarScreen` (moves existing content)
- Create: `src/app/insights.tsx`
- Create: `src/app/fertility.tsx`
- Modify: `src/components/app-tabs.tsx` and `src/components/app-tabs.web.tsx`

**Step 1:** In `_layout.tsx`, wrap the tree in `ModeProvider` and `AppDataProvider` (outermost `ThemeProvider` → `AppDataProvider` → `ModeProvider` → `AppTabs`).

**Step 2:** Refactor `app-tabs.tsx` (native): read `useMode()`, render only the tabs from `modeTabSet(mode)`. Route names: `today`, `calendar`, `symptoms`, `analytics`→`insights`, `fertility`, `settings`. For now `today`, `insights`, `fertility` render placeholder `ThemedView` screens (simple centered `ThemedText`). Keep `index` tab mapped to `today` route.

**Step 3:** Update `app-tabs.web.tsx` with matching filtered tab list (web tabs are the JS renderer; keep it in sync).

**Step 4:** Keep `app/index.tsx` re-exporting the Home dashboard for now (it is the `today` route at `/`); later tasks replace its content.

**Step 5:** Typecheck + lint.

Run: `npx tsc --noEmit && npx expo lint`
Expected: clean.

**Step 6: Commit**

```bash
git add src/app src/components/app-tabs.tsx src/components/app-tabs.web.tsx
git commit -m "feat: mode-driven tab navigation"
```

### Task 5: Onboarding flow

**Files:**
- Create: `src/app/onboarding.tsx`
- Create: `src/utils/onboarding-steps.ts`
- Create: `src/utils/onboarding-steps.test.ts`

**Step 1: Write failing tests**

```ts
// src/utils/onboarding-steps.test.ts
import { describe, expect, it } from 'vitest';
import { buildOnboardingState } from './onboarding-steps';

describe('onboarding builder', () => {
  it('produces profile, mode, and cycle defaults', () => {
    const state = buildOnboardingState({ conditionId: 'pcos', mode: 'fertility' });
    expect(state).toMatchObject({ mode: 'fertility' });
    expect(state.profile.conditions).toContain('pcos');
  });
});
```

**Step 2:** Run it — FAIL.

**Step 3:** Implement `buildOnboardingState` returning `{ profile, mode, settingsPatch }` using `CONDITION_PROFILES` from `src/constants/ConditionProfiles.ts`. Implement `src/app/onboarding.tsx` as a multi-step form (4 steps per design): condition profile → mode → cycle length / last period → medications opt-in. On finish, write profile + settings through `storageService`, `setMode(...)`, then `router.replace('/')`.

**Step 4:** Wire: in `_layout.tsx`, after data loads, if no profile or `settings.onboarded === false`, redirect to `/onboarding`.

**Step 5:** Run tests — PASS. Typecheck + lint.

**Step 6: Commit**

```bash
git add src/app/onboarding.tsx src/utils/onboarding-steps.ts src/utils/onboarding-steps.test.ts src/app/_layout.tsx
git commit -m "feat: add first-launch onboarding"
```

### Task 6: Today screens per mode

**Files:**
- Modify: `src/screens/HomeScreen.tsx` → becomes mode-aware `TodayScreen`
- Create: `src/features/fertility/FertilityToday.tsx`
- Create: `src/features/pregnancy/PregnancyToday.tsx`
- Create: `src/features/perimenopause/PerimenopauseToday.tsx`
- Create: `src/core/today/today-vm.ts` + `src/core/today/today-vm.test.ts`

**Step 1: Write failing tests for the view-model**

```ts
// src/core/today/today-vm.test.ts
import { describe, expect, it } from 'vitest';
import { buildTodayViewModel } from './today-vm';

describe('today view model', () => {
  it('cycle mode shows days until predicted period', () => {
    const vm = buildTodayViewModel({ mode: 'cycle', today: '2026-09-20', lastPeriodStart: '2026-09-01' });
    expect(vm.title).toMatch(/period/i);
    expect(vm.daysUntil).toBeGreaterThanOrEqual(0);
  });
});
```

**Step 2:** Run — FAIL.

**Step 3:** Implement `buildTodayViewModel({ mode, today, ...data, prediction })` returning per-mode summaries: cycle (days-until-next-period, phase, next period date, confidence), fertility (ovulation date, fertile window, next fertile day), pregnancy (week number, due date, next milestone), perimenopause (period status, top symptoms by recent frequency).

**Step 4:** Rewrite `src/screens/HomeScreen.tsx` to render from `buildTodayViewModel(useData())` with the existing themed card/section patterns, quick "Log period" (writes cycle via `storageService`, reuses modal), and quick symptom add linking to symptoms tab.

**Step 5:** Build the three mode-specific Today components rendering their vm fields with existing components. Keep them thin; no business logic.

**Step 6:** Run tests — PASS. Typecheck + lint. Manual: `npm run web`, switch mode in settings, confirm Today changes.

**Step 7: Commit**

```bash
git add src/core/today src/screens/HomeScreen.tsx src/features
git commit -m "feat: mode-aware today screens"
```

---

## Phase 3 — Feature modules

### Task 7: Fertility logging and dashboard

**Files:**
- Modify: `src/services/StorageService.ts` (already has FertilityLog CRUD)
- Create: `src/features/fertility/FertilityDashboard.tsx`
- Create: `src/features/fertility/FertilityLogForm.tsx`
- Create: `src/utils/fertility-data.ts`
- Create: `src/utils/fertility-data.test.ts`

**Step 1: Write failing tests**

Cover: cycle-day resolution for a date, fertile window narrowing with LH positive (shift window start to LH date), resting-BBT temperature shift flag (`bbt rise >= 0.2C sustained`).

**Step 2:** Run — FAIL.

**Step 3:** Implement helpers in `fertility-data.ts` (pure, using `PredictionEngine.fertilityWindow` outputs and stored `FertilityLog`s).

**Step 4:** Build dashboard: ovulation countdown, fertile window bars, today-quick-log (LH number/positive, BBT), recent logs list. Form saves via `storageService.saveFertilityLog` + `write(refresh)`. Mount in `src/app/fertility.tsx`.

**Step 5:** Run tests — PASS. Typecheck.

**Step 6: Commit**

```bash
git add src/features/fertility src/utils/fertility-data.ts src/utils/fertility-data.test.ts src/app/fertility.tsx
git commit -m "feat: fertility logging and ovulation dashboard"
```

### Task 8: Pregnancy week-by-week tracking

**Files:**
- Create: `src/features/pregnancy/PregnancyHome.tsx`
- Create: `src/features/pregnancy/pregnancy-data.ts`
- Create: `src/features/pregnancy/pregnancy-data.test.ts`

**Step 1: Write failing tests**

Cover: `currentWeek(startDate, today)`; `dueDateFromStart(startDate)` = +280 days; default milestone list (weeks 4–40 with skeleton titles); `progressPercent(week)`.

**Step 2:** Run — FAIL.

**Step 3:** Implement pure helpers; build `PregnancyHome` showing Week X card, progress bar, milestone checklist (toggle `done` via `storageService.savePregnancyRecord`). Mount in Today for pregnancy mode (wrap `PregnancyToday`).

**Step 4:** Run tests — PASS. Typecheck.

**Step 5: Commit**

```bash
git add src/features/pregnancy
git commit -m "feat: pregnancy week-by-week tracker"
```

### Task 9: Perimenopause mode

**Files:**
- Modify: `src/screens/SymptomsScreen.tsx` (per-mode symptom list filtering)
- Create: `src/utils/perimenopause-data.ts` + test
- Create: `src/features/perimenopause/PerimenopauseToday.tsx` (already referenced in Task 6)

**Step 1: Write failing tests**

Cover: `perimenopauseSymptomPriority(records, today)` — returns hot flashes / night sweats / mood changes ranked by last-21-day frequency; `periodStatus(cycles)` returns `'active' | 'skipped' | 'unreliable'`.

**Step 2:** Run — FAIL.

**Step 3:** Implement helpers; make Symptoms screen filter its visible list to perimenopause symptoms when `mode === 'perimenopause'` (reuse existing severity/notes form); Today card shows top-3 priorities.

**Step 4:** Run tests — PASS. Typecheck + lint.

**Step 5: Commit**

```bash
git add src/screens/SymptomsScreen.tsx src/utils/perimenopause-data.ts src/utils/perimenopause-data.test.ts src/features/perimenopause
git commit -m "feat: perimenopause symptom prioritization"
```

### Task 10: Medication tracker and dose reminders

**Files:**
- Modify: `src/services/StorageService.ts` (Medication/Dose CRUD from Task 1)
- Create: `src/features/medications/MedicationScreen.tsx`
- Create: `src/features/medications/medication-data.ts`
- Create: `src/features/medications/medication-data.test.ts`
- Modify: `src/core/notifications/notifications.ts`

**Step 1: Write failing tests**

Cover: `scheduleInstances(med, start, end)` expands recurring daily/weekly schedules into concrete `{date, time}` slots; `adherenceRate(doses, med)` = taken / expected; `nextDose(med, now)`.

**Step 2:** Run — FAIL.

**Step 3:** Implement helpers. Build `MedicationScreen` (list, add/edit form via modal, dose-marking today, streak display). Read Expo SDK 57 notifications docs first (`https://docs.expo.dev/versions/v57.0.0/sdk/notifications/`), implement `src/core/notifications/notifications.ts` with `scheduleMedReminders(med)` / `cancelMedReminders(id)` using `Notifications.scheduleNotificationAsync` after requesting permission. Add route + tab entry `medications` via settings link or 4th tab for now.

**Step 4:** Run tests — PASS. Typecheck + lint.

**Step 5: Commit**

```bash
git add src/features/medications src/core/notifications
git commit -m "feat: medication tracker with dose reminders"
```

### Task 11: Insight engine (local AI)

**Files:**
- Create: `src/core/insights/InsightEngine.ts`
- Create: `src/core/insights/InsightEngine.test.ts`
- Create: `src/app/insights.tsx` (list UI)

**Step 1: Write failing tests**

Fixtures: a regular user (no insights), an irregular user (missed-period / ultra-long alert), a symptom-phase correlation fixture (`migraine` in luteal → correlation insight), a medication user (adherence <80% → alert). Each test asserts on `type`, `severity`, `message` substring.

**Step 2:** Run — FAIL.

**Step 3:** Implement `InsightEngine.generate({ cycles, symptoms, fertilityLogs, medications, doseLogs, settings }) → InsightDraft[]`:
- regularity stats (avg/min/max, stdDev) → trend insight if cycleCount >= 3
- missed period / cycle > 38d → alert
- heavy pain combo (severe cramping + heavy intensity same cycle) → warning
- symptom→phase correlation: bucket symptoms by cycle phase (menstrual/follicular/luteal), report top correlated pairs when n >= 3
- medication adherence trend
Each with `explanation` field ("why is this shown") for transparency. Sort by severity. Deduplicate.

**Step 4:** Build `src/app/insights.tsx` rendering the list, dismissible, with explainer text; generated on-demand from provider data (cache results in `storageService` via `Insight` collection if needed).

**Step 5:** Run tests — PASS. Typecheck + lint.

**Step 6: Commit**

```bash
git add src/core/insights src/app/insights.tsx
git commit -m "feat: rule-based local insight engine"
```

### Task 12: Doctor reports export

**Files:**
- Create: `src/core/reports/report-generator.ts`
- Create: `src/core/reports/report-generator.test.ts`
- Create: `src/app/report.tsx` (screen under settings)

**Step 1: Write failing tests**

Cover: text summary contains cycle count, avg length, insights list, medication list + adherence; CSV export header row + one data row per cycle; `anonymize(true)` strips optional profile fields (name/email).

**Step 2:** Run — FAIL.

**Step 3:** Implement `buildTextReport(data)`, `buildCsvCycles(cycles)`, and `buildPdf()` placeholder (returns the text report body marked for print, using `expo-sharing` to share the text/CSV file via `Sharing.shareAsync` after writing with `expo-file-system`). Read SDK 57 docs first (`sharing`, `file-system`).

**Step 4:** Add Settings entry "Share with doctor" → report screen (format choice, anonymize toggle, share button).

**Step 5:** Run tests — PASS. Typecheck + lint.

**Step 6: Commit**

```bash
git add src/core/reports src/app/report.tsx
git commit -m "feat: doctor report export"
```

### Task 13: Reminders center

**Files:**
- Modify: `src/core/notifications/notifications.ts`
- Create: `src/utils/reminder-data.ts` + test
- Create: `src/app/reminders.tsx`

**Step 1: Write failing tests**

Cover: `reminderDueDate({type:'period', prediction})` → nextPeriodDate minus `daysBefore`; `reminderDueDate({type:'fertile'...})` → fertilityWindow.start; `nextOccurrence(date, time)`.

**Step 2:** Run — FAIL.

**Step 3:** Implement helpers; extend `notifications.ts` with `schedulePeriodReminder(prediction, time, daysBefore)` and `scheduleSymptomCheckIn(time)`; build `src/app/reminders.tsx` with toggles per type (period / fertile / symptom check-in / medications), wiring to settings + per-item local scheduling. Mount from Settings.

**Step 4:** Run tests — PASS. Typecheck + lint.

**Step 5: Commit**

```bash
git add src/core/notifications src/utils/reminder-data.ts src/utils/reminder-data.test.ts src/app/reminders.tsx
git commit -m "feat: unified reminders center"
```

---

## Phase 4 — Polish and verification

### Task 14: Settings screen retrofit

**Files:**
- Modify: `src/screens/SettingsScreen.tsx`
- Modify: `src/app/settings.tsx`
- Modify: `README.md` and `DEVELOPMENT.md`

**Step 1:** Add to Settings: mode switcher (segmented control writing `settings.mode`), links to Reminders and "Share with doctor" (report), retain existing profile/theme/export/import/clear.

**Step 2:** Update docs: mark all modes + differentiators implemented; update screens and manual-test checklist.

**Step 3: Full verification**

Run: `npx tsc --noEmit`
Run: `npm test`
Run: `npx expo lint`
Expected: all clean.

**Step 4: Web smoke test**

Run: `npm run web`
Manually verify: onboarding flow, log a period, switch each mode and confirm Today + tabs change, add symptom, generate an insight, toggle reminders, build + share a report, medication add + dose log.

**Step 5: Commit**

```bash
git add src/screens/SettingsScreen.tsx src/app/settings.tsx README.md DEVELOPMENT.md
git commit -m "docs: finalize all-modes settings, docs, and verification"
```

---

## Out of scope (future)

- On-device ML model (rejected in design — rule-based chosen)
- Cloud AI, accounts, subscriptions, ads
- Wearable/HealthKit/Google Fit sync
- Real PDF rendering (currently text/CSV share)
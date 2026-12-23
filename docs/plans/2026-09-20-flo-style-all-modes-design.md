# Flo-Style All-Modes Design (2026-09-20)

## Context

Transform the existing Period Tracker app into a Flo-competitive app covering **all four Flo modes**
(cycle tracking, fertility/getting-pregnant, pregnancy, perimenopause) plus differentiators Flo charges
for or lacks. Feature parity — not a visual clone. Own design, offline-first, no subscription.

### Decided scope (from brainstorming)

- **Modes:** cycle, fertility, pregnancy, perimenopause — all included
- **Design:** feature parity with our own visual identity (not a Flo asset knockoff)
- **Differentiators:** condition profiles (already built), offline-first + no subscription, local
  rule-based AI insights, doctor reports, medication tracker
- **Platform:** Android, iOS, and web equally important
- **AI approach:** deterministic rule-based insight engine, 100% on-device, explainable

## Approach (approved)

Restructure the codebase into a **Mode system + feature modules**, reusing the tested
`PredictionEngine`, `StorageService`, and condition-profile code.

## Section 1 — Architecture

- **Mode system:** `AppMode` context, values `'cycle' | 'fertility' | 'pregnancy' | 'perimenopause'`.
  Stored in settings; switched from Settings/onboarding. Drives tab set and "Today" content.
- **Two layers:**
  - `src/core/` — shared, mode-independent: `storage` (extended StorageService), `prediction`
    (PredictionEngine + cycle math), `insights`, `reports`, `notifications`, `theme`.
  - `src/features/` — one folder per mode + one per unique feature:
    - `features/cycle/` (Today, Calendar, Symptoms tab)
    - `features/fertility/` (ovulation dashboard, LH/BBT logging)
    - `features/pregnancy/` (week-by-week, milestones)
    - `features/perimenopause/` (specialized tracking)
    - `features/medications/` (birth control/meds + reminders)
    - `features/insights/` (rule-based local AI)
    - `features/reports/` (doctor export)
- **Navigation:** expo-router dynamic tabs — shared set (Today, Calendar, Insights, Settings) plus
  mode-specific tabs (Symptoms for cycle/perimenopause, Fertility for fertility mode). Each mode
  registers routes so tabs hide/show automatically.
- **Data flow:** `AppDataProvider` loads all data from StorageService on launch into an in-memory
  cache, kept in sync on every write. Engines stay pure TypeScript and consume the cache. Everything
  stays AsyncStorage + offline-first.

## Section 2 — Data model

Extends StorageService (AsyncStorage JSON, unique ids, versioned keys). Each new entity has
`createdAt`/`updatedAt`.

- **AppSettings additions:**
  - `mode: 'cycle' | 'fertility' | 'pregnancy' | 'perimenopause'`
  - `lastPeriodStart?: string`
  - `cycleLengthPreset?: number` (used when <2 logged cycles)
  - `pregnancyDefaults?: { dueDate?: string }`
  - `fertilityPrefs?: { testsUsed: string[]; target: 'conceive' | 'avoid' }`
- **New collections:**
  - `FertilityLog` — `{ date, lh?, bbt?, opkPositive?, symptomSignals: string[], notes }`
  - `MedicationRecord` — `{ id, name, type: 'birthControl'|'supplement'|'rx', schedule: { times: string[], days?: number[] }, startDate, endDate?, reminderEnabled }`
  - `DoseLog` — `{ medicationId, date, time, taken: boolean }`
  - `PregnancyRecord` — `{ startDate, dueDate?, milestones: { name, date, done }[], checkedOff: string[] }`
  - `Insight` — `{ id, type, severity, message, dateGenerated, dismissed, relatedDates }`
  - `CycleRecord` adds `ovulationDate?: string` (manually confirmed)
- **Migration strategy:** `SCHEMA_VERSION` key; on launch run idempotent migrations (fill new defaults).
- **Data flow:** `AppDataProvider` exposes typed hooks (`useCycles`, `useMedications`,
  `useFertilityLogs`...). Every write → provider → StorageService → cache → re-render.

## Section 3 — Features (Flo parity + differentiators)

- **Today screen (all modes):**
  - Cycle: Log period / predicted date, cycle day, phase, days-until-period, quick symptom add, reminder teaser.
  - Fertility: ovulation countdown, fertile window, today's LH/BBT quick log.
  - Pregnancy: Week X card, baby-size comparison, dated checklist, due date.
  - Perimenopause: top-3 likely symptoms + guidance card, period status.
  - All tap through into Calendar to log.
- **Calendar:** month grid, color-coded phases (reuse PredictionEngine), tap a day to log
  period/symptoms, selectable range for period entry.
- **Symptoms:** existing 50+ list + severity, filtered by profile/condition and mode. Perimenopause
  shows hot flashes/night sweats/mood. Severity 1–5, notes, mood/energy.
- **Insights (local AI):** `InsightEngine` (pure, tested):
  - cycle regularity/trends, avg/min/max length
  - symptom↔phase correlations
  - anomaly flags (missed period, ultra-long cycle, heavy-pain combo) with severity tiers
  - medication adherence trend
  - deterministic, no cloud, with "why is this shown" explainer.
- **Medications:** add med (birth control pill, IUD, supplement, Rx), schedule, on-device reminders
  via `expo-notifications`, dose log with streaks, missed-dose alert. Reports include meds + adherence.
- **Reports:** "Share with doctor" — structured PDF/CSV/text summary (cycles, symptoms, insights,
  meds, fertility) shared via `expo-sharing`. No cloud.
- **Reminders:** unified center — period forecast, fertile window, symptom check-in, dose reminders.
  All local `expo-notifications`, per-item toggles.
- **Onboarding:** first-launch flow: condition profile (8 profiles) → mode → cycle length/last
  period → medication opt-in.

## Section 4 — Error handling & testing

- **Error handling:** storage reads wrapped, return safe defaults; top-level error boundary; failed
  notification scheduling degrades silently (calendar/manual logging always work); engines pure —
  bad data skipped and logged, cannot crash UI.
- **Testing (vitest):** PredictionEngine (existing 6 kept), new InsightEngine with fixture datasets,
  medication adherence, report generation, storage migrations, date/fertility helpers. Offline-safe
  and deterministic; AsyncStorage mocked.
- **Verification checklist:** `npx tsc --noEmit` → `npm test` → `expo lint` → manual web smoke
  (log period, switch modes, add symptom, generate insight, produce report).
# Period Tracker MVP Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Complete the calendar, symptom logging, and analytics MVP surfaces and make the Expo app route to them correctly.

**Architecture:** Extract deterministic helpers for calendar dates, symptoms, and analytics so native screens remain focused on rendering and storage actions. Persist all user-entered health data through the existing AsyncStorage-backed `StorageService`; predictions continue to use `PredictionEngine`.

**Tech Stack:** Expo SDK 57, React Native 0.86, TypeScript, Expo Router, React Navigation, AsyncStorage, `@react-native-picker/picker`.

---

### Task 1: Establish test and routing foundations

**Files:**
- Modify: `package.json`
- Modify: `src/app/index.tsx`
- Modify: `src/app/_layout.tsx`
- Modify: `App.tsx`
- Create: `src/utils/cycle-data.ts`
- Create: `src/utils/cycle-data.test.ts`

**Step 1:** Write failing tests for cycle duration and predicted calendar dates.

**Step 2:** Run the focused test and confirm it fails because the helper is absent.

**Step 3:** Add the minimal date helper implementation.

**Step 4:** Run the focused test and confirm it passes.

**Step 5:** Route Expo Router to the existing app shell and remove the unsupported React Native picker import by installing and using the Expo SDK-compatible picker.

### Task 2: Build symptom logging

**Files:**
- Modify: `src/services/StorageService.ts`
- Modify: `src/screens/SymptomsScreen.tsx`
- Create: `src/utils/symptom-data.ts`
- Create: `src/utils/symptom-data.test.ts`

**Step 1:** Write failing tests for converting the form state into one persisted symptom record.

**Step 2:** Run the focused test and confirm the expected failure.

**Step 3:** Implement the pure record helper and the screen's local save flow.

**Step 4:** Run the focused tests and confirm they pass.

### Task 3: Build calendar and analytics

**Files:**
- Modify: `src/screens/CalendarScreen.tsx`
- Modify: `src/screens/AnalyticsScreen.tsx`
- Create: `src/utils/analytics.ts`
- Create: `src/utils/analytics.test.ts`

**Step 1:** Write failing tests for cycle statistics and symptom frequency aggregation.

**Step 2:** Run the focused test and confirm the expected failure.

**Step 3:** Implement the analytics helper, native month grid, and analytics dashboard using the same stored records.

**Step 4:** Run focused tests and confirm they pass.

### Task 4: Verify and document

**Files:**
- Modify: `README.md`
- Modify: `DEVELOPMENT.md`

**Step 1:** Update the MVP checklist and setup notes to reflect implemented functionality and the current Expo SDK 57 workflow.

**Step 2:** Run `npm test` and `npx tsc --noEmit`.

**Step 3:** Run `npx expo export --platform web` as a production-compatible smoke build.

**Step 4:** Inspect the final diff and commit only the completed MVP files.

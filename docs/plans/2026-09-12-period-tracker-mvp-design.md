# Period Tracker MVP Design

## Goal

Complete the remaining user-facing MVP screens while keeping all health data local to the device.

## Approach

The app will continue to use `StorageService` as the single persistence boundary and `PredictionEngine` for cycle estimates. A native month grid will show saved period days and predicted period days. The symptom screen will record a dated selection of symptoms, severity, mood, energy, and notes. Analytics will derive concise statistics and symptom frequencies from the local records without introducing a chart dependency.

## Compatibility fixes

Expo Router will load the existing app UI through the router entry point, and the settings selector will use the SDK-compatible community picker package rather than importing `Picker` from React Native.

## Validation

Pure date, aggregation, and record-normalization helpers will receive automated tests. The final verification will run the focused tests and TypeScript type check.

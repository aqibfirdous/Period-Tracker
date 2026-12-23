# Period Tracker (Web & Mobile)

An open-source, **offline-first** menstrual cycle tracker, health assistant, and nearby care finder built with **Expo (React Native + Web)** and **Supabase**—featuring full district, tehsil, and village coverage across **Jammu & Kashmir**.

## Features
- **Adaptive Cycle Predictions:** Supports `Standard`, `PCOS`, `Irregular`, and `Menopause` profiles with Cycle Day, Phase Ring, and Fertility Window insights.
- **Tap-a-Day Calendar & Symptom Check-Ins:** Log period starts, flow intensity, mood, energy (1–5), and physical symptoms by date.
- **Offline Health Assistant:** 100% local clinical knowledge base with cycle-phase context and optional Wikipedia medical summary fallback when online.
- **2-Day Rotating Health Library:** Detailed, structured women's health guides that refresh automatically every 48 hours.
- **Nearby Doctors & Pharmacies:** Locate nearby clinics, hospitals, and 24/7 pharmacies via OpenStreetMap + verified Supabase directory, with **Female / Male** doctor filtering and 100+ J&K districts, tehsils, and villages.
- **Optional Supabase Cloud Sync & Reminders:** Sign in to sync cycles and symptoms across web and mobile, or stay 100% local. Supports local push reminders via `expo-notifications`.

## Tech Stack
- **Frontend:** Expo SDK 58, Expo Router, React Native Web, TypeScript
- **Backend / Auth:** Supabase (`@supabase/supabase-js`)
- **Maps & Geocoding:** OpenStreetMap Overpass API & Nominatim
- **Testing:** Vitest

## Getting Started

1. **Install dependencies**
   ```powershell
   npm install --legacy-peer-deps
   ```

2. **Configure Supabase (optional for Local Mode)**
   - Create a free project at [supabase.com](https://supabase.com).
   - Run [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL Editor.
   - Copy [`.env.example`](./.env.example) to `.env.local` and add your `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`.

3. **Run locally**
   ```powershell
   npm run dev
   ```
   Opens the website at `http://localhost:8081` and prints the QR code for **Expo Go** on Android/iOS.

4. **Run tests**
   ```powershell
   npm test
   ```

## License
Released under the [MIT License](./LICENSE).

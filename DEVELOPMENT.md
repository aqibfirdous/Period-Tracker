# 📝 Development Guide - Period Tracker App

## Setting Up Development Environment

### Prerequisites
- Node.js v22.12.0 or higher
- npm v10.9.0 or higher
- Expo CLI (installed via npm)
- For iOS: Xcode (macOS only)
- For Android: Android Studio + Android SDK

### First Time Setup

```bash
# 1. Install dependencies
npm install

# 2. Install Expo CLI globally (if not already)
npm install -g expo-cli

# 3. Start the development server
npm start

# 4. Choose your platform:
#    - Press 'a' for Android
#    - Press 'i' for iOS
#    - Press 'w' for web
#    - Press 'r' to reload
#    - Press 's' to open in Expo Go
```

## Project Architecture

### Core Services

#### **PredictionEngine.ts**
Implements Bayesian cycle prediction with multiple algorithms:
- `standard`: Regular cycles (26-32 days)
- `pcos`: Polycystic ovary syndrome (35+ days, irregular)
- `irregular`: Variable cycles without diagnosis
- `menopause`: Erratic cycles during hormonal transition

Key methods:
```typescript
- predict()                  # Get next period prediction
- getCycleStats()           # Cycle statistics
- setProfileType(type)      # Change prediction algorithm
```

**Algorithm Details:**
- Uses cycle history to calculate mean length
- Bayesian confidence intervals based on standard deviation
- Ovulation = 14 days before period (consistent luteal phase)
- Fertility window = 5 days before ovulation + 1 day after

#### **StorageService.ts**
Offline-first data persistence using AsyncStorage:
- Automatically generates unique IDs
- Stores cycles, symptoms, settings, profiles
- JSON-based export/import for backup
- Local-only, no network calls

Key methods:
```typescript
- saveCycle(cycle)          # Add new cycle
- getCycles()               # Retrieve all cycles
- saveSymptom(symptom)      # Add symptom entry
- exportData()              # Export as JSON
- importData(data)          # Restore from JSON
- clearAllData()            # Nuclear option (confirmation required)
```

### UI Screens

#### **HomeScreen** (Dashboard)
- Displays next period prediction
- Quick "Log Period" button
- Shows cycle length, ovulation date, confidence
- Lists recent cycles
- Shows any warnings/notes

#### **CalendarScreen** (Coming Soon)
- Visual month/year calendar
- Color-coded cycle phases:
  - 🔴 Red: Menstruation
  - 🟡 Yellow: Follicular phase
  - 🟢 Green: Ovulation window
  - 🟣 Purple: Luteal phase
- Tap to log/edit periods

#### **SymptomsScreen** (Coming Soon)
- Log 50+ customizable symptoms
- Severity ratings (1-5 scale)
- Track mood, energy, pain, etc.
- Link symptoms to cycle phases

#### **AnalyticsScreen** (Coming Soon)
- Charts: cycle length trends, symptom patterns
- Heatmap: symptom frequency by phase
- Statistics: average, min, max cycle length
- Export-ready data visualization

#### **SettingsScreen** (Complete)
- Select cycle profile (Standard, PCOS, Irregular, Menopause, etc.)
- Configure reminders
- Export/import data
- Clear all data (with confirmation)
- Privacy notice

## Common Tasks

### Adding a New Condition Profile

Edit `src/constants/ConditionProfiles.ts`:

```typescript
export const CONDITION_PROFILES: Record<string, ConditionProfile> = {
  myCondition: {
    id: 'myCondition',
    name: 'My Condition Name',
    description: '...',
    cycleCharacteristics: ['...'],
    commonSymptoms: ['...'],
    predictionAccuracy: 'medium',
    predictionMethod: 'standard', // or 'pcos', 'irregular', 'menopause'
    terminology: {
      period: 'period',
      ovulation: 'ovulation',
      cycle: 'cycle',
      fertile: 'fertile window',
    },
    resources: ['...'],
    warnings: ['...'],
  },
};
```

### Adding a New Symptom

Edit `src/constants/ConditionProfiles.ts`:

```typescript
export const DEFAULT_SYMPTOMS = [
  // ... existing symptoms
  'My New Symptom',
];
```

### Creating a New Screen

1. Create file: `src/screens/NewScreen.tsx`
2. Add to `App.tsx` navigation:

```typescript
<Tab.Screen
  name="NewScreen"
  component={NewScreen}
  options={{
    headerTitle: 'Display Title',
    title: 'Tab Label',
  }}
/>
```

### Storing Data Locally

```typescript
import { storageService } from '../services/StorageService';

// Save a cycle
const cycle = await storageService.saveCycle({
  startDate: '2024-09-01',
  endDate: '2024-09-05',
  flowIntensity: 'heavy',
  anomalies: [],
});

// Retrieve cycles
const allCycles = await storageService.getCycles();

// Export everything
const backup = await storageService.exportData();
```

### Getting Predictions

```typescript
import { PredictionEngine } from '../services/PredictionEngine';

const cycles = await storageService.getCycles();
const convertedCycles = cycles.map(c => ({
  ...c,
  startDate: new Date(c.startDate),
  endDate: new Date(c.endDate),
  cycleLength: // calculate
}));

const engine = new PredictionEngine('standard', convertedCycles);
const prediction = engine.predict();

console.log(prediction.nextPeriodDate);     // Date
console.log(prediction.confidence);         // 0.95
console.log(prediction.warnings);          // String[]
```

## Testing

### Manual Testing Checklist

**Period Logging:**
- [ ] Tap "Log Period" button
- [ ] Verify modal appears
- [ ] Confirm logging works
- [ ] Check cycle appears in list

**Predictions:**
- [ ] Verify next period shows correct date
- [ ] Check ovulation is 14 days before
- [ ] Confirm confidence level displays
- [ ] Test with different profile types

**Data Persistence:**
- [ ] Kill app and relaunch
- [ ] Data should still be there
- [ ] Offline mode works

**Settings:**
- [ ] Change cycle profile
- [ ] Verify algo changes
- [ ] Export data (check JSON format)
- [ ] Import data works

**Edge Cases:**
- [ ] App with 0 cycles
- [ ] App with 1 cycle
- [ ] App with 5+ years of data
- [ ] Very irregular cycles

### Running Tests (Future)

```bash
# Unit tests
npm test

# E2E tests
npm run e2e

# Coverage report
npm test -- --coverage
```

## Performance Optimization

**Current Optimizations:**
- AsyncStorage debouncing for writes
- Memoized PredictionEngine calculations
- Lazy-loaded screens

**Future:**
- SQLite for >1000 cycles
- React Query for data fetching
- Code splitting per screen

## Debugging

### Enable Debug Logging

```typescript
// In any service/screen
console.log('Debug message:', value);

// View in Expo terminal
npm start
# Look for console output
```

### Common Issues

**AsyncStorage not persisting:**
- Check device storage permissions
- Verify AsyncStorage is initialized in App.tsx
- Try clearing app cache: `npm start -- --clear`

**Predictions seem wrong:**
- Verify cycle data in console
- Check profile type matches intent
- Ensure dates are in correct format (ISO string)

**App crashes on Android:**
- Check Android logcat: `adb logcat`
- Verify app permissions in AndroidManifest.xml
- Test with Expo Go first

## Building for Production

### Android

```bash
# Generate production APK
eas build --platform android

# Or use Expo's cloud build
npm run build:android
```

### iOS

```bash
# Build for iOS (requires macOS + Xcode)
eas build --platform ios

# Or locally
npm run build:ios
```

### Web

```bash
# Build static site
npm run build:web

# Output goes to web-build/
# Deploy to any static host (Vercel, Netlify, etc.)
```

## Code Style

- **Language**: TypeScript (strict mode)
- **Formatting**: Expo ESLint config
- **Naming**: camelCase for vars/functions, PascalCase for components/classes
- **Comments**: JSDoc for public APIs

### Running Linter

```bash
npm run lint

# Or with Expo
expo lint
```

## Security Considerations

- ✅ No API keys in code (all local)
- ✅ No external API calls in MVP
- ✅ Data never leaves device
- ✅ AsyncStorage handles encryption (platform-dependent)

**Future Security:**
- Add encryption for optional cloud sync
- HIPAA compliance for healthcare mode
- Penetration testing before production

## Deployment Checklist

- [ ] All screens functional
- [ ] No console errors/warnings
- [ ] Performance tested (5+ years of data)
- [ ] Accessibility audit passed
- [ ] Privacy policy finalized
- [ ] Version bumped in package.json
- [ ] Changelog updated
- [ ] App store screenshots prepared
- [ ] Legal review (medical disclaimer)
- [ ] Beta testing with real users

## Resources

- [React Native Docs](https://reactnative.dev)
- [Expo Docs](https://docs.expo.dev)
- [AsyncStorage API](https://react-native-async-storage.github.io/async-storage/)
- [React Navigation](https://reactnavigation.org)
- [Menstrual Cycle Science](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5480607/)

---

**Questions?** Check existing code patterns or open an issue.

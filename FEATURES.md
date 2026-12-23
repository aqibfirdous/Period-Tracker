# ✨ Features & How They Work

## 🎯 Core Feature 1: Clinical Prediction Engine

### What It Does
Predicts your next period date using statistical analysis of your cycle history.

### How It Works

**For Standard Cycles (26-32 days):**
1. Analyzes your last 2+ cycle lengths
2. Calculates average and standard deviation
3. Uses Bayesian inference to predict next period
4. Estimates ovulation (14 days before period)
5. Calculates fertility window (5 days before ovulation + 1 day after)
6. Gives confidence score (75-95% for regular cycles)

**Example:**
- Last 3 cycles: 28, 29, 28 days
- Average: 28.3 days
- Next period predicted: 28 days from last start date
- Ovulation: 14 days before predicted period
- Confidence: 94% (very regular)

**For PCOS Cycles (35+ days, highly irregular):**
1. Uses **median** instead of mean (more robust)
2. Extends ovulation window by ±3 days
3. Lower confidence (60%) due to unpredictability
4. Warns about possible multiple ovulations
5. Recommends ovulation tests for better accuracy

**For Irregular Cycles (no diagnosis):**
1. Uses mean with wider confidence intervals
2. Provides range instead of single date
3. Medium confidence (70%)
4. Recommends more data for accuracy

**For Menopause/Perimenopause:**
1. Cycles highly unpredictable (2-3x normal)
2. Focuses on symptom tracking
3. Very low confidence (30%)
4. Tracks hot flashes, night sweats, mood

### Accuracy Ratings

| Cycle Type | Prediction | Confidence | Notes |
|-----------|-----------|-----------|-------|
| Standard | ±2-3 days | 75-95% | Most reliable |
| PCOS | ±5 days | 60% | High variability |
| Irregular | ±5 days | 70% | More data = better |
| Menopause | Unreliable | 30% | Focus on symptoms |

---

## 🏥 Core Feature 2: Condition-Specific Profiles

Each profile adapts the app's terminology, predictions, and symptom tracking to your specific needs.

### Profile: Standard Cycles
- **Target**: Regular cycles (26-32 days)
- **Accuracy**: High (±2-3 days)
- **Symptoms**: Cramping, bloating, mood changes
- **Method**: Standard Bayesian prediction
- **Warnings**: None if regular

### Profile: PCOS
- **Target**: Polycystic ovary syndrome
- **Accuracy**: Low (±5 days, variable)
- **Symptoms**: Irregular periods, acne, hair issues, weight gain, fatigue
- **Method**: Median-based prediction with extended ovulation window
- **Warnings**: 
  - Predictions less reliable
  - Consider ovulation tests
  - Consult specialist about fertility

### Profile: Endometriosis
- **Target**: Tissue growth outside uterus causing pain
- **Accuracy**: Medium (±3-5 days)
- **Symptoms**: Severe pain, heavy bleeding, pain during intercourse
- **Method**: Irregular cycle prediction
- **Warnings**:
  - Track pain levels daily
  - Severe pain = see doctor
  - Fertility may be affected

### Profile: PMDD
- **Target**: Severe premenstrual mood symptoms
- **Accuracy**: High (±2-3 days)
- **Symptoms**: Mood swings, depression, anxiety, irritability, difficulty concentrating
- **Method**: Standard prediction
- **Focus**: Mood tracking in luteal phase
- **Warnings**: Severe mood symptoms should involve mental health professional

### Profile: Menopause/Perimenopause
- **Target**: Hormonal transition (40-55 years old)
- **Accuracy**: Low (highly variable)
- **Symptoms**: Hot flashes, night sweats, irregular periods, vaginal dryness, mood changes
- **Method**: Extended cycle prediction (60+ days typical)
- **Focus**: Symptom management over period prediction
- **Warnings**:
  - Periods may skip for months then return
  - Regular gynecologic check-ups important
  - This is normal - focus on symptoms

### Profile: Irregular Cycles
- **Target**: Variable cycles without diagnosis
- **Accuracy**: Medium (±5 days)
- **Symptoms**: Same as standard but less predictable
- **Method**: Bayesian with wider confidence intervals
- **Notes**: Causes include stress, diet, exercise, weight, hormones

### Profile: Transgender/Non-Binary
- **Target**: Individuals on hormone therapy or post-transition
- **Accuracy**: Variable (depends on hormone regimen)
- **Terminology**: Customizable (default: neutral language)
- **Focus**: Flexible, inclusive tracking
- **Notes**: App doesn't assume gender

### Profile: Healthcare Provider
- **Target**: Clinical documentation and patient coordination
- **Accuracy**: Variable
- **Focus**: Detailed symptom tracking, severity ratings
- **Features**: Export data, share with patients securely
- **Compliance**: HIPAA-ready architecture

---

## 💾 Core Feature 3: Offline-First Data Storage

Your data never leaves your phone.

### How It Works

1. **Local Storage**: All data stored in AsyncStorage (device-only)
2. **Automatic Save**: Every entry automatically persists
3. **No Account Required**: Anonymous tracking if desired
4. **Works Offline**: 100% functionality without internet
5. **Data Control**: You can export, import, or delete anytime

### What's Stored

```
Cycles:
- Start date, end date
- Flow intensity (light/medium/heavy)
- Any anomalies noted
- Custom notes

Symptoms:
- Date logged
- Symptom type & severity (1-5)
- Mood & energy levels
- Custom notes

Settings:
- Cycle profile selection
- Reminder preferences
- Custom symptom list
- UI preferences

Profile:
- Name, email (optional)
- Known conditions
- Current medications
- Emergency contact (future)
```

### Data Export

**Export as JSON:**
- All cycles, symptoms, settings in one file
- Share with doctor via email/messaging
- Back up to cloud storage
- Switch devices (import on new phone)

**Privacy:**
- Export contains YOUR data only
- No tracking/metadata
- Standard JSON format (universal compatibility)

### Data Security

✅ **Local Encryption**: AsyncStorage uses platform encryption
✅ **No Cloud Sync by Default**: Optional, encrypted if enabled
✅ **No Third-Party Access**: Data never shared
✅ **Device Deletion**: Wipe all data with one tap
✅ **No Backdoors**: Open source, auditable code

---

## 📝 Feature 4: Symptom Tracking

### Symptoms Available (50+)

**Bleeding:**
- Heavy bleeding, light bleeding, prolonged, clotting, spotting

**Pain:**
- Cramping, lower back pain, leg pain, joint pain, headaches, migraines

**Physical:**
- Bloating, breast tenderness, acne, fatigue, insomnia, hot flashes, nausea, constipation, diarrhea

**Mood & Mental:**
- Mood swings, irritability, anxiety, depression, difficulty concentrating, brain fog

**Other:**
- Appetite changes, cravings, weight changes, vaginal dryness

### How to Use

1. Open Symptoms tab
2. Select date (today or past)
3. Check applicable symptoms
4. Rate severity (1-5) or duration
5. Add notes (optional)
6. Save

### Tracking Benefits

- **Pattern Detection**: Find what triggers symptoms
- **Predictability**: Notice cycle phases
- **Healthcare**: Share with doctor (data export)
- **Self-Care**: Plan activities around symptoms
- **Medication**: Track how treatments affect symptoms

---

## 📊 Feature 5: Analytics & Insights

### Charts & Graphs (Coming Soon)

**Cycle Length Trends:**
- Line chart showing 12+ months history
- Average, min, max lines
- Identifies irregular patterns

**Symptom Heatmap:**
- Frequency by cycle phase
- Color intensity = symptom severity
- Spot patterns (e.g., always bloated mid-luteal)

**Mood Tracker:**
- Mood swings timeline
- Correlation with cycle phases
- PMDD pattern detection

**Flow Patterns:**
- Heavy vs. light bleeding frequency
- Duration trends
- Anomaly highlighting

### Statistics

- Average cycle length
- Shortest / longest cycles
- Standard deviation (regularity score)
- Data points collected
- Prediction confidence over time

### Export Analytics

- Download as PDF (for doctor appointments)
- Generate summary for sharing
- Prepare for research studies

---

## ⏰ Feature 6: Reminders & Notifications

### Reminder Types

**Period Coming (Customizable Day Before)**
- "Your period may start in 3 days"
- Helps with planning & preparation

**Ovulation Window (Customizable)**
- "Ovulation window starting today"
- For fertility planning

**Symptom Check-in (Daily Optional)**
- "How are you feeling today?"
- Gentle reminder to log symptoms

### Settings

- Toggle reminders on/off
- Set reminder time (e.g., 9 AM)
- Choose notification style (banner, sound, silent)
- Customize messages

### Privacy

✅ All reminders local (no server calls)
✅ Cannot be intercepted
✅ Can be disabled completely

---

## 🔐 Feature 7: Privacy & Data Control

### Privacy Guarantees

✅ **No Account Required**
- Completely anonymous
- No email, password, or login
- Device ID only (randomly generated)

✅ **No Tracking**
- Zero analytics libraries
- No event logging
- No behavioral data collection

✅ **No Ads**
- Free version, no premium upsell
- No advertisements
- No dark patterns

✅ **No Data Sharing**
- Data never leaves your phone
- No third-party integrations
- No data broker partnerships
- No marketing emails

✅ **Full Data Control**
- Export anytime (one tap)
- Import from backup (one tap)
- Delete everything (one tap, with confirmation)

### Data Transparency

We publish:
- Full source code (open source)
- Privacy policy (plain English)
- Data retention policies
- Security audits (annual)

---

## ⚙️ Feature 8: Settings & Customization

### Cycle Profile Selection
- Choose your cycle type from 8 options
- Predictions auto-adjust algorithm
- Terminology changes (if profile supports it)

### Reminder Customization
- Enable/disable reminders
- Set reminder time
- Choose notification frequency

### Theme & Display
- Light mode (default)
- Dark mode
- System (follow device)
- Font size adjustment
- High contrast mode (accessibility)

### Custom Symptoms
- Add your own symptoms
- Remove unused ones
- Save as profile template

### Data Management
- **Export**: Back up your data
- **Import**: Restore from backup
- **Clear**: Delete everything
- **Storage Usage**: See how much space used

### Accessibility
- Screen reader support
- High contrast text
- Larger touch targets (44pt minimum)
- No color-only differentiation
- Reduced motion option

---

## 🚀 How Features Work Together

### Typical User Flow

1. **First Time:**
   - Select your cycle profile
   - Log your last 2-3 period dates
   - App generates initial predictions

2. **Daily Use:**
   - Check next period date on home screen
   - Log symptoms if relevant
   - Check calendar for phases

3. **Monthly:**
   - Review cycle analytics
   - Update profile if needed
   - Share data with doctor (export)

4. **Annually:**
   - Export data (backup)
   - Review prediction accuracy
   - Switch profiles if things changed

---

## 📱 Coming in Next Phases

**Phase 2: Medical Integration**
- Doctor data sharing (HIPAA secure)
- Wearable sync (Apple Watch, Fitbit)
- Health app integration
- Medication tracking

**Phase 3: Community & AI**
- Private forums (peer support)
- Research participation
- AI health advisor
- Personalized nutrition insights

---

**Questions?** See [DEVELOPMENT.md](DEVELOPMENT.md) for technical details.

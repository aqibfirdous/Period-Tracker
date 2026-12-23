export interface KnowledgeEntry {
  id: string;
  topic: string;
  keywords: string[];
  answer: string[];
  actionTip: string;
  isUrgent?: boolean;
  suggestNearbyCare?: boolean;
}

export const LOCAL_KNOWLEDGE_BASE: KnowledgeEntry[] = [
  {
    id: 'cramps-pain',
    topic: 'Period Cramps & Pelvic Pain',
    keywords: [
      'cramp',
      'cramps',
      'pain',
      'dysmenorrhea',
      'stomach',
      'abdomen',
      'lower back',
      'ache',
      'ibuprofen',
      'heat',
    ],
    answer: [
      'Period cramps happen when prostaglandins trigger uterine muscle contractions. Applying a heating pad (~40°C) to your lower belly for 15–20 minutes relaxes the muscles.',
      'Gentle walking, warm fluids, and doctor-approved NSAIDs (taken early at the start of cramps) help lower prostaglandin levels.',
    ],
    actionTip:
      'See a doctor if cramps suddenly worsen, last after your period ends, or do not improve with standard relief.',
    suggestNearbyCare: true,
  },
  {
    id: 'heavy-bleeding',
    topic: 'Heavy Bleeding & Clots',
    keywords: [
      'heavy',
      'clot',
      'clots',
      'soak',
      'soaking',
      'menorrhagia',
      'flooding',
      'pad',
      'dizzy',
      'weak',
      'anemia',
    ],
    answer: [
      'Passing occasional small clots (smaller than a coin) on your heaviest days can be normal. However, soaking through a pad or tampon every 1–2 hours for consecutive hours is considered heavy bleeding.',
      'Repeated heavy bleeding can lower iron stores, causing fatigue or dizziness.',
    ],
    actionTip:
      'If you feel dizzy, faint, short of breath, or soak through hourly, seek medical care promptly.',
    isUrgent: true,
    suggestNearbyCare: true,
  },
  {
    id: 'late-missed',
    topic: 'Late or Missed Period',
    keywords: [
      'late',
      'missed',
      'delay',
      'delayed',
      'skip',
      'skipped',
      'amenorrhea',
      'pregnant',
      'pregnancy',
      'stress',
    ],
    answer: [
      'A cycle variation of a few days is common—stress, travel, illness, sudden weight change, thyroid shifts, or PCOS can delay ovulation and push your period back.',
      'If there is any chance of pregnancy and your period is more than a few days late, taking a home pregnancy test first gives the clearest answer.',
    ],
    actionTip:
      'Consult a gynecologist if you miss 3 or more consecutive periods (when not pregnant).',
    suggestNearbyCare: true,
  },
  {
    id: 'pcos-irregular',
    topic: 'PCOS & Irregular Cycles',
    keywords: [
      'pcos',
      'pcod',
      'irregular',
      'acne',
      'hair',
      'ovary',
      'cyst',
      'hormone',
      'unpredictable',
      'long cycle',
    ],
    answer: [
      'PCOS (Polycystic Ovary Syndrome) often causes cycles longer than 35 days, skipped periods, jawline acne, or excess facial/body hair due to hormone & insulin balance shifts.',
      'Logging 3+ months of cycle dates, flow, and symptoms gives your doctor a clear pattern alongside ultrasound or blood tests.',
    ],
    actionTip:
      'Set your Cycle Profile to PCOS or Irregular in Settings so predictions adapt to wider cycle lengths.',
    suggestNearbyCare: true,
  },
  {
    id: 'ovulation-fertility',
    topic: 'Ovulation & Fertile Window',
    keywords: [
      'ovulation',
      'fertile',
      'fertility',
      'conceive',
      'egg',
      'mucus',
      'discharge',
      'window',
      'lh',
    ],
    answer: [
      'Ovulation typically occurs ~14 days before your next period starts. Because sperm can survive up to 5 days and an egg 12–24 hours, your fertile window spans ~6 days.',
      'Clear, stretchy egg-white cervical mucus is a common natural sign of approaching ovulation.',
    ],
    actionTip:
      'Check the Calendar tab to see your estimated ovulation day highlighted in green.',
  },
  {
    id: 'pms-mood-sleep',
    topic: 'PMS, Mood & Sleep',
    keywords: [
      'pms',
      'pmdd',
      'mood',
      'anxious',
      'sad',
      'irritable',
      'sleep',
      'insomnia',
      'tired',
      'fatigue',
      'bloating',
      'breast',
    ],
    answer: [
      'During the luteal phase (the 1–2 weeks before your period), progesterone rises and estrogen dips, which can cause bloating, breast tenderness, lighter sleep, and mood shifts.',
      'Steady meals with complex carbs + protein, limiting caffeine late in the day, and light stretching can ease PMS.',
    ],
    actionTip:
      'If premenstrual mood symptoms feel severe or overwhelming every cycle, ask a doctor about PMDD support.',
    suggestNearbyCare: true,
  },
  {
    id: 'hygiene-infection',
    topic: 'Hygiene, Itching & Discharge',
    keywords: [
      'itch',
      'itching',
      'smell',
      'odor',
      'infection',
      'yeast',
      'utis',
      'burn',
      'burning',
      'pad',
      'tampon',
      'cup',
      'hygiene',
    ],
    answer: [
      'Change pads every 4–6 hours and tampons every 4–8 hours; rinse menstrual cups every 8–12 hours. Use unscented breathable pads and wash externally with plain warm water.',
      'Sudden itching, burning while urinating, or unusual green/grey/foul-smelling discharge can signal a treatable yeast, BV, or urinary infection.',
    ],
    actionTip:
      'Avoid scented washes/douches and consult a clinic or pharmacy if irritation or fever appears.',
    suggestNearbyCare: true,
  },
  {
    id: 'perimenopause',
    topic: 'Perimenopause & Hot Flashes',
    keywords: [
      'menopause',
      'perimenopause',
      'hot flash',
      'night sweat',
      '40s',
      '50s',
      'spotting',
    ],
    answer: [
      'Perimenopause can begin in your late 30s or 40s, causing shorter or longer cycles, heavier or lighter flow, hot flashes, and night sweats.',
      'You can switch your Cycle Profile to Menopause in Settings to tailor cycle notes.',
    ],
    actionTip:
      'Always see a doctor for any bleeding that occurs after 12 full months with no period.',
    suggestNearbyCare: true,
  },
  {
    id: 'nutrition-iron',
    topic: 'Diet, Iron & Weakness',
    keywords: [
      'food',
      'eat',
      'diet',
      'iron',
      'nutrition',
      'vitamin',
      'weakness',
      'spinach',
      'water',
      'hydration',
    ],
    answer: [
      'Iron-rich foods (spinach, lentils, chickpeas, dates, eggs, lean meat) paired with vitamin C (lemon, oranges, tomatoes) help restore energy lost during bleeding.',
      'Avoid tea/coffee right with iron-rich meals, and drink 2–2.5L of water daily to help with cramps and bloating.',
    ],
    actionTip:
      'Read the Nutrition guide in the Health Library on Home for full meal pairing tips.',
  },
  {
    id: 'pregnancy-vs-pms',
    topic: 'Early Pregnancy Signs vs PMS',
    keywords: [
      'pregnant',
      'pregnancy',
      'test',
      'nausea',
      'morning sickness',
      'implantation',
      'spotting',
      'tender breasts',
    ],
    answer: [
      'Early pregnancy and PMS share many symptoms—fatigue, mild cramping, mood shifts, and breast tenderness—because progesterone is high in both.',
      'Light spotting 6–12 days after ovulation can occur, but the only reliable way to know is a urine pregnancy test taken on or after the day your period was expected.',
    ],
    actionTip:
      'Use a morning urine test for highest accuracy, and consult an OB/GYN for prenatal care if positive.',
    suggestNearbyCare: true,
  },
  {
    id: 'thyroid-hormones',
    topic: 'Thyroid, Stress & Cycle Shifts',
    keywords: [
      'thyroid',
      'tsh',
      'hypothyroid',
      'hyperthyroid',
      'weight',
      'hair fall',
      'cold',
    ],
    answer: [
      'Both an underactive (hypothyroid) and overactive (hyperthyroid) thyroid can cause heavier, lighter, or irregular periods along with fatigue, hair fall, or weight changes.',
      'A simple morning blood test (TSH, Free T4) ordered by your doctor can rule this in or out.',
    ],
    actionTip:
      'Mention any sudden cycle + energy/weight shifts to a physician or gynecologist.',
    suggestNearbyCare: true,
  },
  {
    id: 'emergency-red-flags',
    topic: 'Urgent Warning Signs',
    keywords: [
      'emergency',
      'urgent',
      'severe',
      'faint',
      'fainting',
      'fever',
      'vomit',
      'vomiting',
      'unbearable',
      'hemorrhage',
    ],
    answer: [
      'Seek urgent medical attention if you have severe sudden one-sided pelvic pain, fever with pelvic pain, fainting/dizziness, or soak through a pad/tampon every hour for 2+ hours.',
      'In Jammu & Kashmir, all 20 District Hospitals and GMC Associated Hospitals (including Lal Ded Hospital Srinagar & SMGS Hospital Jammu) run 24/7 emergency OB/GYN units.',
    ],
    actionTip:
      'Open Nearby Care immediately to get directions to the nearest 24/7 hospital or clinic.',
    isUrgent: true,
    suggestNearbyCare: true,
  },
  {
    id: 'app-guide',
    topic: 'How to Use Period Tracker',
    keywords: [
      'how to',
      'log',
      'calendar',
      'export',
      'backup',
      'settings',
      'pcos mode',
      'doctor',
      'pharmacy',
      'offline',
    ],
    answer: [
      '• Log Period: Tap "Log Period" on Home or tap any date on the Calendar tab.',
      '• Symptoms & Mood: Open Symptoms (or tap a Calendar date) to record mood, energy, and symptom severity.',
      '• Nearby Doctors & Pharmacies: Open the Care tab, tap Use GPS or search any J&K district/tehsil/village, and filter by Female / Male or 24/7.',
      '• Profile & Backup: Open Settings to switch between Standard, PCOS, Irregular, or Menopause profiles, or export your JSON backup.',
    ],
    actionTip:
      'Everything works offline on your device, and syncs to Supabase whenever you are signed in.',
    suggestNearbyCare: true,
  },
  {
    id: 'endometriosis-adenomyosis',
    topic: 'Endometriosis & Severe Pelvic Pain',
    keywords: [
      'endometriosis',
      'endo',
      'adenomyosis',
      'chronic pain',
      'painful sex',
      'bowel',
      'painful urination',
      'deep pain',
    ],
    answer: [
      'Endometriosis occurs when tissue similar to the uterine lining grows outside the uterus, causing inflammation, severe cramps, pain during or after sex, or pain with bowel movements during your period.',
      'Adenomyosis happens when lining tissue grows into the muscular wall of the uterus, often causing heavy, prolonged bleeding and a heavy pelvic feeling.',
    ],
    actionTip:
      'Keep a 3-month log of pain severity and timing in Symptoms, and ask a gynecologist for an ultrasound or specialist evaluation.',
    suggestNearbyCare: true,
  },
  {
    id: 'fibroids-polyps',
    topic: 'Uterine Fibroids & Polyps',
    keywords: [
      'fibroid',
      'fibroids',
      'polyp',
      'polyps',
      'pressure',
      'pelvic mass',
      'frequent urination',
      'prolonged bleeding',
    ],
    answer: [
      'Fibroids are non-cancerous muscle growths in or on the uterus. Many cause no symptoms, while others lead to heavy bleeding, large clots, pelvic pressure, or frequent urination.',
      'Uterine polyps are small lining growths that can cause spotting between periods or irregular bleeding.',
    ],
    actionTip:
      'A pelvic ultrasound ordered by an OB/GYN is the standard way to check for fibroids or polyps.',
    suggestNearbyCare: true,
  },
  {
    id: 'birth-control-missed-pill',
    topic: 'Birth Control & Missed Pill Rules',
    keywords: [
      'pill',
      'birth control',
      'contraceptive',
      'missed pill',
      'iud',
      'copper t',
      'implant',
      'condom',
    ],
    answer: [
      'If you miss 1 combined birth control pill: take it as soon as you remember (even if that means 2 pills in one day) and continue the pack normally.',
      'If you miss 2 or more active pills in a row: take the most recent missed pill immediately, discard earlier missed ones, and use backup protection (like condoms) for the next 7 days.',
    ],
    actionTip:
      'Progestin-only ("mini") pills have a stricter 3-hour window—check your specific pill leaflet or ask a pharmacist.',
    suggestNearbyCare: true,
  },
  {
    id: 'emergency-contraception',
    topic: 'Emergency Contraception (EC / i-Pill)',
    keywords: [
      'emergency pill',
      'ipill',
      'i-pill',
      'plan b',
      'unprotected',
      'morning after',
      'levonorgestrel',
    ],
    answer: [
      'Levonorgestrel emergency pills work best within 24 hours and up to 72 hours (3 days) after unprotected sex by delaying ovulation. A copper IUD placed within 5 days is the most effective emergency option.',
      'Your next period may arrive a few days early or late, and temporary nausea or spotting is common.',
    ],
    actionTip:
      'Take a pregnancy test if your next period is more than 7 days late, and consult a pharmacist or doctor if you vomit within 2 hours of taking the pill.',
    suggestNearbyCare: true,
  },
  {
    id: 'discharge-color-guide',
    topic: 'Vaginal Discharge Color Guide',
    keywords: [
      'discharge',
      'white',
      'brown',
      'pink',
      'yellow',
      'green',
      'spotting',
      'brown blood',
      'black blood',
    ],
    answer: [
      '• Clear/Stretchy: Normal fertile ovulation mucus.\n• Creamy White: Normal before/after period (unless thick cottage-cheese with itching, which suggests yeast).\n• Brown/Dark Red: Older oxidized blood, common at the start or end of a period.\n• Pink: Light spotting around ovulation or early period.\n• Yellow/Green or Grey with strong odor: Can indicate an infection (BV, trichomoniasis, or STI).',
    ],
    actionTip:
      'If discharge has a foul odor, itching, burning, or pelvic pain, visit a clinic or gynecologist.',
    suggestNearbyCare: true,
  },
  {
    id: 'postpartum-breastfeeding',
    topic: 'Periods After Birth & Breastfeeding',
    keywords: [
      'postpartum',
      'after delivery',
      'breastfeeding',
      'lactation',
      'baby',
      'c-section',
    ],
    answer: [
      'If exclusively breastfeeding, periods often return later (sometimes after 6+ months) due to prolactin suppressing ovulation. Formula-feeding parents often see periods return within 6–12 weeks.',
      'You can still ovulate *before* your first postpartum period arrives, so pregnancy is possible even before bleeding resumes.',
    ],
    actionTip:
      'Discuss safe postpartum contraception with your OB/GYN at your 6-week checkup.',
    suggestNearbyCare: true,
  },
  {
    id: 'teen-first-periods',
    topic: 'First Periods & Normal Cycle Range',
    keywords: [
      'teen',
      'first period',
      'menarche',
      'daughter',
      'normal cycle',
      'how many days',
      'young',
    ],
    answer: [
      'In adults, a typical cycle is 21–35 days (bleeding 2–7 days). In the first 1–3 years after a first period, cycles can range from 21–45 days while hormones mature.',
      'Tracking start dates from the beginning helps spot patterns early without worry.',
    ],
    actionTip:
      'Consult a doctor if periods haven’t started by age 15, or if bleeding lasts longer than 8 days.',
    suggestNearbyCare: true,
  },
  {
    id: 'exercise-fasting-lifestyle',
    topic: 'Exercise, Stress & Lifestyle During Periods',
    keywords: [
      'exercise',
      'workout',
      'gym',
      'yoga',
      'fasting',
      'ramadan',
      'bath',
      'shower',
      'swim',
    ],
    answer: [
      'Light-to-moderate exercise (walking, yoga, stretching) during your period improves circulation and reduces cramps. Warm showers are safe and soothing.',
      'During follicular and ovulatory phases, strength and cardio energy naturally peak; during late luteal and menstrual days, lighter recovery workouts often feel best.',
    ],
    actionTip:
      'Listen to your energy level—log it daily in Symptoms to see your personal rhythm.',
  },
];

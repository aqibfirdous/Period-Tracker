/**
 * Condition-Specific Profiles & Constants
 * Defines symptoms, terminology, and behavior for different cycle conditions
 */

export interface ConditionProfile {
  id: string;
  name: string;
  description: string;
  cycleCharacteristics: string[];
  commonSymptoms: string[];
  predictionAccuracy: 'high' | 'medium' | 'low' | 'variable';
  predictionMethod: 'standard' | 'pcos' | 'irregular' | 'menopause';
  terminology: {
    period: string;
    ovulation: string;
    cycle: string;
    fertile: string;
  };
  resources: string[];
  warnings: string[];
}

export const CONDITION_PROFILES: Record<string, ConditionProfile> = {
  standard: {
    id: 'standard',
    name: 'Standard Cycle',
    description: 'Regular, predictable menstrual cycles (26-32 days)',
    cycleCharacteristics: [
      'Regular cycle length',
      'Predictable ovulation',
      'Consistent menstrual bleeding (3-7 days)',
    ],
    commonSymptoms: [
      'Cramping',
      'Bloating',
      'Breast tenderness',
      'Mood changes',
      'Energy changes',
      'Acne',
      'Appetite changes',
    ],
    predictionAccuracy: 'high',
    predictionMethod: 'standard',
    terminology: {
      period: 'period',
      ovulation: 'ovulation',
      cycle: 'menstrual cycle',
      fertile: 'fertile window',
    },
    resources: [
      'Understanding your menstrual cycle',
      'Tracking patterns for health insights',
      'When to seek medical help',
    ],
    warnings: [],
  },

  pcos: {
    id: 'pcos',
    name: 'PCOS (Polycystic Ovary Syndrome)',
    description: 'Longer, irregular cycles with potential multiple ovulations',
    cycleCharacteristics: [
      'Irregular cycle length (35+ days)',
      'Skipped or delayed periods',
      'Possible multiple ovulations',
      'Heavier or prolonged bleeding',
      'Frequent anovulatory cycles (no ovulation)',
    ],
    commonSymptoms: [
      'Irregular periods',
      'Cramping',
      'Acne (may be severe)',
      'Excess hair growth',
      'Hair loss from scalp',
      'Weight gain or difficulty losing weight',
      'Dark skin patches',
      'Mood changes',
      'Fatigue',
    ],
    predictionAccuracy: 'low',
    predictionMethod: 'pcos',
    terminology: {
      period: 'period (may be irregular)',
      ovulation: 'possible ovulation window (extended)',
      cycle: 'cycle (length varies widely)',
      fertile: 'possible fertile window (less predictable)',
    },
    resources: [
      'Understanding PCOS',
      'PCOS and fertility',
      'Managing PCOS symptoms',
      'Nutrition for PCOS',
      'Exercise recommendations for PCOS',
    ],
    warnings: [
      'PCOS cycle predictions are estimates only',
      'Consider tracking ovulation tests for accuracy',
      'Regular check-ups recommended',
      'Symptoms may vary significantly month to month',
    ],
  },

  endometriosis: {
    id: 'endometriosis',
    name: 'Endometriosis',
    description: 'Tissue growth outside the uterus causing pain and irregular cycles',
    cycleCharacteristics: [
      'Heavy or prolonged menstrual bleeding',
      'Irregular cycle length',
      'Severe menstrual pain',
      'Pain during ovulation',
      'Pain during intercourse',
    ],
    commonSymptoms: [
      'Severe cramping',
      'Heavy bleeding',
      'Pelvic pain (throughout cycle)',
      'Pain during periods',
      'Pain during/after intercourse',
      'Fatigue',
      'Bloating',
      'Constipation or diarrhea',
      'Nausea',
    ],
    predictionAccuracy: 'medium',
    predictionMethod: 'irregular',
    terminology: {
      period: 'period (may be heavy)',
      ovulation: 'ovulation (may be painful)',
      cycle: 'cycle (may be irregular)',
      fertile: 'fertile window',
    },
    resources: [
      'Endometriosis basics',
      'Pain management strategies',
      'Fertility and endometriosis',
      'When to see a gynecologist',
    ],
    warnings: [
      'Track pain levels along with bleeding',
      'Severe pain should be discussed with a doctor',
      'Fertility may be affected - consult a specialist if trying to conceive',
    ],
  },

  pmdd: {
    id: 'pmdd',
    name: 'PMDD (Premenstrual Dysphoric Disorder)',
    description: 'Severe premenstrual mood and physical symptoms',
    cycleCharacteristics: [
      'Regular cycle length',
      'Severe mood symptoms 1-2 weeks before period',
      'Symptoms resolve after period starts',
    ],
    commonSymptoms: [
      'Severe mood swings',
      'Depression or anxiety',
      'Irritability or anger',
      'Difficulty concentrating',
      'Fatigue or low energy',
      'Sleep issues',
      'Cravings or appetite changes',
      'Breast tenderness',
      'Joint or muscle pain',
      'Bloating',
    ],
    predictionAccuracy: 'high',
    predictionMethod: 'standard',
    terminology: {
      period: 'period',
      ovulation: 'ovulation',
      cycle: 'cycle',
      fertile: 'fertile window',
    },
    resources: [
      'PMDD vs PMS: Understanding the difference',
      'Mental health during menstrual cycle',
      'Treatment options for PMDD',
      'Lifestyle changes to manage PMDD',
    ],
    warnings: [
      'Severe mood symptoms should be discussed with a mental health professional',
      'Track mood patterns to help with diagnosis',
      'PMDD is a recognized medical condition - seek professional support',
    ],
  },

  menopause: {
    id: 'menopause',
    name: 'Perimenopause/Menopause',
    description: 'Hormonal transition period with erratic cycles and symptoms',
    cycleCharacteristics: [
      'Highly irregular cycle length',
      'Skipped periods',
      'Longer gaps between periods',
      'Heavy or light bleeding',
      'Eventually no periods (menopause)',
    ],
    commonSymptoms: [
      'Hot flashes',
      'Night sweats',
      'Irregular periods',
      'Vaginal dryness',
      'Sleep issues',
      'Mood changes',
      'Weight gain',
      'Joint pain',
      'Brain fog',
      'Headaches',
      'Heart palpitations',
    ],
    predictionAccuracy: 'low',
    predictionMethod: 'menopause',
    terminology: {
      period: 'period (may skip)',
      ovulation: 'ovulation (unreliable)',
      cycle: 'cycle (highly variable)',
      fertile: 'fertility (declining)',
    },
    resources: [
      'Understanding perimenopause and menopause',
      'Managing hot flashes and night sweats',
      'Bone health after menopause',
      'Hormone therapy options',
      'Mental health during transition',
    ],
    warnings: [
      'Cycle predictions are highly unreliable during perimenopause',
      'Periods may skip for months then return',
      'Regular gynecologic check-ups are important',
      'This is a normal life stage - focus on symptom management',
    ],
  },

  irregular: {
    id: 'irregular',
    name: 'Irregular Cycles',
    description: 'Variable cycle length without a specific diagnosed condition',
    cycleCharacteristics: [
      'Inconsistent cycle length',
      'Unpredictable period timing',
      'Variable bleeding duration',
      'Occasional skipped periods',
    ],
    commonSymptoms: [
      'Cramping',
      'Bloating',
      'Mood changes',
      'Acne',
      'Fatigue',
      'Breast tenderness',
    ],
    predictionAccuracy: 'medium',
    predictionMethod: 'irregular',
    terminology: {
      period: 'period',
      ovulation: 'possible ovulation',
      cycle: 'cycle',
      fertile: 'estimated fertile window',
    },
    resources: [
      'Causes of irregular periods',
      'Tracking irregular cycles',
      'When to consult a doctor',
      'Lifestyle factors affecting cycle',
    ],
    warnings: [
      'Predictions are less accurate - log more data for better estimates',
      'Consider tracking ovulation signs alongside period dates',
      'Consult a doctor if irregular cycles are new or changing',
    ],
  },

  transgender: {
    id: 'transgender',
    name: 'Transgender/Non-Binary',
    description: 'Tracking for individuals on hormone therapy or post-transition',
    cycleCharacteristics: [
      'Varies based on hormone status',
      'May have cycles if on certain hormone protocols',
      'May have stopped periods after transition',
    ],
    commonSymptoms: [
      'Depends on hormone regimen',
      'Varies by individual',
      'May not have typical cycle symptoms',
    ],
    predictionAccuracy: 'variable',
    predictionMethod: 'standard',
    terminology: {
      period: 'menstruation (optional term)',
      ovulation: 'ovulation (if applicable)',
      cycle: 'cycle (if applicable)',
      fertile: 'fertile window (if applicable)',
    },
    resources: [
      'Trans-affirming reproductive health',
      'Hormone therapy and menstruation',
      'Reproductive options for trans individuals',
      'Finding supportive healthcare providers',
    ],
    warnings: [
      'This app is designed to be inclusive and uses neutral language by default',
      'Customize terminology in settings to match your preferences',
    ],
  },

  healthcare: {
    id: 'healthcare',
    name: 'Healthcare Provider',
    description: 'Professional tracking mode for healthcare settings',
    cycleCharacteristics: [
      'Clinical documentation',
      'Detailed symptom tracking',
      'Patient data sharing capabilities',
      'No assumptions about cycle regularity',
    ],
    commonSymptoms: [
      'All standard symptoms available',
      'Customizable symptom entries',
      'Severity ratings',
      'Impact on daily life',
    ],
    predictionAccuracy: 'variable',
    predictionMethod: 'standard',
    terminology: {
      period: 'menstruation',
      ovulation: 'ovulation',
      cycle: 'menstrual cycle',
      fertile: 'fertile window',
    },
    resources: [
      'Clinical guidelines',
      'Patient education materials',
      'Referral resources',
    ],
    warnings: [
      'Data can be shared with patients for healthcare coordination',
      'Maintain HIPAA compliance if applicable',
    ],
  },
};

// Default symptoms available for all profiles
export const DEFAULT_SYMPTOMS = [
  // Bleeding symptoms
  'Heavy bleeding',
  'Light bleeding',
  'Prolonged bleeding',
  'Clotting',
  'Spotting',

  // Pain
  'Cramping',
  'Lower back pain',
  'Leg pain',
  'Joint pain',
  'Headache',
  'Migraine',

  // Physical symptoms
  'Bloating',
  'Breast tenderness',
  'Acne',
  'Fatigue',
  'Insomnia',
  'Hot flashes',
  'Night sweats',
  'Nausea',
  'Constipation',
  'Diarrhea',

  // Mood & mental
  'Mood swings',
  'Irritability',
  'Anxiety',
  'Depression',
  'Difficulty concentrating',
  'Brain fog',

  // Other
  'Appetite changes',
  'Cravings',
  'Weight changes',
  'Vaginal dryness',
  'Sexual interest changes',
];

export function getConditionProfile(
  profileId: string
): ConditionProfile | undefined {
  return CONDITION_PROFILES[profileId];
}

export function getAllConditionProfiles(): ConditionProfile[] {
  return Object.values(CONDITION_PROFILES);
}

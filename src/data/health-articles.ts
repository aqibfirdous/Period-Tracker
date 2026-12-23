export interface ArticleSection {
  heading: string;
  points: string[];
}

export interface HealthArticle {
  id: string;
  category: string;
  readTime: string;
  title: string;
  summary: string;
  sections: ArticleSection[];
  whenToSeeDoctor: string;
  accentBg: string;
  accentColor: string;
}

export const HEALTH_ARTICLES: HealthArticle[] = [
  {
    id: 'iron-nutrition',
    category: 'Nutrition',
    readTime: '4 min read',
    title: 'Replenishing iron & energy during your period',
    summary: 'Food pairings, hydration, and fatigue recovery on heavy flow days.',
    sections: [
      {
        heading: 'Best iron-rich combinations',
        points: [
          'Pair plant-based iron (spinach, lentils, chickpeas, kidney beans, dates) with vitamin C (lemon, oranges, bell peppers, tomatoes) to multiply absorption.',
          'Include heme iron sources if non-vegetarian (lean poultry, fish, eggs), which your body absorbs up to 3x faster.',
          'Avoid drinking tea or coffee right with an iron-rich meal—tannins can block absorption for ~1 hour.',
        ],
      },
      {
        heading: 'Steady energy & hydration',
        points: [
          'Aim for 2–2.5L of water or warm herbal infusions (ginger, chamomile) to reduce bloating and headaches.',
          'Add magnesium-rich snacks (pumpkin seeds, almonds, dark chocolate) to ease muscle tension.',
        ],
      },
    ],
    whenToSeeDoctor:
      'Consult a doctor promptly if you feel dizzy, short of breath, unusually pale, or soak through a pad/tampon every 1–2 hours.',
    accentBg: '#FEF3C7',
    accentColor: '#D97706',
  },
  {
    id: 'cramp-relief',
    category: 'Cycle Care',
    readTime: '4 min read',
    title: 'Evidence-backed ways to ease period cramps',
    summary: 'Heat therapy, gentle movement, and targeted relief strategies.',
    sections: [
      {
        heading: 'Immediate relief at home',
        points: [
          'Apply a heating pad or hot water bottle (~40°C / 104°F) on your lower abdomen for 15–20 minutes to relax uterine contractions.',
          'Gentle movement—like a 15-minute walk, child’s pose, or pelvic tilts—boosts blood flow and releases natural endorphins.',
        ],
      },
      {
        heading: 'Timing & prevention',
        points: [
          'If your doctor approves OTC NSAIDs (like ibuprofen), starting at the first sign of cramps lowers prostaglandin production more effectively than waiting.',
          'Cut back on excess salt and caffeine 2–3 days before your period to reduce water retention and pelvic soreness.',
        ],
      },
    ],
    whenToSeeDoctor:
      'See a gynecologist if cramps suddenly worsen compared to past cycles, last beyond your period, or stop you from daily activities.',
    accentBg: '#FFE4E6',
    accentColor: '#E11D48',
  },
  {
    id: 'pcos-basics',
    category: 'PCOS & Hormones',
    readTime: '5 min read',
    title: 'Understanding irregular cycles & PCOS patterns',
    summary: 'How tracking cycle length, flow, and symptoms helps your doctor.',
    sections: [
      {
        heading: 'Common signs to track',
        points: [
          'Cycles consistently shorter than 21 days or longer than 35 days, or skipping periods for multiple months.',
          'Hormonal shifts such as persistent jawline acne, excess facial/body hair, scalp thinning, or sudden weight fluctuations.',
        ],
      },
      {
        heading: 'Making your logs doctor-ready',
        points: [
          'Switch your Cycle Profile in Settings to PCOS or Irregular so predictions adapt to wider cycle variance.',
          'Log at least 3 cycles with flow intensity and symptoms—clinicians use this timeline alongside ultrasound and hormone panels.',
        ],
      },
    ],
    whenToSeeDoctor:
      'Book an OB/GYN or endocrinologist visit if you miss 3+ consecutive periods or have sudden heavy bleeding after a long gap.',
    accentBg: '#EDE9FE',
    accentColor: '#6D28D9',
  },
  {
    id: 'fertile-window',
    category: 'Fertility',
    readTime: '4 min read',
    title: 'How your fertile window & ovulation work',
    summary: 'Understanding ovulation timing, cervical signals, and cycle math.',
    sections: [
      {
        heading: 'Why timing matters',
        points: [
          'Ovulation usually happens ~14 days before your next period starts (not always day 14 if your cycle is shorter or longer than 28 days).',
          'An egg lives 12–24 hours after release, while sperm can survive up to 5 days—creating a ~6-day fertile window.',
        ],
      },
      {
        heading: 'Natural body signals',
        points: [
          'Look for clear, stretchy, egg-white cervical mucus around your ovulatory window.',
          'Some people notice mild one-sided lower abdominal twinges (mittelschmerz) or a slight rise in energy.',
        ],
      },
    ],
    whenToSeeDoctor:
      'If you are trying to conceive for 12 months (or 6 months if 35+) without success, consult a fertility specialist.',
    accentBg: '#D1FAE5',
    accentColor: '#059669',
  },
  {
    id: 'pms-sleep',
    category: 'Wellness',
    readTime: '3 min read',
    title: 'Managing PMS mood swings & luteal sleep',
    summary: 'Why sleep feels lighter before your period and how to stabilize it.',
    sections: [
      {
        heading: 'Why the luteal phase feels different',
        points: [
          'Progesterone rises after ovulation and raises core body temperature slightly, which can fragment deep sleep.',
          'Dropping estrogen before your period can temporarily dip serotonin, affecting mood and cravings.',
        ],
      },
      {
        heading: 'Practical evening habits',
        points: [
          'Keep your bedroom slightly cooler and dim screens 45 minutes before bed.',
          'Combine complex carbs with protein at dinner (oats, whole grains, yogurt, nuts) to support steady blood sugar.',
        ],
      },
    ],
    whenToSeeDoctor:
      'If premenstrual mood changes feel severe, depressive, or disrupt relationships/work every cycle, ask a doctor about PMDD.',
    accentBg: '#DBEAFE',
    accentColor: '#1D4ED8',
  },
  {
    id: 'menstrual-hygiene',
    category: 'Cycle Care',
    readTime: '3 min read',
    title: 'Safe pad, tampon & menstrual cup habits',
    summary: 'Preventing irritation, infections, and tracking true flow volume.',
    sections: [
      {
        heading: 'Change intervals & comfort',
        points: [
          'Change pads every 4–6 hours and tampons every 4–8 hours (never exceed 8 hours) to lower infection risk.',
          'Empty and rinse menstrual cups every 8–12 hours, and sterilize them in boiling water between cycles.',
        ],
      },
      {
        heading: 'Skin & pH care',
        points: [
          'Choose unscented, breathable cotton pads to avoid contact irritation.',
          'Wash externally with plain warm water; avoid scented douches or harsh soaps that disrupt natural vaginal flora.',
        ],
      },
    ],
    whenToSeeDoctor:
      'Seek urgent care for sudden high fever, rash, dizziness while using a tampon, or unusual foul-smelling discharge.',
    accentBg: '#FCE7F3',
    accentColor: '#BE185D',
  },
  {
    id: 'perimenopause-guide',
    category: 'Hormones',
    readTime: '4 min read',
    title: 'Navigating perimenopause & cycle shifts',
    summary: 'Recognizing early hormone transitions in your late 30s and 40s.',
    sections: [
      {
        heading: 'What changes first',
        points: [
          'Cycles may shorten by a few days first, then become unpredictably longer or heavier as ovulation becomes less regular.',
          'Hot flashes, night sweats, brain fog, and joint stiffness can appear years before periods stop completely.',
        ],
      },
      {
        heading: 'How to track it',
        points: [
          'Set your Cycle Profile to Menopause in Settings and log hot flashes, sleep quality, and spotting.',
        ],
      },
    ],
    whenToSeeDoctor:
      'Always report bleeding after 12 consecutive months without a period, or very heavy clotting.',
    accentBg: '#EDE9FE',
    accentColor: '#6D28D9',
  },
  {
    id: 'doctor-visit-prep',
    category: 'Care Prep',
    readTime: '3 min read',
    title: 'Preparing for your gynecologist appointment',
    summary: 'The 5 details your doctor will ask first—and how to export them.',
    sections: [
      {
        heading: 'Checklist before you go',
        points: [
          'First day of your last menstrual period (LMP) and your typical cycle range over the last 3–6 months.',
          'How many pads/tampons you use on your heaviest day, plus any large clots or mid-cycle spotting.',
          'A list of current medications, supplements, and top recurring symptoms from your Analytics tab.',
        ],
      },
    ],
    whenToSeeDoctor:
      'Use the Nearby Care tab to find a female or male gynecologist near your area and export your JSON backup from Settings if needed.',
    accentBg: '#D1FAE5',
    accentColor: '#059669',
  },
];

const TWO_DAYS_MS = 2 * 24 * 60 * 60 * 1000;

/**
 * Rotates featured health articles every 48 hours (2 days) deterministically.
 */
export function getActiveHealthArticles(
  count = 4,
  now: Date = new Date()
): HealthArticle[] {
  const total = HEALTH_ARTICLES.length;
  if (total <= count) {
    return HEALTH_ARTICLES;
  }

  const bucket = Math.floor(now.getTime() / TWO_DAYS_MS);
  const startIndex = (bucket * count) % total;

  const selected: HealthArticle[] = [];
  for (let i = 0; i < count; i += 1) {
    selected.push(HEALTH_ARTICLES[(startIndex + i) % total]);
  }
  return selected;
}

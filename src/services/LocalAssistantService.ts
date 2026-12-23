import {
  LOCAL_KNOWLEDGE_BASE,
  type KnowledgeEntry,
} from '../data/knowledge-base';
import { findJkLocation } from '../data/jk-locations';
import { type CyclePhaseInfo } from '../utils/cycle-phase';

export interface AssistantReply {
  topic: string;
  paragraphs: string[];
  actionTip: string;
  phaseNote?: string;
  isUrgent?: boolean;
  suggestNearbyCare?: boolean;
  relatedTopics?: string[];
  usedFallback?: boolean;
}

export const SUGGESTED_QUESTIONS = [
  'How do I relieve period cramps?',
  'Why is my period late or irregular?',
  'What does brown or white discharge mean?',
  'When is my ovulation & fertile window?',
  'What counts as heavy bleeding?',
  'How do I manage PCOS symptoms?',
];

const SYNONYM_MAP: Record<string, string[]> = {
  period: ['menses', 'menstrual', 'cycle', 'bleeding'],
  pain: ['cramp', 'cramps', 'ache', 'hurts'],
  late: ['delayed', 'missed', 'skip', 'skipped'],
  pregnant: ['pregnancy', 'conceive', 'baby'],
  pill: ['contraceptive', 'birth control', 'ipill'],
  discharge: ['fluid', 'mucus', 'white', 'brown'],
  doctor: ['gynecologist', 'clinic', 'hospital', 'obgyn'],
};

function expandQueryTokens(normalized: string): string[] {
  const baseWords = normalized
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);

  const expanded = new Set<string>(baseWords);
  for (const word of baseWords) {
    if (SYNONYM_MAP[word]) {
      for (const syn of SYNONYM_MAP[word]) {
        expanded.add(syn);
      }
    }
  }
  return Array.from(expanded);
}

/**
 * 100% offline local assistant with synonym expansion, J&K location awareness,
 * and cycle-phase personalization.
 */
export function askLocalAssistant(
  question: string,
  phaseInfo?: CyclePhaseInfo
): AssistantReply {
  const normalized = question.trim().toLowerCase();

  const phaseNote = phaseInfo
    ? `Your current cycle context: Day ${phaseInfo.cycleDay} (${phaseInfo.phaseLabel}, Fertility: ${phaseInfo.pregnancyChance}).`
    : undefined;

  const jkMatch = normalized.length >= 3 ? findJkLocation(normalized) : null;
  if (
    jkMatch &&
    (normalized.includes('doctor') ||
      normalized.includes('clinic') ||
      normalized.includes('hospital') ||
      normalized.includes('pharmacy') ||
      normalized.includes('care') ||
      normalized.includes('near'))
  ) {
    return {
      topic: `Care near ${jkMatch.name}, ${jkMatch.district} (J&K)`,
      paragraphs: [
        `${jkMatch.name} (${jkMatch.kind}) is in ${jkMatch.district} district, Jammu & Kashmir.`,
        'Open the Nearby Care tab and search or tap that location to see nearby hospitals, clinics, Female/Male OB/GYN options, and 24/7 pharmacies with directions.',
      ],
      actionTip:
        'Tap "Find Nearby Doctors & Pharmacies" below to open the Care finder.',
      phaseNote,
      suggestNearbyCare: true,
    };
  }

  const tokens = expandQueryTokens(normalized);
  const scored: Array<{ entry: KnowledgeEntry; score: number }> = [];

  for (const entry of LOCAL_KNOWLEDGE_BASE) {
    let score = 0;
    for (const kw of entry.keywords) {
      if (normalized.includes(kw)) {
        score += kw.includes(' ') ? 4 : 3;
      } else if (tokens.some((t) => kw.includes(t) || t.includes(kw))) {
        score += 1;
      }
    }

    const topicLower = entry.topic.toLowerCase();
    for (const t of tokens) {
      if (topicLower.includes(t)) {
        score += 2;
      }
    }

    if (score > 0) {
      scored.push({ entry, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return {
      topic: 'Offline Cycle & Health Assistant',
      paragraphs: [
        'I run 100% locally on your device. Ask me about cramps, endometriosis, fibroids, PCOS, late/missed periods, discharge colors, birth control/missed pills, emergency contraception, ovulation, PMS, or nutrition.',
        'For medical diagnosis or urgent symptoms, please consult a qualified gynecologist using the Nearby Care tab.',
      ],
      actionTip:
        'Tap one of the quick questions below, or open Nearby Care to find a clinic in Jammu & Kashmir or your area.',
      phaseNote,
      suggestNearbyCare: true,
      usedFallback: normalized.length > 0,
    };
  }

  const best = scored[0].entry;
  const relatedTopics = scored
    .slice(1, 3)
    .map((item) => item.entry.topic);

  return {
    topic: best.topic,
    paragraphs: best.answer,
    actionTip: best.actionTip,
    phaseNote,
    isUrgent: best.isUrgent,
    suggestNearbyCare: best.suggestNearbyCare,
    relatedTopics: relatedTopics.length ? relatedTopics : undefined,
  };
}

/**
 * Optional free online enrichment via Wikipedia REST API (no API key required)
 * when the user is online and asks a medical term outside the local KB.
 */
export async function fetchWikipediaHealthSummary(
  query: string
): Promise<AssistantReply | null> {
  const cleaned = query.trim();
  if (!cleaned) {
    return null;
  }

  try {
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(
      cleaned
    )}&limit=1&namespace=0&format=json&origin=*`;
    const searchRes = await fetch(searchUrl);
    if (!searchRes.ok) {
      return null;
    }

    const searchJson = (await searchRes.json()) as [string, string[]];
    const topTitle = searchJson?.[1]?.[0];
    if (!topTitle) {
      return null;
    }

    const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
      topTitle
    )}`;
    const summaryRes = await fetch(summaryUrl);
    if (!summaryRes.ok) {
      return null;
    }

    const data = (await summaryRes.json()) as {
      title?: string;
      extract?: string;
    };
    if (!data.extract) {
      return null;
    }

    return {
      topic: `${data.title ?? topTitle} (Medical Encyclopedia)`,
      paragraphs: [data.extract],
      actionTip:
        'This summary is from Wikipedia for general education—consult a gynecologist for personal medical advice.',
      suggestNearbyCare: true,
    };
  } catch {
    return null;
  }
}

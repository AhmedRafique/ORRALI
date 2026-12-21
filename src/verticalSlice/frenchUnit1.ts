export type VerticalItem = {
  id: string;
  target: string;
  en: string;
  ar: string;
};

export const FRENCH_UNIT1_ITEMS: VerticalItem[] = [
  { id: 'fr-vs-1', target: 'Bonjour', en: 'Hello', ar: 'مرحبًا' },
  { id: 'fr-vs-2', target: 'Bonsoir', en: 'Good evening', ar: 'مساء الخير' },
  { id: 'fr-vs-3', target: 'Merci beaucoup', en: 'Thank you very much', ar: 'شكرًا جزيلًا' },
  { id: 'fr-vs-4', target: "S'il vous plaît", en: 'Please (formal)', ar: 'من فضلك (رسمي)' },
  { id: 'fr-vs-5', target: 'Au revoir', en: 'Goodbye', ar: 'إلى اللقاء' },
  { id: 'fr-vs-6', target: 'Comment ça va ?', en: 'How are you?', ar: 'كيف حالك؟' },
];

export type ProficientEvidence = {
  correct: number;
  incorrect: number;
  modality: string;
  at: number;
};

export function isProficient(evidence: ProficientEvidence[]): boolean {
  const byModality = new Map<string, { correct: number; incorrect: number }>();
  for (const attempt of evidence) {
    const current = byModality.get(attempt.modality) ?? { correct: 0, incorrect: 0 };
    current.correct += attempt.correct;
    current.incorrect += attempt.incorrect;
    byModality.set(attempt.modality, current);
  }
  const qualifying = [...byModality.values()].filter(({ correct, incorrect }) => {
    const denominator = correct + incorrect;
    return denominator > 0 && correct / denominator >= 0.8;
  });
  return qualifying.length >= 2;
}

export type MasteryEvidence = {
  itemId: string;
  modality: string;
  correct: boolean;
  at: number;
  sessionId: string;
  introAt: number;
};

export function hasCompleteMasteredEvidence(
  evidence: MasteryEvidence[],
  lapseFlags: number,
): boolean {
  const successes = evidence.filter((attempt) => attempt.correct);
  if (lapseFlags !== 0 || successes.length < 3) return false;
  const calendarDays = new Set(successes.map((attempt) => new Date(attempt.at).toISOString().slice(0, 10)));
  if (calendarDays.size < 2) return false;
  const introAt = successes[0]?.introAt;
  if (introAt === undefined || !successes.some((attempt) => attempt.at - introAt >= 48 * 60 * 60 * 1000)) return false;
  return isProficient(successes.map((attempt) => ({
    correct: 1,
    incorrect: 0,
    modality: attempt.modality,
    at: attempt.at,
  })));
}

export function createSessionId(scope: string, now = Date.now(), nonce = `${Math.random()}`): string {
  return `${scope}:${now}:${nonce.replace(/\./g, '')}`;
}

export function migrateLegacyVerticalSlice(raw: unknown): unknown {
  if (!raw || typeof raw !== 'object') return raw;
  const progress = raw as Record<string, any>;
  if (progress.verticalSliceFrenchUnit1?.revision === 1) return progress.verticalSliceFrenchUnit1;
  return undefined;
}

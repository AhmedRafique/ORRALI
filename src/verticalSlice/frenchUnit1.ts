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

export function toCompanionExerciseKind(kind: 'listening' | 'reading' | 'writing'): 'listen' | 'choice' | 'type' {
  if (kind === 'listening') return 'listen';
  if (kind === 'reading') return 'choice';
  return 'type';
}

export function verticalExerciseProgress(index: number, total: number, includesFeedback = false): number {
  if (total <= 0) return 0;
  return Math.max(0, Math.min(1, (index + (includesFeedback ? 1 : 0)) / total));
}

export type ProficientEvidence = {
  itemId: string;
  correct: number;
  incorrect: number;
  modality: string;
  at: number;
};

export function isProficient(evidence: ProficientEvidence[], itemId: string): boolean {
  const byModality = new Map<string, { correct: number; incorrect: number }>();
  for (const attempt of evidence) {
    if (attempt.itemId !== itemId) continue;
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
  validity: 'valid_correct' | 'valid_incorrect' | 'invalid_exercise' | 'sensor_noise' | 'suspected_farming' | 'duplicate_event';
};

export function hasCompleteMasteredEvidence(
  evidence: MasteryEvidence[],
  itemId: string,
  introducedAt: number | null,
  lapseFlags: number,
): boolean {
  const eligible = evidence.filter((attempt) =>
    attempt.itemId === itemId &&
    (attempt.validity === 'valid_correct' || attempt.validity === 'valid_incorrect')
  );
  const successes = eligible.filter((attempt) => attempt.validity === 'valid_correct');
  if (lapseFlags !== 0 || successes.length < 3) return false;
  const calendarDays = new Set(successes.map((attempt) => localCalendarDayKey(attempt.at)));
  if (calendarDays.size < 2) return false;
  if (introducedAt === null || !successes.some((attempt) => attempt.at - introducedAt >= 48 * 60 * 60 * 1000)) return false;
  const counts = new Map<string, { correct: number; incorrect: number }>();
  for (const attempt of eligible) {
    const count = counts.get(attempt.modality) ?? { correct: 0, incorrect: 0 };
    if (attempt.validity === 'valid_correct') count.correct += 1;
    else count.incorrect += 1;
    counts.set(attempt.modality, count);
  }
  return isProficient([...counts].map(([modality, count]) => ({
    itemId,
    correct: count.correct,
    incorrect: count.incorrect,
    modality,
    at: 0,
  })), itemId);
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

export function resolveVerticalSliceSession(saved: {
  sessionId: string;
  phase: string;
  sessionStatus?: 'active' | 'completed' | 'terminated';
} | undefined, now = Date.now(), nonce = `${Math.random()}`): { sessionId: string; isRestored: boolean } {
  if (saved && (saved.sessionStatus ?? 'active') === 'active' && saved.phase !== 'complete') {
    return { sessionId: saved.sessionId, isRestored: true };
  }
  return { sessionId: createSessionId('fr-beginner-unit1', now, nonce), isRestored: false };
}

export function resolveIntroducedAt(
  saved: Record<string, number | null> | undefined,
  itemIds: string[],
  now = Date.now(),
  legacyRecord = false,
): Record<string, number | null> {
  if (saved) {
    return Object.fromEntries(itemIds.map((itemId) => [itemId, saved[itemId] ?? null]));
  }
  if (legacyRecord) {
    return Object.fromEntries(itemIds.map((itemId) => [itemId, null]));
  }
  return Object.fromEntries(itemIds.map((itemId) => [itemId, null]));
}

export function introduceItemsAtModel(
  current: Record<string, number | null>,
  itemIds: string[],
  now = Date.now(),
): Record<string, number | null> {
  return Object.fromEntries(itemIds.map((itemId) => [itemId, current[itemId] ?? now]));
}

export function normalizeRecoveredExerciseIndex(index: number | undefined, exerciseCount: number): number {
  if (!Number.isFinite(index) || index === undefined) return 0;
  return Math.max(0, Math.min(exerciseCount - 1, Math.floor(index)));
}

export function recoverPhase(savedPhase: string | undefined): 'intro' | 'model' | 'retrieval' | 'feedback' | 'complete' {
  if (savedPhase === 'intro' || savedPhase === 'model' || savedPhase === 'retrieval' || savedPhase === 'feedback' || savedPhase === 'complete') {
    return savedPhase;
  }
  return 'intro';
}

export function restoreVerticalSliceState(saved: {
  phase?: string;
  sessionStatus?: 'active' | 'completed' | 'terminated';
  exerciseIndex?: number;
  feedback?: { ok: boolean; expected: string } | null;
} | undefined, exerciseCount: number): {
  phase: 'intro' | 'model' | 'retrieval' | 'feedback' | 'complete';
  exerciseIndex: number;
  feedback: { ok: boolean; expected: string } | null;
} {
  if (!saved || (saved.sessionStatus ?? 'active') !== 'active' || saved.phase === 'complete') {
    return { phase: 'intro', exerciseIndex: 0, feedback: null };
  }
  const phase = recoverPhase(saved.phase);
  return {
    phase,
    exerciseIndex: normalizeRecoveredExerciseIndex(saved.exerciseIndex, exerciseCount),
    feedback: phase === 'feedback' ? saved.feedback ?? null : null,
  };
}

export function localCalendarDayKey(timestamp: number, utcOffsetMinutes = -new Date(timestamp).getTimezoneOffset()): string {
  const local = new Date(timestamp + utcOffsetMinutes * 60 * 1000);
  const year = local.getUTCFullYear();
  const month = String(local.getUTCMonth() + 1).padStart(2, '0');
  const day = String(local.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

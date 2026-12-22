export type MasteryEventValidity =
  | 'valid_correct'
  | 'valid_incorrect'
  | 'invalid_exercise'
  | 'sensor_noise'
  | 'suspected_farming'
  | 'duplicate_event';

export type ProficiencyEvidence = {
  itemId: string;
  correct: number;
  incorrect: number;
  modality: string;
  at: number;
};

export type MasteryEvidenceRecord = {
  eventId?: string;
  itemId: string;
  modality: string;
  correct: boolean;
  at: number;
  sessionId: string;
  evidenceEpoch?: number;
  validity: MasteryEventValidity;
};

export function deduplicateEvidence(evidence: MasteryEvidenceRecord[]): MasteryEvidenceRecord[] {
  const seenIds = new Set<string>();
  const result: MasteryEvidenceRecord[] = [];
  for (const attempt of evidence) {
    if (attempt.eventId) {
      if (seenIds.has(attempt.eventId)) continue;
      seenIds.add(attempt.eventId);
    }
    result.push(attempt);
  }
  return result;
}

export function recordItemLapse(
  itemId: string,
  itemLapseFlags: Record<string, number>,
  itemEvidenceEpoch: Record<string, number>,
): { nextLapseFlags: Record<string, number>; nextEvidenceEpoch: Record<string, number> } {
  return {
    nextLapseFlags: {
      ...itemLapseFlags,
      [itemId]: (itemLapseFlags[itemId] ?? 0) + 1,
    },
    nextEvidenceEpoch: {
      ...itemEvidenceEpoch,
      [itemId]: (itemEvidenceEpoch[itemId] ?? 1) + 1,
    },
  };
}

export function clearItemLapse(
  itemId: string,
  itemLapseFlags: Record<string, number>,
): Record<string, number> {
  return {
    ...itemLapseFlags,
    [itemId]: 0,
  };
}

export function localCalendarDayKey(timestamp: number, utcOffsetMinutes = -new Date(timestamp).getTimezoneOffset()): string {
  const local = new Date(timestamp + utcOffsetMinutes * 60 * 1000);
  const year = local.getUTCFullYear();
  const month = String(local.getUTCMonth() + 1).padStart(2, '0');
  const day = String(local.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isProficientEvidence(evidence: ProficiencyEvidence[], itemId: string): boolean {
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

export function hasCompleteMasteredEvidence(
  evidence: MasteryEvidenceRecord[],
  itemId: string,
  introducedAt: number | null,
  lapseFlags: number,
  evidenceEpoch?: number,
): boolean {
  const eligible = deduplicateEvidence(evidence).filter((attempt) =>
    attempt.itemId === itemId &&
    (evidenceEpoch === undefined ? true : (attempt.evidenceEpoch ?? 1) === evidenceEpoch) &&
    (attempt.validity === 'valid_correct' || attempt.validity === 'valid_incorrect')
  );
  const successes = eligible.filter((attempt) => attempt.validity === 'valid_correct');
  if (lapseFlags !== 0 || successes.length < 3) return false;
  if (new Set(successes.map((attempt) => localCalendarDayKey(attempt.at))).size < 2) return false;
  if (new Set(successes.map((attempt) => attempt.sessionId)).size < 2) return false;
  if (introducedAt === null || !successes.some((attempt) =>
    attempt.at - introducedAt >= 48 * 60 * 60 * 1000 &&
    localCalendarDayKey(attempt.at) !== localCalendarDayKey(introducedAt)
  )) return false;

  const counts = new Map<string, { correct: number; incorrect: number }>();
  for (const attempt of eligible) {
    const count = counts.get(attempt.modality) ?? { correct: 0, incorrect: 0 };
    if (attempt.validity === 'valid_correct') count.correct += 1;
    else count.incorrect += 1;
    counts.set(attempt.modality, count);
  }
  return isProficientEvidence([...counts].map(([modality, count]) => ({
    itemId,
    modality,
    correct: count.correct,
    incorrect: count.incorrect,
    at: 0,
  })), itemId);
}

export type RestorationEvaluation =
  | { status: 'insufficient'; restorationSuccessCount: number }
  | { status: 'proficient'; restorationSuccessCount: number }
  | { status: 'mastered'; restorationSuccessCount: number };

export function evaluateRestoration(
  evidence: MasteryEvidenceRecord[],
  itemId: string,
  introducedAt: number | null,
  evidenceEpoch: number,
  previousPeak: 'proficient' | 'mastered',
): RestorationEvaluation {
  const epochAttempts = deduplicateEvidence(evidence)
    .filter((attempt) =>
      attempt.itemId === itemId &&
      (attempt.evidenceEpoch ?? 1) === evidenceEpoch &&
      (attempt.validity === 'valid_correct' || attempt.validity === 'valid_incorrect')
    )
    .sort((a, b) => a.at - b.at);

  let successStreak: MasteryEvidenceRecord[] = [];
  for (const attempt of epochAttempts) {
    if (attempt.validity === 'valid_incorrect') {
      successStreak = [];
    } else if (attempt.validity === 'valid_correct') {
      successStreak.push(attempt);
    }
  }

  if (successStreak.length < 2) {
    return { status: 'insufficient', restorationSuccessCount: successStreak.length };
  }

  const first = successStreak[0];
  const second = successStreak.find((attempt) =>
    attempt.sessionId !== first.sessionId &&
    attempt.modality !== first.modality &&
    attempt.at - first.at >= 48 * 60 * 60 * 1000 &&
    localCalendarDayKey(attempt.at) !== localCalendarDayKey(first.at)
  );

  if (!second) {
    return { status: 'insufficient', restorationSuccessCount: 1 };
  }

  if (previousPeak === 'proficient') {
    return { status: 'proficient', restorationSuccessCount: 2 };
  }

  if (
    introducedAt !== null &&
    second.at - introducedAt >= 48 * 60 * 60 * 1000 &&
    localCalendarDayKey(second.at) !== localCalendarDayKey(introducedAt) &&
    hasCompleteMasteredEvidence(evidence, itemId, introducedAt, 0, evidenceEpoch)
  ) {
    return { status: 'mastered', restorationSuccessCount: 2 };
  }

  return { status: 'proficient', restorationSuccessCount: 2 };
}

export function applyRestorationAttempt(
  currentSuccessCount: number,
  attemptValidity: MasteryEventValidity,
): number {
  if (attemptValidity === 'valid_incorrect') return 0;
  if (attemptValidity === 'valid_correct') return currentSuccessCount + 1;
  return currentSuccessCount;
}

export type PedagogicalMasteryState =
  | 'introduced'
  | 'practicing'
  | 'developing'
  | 'proficient'
  | 'mastered';

export interface EvaluateMasteryTransitionParams {
  itemId: string;
  currentMastery: PedagogicalMasteryState;
  lapseWarningSessionId?: string | null;
  attemptValidity: MasteryEventValidity;
  attemptSessionId: string;
  attemptAt: number;
  introducedAt: number | null;
  evidence: MasteryEvidenceRecord[];
  evidenceEpoch: number;
  previousPeak?: 'proficient' | 'mastered' | null;
}

export interface MasteryTransitionResult {
  nextMastery: PedagogicalMasteryState;
  nextLapseWarningSessionId: string | null;
  nextEvidenceEpoch: number;
  confirmedLapse: boolean;
  previousPeak?: 'proficient' | 'mastered' | null;
  restored: boolean;
}

/**
 * Evaluates the deterministic Pedagogical Mastery state machine according to
 * ORRALI_MASTERY_TRANSITION_TABLE.md.
 */
export function evaluateItemMasteryTransition(
  params: EvaluateMasteryTransitionParams,
): MasteryTransitionResult {
  const {
    itemId,
    currentMastery,
    lapseWarningSessionId,
    attemptValidity,
    attemptSessionId,
    introducedAt,
    evidence,
    evidenceEpoch,
    previousPeak,
  } = params;

  // 1. Invalid or behavioral events (sensor_noise, duplicate_event, invalid_exercise, suspected_farming)
  // never alter mastery state, restoration streak, or trigger demotion.
  if (attemptValidity !== 'valid_correct' && attemptValidity !== 'valid_incorrect') {
    return {
      nextMastery: currentMastery,
      nextLapseWarningSessionId: lapseWarningSessionId ?? null,
      nextEvidenceEpoch: evidenceEpoch,
      confirmedLapse: false,
      previousPeak,
      restored: false,
    };
  }

  // 2. Valid Incorrect Attempt Handling (Slips vs. Confirmed Forgetting)
  if (attemptValidity === 'valid_incorrect') {
    // Isolated performance slip (1st failure or same session repeat):
    // Single mistakes are transient and NEVER immediately demote mastery.
    if (!lapseWarningSessionId || lapseWarningSessionId === attemptSessionId) {
      return {
        nextMastery: currentMastery,
        nextLapseWarningSessionId: attemptSessionId,
        nextEvidenceEpoch: evidenceEpoch,
        confirmedLapse: false,
        previousPeak,
        restored: false,
      };
    }

    // Confirmed forgetting (failure confirmed across distinct sessions):
    // Apply normal one-state demotion and advance to a fresh post-lapse evidence epoch.
    let demotedState: PedagogicalMasteryState = 'developing';
    let recordedPeak: 'proficient' | 'mastered' | null = previousPeak ?? null;

    if (currentMastery === 'mastered') {
      demotedState = 'developing';
      recordedPeak = 'mastered';
    } else if (currentMastery === 'proficient') {
      demotedState = 'developing';
      recordedPeak = 'proficient';
    } else if (currentMastery === 'developing') {
      demotedState = 'practicing';
    } else if (currentMastery === 'practicing') {
      demotedState = 'introduced';
    } else {
      demotedState = 'introduced';
    }

    return {
      nextMastery: demotedState,
      nextLapseWarningSessionId: null,
      nextEvidenceEpoch: evidenceEpoch + 1,
      confirmedLapse: true,
      previousPeak: recordedPeak,
      restored: false,
    };
  }

  // 3. Valid Correct Attempt Handling (Progression and Restoration)
  const epochEvidence = deduplicateEvidence(evidence).filter(
    (attempt) => attempt.itemId === itemId && (attempt.evidenceEpoch ?? 1) === evidenceEpoch,
  );

  // If item is in restoration (has recorded previous peak and is in developing):
  if (previousPeak && currentMastery === 'developing') {
    const restoration = evaluateRestoration(
      evidence,
      itemId,
      introducedAt,
      evidenceEpoch,
      previousPeak,
    );

    if (restoration.status === 'mastered') {
      return {
        nextMastery: 'mastered',
        nextLapseWarningSessionId: null,
        nextEvidenceEpoch: evidenceEpoch,
        confirmedLapse: false,
        previousPeak: null,
        restored: true,
      };
    }

    if (restoration.status === 'proficient') {
      return {
        nextMastery: 'proficient',
        nextLapseWarningSessionId: null,
        nextEvidenceEpoch: evidenceEpoch,
        confirmedLapse: false,
        previousPeak: null,
        restored: true,
      };
    }

    return {
      nextMastery: 'developing',
      nextLapseWarningSessionId: null,
      nextEvidenceEpoch: evidenceEpoch,
      confirmedLapse: false,
      previousPeak,
      restored: false,
    };
  }

  // Normal Progression: Check Mastered Criteria
  if (hasCompleteMasteredEvidence(evidence, itemId, introducedAt, 0, evidenceEpoch)) {
    return {
      nextMastery: 'mastered',
      nextLapseWarningSessionId: null,
      nextEvidenceEpoch: evidenceEpoch,
      confirmedLapse: false,
      previousPeak: null,
      restored: false,
    };
  }

  // Normal Progression: Check Proficient Criteria
  const counts = new Map<string, { correct: number; incorrect: number }>();
  for (const attempt of epochEvidence) {
    if (attempt.validity !== 'valid_correct' && attempt.validity !== 'valid_incorrect') continue;
    const current = counts.get(attempt.modality) ?? { correct: 0, incorrect: 0 };
    if (attempt.validity === 'valid_correct') current.correct += 1;
    else current.incorrect += 1;
    counts.set(attempt.modality, current);
  }

  const isProficientNow = isProficientEvidence(
    [...counts].map(([modality, count]) => ({
      itemId,
      modality,
      correct: count.correct,
      incorrect: count.incorrect,
      at: 0,
    })),
    itemId,
  );

  if (isProficientNow) {
    return {
      nextMastery: currentMastery === 'mastered' ? 'mastered' : 'proficient',
      nextLapseWarningSessionId: null,
      nextEvidenceEpoch: evidenceEpoch,
      confirmedLapse: false,
      previousPeak: null,
      restored: false,
    };
  }

  // Early Stage Progression: Practicing -> Developing (>=2 correct across sessions)
  if (currentMastery === 'practicing' || currentMastery === 'developing') {
    const validSuccesses = epochEvidence.filter((a) => a.validity === 'valid_correct');
    const distinctSessions = new Set(validSuccesses.map((a) => a.sessionId));
    if (distinctSessions.size >= 2) {
      return {
        nextMastery: 'developing',
        nextLapseWarningSessionId: null,
        nextEvidenceEpoch: evidenceEpoch,
        confirmedLapse: false,
        previousPeak,
        restored: false,
      };
    }
    return {
      nextMastery: 'practicing',
      nextLapseWarningSessionId: null,
      nextEvidenceEpoch: evidenceEpoch,
      confirmedLapse: false,
      previousPeak,
      restored: false,
    };
  }

  // Default initial promotion: Introduced -> Practicing on first correct answer
  return {
    nextMastery: 'practicing',
    nextLapseWarningSessionId: null,
    nextEvidenceEpoch: evidenceEpoch,
    confirmedLapse: false,
    previousPeak,
    restored: false,
  };
}

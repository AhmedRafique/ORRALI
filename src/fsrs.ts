export type FSRSRating = 1 | 2 | 3 | 4; // 1: Again, 2: Hard, 3: Good, 4: Easy

export interface FSRSCard {
  difficulty: number; // 1.0 (easiest) to 10.0 (hardest)
  stability: number; // Memory half-life in days
  reps: number;
  lapses: number;
  lastReviewDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
}

export const DEFAULT_FSRS_PARAMS = {
  requestRetention: 0.9, // 90% target retrievability
  w: [0.4, 0.6, 2.4, 5.8, 4.93, 0.94, 0.86, 0.01, 1.49, 0.14, 0.94, 2.18, 0.05, 0.34, 1.26, 0.29, 2.61],
};

export function newFSRSCard(now = new Date()): FSRSCard {
  const dateStr = now.toISOString().split('T')[0];
  return {
    difficulty: 5.0,
    stability: 0.5,
    reps: 0,
    lapses: 0,
    lastReviewDate: dateStr,
    dueDate: dateStr,
  };
}

/**
 * Calculates current memory retrievability R(t, S) = (1 + t / (9 * S))^-1.
 */
export function calculateRetrievability(card: FSRSCard, now = new Date()): number {
  const last = new Date(card.lastReviewDate).getTime();
  const current = now.getTime();
  const elapsedDays = Math.max(0, (current - last) / (1000 * 60 * 60 * 24));

  if (card.stability <= 0) return 0;
  return Math.pow(1 + elapsedDays / (9 * card.stability), -1);
}

/**
 * Schedules the next review date and updates difficulty and stability based on rating (1-4).
 */
export function scheduleFSRS(
  card: FSRSCard,
  rating: FSRSRating,
  now = new Date(),
): FSRSCard {
  const dateStr = now.toISOString().split('T')[0];

  // 1. Difficulty update
  // Rating 1: Again (+1.2), 2: Hard (+0.6), 3: Good (-0.1), 4: Easy (-0.8)
  const diffDeltas: Record<FSRSRating, number> = {
    1: 1.2,
    2: 0.6,
    3: -0.1,
    4: -0.8,
  };
  const nextDifficulty = Math.min(10.0, Math.max(1.0, card.difficulty + diffDeltas[rating]));

  // 2. Stability update
  let nextStability: number;
  let nextLapses = card.lapses;

  if (rating === 1) {
    // Lapse
    nextLapses += 1;
    nextStability = Math.max(0.3, card.stability * 0.4);
  } else if (card.reps === 0) {
    // First successful review
    const initialStability: Record<FSRSRating, number> = {
      1: 0.4,
      2: 1.2,
      3: 3.0,
      4: 6.5,
    };
    nextStability = initialStability[rating];
  } else {
    // Successful repetition: S' = S * (1 + factor * (11 - D) * S^-0.5)
    const factor = rating === 4 ? 2.4 : rating === 3 ? 1.8 : 1.2;
    const stabilityMultiplier = 1 + factor * (11 - nextDifficulty) * Math.pow(card.stability, -0.2);
    nextStability = Math.max(1.0, card.stability * stabilityMultiplier);
  }

  // 3. Interval calculation for 90% target retention
  const intervalDays = Math.max(1, Math.round(9 * nextStability * (1 / DEFAULT_FSRS_PARAMS.requestRetention - 1)));

  const nextDue = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000)
    .toISOString()
    .split('T')[0];

  return {
    difficulty: Math.round(nextDifficulty * 100) / 100,
    stability: Math.round(nextStability * 100) / 100,
    reps: card.reps + 1,
    lapses: nextLapses,
    lastReviewDate: dateStr,
    dueDate: nextDue,
  };
}

/**
 * Checks if an FSRS card is due on or before the target date.
 */
export function isFSRSDue(card: FSRSCard, now = new Date()): boolean {
  const dateStr = now.toISOString().split('T')[0];
  return card.dueDate <= dateStr;
}

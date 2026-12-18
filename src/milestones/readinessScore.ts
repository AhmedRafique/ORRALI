import { Course, Progress } from '../types';
import { CEFRLevel } from '../milestones';

export interface ReadinessEvaluation {
  level: CEFRLevel;
  score: number; // 0 to 100
  status: 'unprepared' | 'progressing' | 'ready' | 'mastered';
  completedUnits: number;
  totalUnitsInLevel: number;
  recommendation: string;
}

export const LEVEL_UNIT_MAP: Record<CEFRLevel, { start: number; end: number }> = {
  A1: { start: 1, end: 10 },
  A2: { start: 11, end: 20 },
  B1: { start: 21, end: 25 },
  B2: { start: 26, end: 28 },
  C1: { start: 29, end: 30 },
  C2: { start: 29, end: 30 },
};

/**
 * Calculates predictive CEFR Exam Readiness Score based on completed units and cards.
 */
export function calculateCEFRReadiness(
  course: Course,
  progress: Progress,
  level: CEFRLevel,
): ReadinessEvaluation {
  const range = LEVEL_UNIT_MAP[level] ?? { start: 1, end: 10 };
  const targetLessons = course.lessons.slice(range.start - 1, range.end);
  const totalUnits = targetLessons.length;

  let completedCount = 0;
  let totalMasteredCards = 0;
  const totalItems = targetLessons.flatMap((l) => l.items);

  for (const lesson of targetLessons) {
    if (progress.completed[lesson.id]) {
      completedCount++;
    }
  }

  for (const item of totalItems) {
    const card = progress.cards[item.id];
    if (card && card.interval >= 3 && card.reps >= 2) {
      totalMasteredCards++;
    }
  }

  const completionRatio = totalUnits > 0 ? completedCount / totalUnits : 0;
  const memoryRatio = totalItems.length > 0 ? totalMasteredCards / totalItems.length : 0;

  // Weighted score: 65% curriculum completion + 35% memory interval stability
  const score = Math.round((completionRatio * 0.65 + memoryRatio * 0.35) * 100);

  let status: 'unprepared' | 'progressing' | 'ready' | 'mastered';
  let recommendation: string;

  if (score >= 90) {
    status = 'mastered';
    recommendation = `Flawless mastery. You are fully primed to claim the official ${level} Gold Diploma!`;
  } else if (score >= 70) {
    status = 'ready';
    recommendation = `Solid foundation. Ready to sit for the ${level} Milestone Synthesis Exam.`;
  } else if (score >= 30) {
    status = 'progressing';
    recommendation = `In progress. Complete remaining units and review due cards to unlock ${level} exam readiness.`;
  } else {
    status = 'unprepared';
    recommendation = `Foundational phase. Focus on daily lesson progression to build your ${level} vocabulary.`;
  }

  return {
    level,
    score,
    status,
    completedUnits: completedCount,
    totalUnitsInLevel: totalUnits,
    recommendation,
  };
}

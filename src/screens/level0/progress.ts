import { Progress } from '../../types';

/**
 * Idempotently completes a Level 0 lesson node (R1).
 * If the node was previously completed, awards 0 XP and preserves state.
 * If completing for the first time, marks node as true and increments total and daily XP.
 */
export function completeL0Lesson(
  current: Progress,
  lessonKey: string,
  earnedXp: number = 15
): { progress: Progress; awardedXp: number } {
  const isAlreadyCompleted = !!current.completed?.[lessonKey];
  if (isAlreadyCompleted) {
    return {
      progress: current,
      awardedXp: 0,
    };
  }

  const updated: Progress = {
    ...current,
    xp: (current.xp || 0) + earnedXp,
    dailyXp: (current.dailyXp || 0) + earnedXp,
    completed: {
      ...current.completed,
      [lessonKey]: true,
    },
  };

  return {
    progress: updated,
    awardedXp: earnedXp,
  };
}

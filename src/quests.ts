import { getLeagueWeekKey } from './leagues';

export type QuestType = 'accuracy' | 'immersion' | 'consistency';

export interface WeeklyQuest {
  id: string;
  type: QuestType;
  title: string;
  description: string;
  targetCount: number;
  currentCount: number;
  rewardXp: number;
  rewardShield?: boolean;
  completed: boolean;
  claimed: boolean;
}

/**
 * Generates 3 deterministic weekly quests for the active ISO week.
 */
export function getWeeklyQuests(
  weekKey = getLeagueWeekKey(),
  progressState: Record<string, number> = {},
  claimedQuests: Record<string, boolean> = {},
): WeeklyQuest[] {
  // Deterministic seed based on week key
  const weekNum = parseInt(weekKey.split('-W')[1] || '1', 10);

  const questDefinitions = [
    {
      id: `${weekKey}_accuracy`,
      type: 'accuracy' as QuestType,
      title: 'Precision Master',
      description: 'Achieve a 5x Combo Streak in 3 different lesson exercises.',
      targetCount: 3,
      rewardXp: 45,
    },
    {
      id: `${weekKey}_immersion`,
      type: 'immersion' as QuestType,
      title: 'Cultural Explorer',
      description: 'Complete 2 Real-Life Missions, Café stories, or Video Lounges.',
      targetCount: 2,
      rewardXp: 50,
      rewardShield: true,
    },
    {
      id: `${weekKey}_consistency`,
      type: 'consistency' as QuestType,
      title: 'Weekly Cadence',
      description: 'Reach your daily XP goal on 3 distinct days this week.',
      targetCount: 3,
      rewardXp: 60,
    },
  ];

  return questDefinitions.map((def) => {
    const current = Math.min(def.targetCount, progressState[def.id] ?? 0);
    const completed = current >= def.targetCount;
    const claimed = Boolean(claimedQuests[def.id]);
    return {
      ...def,
      currentCount: current,
      completed,
      claimed,
    };
  });
}

# Gamification, Streaks & Cultural Leagues

**Trace**: code `src/badges.ts`, `src/leagues.ts`, `src/quests.ts`, `src/streak.ts` · REQ-016

The Gamification & Motivation subsystem encourages long-term learning habits through daily practice streaks, streak shield freeze protection, milestone badges, weekly quests, and five-tier cultural fluency leagues.

## Motivation Mechanics & Anti-Dark-Pattern Invariants

- **Earnable Streak Shield**: Automatically consumes a stored shield to preserve streak continuity when a calendar day is missed (`MAX_STREAK_SHIELDS = 2`). Missing a day never triggers shaming or guilt messages.
- **Zero Life-Depletion Gates**: Learner mistakes never deplete "hearts" or block practice. Unlimited retries and remedial explanations are provided.
- **Child-Safe Leaderboards**: Public competitive league tables are opt-in under pseudonyms for Teens and Adults only. Little and Kids profiles are strictly isolated with zero public rankings.
- **5-Tier Cultural Leagues**: Bronze, Silver, Gold, Platinum, and Diamond tiers with weekly promotion and demotion boundaries based on earned XP.

## Interface Contract

### Key Types (`src/types.ts`, `src/leagues.ts`, `src/streak.ts`)
```typescript
export interface StreakState {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
  shieldCount: number;
  isShieldActiveToday: boolean;
}

export interface LeagueStanding {
  leagueTier: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
  weeklyXp: number;
  rank: number;
  isPromotionZone: boolean;
  isDemotionZone: boolean;
}
```

### Exposed APIs
- `checkStreakOnLaunch(progress: Progress, now: Date): Progress`: Evaluates calendar day continuity, applies streak shields, and resets streak if shield is unavailable.
- `updateLeagueXp(profileId: string, earnedXp: number): LeagueStanding`: Credits XP to weekly competitive tier.
- `evaluateDailyQuests(profileId: string, action: string): QuestReward[]`: Evaluates quest completion conditions and awards collectibles.

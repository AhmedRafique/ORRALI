import { Progress } from './types';

export type LeagueTier = 'bronze' | 'silver' | 'gold' | 'obsidian' | 'diamond';

export interface LeagueTierConfig {
  id: LeagueTier;
  title: string;
  badge: string;
  minXp: number;
  promotionThreshold: number;
  color: string;
  description: string;
}

export const LEAGUE_TIERS: Record<LeagueTier, LeagueTierConfig> = {
  bronze: {
    id: 'bronze',
    title: 'Bronze Café',
    badge: '🥉',
    minXp: 0,
    promotionThreshold: 150,
    color: '#B08D57',
    description: 'Foundational immersion. Savor daily micro-habits.',
  },
  silver: {
    id: 'silver',
    title: 'Silver Boulevard',
    badge: '🥈',
    minXp: 150,
    promotionThreshold: 400,
    color: '#A8A9AD',
    description: 'Expanding vocabulary across streets and bistros.',
  },
  gold: {
    id: 'gold',
    title: 'Gold Plaza',
    badge: '🥇',
    minXp: 400,
    promotionThreshold: 800,
    color: '#D4AF7C',
    description: 'Solid intermediate fluency. Precision sentence assembly.',
  },
  obsidian: {
    id: 'obsidian',
    title: 'Obsidian Metro',
    badge: '💎',
    minXp: 800,
    promotionThreshold: 1400,
    color: '#3B2F57',
    description: 'High-speed acoustic ear mastery and street retorts.',
  },
  diamond: {
    id: 'diamond',
    title: 'Diamond Horizon',
    badge: '👑',
    minXp: 1400,
    promotionThreshold: 99999,
    color: '#4E8A78',
    description: 'Apex bilingual mastery. Beyond the familiar.',
  },
};

export interface LeagueCompetitor {
  id: string;
  name: string;
  countryFlag: string;
  city: string;
  xp: number;
  isUser?: boolean;
}

/**
 * Returns ISO week key in format 'YYYY-Www' for league cycle reset every Monday.
 */
export function getLeagueWeekKey(d = new Date()): string {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${date.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

/**
 * Resolves current tier based on weekly XP or cumulative progress.
 */
export function resolveLeagueTier(weeklyXp: number): LeagueTierConfig {
  if (weeklyXp >= LEAGUE_TIERS.diamond.minXp) return LEAGUE_TIERS.diamond;
  if (weeklyXp >= LEAGUE_TIERS.obsidian.minXp) return LEAGUE_TIERS.obsidian;
  if (weeklyXp >= LEAGUE_TIERS.gold.minXp) return LEAGUE_TIERS.gold;
  if (weeklyXp >= LEAGUE_TIERS.silver.minXp) return LEAGUE_TIERS.silver;
  return LEAGUE_TIERS.bronze;
}

const SEED_PEERS = [
  { name: 'Sophie V.', countryFlag: '🇫🇷', city: 'Lyon', baseOffset: 45 },
  { name: 'Lukas M.', countryFlag: '🇩🇪', city: 'Hamburg', baseOffset: 80 },
  { name: 'Carmen R.', countryFlag: '🇪🇸', city: 'Sevilla', baseOffset: 120 },
  { name: 'Antoine B.', countryFlag: '🇫🇷', city: 'Bordeaux', baseOffset: 160 },
  { name: 'Hannah K.', countryFlag: '🇩🇪', city: 'München', baseOffset: 210 },
  { name: 'Diego S.', countryFlag: '🇪🇸', city: 'Madrid', baseOffset: 260 },
  { name: 'Camille L.', countryFlag: '🇫🇷', city: 'Paris', baseOffset: 310 },
  { name: 'Felix W.', countryFlag: '🇩🇪', city: 'Berlin', baseOffset: 380 },
  { name: 'Elena G.', countryFlag: '🇪🇸', city: 'Valencia', baseOffset: 450 },
  { name: 'Julien D.', countryFlag: '🇫🇷', city: 'Strasbourg', baseOffset: 520 },
  { name: 'Matthias E.', countryFlag: '🇦🇹', city: 'Wien', baseOffset: 600 },
  { name: 'Inés T.', countryFlag: '🇪🇸', city: 'Barcelona', baseOffset: 720 },
];

/**
 * Builds a realistic European leaderboard for the user's current tier and weekly XP.
 */
export function buildLeagueLeaderboard(userWeeklyXp: number, tier: LeagueTier): LeagueCompetitor[] {
  const tierConfig = LEAGUE_TIERS[tier];
  const list: LeagueCompetitor[] = [];

  // Add user
  list.push({
    id: 'user_player',
    name: 'You',
    countryFlag: '🇪🇺',
    city: 'Explorer',
    xp: userWeeklyXp,
    isUser: true,
  });

  // Scale peers based on tier baseline
  for (let i = 0; i < SEED_PEERS.length; i++) {
    const peer = SEED_PEERS[i];
    const peerXp = Math.max(
      tierConfig.minXp,
      tierConfig.minXp + peer.baseOffset + (i % 3) * 15,
    );
    list.push({
      id: `peer_${i}`,
      name: peer.name,
      countryFlag: peer.countryFlag,
      city: peer.city,
      xp: peerXp,
    });
  }

  // Sort descending by XP
  list.sort((a, b) => b.xp - a.xp);
  return list;
}

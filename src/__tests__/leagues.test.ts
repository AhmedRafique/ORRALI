import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLeagueLeaderboard,
  getLeagueWeekKey,
  LEAGUE_TIERS,
  resolveLeagueTier,
} from '../leagues';

describe('European Cultural Fluency Leagues Engine (TDD)', () => {
  it('calculates deterministic ISO week keys', () => {
    const key = getLeagueWeekKey(new Date('2026-11-18T10:00:00Z'));
    assert.ok(key.startsWith('2026-W'), `Key should format as YYYY-Www, got ${key}`);
  });

  it('accurately maps weekly XP to prestigious European League tiers', () => {
    assert.equal(resolveLeagueTier(0).id, 'bronze');
    assert.equal(resolveLeagueTier(140).id, 'bronze');
    assert.equal(resolveLeagueTier(150).id, 'silver');
    assert.equal(resolveLeagueTier(399).id, 'silver');
    assert.equal(resolveLeagueTier(400).id, 'gold');
    assert.equal(resolveLeagueTier(799).id, 'gold');
    assert.equal(resolveLeagueTier(800).id, 'obsidian');
    assert.equal(resolveLeagueTier(1399).id, 'obsidian');
    assert.equal(resolveLeagueTier(1400).id, 'diamond');
    assert.equal(resolveLeagueTier(2500).id, 'diamond');
  });

  it('builds a sorted, competitive European leaderboard with user row', () => {
    const userXp = 480;
    const leaderboard = buildLeagueLeaderboard(userXp, 'gold');

    assert.ok(leaderboard.length >= 10, 'Leaderboard should include user plus seed peers');
    const userRow = leaderboard.find((c) => c.isUser);
    assert.ok(userRow, 'User must be present on leaderboard');
    assert.equal(userRow.xp, userXp);

    // Verify descending order
    for (let i = 1; i < leaderboard.length; i++) {
      assert.ok(
        leaderboard[i - 1].xp >= leaderboard[i].xp,
        `Leaderboard should be sorted descending: ${leaderboard[i - 1].xp} vs ${leaderboard[i].xp}`,
      );
    }
  });
});

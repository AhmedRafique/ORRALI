import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  buildLeagueLeaderboard,
  getLeagueWeekKey,
  LeagueTier,
  LEAGUE_TIERS,
  resolveLeagueTier,
} from '../leagues';
import { getWeeklyQuests, WeeklyQuest } from '../quests';
import { triggerHaptic } from '../sensory';
import { playEarcon } from '../earcons';
import { Progress } from '../types';
import { useTheme } from '../theme/ThemeContext';
import { ThemePalette } from '../theme';
import { useMotion } from '../animation/AnimationContext';

interface Props {
  visible: boolean;
  progress: Progress;
  onClaimQuest?: (quest: WeeklyQuest) => void;
  onClose: () => void;
}

export default function LeaguesModal({ visible, progress, onClaimQuest, onClose }: Props) {
  const { palette } = useTheme();
  const { reducedMotion } = useMotion();
  const s = useMemo(() => createStyles(palette), [palette]);
  const C = useMemo(() => ({
    ...palette,
    cardBg: palette.isDark ? palette.surface : palette.card,
    cardBgAlt: palette.isDark ? palette.elevatedSurface : palette.elevatedSurface,
    paper: palette.elevatedSurface,
    blue: palette.information,
    cyan: palette.information,
    coral: palette.error,
  }), [palette]);

  const [activeTab, setActiveTab] = useState<'leaderboard' | 'quests'>('leaderboard');

  const weekKey = useMemo(() => getLeagueWeekKey(), []);
  // Weekly XP can be tracked or derived from daily XP * 7 or progress.xp modulo
  const weeklyXp = Math.min(progress.xp, (progress.dailyXp || 25) * 5 + 65);
  const currentTierConfig = useMemo(() => resolveLeagueTier(weeklyXp), [weeklyXp]);
  const leaderboard = useMemo(
    () => buildLeagueLeaderboard(weeklyXp, currentTierConfig.id),
    [weeklyXp, currentTierConfig.id],
  );

  const quests = useMemo(
    () => getWeeklyQuests(weekKey, {}, {}),
    [weekKey],
  );

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType={reducedMotion ? 'none' : 'fade'} onRequestClose={onClose}>
      <View style={s.overlay}>
        <View style={s.card}>
          {/* Header */}
          <View style={s.header}>
            <View style={[s.tierPill, { backgroundColor: currentTierConfig.color }]}>
              <Text style={s.tierPillText}>
                {currentTierConfig.badge} {currentTierConfig.title.toUpperCase()}
              </Text>
            </View>
            <Pressable onPress={onClose} style={s.closeBtn}>
              <Text style={s.closeText}>×</Text>
            </Pressable>
          </View>

          {/* Sub-tabs */}
          <View style={s.tabsRow}>
            <Pressable
              style={[s.subTab, activeTab === 'leaderboard' && s.subTabActive]}
              onPress={() => {
                void triggerHaptic('selection');
                setActiveTab('leaderboard');
              }}
            >
              <Text style={[s.subTabText, activeTab === 'leaderboard' && s.subTabTextActive]}>
                Leaderboard 🏆
              </Text>
            </Pressable>
            <Pressable
              style={[s.subTab, activeTab === 'quests' && s.subTabActive]}
              onPress={() => {
                void triggerHaptic('selection');
                setActiveTab('quests');
              }}
            >
              <Text style={[s.subTabText, activeTab === 'quests' && s.subTabTextActive]}>
                Weekly Quests 🎯
              </Text>
            </Pressable>
          </View>

          {/* TAB 1: LEADERBOARD */}
          {activeTab === 'leaderboard' ? (
            <ScrollView style={s.scrollBody} showsVerticalScrollIndicator={false}>
              <View style={s.promotionZoneNotice}>
                <Text style={s.promotionZoneTitle}>PROMOTION ZONE · TOP 3 ADVANCE</Text>
                <Text style={s.promotionZoneSub}>
                  Rank in the top 3 by Sunday midnight to advance to the next European League!
                </Text>
              </View>

              <View style={s.leaderboardList}>
                {leaderboard.map((comp, idx) => {
                  const isTop3 = idx < 3;
                  return (
                    <View
                      key={comp.id}
                      style={[
                        s.competitorRow,
                        comp.isUser && s.userRow,
                        isTop3 && s.top3Border,
                      ]}
                    >
                      <Text style={[s.rankNumber, isTop3 && s.top3RankText]}>
                        {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                      </Text>
                      <Text style={s.competitorFlag}>{comp.countryFlag}</Text>
                      <View style={{ flex: 1 }}>
                        <Text style={[s.competitorName, comp.isUser && s.userName]}>
                          {comp.name} {comp.isUser ? '(You)' : ''}
                        </Text>
                        <Text style={s.competitorCity}>{comp.city}</Text>
                      </View>
                      <Text style={[s.competitorXp, comp.isUser && s.userXp]}>
                        {comp.xp} XP
                      </Text>
                    </View>
                  );
                })}
              </View>
            </ScrollView>
          ) : (
            /* TAB 2: WEEKLY QUESTS */
            <ScrollView style={s.scrollBody} showsVerticalScrollIndicator={false}>
              <View style={s.questsIntro}>
                <Text style={s.questsIntroTitle}>RESET EVERY MONDAY · WEEK {weekKey.split('-W')[1]}</Text>
                <Text style={s.questsIntroSub}>
                  Complete targeted challenges to earn XP bounties and streak shields.
                </Text>
              </View>

              <View style={s.questsList}>
                {quests.map((quest) => {
                  const progressPct = Math.min(1, quest.currentCount / Math.max(1, quest.targetCount));
                  return (
                    <View key={quest.id} style={s.questCard}>
                      <View style={s.questTop}>
                        <View style={{ flex: 1 }}>
                          <Text style={s.questTitle}>{quest.title}</Text>
                          <Text style={s.questDesc}>{quest.description}</Text>
                        </View>
                        <View style={s.questRewardPill}>
                          <Text style={s.questRewardText}>+{quest.rewardXp} XP</Text>
                          {quest.rewardShield && <Text style={s.questShieldText}>🛡️</Text>}
                        </View>
                      </View>

                      <View style={s.questTrack}>
                        <View style={[s.questFill, { width: `${progressPct * 100}%` }]} />
                      </View>
                      <View style={s.questBottom}>
                        <Text style={s.questProgressText}>
                          {quest.currentCount} / {quest.targetCount} completed
                        </Text>
                        {quest.completed && !quest.claimed ? (
                          <Pressable
                            style={s.claimBtn}
                            onPress={() => {
                              void triggerHaptic('success');
                              void playEarcon('success');
                              onClaimQuest?.(quest);
                            }}
                          >
                            <Text style={s.claimBtnText}>Claim Reward</Text>
                          </Pressable>
                        ) : quest.claimed ? (
                          <Text style={s.claimedText}>✓ Claimed</Text>
                        ) : null}
                      </View>
                    </View>
                  );
                })}
              </View>
            </ScrollView>
          )}

          <Pressable style={s.doneBtn} onPress={onClose}>
            <Text style={s.doneBtnText}>Close</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (palette: ThemePalette) => {
  const isDark = palette.isDark;
  const C = {
    ...palette,
    card: palette.card,
    cardBg: isDark ? palette.surface : palette.card,
    cardBgAlt: isDark ? palette.elevatedSurface : palette.elevatedSurface,
    paper: palette.elevatedSurface,
    blue: palette.information,
    cyan: palette.information,
    coral: palette.error,
  };
  return StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(27, 21, 54, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxHeight: '85%',
    backgroundColor: C.white,
    borderRadius: 20,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  tierPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  tierPillText: {
    color: C.white,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F0EBF4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    color: C.midnight,
    fontSize: 16,
    lineHeight: 18,
  },
  tabsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  subTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: '#F8F6FA',
  },
  subTabActive: {
    backgroundColor: C.midnight,
  },
  subTabText: {
    color: C.muted,
    fontSize: 12,
    fontWeight: '700',
  },
  subTabTextActive: {
    color: C.white,
    fontWeight: '800',
  },
  scrollBody: {
    maxHeight: 380,
    marginBottom: 14,
  },
  promotionZoneNotice: {
    backgroundColor: '#EAF5EC',
    borderWidth: 1,
    borderColor: '#C6E4CC',
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
  },
  promotionZoneTitle: {
    color: '#2A6337',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  promotionZoneSub: {
    color: '#3B7A4A',
    fontSize: 11,
    marginTop: 2,
  },
  leaderboardList: {
    gap: 6,
  },
  competitorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FBF9FD',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: C.line,
  },
  userRow: {
    backgroundColor: '#F4EDFA',
    borderColor: C.midnight,
    borderWidth: 1.5,
  },
  top3Border: {
    borderColor: C.gold,
  },
  rankNumber: {
    color: C.muted,
    fontSize: 13,
    fontWeight: '800',
    width: 24,
    textAlign: 'center',
  },
  top3RankText: {
    fontSize: 15,
  },
  competitorFlag: {
    fontSize: 18,
  },
  competitorName: {
    color: C.midnight,
    fontSize: 13,
    fontWeight: '700',
  },
  userName: {
    color: C.midnight,
    fontWeight: '900',
  },
  competitorCity: {
    color: C.muted,
    fontSize: 10,
  },
  competitorXp: {
    color: C.muted,
    fontSize: 12,
    fontWeight: '800',
  },
  userXp: {
    color: C.gold,
    fontWeight: '900',
  },
  questsIntro: {
    backgroundColor: '#FAF5ED',
    borderWidth: 1,
    borderColor: '#E8D5B7',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  questsIntroTitle: {
    color: '#7C5521',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  questsIntroSub: {
    color: '#8C6630',
    fontSize: 11,
    marginTop: 2,
  },
  questsList: {
    gap: 10,
  },
  questCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 12,
    padding: 12,
  },
  questTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  questTitle: {
    color: C.midnight,
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 2,
  },
  questDesc: {
    color: C.muted,
    fontSize: 11,
    lineHeight: 15,
  },
  questRewardPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: C.lilac,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  questRewardText: {
    color: C.midnight,
    fontSize: 10,
    fontWeight: '800',
  },
  questShieldText: {
    fontSize: 10,
  },
  questTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: '#EAE5EE',
    overflow: 'hidden',
    marginBottom: 6,
  },
  questFill: {
    height: 4,
    backgroundColor: C.gold,
    borderRadius: 2,
  },
  questBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  questProgressText: {
    color: C.muted,
    fontSize: 10,
  },
  claimBtn: {
    backgroundColor: C.gold,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  claimBtnText: {
    color: C.midnight,
    fontSize: 10,
    fontWeight: '800',
  },
  claimedText: {
    color: C.green,
    fontSize: 10,
    fontWeight: '800',
  },
  doneBtn: {
    backgroundColor: C.midnight,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  doneBtnText: {
    color: C.white,
    fontSize: 13,
    fontWeight: '800',
  },
  });
};

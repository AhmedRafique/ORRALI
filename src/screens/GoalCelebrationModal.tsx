import React, { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { triggerHaptic } from '../sensory';
import { playEarcon } from '../earcons';
import { Progress, Course } from '../types';
import { useMotion } from '../animation/AnimationContext';
import { useTheme } from '../theme/ThemeContext';
import { ThemePalette } from '../theme';

interface Props {
  visible: boolean;
  progress: Progress;
  course: Course;
  onClose: () => void;
  onSetLearnerMode?: (mode: 'kid' | 'adult_pro' | 'standard') => void;
}

export default function GoalCelebrationModal({
  visible,
  progress,
  course,
  onClose,
  onSetLearnerMode,
}: Props) {
  const { palette } = useTheme();
  const s = useMemo(() => createStyles(palette), [palette]);
  const { reducedMotion } = useMotion();
  const scaleAnim = useRef(new Animated.Value(0.7)).current;
  const bounceAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    void triggerHaptic('success');
    void playEarcon('fanfare');

    if (reducedMotion) {
      scaleAnim.setValue(1);
      bounceAnim.setValue(0);
      return;
    }

    const loopAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, { toValue: -8, duration: 800, useNativeDriver: true }),
        Animated.timing(bounceAnim, { toValue: 0, duration: 800, useNativeDriver: true }),
      ]),
    );

    const entranceAnim = Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        tension: 50,
        useNativeDriver: true,
      }),
      loopAnim,
    ]);

    entranceAnim.start();
    return () => {
      loopAnim.stop();
      entranceAnim.stop();
    };
  }, [visible, scaleAnim, bounceAnim, reducedMotion]);

  if (!visible) return null;

  const currentMode = progress.learnerMode ?? 'standard';

  return (
    <Modal
      visible={visible}
      transparent
      animationType={reducedMotion ? 'none' : 'slide'}
      onRequestClose={onClose}
    >
      <View style={s.overlay}>
        <Animated.View
          style={[
            s.card,
            {
              transform: [{ scale: scaleAnim }, { translateY: bounceAnim }],
            },
          ]}
        >
          {/* Celebratory Icon */}
          <Text style={s.trophyIcon}>🏆</Text>

          {/* Header */}
          <Text style={s.eyebrow}>DAILY MILESTONE REACHED</Text>
          <Text style={s.title}>Daily Goal Smashed!</Text>
          <Text style={s.subtitle}>
            Félicitations! You hit your daily practice target in {course.name}. Your streak is locked in.
          </Text>

          {/* Streak & Shield Status Box */}
          <View style={s.statBox}>
            <View style={s.statRow}>
              <Text style={s.streakText}>🔥 {progress.streak} Day Streak</Text>
              <View style={s.shieldBadge}>
                <Text style={s.shieldText}>
                  {(progress.streakShields ?? 1) > 0 ? '🛡️ Protected' : '⚡ Active'}
                </Text>
              </View>
            </View>
            <Text style={s.statSub}>
              {(progress.streakShields ?? 1) > 0
                ? 'Your complimentary streak freeze shield will protect your streak if life gets busy.'
                : 'Complete tomorrow’s session to recharge your streak freeze shield!'}
            </Text>
          </View>

          {/* Learner Persona Mode Toggle */}
          <View style={s.modeSelector}>
            <Text style={s.modeLabel}>LEARNING EXPERIENCE MODE</Text>
            <View style={s.modeButtons}>
              {[
                { id: 'kid' as const, label: '🎈 Kid Mode' },
                { id: 'standard' as const, label: '🌍 Standard' },
                { id: 'adult_pro' as const, label: '👔 Adult Pro' },
              ].map((m) => {
                const isSelected = currentMode === m.id;
                return (
                  <Pressable
                    key={m.id}
                    style={[s.modeBtn, isSelected && s.modeBtnActive]}
                    onPress={() => {
                      void triggerHaptic('selection');
                      onSetLearnerMode?.(m.id);
                    }}
                  >
                    <Text style={[s.modeBtnText, isSelected && s.modeBtnTextActive]}>
                      {m.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Dismiss CTA */}
          <Pressable style={s.ctaBtn} onPress={onClose}>
            <Text style={s.ctaText}>Claim Rewards & Continue ›</Text>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
}

const createStyles = (C: ThemePalette) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: C.overlay,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 24,
    },
    card: {
      width: '100%',
      maxWidth: 380,
      backgroundColor: C.card,
      borderRadius: 24,
      padding: 24,
      alignItems: 'center',
      borderWidth: 1.5,
      borderColor: C.border,
      shadowColor: C.primary,
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.25,
      shadowRadius: 20,
      elevation: 8,
    },
    trophyIcon: { fontSize: 52, marginBottom: 12 },
    eyebrow: { color: C.progressFill, fontSize: 11, fontWeight: '800', letterSpacing: 1.5, marginBottom: 4 },
    title: { color: C.textPrimary, fontSize: 24, fontWeight: '900', marginBottom: 8 },
    subtitle: { color: C.textSecondary, fontSize: 13, lineHeight: 19, textAlign: 'center', marginBottom: 20 },
    statBox: {
      width: '100%',
      backgroundColor: C.elevatedSurface,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: C.border,
      marginBottom: 18,
    },
    statRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
    streakText: { color: C.textPrimary, fontSize: 16, fontWeight: '800' },
    shieldBadge: {
      backgroundColor: C.isDark ? '#152C21' : '#E8F3EB',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 6,
    },
    shieldText: { color: C.success, fontSize: 11, fontWeight: '800' },
    statSub: { color: C.textSecondary, fontSize: 11, lineHeight: 16 },
    modeSelector: { width: '100%', marginBottom: 20 },
    modeLabel: { color: C.textSecondary, fontSize: 10, fontWeight: '800', letterSpacing: 1, marginBottom: 8 },
    modeButtons: { flexDirection: 'row', gap: 6 },
    modeBtn: {
      flex: 1,
      paddingVertical: 8,
      borderRadius: 10,
      backgroundColor: C.elevatedSurface,
      borderWidth: 1,
      borderColor: C.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    modeBtnActive: { backgroundColor: C.primary, borderColor: C.primary },
    modeBtnText: { color: C.textSecondary, fontSize: 11, fontWeight: '700' },
    modeBtnTextActive: { color: C.primaryForeground, fontWeight: '800' },
    ctaBtn: {
      width: '100%',
      backgroundColor: C.primary,
      borderRadius: 14,
      paddingVertical: 16,
      alignItems: 'center',
    },
    ctaText: { color: C.primaryForeground, fontSize: 15, fontWeight: '800' },
  });

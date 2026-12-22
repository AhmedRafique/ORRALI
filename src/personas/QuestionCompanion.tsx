import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LangCode } from '../types';
import { triggerHaptic } from '../sensory';
import {
  CompanionPose,
  CompanionVisualTheme,
  resolveQuestionCompanionTheme,
} from './companionIllustrations';
import IllustratedCharacter from './IllustratedCharacter';
import { resolveDynamicFeedback } from './dynamicFeedback';
import { invokeLessonCharacterPhrase } from './lessonCharacterInteraction';
import { useMotion } from '../animation/AnimationContext';
import { useTheme } from '../theme/ThemeContext';
import { ThemePalette } from '../theme';

interface Props {
  courseCode: LangCode;
  exerciseKind: 'intro' | 'choice' | 'scramble' | 'listen' | 'speak' | 'type';
  state: 'waiting' | 'evaluating' | 'correct' | 'incorrect';
  characterIndex?: number;
  comboCount?: number;
  onPress?: () => void;
  onOpenTrivia?: () => void;
  lessonInteraction?: boolean;
  preferredMascotId?: string;
  reducedMotion?: boolean;
}

export default function QuestionCompanion({
  courseCode,
  exerciseKind,
  state,
  characterIndex = 0,
  comboCount = 0,
  onPress,
  onOpenTrivia,
  lessonInteraction = false,
  preferredMascotId,
  reducedMotion,
}: Props) {
  const { palette } = useTheme();
  const s = useMemo(() => createStyles(palette), [palette]);

  const motion = useMotion();
  const isReduced = reducedMotion ?? motion?.reducedMotion ?? false;

  const theme = resolveQuestionCompanionTheme({
    courseCode,
    exerciseKind,
    state,
    characterIndex,
    preferredMascotId,
  });

  const [activeQuip, setActiveQuip] = useState<string | null>(null);

  // Dynamic feedback resolved based on context, combo heat, state, and recency filter
  const currentFeedback = useMemo(() => {
    return resolveDynamicFeedback({
      lang: courseCode,
      state,
      comboCount,
      characterId: theme.characterId,
    });
  }, [courseCode, state, comboCount, theme.characterId]);

  // Physics animation controllers
  const floatAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const sparklesAnim = useRef(new Animated.Value(0)).current;
  const comboPulse = useRef(new Animated.Value(1)).current;

  // 1. Gentle Ambient Floating Idle Loop (Suppressed in Reduced Motion)
  useEffect(() => {
    if (isReduced) {
      floatAnim.setValue(0);
      return;
    }
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -5,
          duration: 1600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    floatLoop.start();
    return () => floatLoop.stop();
  }, [floatAnim, isReduced]);

  // 2. Heat Pulse on Combos (Suppressed in Reduced Motion)
  useEffect(() => {
    if (isReduced) {
      comboPulse.setValue(1);
      return;
    }
    if (comboCount > 1) {
      const pulseAnim = Animated.sequence([
        Animated.timing(comboPulse, {
          toValue: 1.15,
          duration: 140,
          useNativeDriver: true,
        }),
        Animated.spring(comboPulse, {
          toValue: 1,
          friction: 4,
          useNativeDriver: true,
        }),
      ]);
      pulseAnim.start();
      return () => pulseAnim.stop();
    }
  }, [comboCount, comboPulse, isReduced]);

  // 3. Dynamic Reaction Animations on State Change (Cleaned on unmount & Suppressed in Reduced Motion)
  useEffect(() => {
    setActiveQuip(null); // Reset custom quip to display state-specific dynamic feedback
    if (isReduced) {
      scaleAnim.setValue(1);
      rotateAnim.setValue(0);
      shakeAnim.setValue(0);
      sparklesAnim.setValue(0);
      return;
    }

    let activeAnim: Animated.CompositeAnimation | null = null;
    if (state === 'correct') {
      // High-energy celebratory bounce + waggle + particle burst
      activeAnim = Animated.parallel([
        Animated.sequence([
          Animated.spring(scaleAnim, {
            toValue: 1.25,
            friction: 3,
            tension: 40,
            useNativeDriver: true,
          }),
          Animated.spring(scaleAnim, {
            toValue: 1,
            friction: 4,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(rotateAnim, {
            toValue: 1,
            duration: 90,
            useNativeDriver: true,
          }),
          Animated.timing(rotateAnim, {
            toValue: -1,
            duration: 90,
            useNativeDriver: true,
          }),
          Animated.timing(rotateAnim, {
            toValue: 0,
            duration: 90,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(sparklesAnim, {
            toValue: 1,
            duration: 250,
            useNativeDriver: true,
          }),
          Animated.delay(400),
          Animated.timing(sparklesAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
        ]),
      ]);
      activeAnim.start();
    } else if (state === 'incorrect') {
      // Gentle empathetic reassurance shake
      activeAnim = Animated.parallel([
        Animated.sequence([
          Animated.timing(shakeAnim, { toValue: 6, duration: 60, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: -6, duration: 60, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: 4, duration: 60, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: -4, duration: 60, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
        ]),
        Animated.spring(rotateAnim, {
          toValue: 0.5,
          friction: 4,
          useNativeDriver: true,
        }),
      ]);
      activeAnim.start();
    } else {
      // Reset
      scaleAnim.setValue(1);
      rotateAnim.setValue(0);
      shakeAnim.setValue(0);
      sparklesAnim.setValue(0);
    }

    return () => {
      activeAnim?.stop();
    };
  }, [state, isReduced, scaleAnim, rotateAnim, shakeAnim, sparklesAnim]);

  const handlePress = () => {
    void triggerHaptic('light');

    // Tap bounce animation (Suppressed in Reduced Motion)
    if (!isReduced) {
      Animated.sequence([
        Animated.spring(scaleAnim, { toValue: 1.15, friction: 3, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, friction: 4, useNativeDriver: true }),
      ]).start();
    }

    // Draw fresh dynamic wisdom quip and optionally speak on user tap
    const tappedFeedback = resolveDynamicFeedback({
      lang: courseCode,
      state: 'waiting',
      characterId: theme.characterId,
    });
    setActiveQuip(tappedFeedback.text);
    // Lesson character taps are handled by LessonScreen as one exact-phrase request.
    // Dedicated character experiences may speak their own intentional lines.
    if (!lessonInteraction) {
      onPress?.();
      return;
    }
    if (onPress) invokeLessonCharacterPhrase(onPress);
  };

  const rotationInterpolate = rotateAnim.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-10deg', '0deg', '10deg'],
  });

  const displayedText = activeQuip ?? currentFeedback.text;
  const displayedSubText = activeQuip ? `${theme.name} shares native wisdom.` : currentFeedback.subText;

  return (
    <Pressable
      style={[
        s.container,
        {
          backgroundColor: theme.palette.cardBg,
          borderColor: theme.palette.border,
          shadowColor: theme.palette.border,
        },
      ]}
      onPress={handlePress}
    >
      {/* 1. Scaled, High-Resolution Mascot Avatar Frame (102x114px) */}
      <Animated.View
        style={[
          s.avatarWrap,
          {
            transform: [
              { translateY: floatAnim },
              { translateX: shakeAnim },
              { scale: scaleAnim },
              { rotate: rotationInterpolate },
            ],
          },
        ]}
      >
        <View style={[s.avatarFrame, { borderColor: theme.palette.border }]}>
          <IllustratedCharacter
            characterId={theme.characterId}
            pose={theme.pose}
            size="large"
            reducedMotion={isReduced}
          />

          {/* Floating Cultural Accessory Badge */}
          <View style={[s.accessoryBadge, { borderColor: theme.palette.border }]}>
            <Text style={s.accessoryText}>{theme.accessoryEmoji}</Text>
          </View>
        </View>

        {/* Celebratory Floating Sparkles Burst */}
        <Animated.View
          style={[
            s.sparklesContainer,
            {
              opacity: sparklesAnim,
              transform: [
                {
                  scale: sparklesAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.6, 1.4],
                  }),
                },
              ],
            },
          ]}
          pointerEvents="none"
        >
          <Text style={s.sparkleText}>✨</Text>
          <Text style={[s.sparkleText, { marginLeft: 16 }]}>⭐</Text>
        </Animated.View>
      </Animated.View>

      {/* 2. Interactive Speech Bubble with Dynamic Pedagogical Advice */}
      <View style={[s.speechBubble, { backgroundColor: theme.palette.bubbleBg }]}>
        <View style={s.bubblePointer} />

        {/* Header: Mascot Name, Role & Interactive Tap Prompt */}
        <View style={s.bubbleHeader}>
          <View style={s.nameTag}>
            <Text style={s.characterName}>{theme.name}</Text>
            <View style={[s.roleBadge, { backgroundColor: theme.palette.badgeBg }]}>
              <Text style={[s.roleText, { color: theme.palette.badgeText }]}>
                {theme.role.toUpperCase()}
              </Text>
            </View>
          </View>

          {/* Cultural Trivia Discovery Link Button */}
          {onOpenTrivia && (
            <Pressable
              style={s.triviaButton}
              onPress={(e) => {
                e.stopPropagation();
                void triggerHaptic('light');
                onOpenTrivia();
              }}
              hitSlop={8}
            >
              <Text style={s.triviaIcon}>💡</Text>
              <Text style={s.triviaText}>Trivia</Text>
            </Pressable>
          )}
        </View>

        {/* Dynamic Contextual Text & Subtitle */}
        <Text style={[s.dialogueText, { color: theme.palette.textColor }]}>
          {displayedText}
        </Text>
        <Text style={s.subText}>{displayedSubText}</Text>
        <Text style={s.quipHint}>✦ Tap for advice</Text>
      </View>
    </Pressable>
  );
}

const createStyles = (palette: ThemePalette) => {
  const isDark = palette.isDark;
  return StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 20,
    borderWidth: 1.5,
    marginBottom: 16,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 2,
    gap: 12,
  },
  avatarWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarFrame: {
    width: 102,
    height: 114,
    borderRadius: 24,
    borderWidth: 2,
    backgroundColor: palette.card,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'visible',
  },
  accessoryBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: palette.card,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: palette.primary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 3,
  },
  accessoryText: {
    fontSize: 14,
  },
  sparklesContainer: {
    position: 'absolute',
    top: -12,
    right: -10,
    flexDirection: 'row',
  },
  sparkleText: {
    fontSize: 18,
  },
  speechBubble: {
    flex: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    position: 'relative',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: palette.border,
  },
  bubblePointer: {
    position: 'absolute',
    left: -7,
    top: '50%',
    marginTop: -7,
    width: 14,
    height: 14,
    backgroundColor: palette.card,
    transform: [{ rotate: '45deg' }],
    borderLeftWidth: 1,
    borderBottomWidth: 1,
    borderColor: palette.border,
  },
  bubbleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  nameTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  characterName: {
    color: palette.textPrimary,
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  roleBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  roleText: {
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  triviaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: isDark ? palette.elevatedSurface : '#FAF7FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: palette.progressFill,
  },
  triviaIcon: {
    fontSize: 10,
  },
  triviaText: {
    color: isDark ? '#ECC78B' : '#8A6A2E',
    fontSize: 10,
    fontWeight: '800',
  },
  dialogueText: {
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
  },
  subText: {
    color: palette.textSecondary,
    fontSize: 11,
    marginTop: 2,
    lineHeight: 15,
  },
  quipHint: {
    color: palette.progressFill,
    fontSize: 9,
    fontStyle: 'italic',
    marginTop: 3,
  },
});
};

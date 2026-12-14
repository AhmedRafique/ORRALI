import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { ExerciseKind, LangCode } from '../types';
import { resolveQuestionCompanionTheme } from './companionIllustrations';
import IllustratedCharacter from './IllustratedCharacter';
import { speakCharacterLine } from '../audio/characterVoice';
import { triggerHaptic } from '../sensory';

interface Props {
  courseCode: LangCode;
  exerciseKind: ExerciseKind;
  state: 'waiting' | 'evaluating' | 'correct' | 'incorrect';
  characterIndex?: number;
  comboCount?: number;
  onPress?: () => void;
  onOpenTrivia?: () => void;
}

const CHARACTER_QUIPS: Record<LangCode, string[]> = {
  fr: [
    'Un bon café and sharp focus! On y va!',
    'Listen to the liaisons — French loves smooth rivers of sound.',
    'Formidable! Keep that Parisian confidence alive!',
    'Every mistake is just a stepping stone to fluency. Allez!',
  ],
  de: [
    'Wunderbar! Practice makes the master: Übung macht den Meister!',
    'Pay attention to the verb position — it is the compass of German!',
    'Sehr gut! You are building solid muscle memory.',
    'Keep your pace steady. Einen Schritt nach dem anderen!',
  ],
  es: [
    '¡Olé! Give it rhythm and natural flow!',
    'Spanish is spoken from the heart — pronounce with pride!',
    '¡Fantástico! Your conversational speed is leveling up!',
    '¡A por todas! Every sentence brings you closer to native fluency.',
  ],
};

export default function QuestionCompanion({
  courseCode,
  exerciseKind,
  state,
  characterIndex = 0,
  comboCount = 0,
  onPress,
  onOpenTrivia,
}: Props) {
  const theme = resolveQuestionCompanionTheme({
    courseCode,
    exerciseKind,
    state,
    characterIndex,
  });

  const [quipIndex, setQuipIndex] = useState<number | null>(null);

  // Animated Physics Values
  const floatAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const sparklesAnim = useRef(new Animated.Value(0)).current;
  const comboPulse = useRef(new Animated.Value(1)).current;

  // 1. Idle Breathing & Floating Loop
  useEffect(() => {
    const idleLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -4,
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    idleLoop.start();

    return () => idleLoop.stop();
  }, [floatAnim]);

  // 2. Combo Badge Pulsing Loop
  useEffect(() => {
    if (comboCount >= 3) {
      const pulseLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(comboPulse, {
            toValue: 1.12,
            duration: 600,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(comboPulse, {
            toValue: 1,
            duration: 600,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      );
      pulseLoop.start();
      return () => pulseLoop.stop();
    } else {
      comboPulse.setValue(1);
    }
  }, [comboCount, comboPulse]);

  // 3. Dynamic Reaction Animations on State Change
  useEffect(() => {
    if (state === 'correct') {
      void speakCharacterLine(theme.characterId, 'celebration', characterIndex);
      // High-energy celebratory bounce + waggle + particle burst
      Animated.parallel([
        Animated.sequence([
          Animated.spring(scaleAnim, {
            toValue: 1.28,
            friction: 3,
            tension: 50,
            useNativeDriver: true,
          }),
          Animated.spring(scaleAnim, {
            toValue: 1,
            friction: 4,
            tension: 40,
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
            duration: 100,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(sparklesAnim, {
            toValue: 1,
            duration: 350,
            useNativeDriver: true,
          }),
          Animated.timing(sparklesAnim, {
            toValue: 0,
            duration: 600,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    } else if (state === 'incorrect') {
      void speakCharacterLine(theme.characterId, 'encouragement', characterIndex);
      // Gentle empathetic reassurance shake
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 6, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -6, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 4, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 80, useNativeDriver: true }),
      ]).start();
    } else if (state === 'evaluating') {
      // Thoughtful inquisitive tilt
      Animated.spring(rotateAnim, {
        toValue: 0.5,
        friction: 4,
        useNativeDriver: true,
      }).start();
    } else {
      // Reset
      scaleAnim.setValue(1);
      rotateAnim.setValue(0);
      shakeAnim.setValue(0);
      sparklesAnim.setValue(0);
    }
  }, [state, scaleAnim, rotateAnim, shakeAnim, sparklesAnim, theme.characterId, characterIndex]);

  const handlePress = () => {
    void triggerHaptic('light');

    // Tap bounce animation
    Animated.sequence([
      Animated.spring(scaleAnim, { toValue: 1.18, friction: 3, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 4, useNativeDriver: true }),
    ]).start();

    // Cycle through character quips and speak voice line
    const quipList = CHARACTER_QUIPS[courseCode] ?? CHARACTER_QUIPS.fr;
    const nextIdx = quipIndex === null ? 0 : (quipIndex + 1) % quipList.length;
    setQuipIndex(nextIdx);
    void speakCharacterLine(theme.characterId, 'wisdom', nextIdx);

    onPress?.();
  };

  const rotationInterpolate = rotateAnim.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-10deg', '0deg', '10deg'],
  });

  const activeQuip = quipIndex !== null ? CHARACTER_QUIPS[courseCode][quipIndex] : null;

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
      {/* 1. Animated Character Avatar with Physics */}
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
            size="medium"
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
                    outputRange: [0.5, 1.4],
                  }),
                },
              ],
            },
          ]}
        >
          <Text style={s.sparkleTopLeft}>✨</Text>
          <Text style={s.sparkleTopRight}>⭐</Text>
          <Text style={s.sparkleBottomLeft}>💫</Text>
          <Text style={s.sparkleBottomRight}>🎉</Text>
        </Animated.View>
      </Animated.View>

      {/* 2. Character Speech Bubble & Pedagogical Encouragement */}
      <View style={s.speechContent}>
        <View style={s.namePillRow}>
          <View style={[s.namePill, { backgroundColor: theme.palette.badgeBg }]}>
            <Text style={s.namePillText}>
              {theme.name} · {theme.role}
            </Text>
          </View>

          {/* Combo Multiplier Heat Badge */}
          {comboCount >= 3 && (
            <Animated.View
              style={[
                s.comboBadge,
                comboCount >= 8 ? s.comboMaster : comboCount >= 5 ? s.comboHyper : s.comboSpark,
                { transform: [{ scale: comboPulse }] },
              ]}
            >
              <Text style={s.comboBadgeText}>
                {comboCount >= 8
                  ? `🏆 ${comboCount}x FLAWLESS`
                  : comboCount >= 5
                  ? `⚡ ${comboCount}x HYPER`
                  : `🔥 ${comboCount}x COMBO`}
              </Text>
            </Animated.View>
          )}

          {state === 'correct' && comboCount < 3 && (
            <View style={s.celebrateBadge}>
              <Text style={s.celebrateText}>+XP SPARK ✨</Text>
            </View>
          )}
        </View>

        <Text style={[s.exclamationText, { color: theme.palette.textColor }]}>
          "{theme.dialogueExclamation}"
        </Text>
        <Text style={s.subText}>{activeQuip ? activeQuip : theme.dialogueSub}</Text>

        {activeQuip && <Text style={s.quipHint}>Tap mascot for more wisdom ↻</Text>}
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 18,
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
    width: 74,
    height: 80,
    borderRadius: 20,
    borderWidth: 2,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'visible',
  },
  avatarGlyph: {
    fontSize: 32,
  },
  accessoryBadge: {
    position: 'absolute',
    bottom: -3,
    right: -3,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  accessoryText: {
    fontSize: 12,
  },
  sparklesContainer: {
    position: 'absolute',
    width: 80,
    height: 80,
    pointerEvents: 'none',
  },
  sparkleTopLeft: { position: 'absolute', top: -4, left: -4, fontSize: 13 },
  sparkleTopRight: { position: 'absolute', top: -4, right: -4, fontSize: 13 },
  sparkleBottomLeft: { position: 'absolute', bottom: -4, left: -4, fontSize: 13 },
  sparkleBottomRight: { position: 'absolute', bottom: -4, right: -4, fontSize: 13 },
  speechContent: {
    flex: 1,
    justifyContent: 'center',
  },
  namePillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 3,
    flexWrap: 'wrap',
  },
  namePill: {
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  namePillText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  celebrateBadge: {
    backgroundColor: '#638B70',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
  },
  celebrateText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  comboBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
  },
  comboSpark: { backgroundColor: '#E5A548' },
  comboHyper: { backgroundColor: '#D4AF7C' },
  comboMaster: { backgroundColor: '#638B70' },
  comboBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  exclamationText: {
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 18,
  },
  subText: {
    color: '#827B8D',
    fontSize: 11,
    marginTop: 2,
    lineHeight: 15,
  },
  quipHint: {
    color: '#D4AF7C',
    fontSize: 9,
    fontStyle: 'italic',
    marginTop: 3,
  },
});

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { playPhraseAudio, stopAllAudio } from '../../audio';
import { createLearningEvent, recordLearningEvent } from '../../events';
import { UiLanguage } from '../../i18n';
import { resolveRtlLayout } from '../../i18n/useRtl';
import { Progress } from '../../types';
import { triggerHaptic } from '../../sensory';
import QuestionCompanion from '../../personas/QuestionCompanion';
import { useTheme } from '../../theme/ThemeContext';
import { useMotion } from '../../animation/AnimationContext';
import { useMascot } from '../../personas/MascotContext';
import FrenchUnit1InstructionVisual, { FrenchUnit1VisualRef } from './FrenchUnit1InstructionVisual';
import {
  FRENCH_UNIT1_ITEMS,
  hasCompleteMasteredEvidence,
  evaluateRestoration,
  evaluateItemMasteryTransition,
  isProficient,
  MasteryEvidence,
  VerticalItem,
  resolveVerticalSliceSession,
  resolveIntroducedAt,
  normalizeRecoveredExerciseIndex,
  introduceItemsAtModel,
  restoreVerticalSliceState,
  toCompanionExerciseKind,
  verticalExerciseProgress,
  FRENCH_UNIT1_DIALOGUE,
  FRENCH_UNIT1_NOTICING,
  FRENCH_UNIT1_SCENARIO,
  FRENCH_UNIT1_SCENARIO_STEPS,
  FRENCH_UNIT1_CAFE_VOCABULARY,
  clearItemLapse,
  recordItemLapse,
  deduplicateEvidence,
  getVisualBadge,
  buildFrenchUnit1Exercises,
} from '../../verticalSlice/frenchUnit1';

type Saved = NonNullable<Progress['verticalSliceFrenchUnit1']>;

interface Props {
  instructionLang: UiLanguage;
  learnerMode?: 'kid' | 'adult_pro' | 'standard';
  savedProgress?: Saved;
  onSave: (saved: Saved) => Promise<boolean>;
  onExit: () => void;
}

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/’/g, "'")
    .replace(/[.?!,;:]/g, '')
    .replace(/['’]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const FRENCH_ACCENT_KEYS = ['é', 'è', 'ê', 'à', 'ç', 'ù', 'œ'];

export default function FrenchUnit1VerticalSliceScreen({
  instructionLang,
  learnerMode = 'standard',
  savedProgress,
  onSave,
  onExit,
}: Props) {
  const { palette } = useTheme();
  const { reducedMotion } = useMotion();
  const { activeMascotId } = useMascot();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const rtl = resolveRtlLayout(instructionLang);
  const isRtl = rtl.direction === 'rtl';
  const recoveredState = restoreVerticalSliceState(savedProgress, 18);
  const sessionLifecycle = useMemo(
    () =>
      resolveVerticalSliceSession(
        savedProgress
          ? {
              sessionId: savedProgress.sessionId,
              phase: savedProgress.phase,
              sessionStatus: savedProgress.sessionStatus,
            }
          : undefined,
      ),
    [savedProgress],
  );
  const [sessionId] = useState(sessionLifecycle.sessionId);
  const [phase, setPhase] = useState<Saved['phase']>(recoveredState.phase);
  const [exerciseIndex, setExerciseIndex] = useState(recoveredState.exerciseIndex);
  const [answer, setAnswer] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const [selectedTileIndices, setSelectedTileIndices] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{ ok: boolean; expected: string; explanation?: string } | null>(
    recoveredState.feedback,
  );
  const [evidence, setEvidence] = useState<MasteryEvidence[]>(
    savedProgress?.evidence ?? [],
  );
  const [mastery, setMastery] = useState<Saved['mastery']>(savedProgress?.mastery ?? {});
  const [dueAt, setDueAt] = useState<Saved['dueAt']>(savedProgress?.dueAt ?? {});
  const [lapseFlags, setLapseFlags] = useState(savedProgress?.lapseFlags ?? 0);
  const [evidenceEpoch] = useState(savedProgress?.evidenceEpoch ?? 1);
  const [itemLapseFlags, setItemLapseFlags] = useState<Record<string, number>>(
    savedProgress?.itemLapseFlags ?? (savedProgress?.lapseFlags ? { 'fr-vs-1': savedProgress.lapseFlags } : {}),
  );
  const [itemEvidenceEpoch, setItemEvidenceEpoch] = useState<Record<string, number>>(
    savedProgress?.itemEvidenceEpoch ?? {},
  );
  const [itemLapseWarnings, setItemLapseWarnings] = useState<Record<string, string | null>>(
    savedProgress?.itemLapseWarnings ?? {},
  );
  const [itemPreviousPeaks, setItemPreviousPeaks] = useState<Record<string, 'proficient' | 'mastered' | null>>(
    savedProgress?.itemPreviousPeaks ?? {},
  );
  const [introducedAt, setIntroducedAt] = useState<Saved['introducedAt']>(() => {
    return resolveIntroducedAt(
      savedProgress?.introducedAt,
      FRENCH_UNIT1_ITEMS.map((item) => item.id),
      Date.now(),
      !!savedProgress,
    );
  });
  const [saveFailed, setSaveFailed] = useState(false);
  const [comboCount, setComboCount] = useState(0);

  // Animations with clean lifecycle management
  const entranceOpacity = useRef(new Animated.Value(1)).current;
  const entranceTranslateY = useRef(new Animated.Value(0)).current;
  const feedbackOpacity = useRef(new Animated.Value(1)).current;
  const feedbackTranslateY = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  const exercises = useMemo(() => buildFrenchUnit1Exercises(), []);

  // Clean up any in-flight audio when leaving the screen
  useEffect(() => {
    return () => {
      void stopAllAudio();
    };
  }, []);

  // Smooth entrance transition on phase or exercise transition
  useEffect(() => {
    entranceOpacity.setValue(reducedMotion ? 1 : 0);
    entranceTranslateY.setValue(reducedMotion ? 0 : 12);
    const animation = Animated.parallel([
      Animated.timing(entranceOpacity, {
        toValue: 1,
        duration: reducedMotion ? 0 : 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(entranceTranslateY, {
        toValue: 0,
        duration: reducedMotion ? 0 : 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [phase, exerciseIndex, entranceOpacity, entranceTranslateY, reducedMotion]);

  // Smooth feedback pop transition
  useEffect(() => {
    if (!feedback) {
      feedbackOpacity.setValue(0);
      feedbackTranslateY.setValue(reducedMotion ? 0 : 10);
      return;
    }
    feedbackOpacity.setValue(reducedMotion ? 1 : 0);
    feedbackTranslateY.setValue(reducedMotion ? 0 : 10);
    const animation = Animated.parallel([
      Animated.timing(feedbackOpacity, {
        toValue: 1,
        duration: reducedMotion ? 0 : 200,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(feedbackTranslateY, {
        toValue: 0,
        duration: reducedMotion ? 0 : 200,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [feedback, feedbackOpacity, feedbackTranslateY, reducedMotion]);

  // Smooth progress bar width transition
  useEffect(() => {
    const targetProgress =
      phase === 'complete'
        ? 1
        : phase === 'retrieval'
          ? verticalExerciseProgress(exerciseIndex, exercises.length, !!feedback)
          : phase === 'model'
            ? 0.15
            : 0.05;

    const anim = Animated.timing(progressAnim, {
      toValue: targetProgress,
      duration: reducedMotion ? 0 : 320,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    });
    anim.start();
    return () => anim.stop();
  }, [phase, exerciseIndex, feedback, exercises.length, progressAnim, reducedMotion]);

  const persist = async (
    nextPhase: Saved['phase'],
    nextEvidence = evidence,
    nextMastery = mastery,
    nextDueAt = dueAt,
    nextLapseFlags = lapseFlags,
    nextExerciseIndex = exerciseIndex,
    nextFeedback: { ok: boolean; expected: string } | null = feedback,
    nextIntroducedAt = introducedAt,
    nextSessionStatus: Saved['sessionStatus'] = 'active',
    nextItemLapseFlags = itemLapseFlags,
    nextItemEvidenceEpoch = itemEvidenceEpoch,
    nextItemLapseWarnings = itemLapseWarnings,
    nextItemPreviousPeaks = itemPreviousPeaks,
  ) => {
    const saved = await onSave({
      revision: 1,
      sessionId,
      phase: nextPhase,
      sessionStatus: nextPhase === 'complete' ? 'completed' : nextSessionStatus,
      exerciseIndex: normalizeRecoveredExerciseIndex(nextExerciseIndex, exercises.length),
      feedback: nextFeedback,
      completedItemIds: FRENCH_UNIT1_ITEMS.filter((item) =>
        nextEvidence.some((attempt) => attempt.itemId === item.id && attempt.correct),
      ).map((item) => item.id),
      mastery: nextMastery,
      dueAt: nextDueAt,
      evidenceEpoch,
      introducedAt: nextIntroducedAt,
      evidence: nextEvidence,
      lapseFlags: Math.max(nextLapseFlags, ...Object.values(nextItemLapseFlags), 0),
      itemLapseFlags: nextItemLapseFlags,
      itemEvidenceEpoch: nextItemEvidenceEpoch,
      itemLapseWarnings: nextItemLapseWarnings,
      itemPreviousPeaks: nextItemPreviousPeaks,
      updatedAt: Date.now(),
    });
    setSaveFailed(!saved);
    return saved;
  };

  const terminate = async () => {
    const saved = await persist(
      phase,
      evidence,
      mastery,
      dueAt,
      lapseFlags,
      exerciseIndex,
      feedback,
      introducedAt,
      'terminated',
    );
    if (saved) onExit();
  };

  const exitCompleted = async () => {
    const saved = await persist(
      'complete',
      evidence,
      mastery,
      dueAt,
      lapseFlags,
      exerciseIndex,
      null,
      introducedAt,
      'completed',
    );
    if (saved) onExit();
  };

  const instruction = (en: string, ar: string) => (instructionLang === 'ar' ? ar : en);

  const lessonHeader = (phaseLabel: string) => {
    const counterText =
      phase === 'retrieval' ? `${exerciseIndex + 1}/${exercises.length}` : phaseLabel;

    return (
      <View style={[styles.top, isRtl && styles.topRtl]}>
        <Pressable
          accessibilityLabel={instruction('Exit lesson', 'خروج من الدرس')}
          accessibilityRole="button"
          onPress={() => {
            void triggerHaptic('light');
            void terminate();
          }}
          style={styles.close}
        >
          <Text style={styles.closeText}>×</Text>
        </Pressable>
        <View style={styles.progressTrack}>
          <Animated.View
            style={[
              styles.progressFill,
              {
                width: progressAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>
        <Text style={styles.counter}>{counterText}</Text>
      </View>
    );
  };

  useEffect(() => {
    if (phase !== 'model') return;
    const next = introduceItemsAtModel(
      introducedAt,
      FRENCH_UNIT1_ITEMS.map((item) => item.id),
      Date.now(),
    );
    if (FRENCH_UNIT1_ITEMS.some((item) => introducedAt[item.id] !== next[item.id])) {
      setIntroducedAt(next);
      void persist('model', evidence, mastery, dueAt, lapseFlags, exerciseIndex, null, next);
    }
  }, [phase, introducedAt]);

  const exercise = exercises[exerciseIndex];

  const choices = (item: VerticalItem) => {
    if (exercise?.kind === 'scenario' && exercise.scenarioStep) {
      return [exercise.scenarioStep.correctResponse, ...exercise.scenarioStep.distractors].sort();
    }
    if (exercise?.kind === 'reading' || exercise?.kind === 'matching' || exercise?.kind === 'review') {
      return FRENCH_UNIT1_ITEMS.filter((candidate) => candidate.id !== item.id)
        .slice(0, 3)
        .concat(item)
        .sort((a, b) => (a.id < b.id ? -1 : 1))
        .map((candidate) => candidate.target);
    }
    return FRENCH_UNIT1_ITEMS.filter((candidate) => candidate.id !== item.id)
      .slice(0, 3)
      .concat(item)
      .sort((a, b) => (a.id < b.id ? -1 : 1))
      .map((candidate) => (instructionLang === 'ar' ? candidate.ar : candidate.en));
  };

  const submit = async () => {
    if (!exercise) return;
    const expected =
      exercise.kind === 'scramble'
        ? exercise.item.target
        : exercise.kind === 'writing'
          ? exercise.item.target
          : exercise.kind === 'scenario' && exercise.scenarioStep
            ? exercise.scenarioStep.correctResponse
            : exercise.kind === 'reading' || exercise.kind === 'matching' || exercise.kind === 'review'
              ? exercise.item.target
              : instructionLang === 'ar'
                ? exercise.item.ar
                : exercise.item.en;
    const response =
      exercise.kind === 'scramble'
        ? selectedTileIndices.map((idx) => exercise.tokens?.[idx] ?? '').join(' ')
        : exercise.kind === 'writing'
          ? answer
          : picked ?? '';
    const ok = normalize(response) === normalize(expected);

    const explanation =
      exercise.kind === 'scenario' && exercise.scenarioStep
        ? instruction(exercise.scenarioStep.explanationEn, exercise.scenarioStep.explanationAr)
        : instruction(exercise.item.explanationEn, exercise.item.explanationAr);

    setFeedback({ ok, expected, explanation });

    if (ok) {
      setComboCount((prev) => prev + 1);
    } else {
      setComboCount(0);
    }

    const modality =
      exercise.kind === 'listening'
        ? 'listening'
        : exercise.kind === 'writing' || exercise.kind === 'scramble'
          ? 'writing'
          : 'reading';
    const targetItemId = exercise.scenarioStep?.targetItemId ?? exercise.item.id;
    const targetObjectiveIds = exercise.scenarioStep?.objectiveIds ?? [
      `item:${exercise.item.id}`,
      `skill:${modality}`,
      'level:A1',
      'unit:fr-beginner-unit1',
    ];
    const now = Date.now();
    const event = createLearningEvent({
      sessionId,
      eventValidity: ok ? 'valid_correct' : 'valid_incorrect',
      languageId: 'fr',
      activityId: 'lesson',
      objectiveIds: targetObjectiveIds,
      result: ok ? 'correct' : 'incorrect',
      difficulty: 'A1',
      payload: {
        verticalSlice: true,
        itemId: targetItemId,
        modality,
        userResponse: response,
      },
      createdAt: now,
    });
    await recordLearningEvent(event);

    const isDuplicate = evidence.some((attempt) => attempt.eventId && attempt.eventId === event.id);
    const currentItemEpoch = itemEvidenceEpoch[targetItemId] ?? evidenceEpoch;
    const validity: MasteryEvidence['validity'] = ok ? 'valid_correct' : 'valid_incorrect';

    const nextEvidence: MasteryEvidence[] = isDuplicate
      ? evidence
      : [
          ...evidence,
          {
            eventId: event.id,
            itemId: targetItemId,
            modality,
            correct: ok,
            at: now,
            sessionId,
            evidenceEpoch: currentItemEpoch,
            validity,
          },
        ];

    const nextMastery = { ...mastery };
    const nextDueAt = { ...dueAt };
    let nextItemLapseFlags = { ...itemLapseFlags };
    let nextItemEvidenceEpoch = { ...itemEvidenceEpoch };
    let nextItemLapseWarnings = { ...itemLapseWarnings };
    let nextItemPreviousPeaks = { ...itemPreviousPeaks };

    // Invoke the authoritative Mastery Transition State Machine from src/mastery.ts
    const transition = evaluateItemMasteryTransition({
      itemId: targetItemId,
      currentMastery: mastery[targetItemId] ?? 'introduced',
      lapseWarningSessionId: itemLapseWarnings[targetItemId] ?? null,
      attemptValidity: validity,
      attemptSessionId: sessionId,
      attemptAt: now,
      introducedAt: introducedAt[targetItemId] ?? null,
      evidence: nextEvidence,
      evidenceEpoch: currentItemEpoch,
      previousPeak: itemPreviousPeaks[targetItemId] ?? null,
    });

    nextMastery[targetItemId] = transition.nextMastery;
    nextItemEvidenceEpoch[targetItemId] = transition.nextEvidenceEpoch;
    nextItemLapseWarnings[targetItemId] = transition.nextLapseWarningSessionId;
    nextItemPreviousPeaks[targetItemId] = transition.previousPeak ?? null;

    if (transition.confirmedLapse) {
      nextItemLapseFlags[targetItemId] = (nextItemLapseFlags[targetItemId] ?? 0) + 1;
    }
    if (transition.restored) {
      nextItemLapseFlags[targetItemId] = 0;
    }

    if (ok) {
      nextDueAt[targetItemId] = now + 24 * 60 * 60 * 1000;
    } else {
      nextDueAt[targetItemId] = now + 60 * 60 * 1000;
    }

    setEvidence(nextEvidence);
    setMastery(nextMastery);
    setDueAt(nextDueAt);
    setItemLapseFlags(nextItemLapseFlags);
    setItemEvidenceEpoch(nextItemEvidenceEpoch);
    setItemLapseWarnings(nextItemLapseWarnings);
    setItemPreviousPeaks(nextItemPreviousPeaks);

    await persist(
      'feedback',
      nextEvidence,
      nextMastery,
      nextDueAt,
      Math.max(lapseFlags, ...Object.values(nextItemLapseFlags), 0),
      exerciseIndex,
      {
        ok,
        expected,
      },
      introducedAt,
      'active',
      nextItemLapseFlags,
      nextItemEvidenceEpoch,
      nextItemLapseWarnings,
      nextItemPreviousPeaks,
    );
  };

  const continueExercise = () => {
    setFeedback(null);
    setAnswer('');
    setPicked(null);
    setSelectedTileIndices([]);
    if (exerciseIndex + 1 < exercises.length) {
      const nextIndex = exerciseIndex + 1;
      setExerciseIndex(nextIndex);
      void persist('retrieval', evidence, mastery, dueAt, lapseFlags, nextIndex, null);
    } else {
      setPhase('complete');
      void persist('complete', evidence, mastery, dueAt, lapseFlags, exerciseIndex, null);
    }
  };

  // Phase 1: Intro Experience
  if (phase === 'intro') {
    return (
      <View style={[styles.root, { backgroundColor: palette.background }, isRtl && styles.rtl]}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {lessonHeader(instruction('INTRO', 'مقدمة'))}
          <Animated.View
            style={[
              styles.phaseContent,
              {
                opacity: entranceOpacity,
                transform: [{ translateY: entranceTranslateY }],
              },
            ]}
          >
            <View style={styles.introBadge}>
              <Text style={styles.introBadgeText}>
                {instruction('✦ UNIT 1 · BEGINNER FOUNDATION', '✦ الوحدة 1 · أساسيات المبتدئين')}
              </Text>
            </View>
            <Text style={styles.chapter}>
              {instruction('FRENCH BEGINNER · UNIT 1', 'الفرنسية للمبتدئين · الوحدة 1')}
            </Text>
            <Text style={styles.title}>
              {instruction('Salutations & Courtoisie', 'التحيات والمجاملة')}
            </Text>
            <Text style={[styles.subtitle, rtl.textStyle]}>
              {instruction(
                'Essential everyday greetings and polite courtesies',
                'عبارات التحية والمجاملة الأساسية للحياة اليومية',
              )}
            </Text>

            {/* In-Lesson Question Companion Mascot or Adult Executive Banner */}
            {learnerMode === 'adult_pro' ? (
              <View style={styles.adultExecutiveBanner}>
                <View style={styles.adultTagPill}>
                  <Text style={styles.adultTagText}>ORRALI EXECUTIVE • FRENCH A1</Text>
                </View>
                <Text style={[styles.adultBannerTitle, rtl.textStyle]}>
                  {instruction('Executive Salutations & Courtoisie', 'التحيات واللياقة التنفيذية')}
                </Text>
                <Text style={[styles.adultBannerSub, rtl.textStyle]}>
                  {instruction(
                    'Concise, high-impact Parisian greeting registers for professional, travel, and social contexts.',
                    'أساليب تحية باريسية موجزة وعالية الأثر للسياقات المهنية والسياحية والاجتماعية.',
                  )}
                </Text>
              </View>
            ) : (
              <QuestionCompanion
                courseCode="fr"
                exerciseKind="intro"
                state="waiting"
                characterIndex={0}
                lessonInteraction
                preferredMascotId={activeMascotId}
                reducedMotion={reducedMotion}
                onPress={() =>
                  void playPhraseAudio(
                    {
                      id: FRENCH_UNIT1_ITEMS[0].id,
                      target: FRENCH_UNIT1_ITEMS[0].target,
                      en: FRENCH_UNIT1_ITEMS[0].en,
                    } as any,
                    'fr',
                    undefined,
                    false,
                  )
                }
              />
            )}

            {/* Unit Overview Summary Card */}
            <View style={styles.introCard}>
              <Text style={styles.introCardHeader}>
                {instruction('What you will learn', 'ما ستتعلمه في هذا الدرس')}
              </Text>
              <View style={styles.overviewPillRow}>
                <View style={styles.overviewPill}>
                  <Text style={styles.overviewPillIcon}>💬</Text>
                  <Text style={styles.overviewPillText}>
                    {instruction('6 Core Phrases', '6 عبارات أساسية')}
                  </Text>
                </View>
                <View style={styles.overviewPill}>
                  <Text style={styles.overviewPillIcon}>🎯</Text>
                  <Text style={styles.overviewPillText}>
                    {instruction('18 Active Drills', '18 تمرينًا تطبيقيًا')}
                  </Text>
                </View>
                <View style={styles.overviewPill}>
                  <Text style={styles.overviewPillIcon}>🎧</Text>
                  <Text style={styles.overviewPillText}>
                    {instruction('Spoken Cadence', 'نطق صوتي أصيل')}
                  </Text>
                </View>
              </View>
              <Text style={[styles.body, rtl.textStyle]}>
                {instruction(
                  'Learn six everyday greetings and courtesy phrases used across Paris and Montréal with acoustic cadence and accurate pronunciation.',
                  'تعلم ست عبارات يومية للتحية والمجاملة المستخدمة في المحادثات الفرنسية اليومية مع نطق صوتي دقيق وأصيل.',
                )}
              </Text>
            </View>

            {saveFailed && (
              <Text style={styles.incorrect}>
                {instruction(
                  'Progress could not be saved. Please retry.',
                  'تعذر حفظ التقدم. يرجى إعادة المحاولة.',
                )}
              </Text>
            )}

            <View style={styles.bottom}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={instruction('Start lesson', 'ابدأ الدرس')}
                style={styles.primary}
                onPress={() => {
                  void triggerHaptic('light');
                  setPhase('model');
                  void persist('model');
                }}
              >
                <Text style={styles.primaryText}>
                  {instruction('Start Lesson ›', 'ابدأ الدرس ›')}
                </Text>
              </Pressable>
              <Text style={styles.encouragement}>
                {instruction('ONE STEP CLOSER TO A NEW WORLD', 'خطوة أقرب إلى عالم جديد')}
              </Text>
            </View>
          </Animated.View>
        </ScrollView>
      </View>
    );
  }

  // Phase 2: Model / Listen & Repeat Experience
  if (phase === 'model') {
    return (
      <View style={[styles.root, { backgroundColor: palette.background }, isRtl && styles.rtl]}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {lessonHeader(instruction('MODEL', 'عرض'))}
          <Animated.View
            style={{
              opacity: entranceOpacity,
              transform: [{ translateY: entranceTranslateY }],
            }}
          >
            <View style={styles.introBadge}>
              <Text style={styles.introBadgeText}>
                {instruction('✦ STEP 1 · IMMERSION', '✦ الخطوة 1 · معايشة واستماع')}
              </Text>
            </View>
            <Text style={styles.chapter}>{instruction('MODEL', 'عرض')}</Text>
            <Text style={styles.title}>{instruction('Listen & repeat', 'استمع وكرر')}</Text>
            <Text style={[styles.subtitle, rtl.textStyle]}>
              {instruction(
                'Listen to the native French rhythm, then practice both normal and slow pronunciation.',
                'استمع إلى النبرة الفرنسية الطبيعية، ثم تدرب بالنطق العادي والبطيء.',
              )}
            </Text>

            {/* Presenter Question Companion Mascot */}
            <QuestionCompanion
              courseCode="fr"
              exerciseKind="listen"
              state="waiting"
              characterIndex={1}
              lessonInteraction
              preferredMascotId={activeMascotId}
              reducedMotion={reducedMotion}
              onPress={() =>
                void playPhraseAudio(
                  {
                    id: FRENCH_UNIT1_ITEMS[0].id,
                    target: FRENCH_UNIT1_ITEMS[0].target,
                    en: FRENCH_UNIT1_ITEMS[0].en,
                  } as any,
                  'fr',
                  undefined,
                  false,
                )
              }
            />

            {FRENCH_UNIT1_ITEMS.map((item, idx) => {
              const badge = getVisualBadge(item.visualRef);
              return (
                <View key={item.id} style={styles.modelCard}>
                  <View style={styles.cardHeader}>
                    <View style={styles.itemNumberBadge}>
                      <Text style={styles.itemNumberText}>0{idx + 1}</Text>
                    </View>
                    <Text style={styles.frenchLabel}>FRANÇAIS</Text>
                  </View>

                  <FrenchUnit1InstructionVisual
                    visualRef={item.visualRef as FrenchUnit1VisualRef}
                    learnerMode={learnerMode}
                    label={instruction(badge.labelEn, badge.labelAr)}
                  />

                  <Text style={styles.targetPhrase}>{item.target}</Text>
                  <Text style={[styles.targetMeaning, rtl.textStyle]}>
                    {instruction(item.en, item.ar)}
                  </Text>
                  <Text style={[styles.body, rtl.textStyle]}>
                    {instruction(item.explanationEn, item.explanationAr)}
                  </Text>
                  <Text style={[styles.targetMeaning, rtl.textStyle]}>
                    {instruction(`Pronunciation guide: ${item.pronunciation}`, `إرشاد النطق: ${item.pronunciation}`)}
                  </Text>

                  <View style={styles.audioRow}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={instruction(
                        `Play normal audio for ${item.target}`,
                        `تشغيل الصوت الطبيعي لـ ${item.target}`,
                      )}
                      style={styles.playButton}
                      onPress={() => {
                        void triggerHaptic('light');
                        void playPhraseAudio(
                          { id: item.id, target: item.target, en: item.en } as any,
                          'fr',
                          undefined,
                          false,
                        );
                      }}
                    >
                      <Text style={styles.playIcon}>▶</Text>
                      <Text style={styles.playText}>{instruction('Normal', 'طبيعي')}</Text>
                    </Pressable>

                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={instruction(
                        `Play slow audio for ${item.target}`,
                        `تشغيل الصوت البطيء لـ ${item.target}`,
                      )}
                      style={styles.turtleButton}
                      onPress={() => {
                        void triggerHaptic('light');
                        void playPhraseAudio(
                          { id: item.id, target: item.target, en: item.en } as any,
                          'fr',
                          undefined,
                          true,
                        );
                      }}
                    >
                      <Text style={styles.turtleIcon}>🐢</Text>
                      <Text style={styles.turtleText}>{instruction('Slow', 'بطيء')}</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}

            <View style={styles.modelCard}>
              <Text style={styles.chapter}>
                {instruction(
                  learnerMode === 'kid' ? 'Notice & Spot' : 'Guided noticing',
                  learnerMode === 'kid' ? 'لاحظ واكتشف' : 'ملاحظة موجهة',
                )}
              </Text>
              {FRENCH_UNIT1_NOTICING.map((note) => (
                <Text key={note.id} style={[styles.body, rtl.textStyle]}>
                  {instruction(note.en, note.ar)}
                </Text>
              ))}
            </View>

            <View style={styles.modelCard}>
              <View style={styles.dialogueHeaderRow}>
                <Text style={styles.chapter}>
                  {instruction(
                    learnerMode === 'kid' ? 'Tiny conversation' : 'Short exchange',
                    learnerMode === 'kid' ? 'محادثة صغيرة' : 'تبادل قصير',
                  )}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={instruction('Play full dialogue', 'تشغيل المحادثة كاملة')}
                  style={styles.playAllButton}
                  onPress={async () => {
                    void triggerHaptic('light');
                    for (const turn of FRENCH_UNIT1_DIALOGUE) {
                      await playPhraseAudio({ id: 'dlg', target: turn.fr, en: turn.en } as any, 'fr');
                      await new Promise((resolve) => setTimeout(resolve, 600));
                    }
                  }}
                >
                  <Text style={styles.playAllIcon}>▶▶</Text>
                  <Text style={styles.playAllText}>
                    {instruction('Play Dialogue', 'تشغيل المحادثة')}
                  </Text>
                </Pressable>
              </View>

              {FRENCH_UNIT1_DIALOGUE.map((turn, index) => (
                <View key={`${turn.speaker}-${index}`} style={styles.dialogueTurnRow}>
                  <View style={styles.dialogueSpeakerBadge}>
                    <Text style={styles.dialogueSpeakerText}>{turn.speaker}</Text>
                  </View>
                  <View style={styles.dialogueBubble}>
                    <Text style={styles.dialogueFr}>{turn.fr}</Text>
                    <Text style={[styles.dialogueTranslation, rtl.textStyle]}>
                      {instruction(turn.en, turn.ar)}
                    </Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Play ${turn.fr}`}
                    style={styles.dialoguePlayBtn}
                    onPress={() => {
                      void triggerHaptic('light');
                      void playPhraseAudio(
                        { id: `dlg-${index}`, target: turn.fr, en: turn.en } as any,
                        'fr',
                      );
                    }}
                  >
                    <Text style={styles.dialoguePlayIcon}>▶</Text>
                  </Pressable>
                </View>
              ))}
              <Text style={[styles.body, rtl.textStyle]}>
                {instruction(
                  'Tap ▶ to hear each speaker, or play the complete conversation above.',
                  'اضغط ▶ للاستماع لكل متحدث، أو شغّل المحادثة كاملة بالأعلى.',
                )}
              </Text>
            </View>

            {/* Café Target Vocabulary Context Card */}
            <View style={styles.modelCard}>
              <View style={styles.cardHeader}>
                <View style={styles.itemNumberBadge}>
                  <Text style={styles.itemNumberText}>★</Text>
                </View>
                <Text style={styles.frenchLabel}>VOCABULAIRE DU CAFÉ</Text>
              </View>

              <FrenchUnit1InstructionVisual
                visualRef={FRENCH_UNIT1_CAFE_VOCABULARY.visualRef as FrenchUnit1VisualRef}
                learnerMode={learnerMode}
                label={instruction('A coffee at the counter', 'قهوة عند المنصة')}
              />

              <Text style={styles.targetPhrase}>{FRENCH_UNIT1_CAFE_VOCABULARY.target}</Text>
              <Text style={[styles.targetMeaning, rtl.textStyle]}>
                {instruction(FRENCH_UNIT1_CAFE_VOCABULARY.en, FRENCH_UNIT1_CAFE_VOCABULARY.ar)}
              </Text>
              <Text style={[styles.body, rtl.textStyle]}>
                {instruction(
                  FRENCH_UNIT1_CAFE_VOCABULARY.explanationEn,
                  FRENCH_UNIT1_CAFE_VOCABULARY.explanationAr,
                )}
              </Text>
              <Text style={[styles.targetMeaning, rtl.textStyle]}>
                {instruction(
                  `Pronunciation guide: ${FRENCH_UNIT1_CAFE_VOCABULARY.pronunciation}`,
                  `إرشاد النطق: ${FRENCH_UNIT1_CAFE_VOCABULARY.pronunciation}`,
                )}
              </Text>

              <View style={styles.audioRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={instruction('Play audio for Un café', 'تشغيل الصوت لـ Un café')}
                  style={styles.playButton}
                  onPress={() => {
                    void triggerHaptic('light');
                    void playPhraseAudio(
                      {
                        id: FRENCH_UNIT1_CAFE_VOCABULARY.id,
                        target: FRENCH_UNIT1_CAFE_VOCABULARY.target,
                        en: FRENCH_UNIT1_CAFE_VOCABULARY.en,
                      } as any,
                      'fr',
                      undefined,
                      false,
                    );
                  }}
                >
                  <Text style={styles.playIcon}>▶</Text>
                  <Text style={styles.playText}>{instruction('Listen', 'استمع')}</Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.modelCard}>
              <Text style={styles.chapter}>
                {instruction('Café scenario', 'سيناريو المقهى')}
              </Text>
              <Text style={[styles.body, rtl.textStyle]}>
                {instruction(FRENCH_UNIT1_SCENARIO.en, FRENCH_UNIT1_SCENARIO.ar)}
              </Text>
              {FRENCH_UNIT1_SCENARIO.prompts.map((prompt) => (
                <Text key={prompt.fr} style={[styles.targetMeaning, rtl.textStyle]}>
                  {prompt.fr} — {instruction(prompt.en, prompt.ar)}
                </Text>
              ))}
              <Text style={[styles.body, rtl.textStyle]}>
                {instruction(
                  learnerMode === 'adult_pro'
                    ? 'Adult mode: keep the exchange concise and practical.'
                    : learnerMode === 'kid'
                      ? 'Child mode: imagine the café and act out the three short turns.'
                      : 'Use the three phrases in order and adapt them naturally.',
                  learnerMode === 'adult_pro'
                    ? 'وضع الكبار: اجعل التبادل مختصرًا وعمليًا.'
                    : learnerMode === 'kid'
                      ? 'وضع الطفل: تخيّل المقهى وقم بأداء الأدوار الثلاثة القصيرة.'
                      : 'استخدم العبارات الثلاث بالترتيب وخذها بصورة طبيعية.',
                )}
              </Text>
            </View>

            {learnerMode === 'adult_pro' && (
              <View style={styles.adultRegisterCard}>
                <Text style={styles.adultRegisterHeader}>
                  {instruction('Linguistic Register & Formality Note', 'ملاحظة المستوى اللغوي والرسمية')}
                </Text>
                <Text style={[styles.body, rtl.textStyle]}>
                  {instruction(
                    '«Vous» is the safe, respectful polite form to use with strangers, service staff, and in formal situations. «Tu» is naturally used with friends, family, and peers once an informal relationship is established.',
                    'تُعد «vous» الصيغة المهذبة والآمنة للاستخدام مع الغرباء وموظفي الخدمة وفي المواقف الرسمية. أما «tu» فتُستخدم بصورة طبيعية مع الأصدقاء والعائلة والزملاء عند وجود علاقة غير رسمية معتادة.',
                  )}
                </Text>
              </View>
            )}

            <View style={styles.bottom}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={instruction(
                  'Start retrieval exercises',
                  'ابدأ تمارين الاسترجاع',
                )}
                style={styles.primary}
                onPress={() => {
                  void triggerHaptic('light');
                  setPhase('retrieval');
                  void persist('retrieval');
                }}
              >
                <Text style={styles.primaryText}>
                  {instruction('Start Retrieval Drills ›', 'ابدأ تمارين الاسترجاع ›')}
                </Text>
              </Pressable>
              <Text style={styles.encouragement}>
                {instruction('ONE STEP CLOSER TO A NEW WORLD', 'خطوة أقرب إلى عالم جديد')}
              </Text>
            </View>
          </Animated.View>
        </ScrollView>
      </View>
    );
  }

  // Phase 6: Completion Experience
  if (phase === 'complete') {
    return (
      <View style={[styles.root, { backgroundColor: palette.background }, isRtl && styles.rtl]}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {lessonHeader(instruction('COMPLETE', 'اكتمل'))}
          <Animated.View
            style={[
              styles.victoryCard,
              {
                opacity: entranceOpacity,
                transform: [{ translateY: entranceTranslateY }],
              },
            ]}
          >
            {/* Celebratory Companion Mascot OR Adult Executive Debrief */}
            {learnerMode === 'adult_pro' ? (
              <View style={styles.adultExecutiveBanner}>
                <View style={styles.adultTagPill}>
                  <Text style={styles.adultTagText}>ORRALI EXECUTIVE • FOUNDATION VALIDATED</Text>
                </View>
                <Text style={[styles.adultBannerTitle, rtl.textStyle]}>
                  {instruction('Salutations & Courtoisie Completed', 'اكتمل درس التحيات واللياقة')}
                </Text>
                <Text style={[styles.adultBannerSub, rtl.textStyle]}>
                  {instruction(
                    'You have verified spoken recognition, polite requesting registers, and conversational greetings.',
                    'لقد أتممت التحقق من التعرف الصوتي، وأساليب الطلب المهذب، والتحيات الحوارية.',
                  )}
                </Text>
              </View>
            ) : (
              <QuestionCompanion
                courseCode="fr"
                exerciseKind="intro"
                state="correct"
                characterIndex={0}
                comboCount={5}
                lessonInteraction
                preferredMascotId={activeMascotId}
                reducedMotion={reducedMotion}
              />
            )}

            <Text style={styles.victoryTrophy}>🏆</Text>
            <Text style={styles.victoryEyebrow}>
              {instruction('UNIT 1 MASTERED · FRENCH A1', 'تم إتقان الوحدة 1 · الفرنسية A1')}
            </Text>
            <Text style={styles.victoryTitle}>
              {instruction('Lesson Complete!', 'اكتمل الدرس بنجاح!')}
            </Text>
            <Text style={[styles.victorySub, rtl.textStyle]}>
              {instruction(
                'Félicitations! You conquered Salutations & Courtoisie with spoken cadence and accuracy.',
                'تهانينا! لقد أتقنت درس التحيات والمجاملة بنطق سليم وثقة عالية.',
              )}
            </Text>

            {/* Verifiable, Truthful 3-Metric Grid */}
            <View style={styles.metricGrid}>
              <View style={styles.metricCard}>
                <Text style={styles.metricValue}>{exercises.length}</Text>
                <Text style={styles.metricLabel}>{instruction('DRILLS DONE', 'تمارين مكتملة')}</Text>
              </View>
              <View style={styles.metricCard}>
                <Text style={styles.metricValue}>{FRENCH_UNIT1_ITEMS.length}</Text>
                <Text style={styles.metricLabel}>{instruction('PHRASES', 'عبارات أساسية')}</Text>
              </View>
              <View style={styles.metricCard}>
                <Text style={styles.metricValue}>100%</Text>
                <Text style={styles.metricLabel}>{instruction('COMPLETION', 'نسبة الإنجاز')}</Text>
              </View>
            </View>

            {/* Streak & Habit Advancement Banner */}
            <View style={styles.streakBanner}>
              <Text style={styles.streakBannerIcon}>🔥</Text>
              <View style={styles.bannerTextCol}>
                <Text style={styles.streakBannerTitle}>
                  {instruction('Daily Habit Active!', 'عادة التعلم اليومية نشطة!')}
                </Text>
                <Text style={[styles.streakBannerSub, rtl.textStyle]}>
                  {instruction(
                    'Your French learning habit loop is locked in today.',
                    'تم تثبيت عادة التعلم الفرنسية بنجاح لهذا اليوم.',
                  )}
                </Text>
              </View>
            </View>

            {/* Spaced Repetition Forecast Card */}
            <View style={styles.fsrsCard}>
              <Text style={styles.fsrsIcon}>🧠</Text>
              <View style={styles.bannerTextCol}>
                <Text style={styles.fsrsTitle}>
                  {instruction('Spaced Review Scheduled', 'المراجعة التكرارية مجدولة')}
                </Text>
                <Text style={[styles.fsrsSub, rtl.textStyle]}>
                  {instruction(
                    'All 6 phrases are queued into optimal memory intervals for long-term recall.',
                    'تمت جدولة جميع العبارات الست في فترات التكرار الذكية لترسيخها في الذاكرة.',
                  )}
                </Text>
              </View>
            </View>

            <Text style={[styles.saveStatusText, rtl.textStyle]}>
              {saveFailed
                ? instruction(
                    'Progress could not be saved locally. Retry before exiting.',
                    'تعذر حفظ التقدم محليًا. أعد المحاولة قبل الخروج.',
                  )
                : instruction('Progress is saved locally.', 'تم حفظ التقدم محليًا.')}
            </Text>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={instruction('Finish and return home', 'إنهاء والعودة للرئيسية')}
              style={styles.victoryCta}
              onPress={() => {
                void triggerHaptic('success');
                void exitCompleted();
              }}
            >
              <Text style={styles.victoryCtaText}>
                {instruction('Finish & Return Home ›', 'إنهاء والعودة للرئيسية ›')}
              </Text>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </View>
    );
  }

  if (!exercise) return null;

  // Phase 3 & 4: Retrieval / Exercises Experience
  const modalityLabel =
    exercise.kind === 'listening'
      ? instruction('🎧 LISTENING DRILL', '🎧 تمرين الاستماع والفهم')
      : exercise.kind === 'reading'
        ? instruction('📖 READING DRILL', '📖 تمرين القراءة والتمييز')
        : exercise.kind === 'writing'
          ? instruction('✍️ WRITING DRILL', '✍️ تمرين الكتابة والإنتاج')
          : exercise.kind === 'matching'
            ? instruction('↔ MATCHING DRILL', '↔ تمرين المطابقة')
            : exercise.kind === 'scramble'
              ? instruction('🧩 PHRASE CONSTRUCTION', '🧩 بناء العبارة')
              : exercise.kind === 'scenario'
                ? instruction('☕ REAL-WORLD SCENARIO', '☕ سيناريو واقعي')
                : instruction('🔁 UNIT REVIEW', '🔁 مراجعة الوحدة');

  const prompt =
    exercise.kind === 'listening'
      ? instruction('Listen carefully, then select the meaning.', 'استمع جيدًا، ثم اختر المعنى.')
      : exercise.kind === 'reading'
        ? instruction('Choose the French phrase for:', 'اختر العبارة الفرنسية المناسبة لـ:')
        : exercise.kind === 'matching'
          ? instruction('Match the French phrase to its meaning:', 'طابق العبارة الفرنسية مع معناها:')
          : exercise.kind === 'scramble'
            ? instruction('Construct the French phrase for:', 'كوّن العبارة الفرنسية لـ:')
            : exercise.kind === 'scenario'
              ? instruction('Choose the most useful response for the café:', 'اختر الرد الأنسب للموقف في المقهى:')
              : exercise.kind === 'review'
                ? instruction('Review: choose the French phrase for:', 'مراجعة: اختر العبارة الفرنسية لـ:')
                : instruction('Type the French phrase for:', 'اكتب العبارة الفرنسية لـ:');

  const canSubmit =
    exercise.kind === 'scramble'
      ? selectedTileIndices.length === (exercise.tokens?.length ?? 0) && selectedTileIndices.length > 0
      : exercise.kind === 'writing'
        ? answer.trim().length > 0
        : !!picked;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.root, { backgroundColor: palette.background }, isRtl && styles.rtl]}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {lessonHeader(instruction('RETRIEVAL', 'استرجاع'))}

        <Animated.View
          style={{
            opacity: entranceOpacity,
            transform: [{ translateY: entranceTranslateY }],
          }}
        >
          {/* Visual Question Companion OR Adult Executive Banner */}
          {learnerMode === 'adult_pro' ? (
            <View style={styles.adultExecutiveBanner}>
              <View style={styles.adultTagPill}>
                <Text style={styles.adultTagText}>ORRALI EXECUTIVE • FRENCH A1</Text>
              </View>
              <Text style={[styles.adultBannerTitle, rtl.textStyle]}>
                {instruction('Salutations & Courtoisie', 'التحيات واللياقة')}
              </Text>
              <Text style={[styles.adultBannerSub, rtl.textStyle]}>
                {instruction(
                  'Authentic Parisian communication for travel, social respect, and professional courtesy.',
                  'تواصل باريسي أصيل للسفر والاحترام الاجتماعي واللياقة المهنية.',
                )}
              </Text>
            </View>
          ) : (
            <QuestionCompanion
              courseCode="fr"
              exerciseKind={toCompanionExerciseKind(exercise.kind)}
              state={feedback ? (feedback.ok ? 'correct' : 'incorrect') : 'waiting'}
              characterIndex={exerciseIndex}
              comboCount={comboCount}
              lessonInteraction
              preferredMascotId={activeMascotId}
              reducedMotion={reducedMotion}
              onPress={() =>
                void playPhraseAudio(
                  {
                    id: exercise.item.id,
                    target: exercise.item.target,
                    en: exercise.item.en,
                  } as any,
                  'fr',
                  undefined,
                  false,
                )
              }
            />
          )}

          {/* Drill Modality Badge */}
          <View style={styles.modalityBadge}>
            <Text style={styles.modalityBadgeText}>{modalityLabel}</Text>
          </View>

          {/* Contextual Visual Instructional Scene */}
          {exercise.kind !== 'scenario' && (
            <View style={styles.retrievalVisualContainer}>
              <FrenchUnit1InstructionVisual
                visualRef={exercise.item.visualRef as FrenchUnit1VisualRef}
                learnerMode={learnerMode}
                label={instruction(
                  getVisualBadge(exercise.item.visualRef).labelEn,
                  getVisualBadge(exercise.item.visualRef).labelAr,
                )}
              />
            </View>
          )}

          <Text style={[styles.prompt, rtl.textStyle]}>{prompt}</Text>

          {/* Contextual Café Scenario Card */}
          {exercise.kind === 'scenario' && exercise.scenarioStep && (
            <View style={styles.scenarioCard}>
              <View style={styles.scenarioHeaderRow}>
                <Text style={styles.scenarioLocationTag}>☕ CAFÉ DE FLORE • PARIS</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={instruction('Listen to server', 'استمع إلى النادل')}
                  style={styles.scenarioAudioBtn}
                  onPress={() => {
                    void triggerHaptic('light');
                    void playPhraseAudio(
                      {
                        id: exercise.scenarioStep?.id,
                        target: exercise.scenarioStep?.speechFr ?? '',
                        en: exercise.scenarioStep?.speechEn,
                      } as any,
                      'fr',
                    );
                  }}
                >
                  <Text style={styles.scenarioAudioIcon}>▶ 🎧</Text>
                </Pressable>
              </View>

              <Text style={[styles.scenarioContext, rtl.textStyle]}>
                {instruction(exercise.scenarioStep.contextEn, exercise.scenarioStep.contextAr)}
              </Text>

              <View style={styles.speechBubble}>
                <Text style={styles.speechSpeaker}>{exercise.scenarioStep.speaker}</Text>
                <Text style={styles.speechFr}>« {exercise.scenarioStep.speechFr} »</Text>
                <Text style={[styles.speechTranslation, rtl.textStyle]}>
                  {instruction(exercise.scenarioStep.speechEn, exercise.scenarioStep.speechAr)}
                </Text>
              </View>
            </View>
          )}

          {/* Prominent Question Cue for Reading and Writing */}
          {exercise.kind !== 'listening' && exercise.kind !== 'scramble' && exercise.kind !== 'scenario' && (
            <Text style={[styles.meaning, rtl.textStyle]}>
              {instructionLang === 'ar' ? exercise.item.ar : exercise.item.en}
            </Text>
          )}
          {exercise.kind === 'scramble' && (
            <Text style={[styles.meaning, rtl.textStyle]}>
              {instruction(exercise.item.en, exercise.item.ar)}
            </Text>
          )}

          {/* Dedicated Audio Card for Listening Exercises */}
          {exercise.kind === 'listening' && (
            <View style={styles.listenAudioCard}>
              <View style={styles.soundCardTop}>
                <View style={styles.soundIconCircle}>
                  <Text style={styles.soundIconGlyph}>🎧</Text>
                </View>
                <View style={styles.soundCardTextCol}>
                  <Text style={styles.soundCardTitle}>
                    {instruction('Tap to listen', 'اضغط للاستماع')}
                  </Text>
                  <Text style={[styles.soundCardSub, rtl.textStyle]}>
                    {instruction('Parisian French pronunciation', 'النطق الفرنسي الباريسي')}
                  </Text>
                </View>
              </View>

              <View style={styles.audioRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={instruction('Play normal speed', 'تشغيل بالسرعة الطبيعية')}
                  style={styles.playButton}
                  onPress={() => {
                    void triggerHaptic('light');
                    void playPhraseAudio(
                      {
                        id: exercise.item.id,
                        target: exercise.item.target,
                        en: exercise.item.en,
                      } as any,
                      'fr',
                      undefined,
                      false,
                    );
                  }}
                >
                  <Text style={styles.playIcon}>▶</Text>
                  <Text style={styles.playText}>{instruction('Normal', 'طبيعي')}</Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={instruction('Play slow speed', 'تشغيل بسرعة بطيئة')}
                  style={styles.turtleButton}
                  onPress={() => {
                    void triggerHaptic('light');
                    void playPhraseAudio(
                      {
                        id: exercise.item.id,
                        target: exercise.item.target,
                        en: exercise.item.en,
                      } as any,
                      'fr',
                      undefined,
                      true,
                    );
                  }}
                >
                  <Text style={styles.turtleIcon}>🐢</Text>
                  <Text style={styles.turtleText}>{instruction('Slow', 'بطيء')}</Text>
                </Pressable>
              </View>
            </View>
          )}

          {/* Interactive Word Tiles Scramble */}
          {exercise.kind === 'scramble' ? (
            <View style={styles.scrambleContainer}>
              <View style={styles.scrambleSlotArea}>
                {selectedTileIndices.length === 0 ? (
                  <Text style={[styles.scramblePlaceholder, rtl.textStyle]}>
                    {instruction(
                      'Tap word tiles below to construct the phrase…',
                      'اضغط على الكلمات أدناه لتكوين العبارة…',
                    )}
                  </Text>
                ) : (
                  <View style={styles.scrambleSlotRow}>
                    {selectedTileIndices.map((tokenIdx, slotPos) => {
                      const tokenText = exercise.tokens?.[tokenIdx] ?? '';
                      return (
                        <Pressable
                          key={`slot-${slotPos}`}
                          disabled={!!feedback}
                          accessibilityRole="button"
                          accessibilityLabel={`Remove ${tokenText}`}
                          style={styles.scrambleSelectedTile}
                          onPress={() => {
                            void triggerHaptic('selection');
                            setSelectedTileIndices((prev) => prev.filter((_, i) => i !== slotPos));
                          }}
                        >
                          <Text style={styles.scrambleSelectedTileText}>{tokenText}</Text>
                          {!feedback && <Text style={styles.scrambleTileRemoveIcon}>✕</Text>}
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              </View>

              {selectedTileIndices.length > 0 && !feedback && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={instruction('Clear word tiles', 'مسح الكلمات')}
                  style={styles.scrambleResetButton}
                  onPress={() => {
                    void triggerHaptic('light');
                    setSelectedTileIndices([]);
                  }}
                >
                  <Text style={styles.scrambleResetText}>
                    {instruction('↺ Clear', '↺ إعادة تعيين')}
                  </Text>
                </Pressable>
              )}

              <View style={styles.scrambleBank}>
                {exercise.tokens?.map((token, tokenIdx) => {
                  const isUsed = selectedTileIndices.includes(tokenIdx);
                  return (
                    <Pressable
                      key={`bank-${tokenIdx}`}
                      disabled={isUsed || !!feedback}
                      accessibilityRole="button"
                      accessibilityLabel={`Select word ${token}`}
                      style={[styles.scrambleBankTile, isUsed && styles.scrambleBankTileUsed]}
                      onPress={() => {
                        void triggerHaptic('selection');
                        setSelectedTileIndices((prev) => [...prev, tokenIdx]);
                      }}
                    >
                      <Text
                        style={[
                          styles.scrambleBankTileText,
                          isUsed && styles.scrambleBankTileTextUsed,
                        ]}
                      >
                        {token}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : exercise.kind === 'writing' ? (
            /* Active Production: Text Input with French Quick Accents */
            <View style={styles.writingContainer}>
              <TextInput
                value={answer}
                onChangeText={setAnswer}
                placeholder={instruction('Type French phrase here...', 'اكتب العبارة الفرنسية هنا...')}
                placeholderTextColor={palette.textSecondary}
                style={[styles.input, styles.ltrText]}
                autoCapitalize="sentences"
                autoCorrect={false}
                editable={!feedback}
              />

              {/* Quick Accent Toolbar for French Orthography */}
              {!feedback && (
                <View style={styles.accentBar}>
                  {FRENCH_ACCENT_KEYS.map((char) => (
                    <Pressable
                      key={char}
                      accessibilityRole="button"
                      accessibilityLabel={`Insert ${char}`}
                      style={styles.accentKey}
                      onPress={() => {
                        void triggerHaptic('selection');
                        setAnswer((prev) => prev + char);
                      }}
                    >
                      <Text style={styles.accentKeyText}>{char}</Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
          ) : (
            /* Multiple Choice Selection with ORRALI Option Styling */
            <View style={styles.optionsContainer}>
              {choices(exercise.item).map((choice, i) => {
                const isSelected = picked === choice;
                const isCorrectOption = feedback && choice === feedback.expected;
                const isWrongSelection = feedback && isSelected && !feedback.ok;

                return (
                  <Pressable
                    key={choice}
                    disabled={!!feedback}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    style={[
                      styles.option,
                      isSelected && styles.optionPicked,
                      isCorrectOption && styles.optionCorrect,
                      isWrongSelection && styles.optionWrong,
                    ]}
                    onPress={() => {
                      void triggerHaptic('selection');
                      setPicked(choice);
                    }}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        (exercise.kind === 'reading'
                          || exercise.kind === 'matching'
                          || exercise.kind === 'scenario'
                          || exercise.kind === 'review') && styles.ltrText,
                        isSelected && styles.optionTextPicked,
                      ]}
                    >
                      {choice}
                    </Text>
                    <View
                      style={[
                        styles.optionBadge,
                        isSelected && styles.optionBadgePicked,
                        isCorrectOption && styles.optionBadgeCorrect,
                        isWrongSelection && styles.optionBadgeWrong,
                      ]}
                    >
                      <Text
                        style={[
                          styles.optionLetter,
                          (isSelected || isCorrectOption || isWrongSelection) &&
                            styles.optionLetterActive,
                        ]}
                      >
                        {String.fromCharCode(65 + i)}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}

          {/* Phase 5: Feedback Presentation */}
          {feedback ? (
            <Animated.View
              style={[
                styles.feedbackBox,
                feedback.ok ? styles.feedbackGood : styles.feedbackBad,
                {
                  opacity: feedbackOpacity,
                  transform: [{ translateY: feedbackTranslateY }],
                },
              ]}
            >
              <View style={styles.feedbackHeaderRow}>
                <Text style={[styles.feedbackIcon, { color: feedback.ok ? palette.success : palette.error }]}>
                  {feedback.ok ? '✓' : '✕'}
                </Text>
                <Text
                  style={[
                    styles.feedbackTitle,
                    { color: feedback.ok ? palette.success : palette.error },
                    rtl.textStyle,
                  ]}
                >
                  {feedback.ok
                    ? instruction('Beautifully done!', 'أحسنت! إجابة صحيحة')
                    : instruction('Not quite — keep going', 'ليس تمامًا — واصل المحاولة')}
                </Text>
              </View>

              <Text style={[styles.feedbackAnswer, rtl.textStyle]}>
                {feedback.ok
                  ? instruction('Your answer is accurate and natural.', 'إجابتك دقيقة وأصيلة.')
                  : `${instruction('Correct answer', 'الإجابة الصحيحة')}: ${feedback.expected}`}
              </Text>

              {feedback.explanation && (
                <Text style={[styles.feedbackExplanation, rtl.textStyle]}>
                  {feedback.explanation}
                </Text>
              )}

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={instruction('Continue', 'متابعة')}
                style={styles.primary}
                onPress={() => {
                  void triggerHaptic(feedback.ok ? 'success' : 'light');
                  continueExercise();
                }}
              >
                <Text style={styles.primaryText}>{instruction('Continue ›', 'متابعة ›')}</Text>
              </Pressable>
            </Animated.View>
          ) : (
            <View style={styles.bottom}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={instruction('Check answer', 'تحقق من الإجابة')}
                disabled={!canSubmit}
                style={[styles.primary, !canSubmit && styles.primaryDisabled]}
                onPress={() => {
                  void triggerHaptic('light');
                  void submit();
                }}
              >
                <Text style={styles.primaryText}>
                  {instruction('Check answer', 'تحقق من الإجابة')}
                </Text>
              </Pressable>
              <Text style={styles.encouragement}>
                {instruction('ONE STEP CLOSER TO A NEW WORLD', 'خطوة أقرب إلى عالم جديد')}
              </Text>
            </View>
          )}
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const createStyles = (palette: any) => {
  const isDark = Boolean(palette?.isDark);
  const C = {
    ...palette,
    midnight: palette?.primary ?? '#1B1536',
    white: palette?.card ?? '#FFFFFF',
    line: palette?.border ?? '#E6E0EB',
    ivory: palette?.background ?? '#F8F6F1',
    ink: palette?.textPrimary ?? '#211B32',
    muted: palette?.textSecondary ?? '#827B8D',
    gold: palette?.progressFill ?? '#D4AF7C',
    subtleBg: palette?.elevatedSurface ?? (isDark ? '#1C1833' : '#FAF8FC'),
    lilac: palette?.elevatedSurface ?? (isDark ? '#1C1833' : '#FAF8FC'),
    pickedBg: isDark ? '#261F3D' : '#F0EBF7',
    pickedBorder: isDark ? '#BBA8D4' : '#9A83B4',
    correctBg: isDark ? '#152C21' : '#EAF2EC',
    correctBorder: palette?.success ?? '#638B70',
    wrongBg: isDark ? '#33171B' : '#F8EDEE',
    wrongBorder: palette?.error ?? '#B75D61',
    goldBg: isDark ? '#2B1E0C' : '#FAF5ED',
    goldBorder: isDark ? '#543C1B' : '#E8D5B7',
    goldText: isDark ? '#ECC78B' : '#886230',
  };

  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: C.ivory,
    },
  rtl: {
    direction: 'rtl',
  },
  ltrText: {
    writingDirection: 'ltr',
    textAlign: 'left',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 22,
    paddingTop: 25,
    paddingBottom: 25,
  },
  phaseContent: {
    flex: 1,
    justifyContent: 'center',
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  topRtl: {
    flexDirection: 'row-reverse',
  },
  close: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: isDark ? '#261F3D' : '#EDE8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    color: C.midnight,
    fontSize: 24,
    lineHeight: 28,
    fontWeight: '700',
  },
  progressTrack: {
    flex: 1,
    height: 8,
    borderRadius: 8,
    backgroundColor: C.progressTrack,
    overflow: 'hidden',
  },
  progressFill: {
    height: 8,
    borderRadius: 8,
    backgroundColor: C.gold,
  },
  counter: {
    color: C.muted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  chapter: {
    color: C.focus,
    fontSize: 10,
    letterSpacing: 1.8,
    fontWeight: '900',
    marginBottom: 6,
  },
  title: {
    fontSize: 26,
    lineHeight: 33,
    fontWeight: '800',
    color: C.midnight,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: C.muted,
    fontWeight: '600',
    marginBottom: 14,
  },
  body: {
    fontSize: 14,
    lineHeight: 21,
    color: C.ink,
  },
  introBadge: {
    alignSelf: 'flex-start',
    backgroundColor: C.lilac,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
    marginBottom: 12,
  },
  introBadgeText: {
    color: C.midnight,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  introCard: {
    backgroundColor: C.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1.5,
    borderColor: C.line,
    marginTop: 8,
    marginBottom: 16,
    shadowColor: C.midnight,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  introCardHeader: {
    color: C.midnight,
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 12,
  },
  overviewPillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  overviewPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.subtleBg,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.line,
  },
  overviewPillIcon: {
    fontSize: 13,
  },
  overviewPillText: {
    color: C.ink,
    fontSize: 12,
    fontWeight: '700',
  },
  modelCard: {
    backgroundColor: C.white,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: C.line,
    padding: 18,
    marginBottom: 14,
    shadowColor: C.midnight,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  itemNumberBadge: {
    backgroundColor: C.lilac,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  itemNumberText: {
    color: C.midnight,
    fontSize: 10,
    fontWeight: '900',
  },
  frenchLabel: {
    color: C.muted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  targetPhrase: {
    fontSize: 24,
    fontWeight: '800',
    color: C.midnight,
    marginBottom: 4,
    writingDirection: 'ltr',
  },
  targetMeaning: {
    fontSize: 15,
    fontWeight: '600',
    color: C.muted,
    marginBottom: 14,
  },
  audioRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  playButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: C.midnight,
    borderRadius: 14,
    paddingVertical: 12,
  },
  playIcon: {
    color: C.gold,
    fontSize: 12,
  },
  playText: {
    color: C.white,
    fontWeight: '800',
    fontSize: 13,
  },
  turtleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: C.subtleBg,
    borderWidth: 1.5,
    borderColor: C.line,
    borderRadius: 14,
    paddingVertical: 11,
  },
  turtleIcon: {
    fontSize: 14,
  },
  turtleText: {
    color: C.midnight,
    fontWeight: '800',
    fontSize: 13,
  },
  modalityBadge: {
    alignSelf: 'flex-start',
    backgroundColor: C.goldBg,
    borderWidth: 1,
    borderColor: C.goldBorder,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 10,
    marginBottom: 10,
  },
  modalityBadgeText: {
    color: C.goldText,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
  prompt: {
    color: C.ink,
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '800',
    marginBottom: 8,
  },
  meaning: {
    color: C.midnight,
    fontSize: 26,
    fontWeight: '800',
    marginTop: 2,
    marginBottom: 18,
  },
  listenAudioCard: {
    backgroundColor: C.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1.5,
    borderColor: C.line,
    marginBottom: 18,
    shadowColor: C.midnight,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  soundCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 14,
  },
  soundIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: C.subtleBg,
    borderWidth: 1.5,
    borderColor: C.line,
    justifyContent: 'center',
    alignItems: 'center',
  },
  soundIconGlyph: {
    fontSize: 22,
  },
  soundCardTextCol: {
    flex: 1,
  },
  soundCardTitle: {
    color: C.midnight,
    fontSize: 16,
    fontWeight: '800',
  },
  soundCardSub: {
    color: C.muted,
    fontSize: 12,
    marginTop: 2,
  },
  optionsContainer: {
    gap: 10,
    marginTop: 8,
    marginBottom: 12,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: C.line,
    backgroundColor: C.white,
  },
  optionPicked: {
    borderColor: C.pickedBorder,
    backgroundColor: C.pickedBg,
  },
  optionCorrect: {
    borderColor: C.correctBorder,
    backgroundColor: C.correctBg,
  },
  optionWrong: {
    borderColor: C.wrongBorder,
    backgroundColor: C.wrongBg,
  },
  optionText: {
    color: C.ink,
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
  optionTextPicked: {
    color: C.midnight,
    fontWeight: '700',
  },
  optionBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: C.subtleBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  optionBadgePicked: {
    backgroundColor: C.midnight,
  },
  optionBadgeCorrect: {
    backgroundColor: C.green,
  },
  optionBadgeWrong: {
    backgroundColor: C.red,
  },
  optionLetter: {
    color: C.muted,
    fontSize: 11,
    fontWeight: '800',
  },
  optionLetterActive: {
    color: C.white,
  },
  writingContainer: {
    marginTop: 6,
    marginBottom: 12,
  },
  input: {
    backgroundColor: C.white,
    borderWidth: 1.5,
    borderColor: C.line,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 17,
    color: C.ink,
  },
  accentBar: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
    justifyContent: 'center',
  },
  accentKey: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: C.subtleBg,
    borderWidth: 1,
    borderColor: C.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accentKeyText: {
    color: C.midnight,
    fontSize: 16,
    fontWeight: '800',
  },
  feedbackBox: {
    padding: 16,
    borderRadius: 18,
    marginTop: 14,
    borderWidth: 1.5,
  },
  feedbackGood: {
    backgroundColor: C.correctBg,
    borderColor: C.correctBorder,
  },
  feedbackBad: {
    backgroundColor: C.wrongBg,
    borderColor: C.wrongBorder,
  },
  feedbackHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  feedbackIcon: {
    fontSize: 16,
    fontWeight: '900',
  },
  feedbackTitle: {
    fontSize: 15,
    fontWeight: '900',
  },
  feedbackAnswer: {
    color: C.ink,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
    lineHeight: 18,
  },
  primary: {
    backgroundColor: C.midnight,
    borderRadius: 16,
    paddingVertical: 17,
    alignItems: 'center',
    marginTop: 12,
  },
  primaryDisabled: {
    backgroundColor: C.disabled,
  },
  primaryText: {
    color: C.white,
    fontWeight: '900',
    fontSize: 14,
    letterSpacing: 0.6,
  },
  bottom: {
    marginTop: 12,
    paddingBottom: 8,
  },
  encouragement: {
    color: C.muted,
    fontSize: 8,
    letterSpacing: 1.5,
    textAlign: 'center',
    marginTop: 12,
    fontWeight: '700',
  },
  incorrect: {
    color: C.red,
    marginTop: 10,
    fontWeight: '700',
    fontSize: 12,
    textAlign: 'center',
  },
  victoryCard: {
    width: '100%',
    backgroundColor: C.white,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: C.line,
    shadowColor: C.midnight,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 4,
    marginTop: 10,
  },
  victoryTrophy: {
    fontSize: 52,
    marginTop: 12,
    marginBottom: 10,
  },
  victoryEyebrow: {
    color: C.gold,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 4,
    textAlign: 'center',
  },
  victoryTitle: {
    color: C.midnight,
    fontSize: 26,
    fontWeight: '900',
    marginBottom: 6,
    textAlign: 'center',
  },
  victorySub: {
    color: C.muted,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  metricGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
    width: '100%',
  },
  metricCard: {
    flex: 1,
    backgroundColor: C.subtleBg,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.line,
  },
  metricValue: {
    color: C.midnight,
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 2,
  },
  metricLabel: {
    color: C.muted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  streakBanner: {
    width: '100%',
    backgroundColor: C.goldBg,
    borderWidth: 1,
    borderColor: C.goldBorder,
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  streakBannerIcon: {
    fontSize: 26,
  },
  bannerTextCol: {
    flex: 1,
  },
  streakBannerTitle: {
    color: C.goldText,
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 2,
  },
  streakBannerSub: {
    color: isDark ? '#C4A26C' : '#8A6A2E',
    fontSize: 11,
    lineHeight: 15,
  },
  fsrsCard: {
    width: '100%',
    backgroundColor: C.subtleBg,
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: C.line,
    marginBottom: 16,
  },
  fsrsIcon: {
    fontSize: 22,
  },
  fsrsTitle: {
    color: C.midnight,
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 2,
  },
  fsrsSub: {
    color: C.muted,
    fontSize: 11,
    lineHeight: 15,
  },
  saveStatusText: {
    color: C.muted,
    fontSize: 12,
    marginBottom: 16,
    textAlign: 'center',
  },
  victoryCta: {
    width: '100%',
    backgroundColor: C.midnight,
    borderRadius: 16,
    paddingVertical: 17,
    alignItems: 'center',
  },
  victoryCtaText: {
    color: C.white,
    fontSize: 15,
    fontWeight: '800',
  },
  adultExecutiveBanner: {
    backgroundColor: C.white,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1.5,
    borderColor: C.line,
    marginBottom: 16,
  },
  adultTagPill: {
    alignSelf: 'flex-start',
    backgroundColor: C.subtleBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.line,
    marginBottom: 8,
  },
  adultTagText: {
    color: C.goldText,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
  adultBannerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: C.midnight,
    marginBottom: 4,
  },
  adultBannerSub: {
    fontSize: 12,
    lineHeight: 18,
    color: C.muted,
    fontWeight: '600',
  },
  sceneBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: C.subtleBg,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.line,
    marginBottom: 10,
    alignSelf: 'flex-start',
  },
  sceneBadgeIcon: {
    fontSize: 16,
  },
  sceneBadgeText: {
    color: C.ink,
    fontSize: 11,
    fontWeight: '700',
  },
  retrievalVisualContainer: {
    width: '100%',
    marginBottom: 12,
  },
  adultRegisterCard: {
    backgroundColor: C.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1.5,
    borderColor: C.goldBorder,
    marginBottom: 14,
  },
  adultRegisterHeader: {
    fontSize: 13,
    fontWeight: '800',
    color: C.goldText,
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  exerciseSceneBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: C.subtleBg,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.line,
    marginBottom: 12,
    alignSelf: 'center',
  },
  exerciseSceneBadgeIcon: {
    fontSize: 18,
  },
  exerciseSceneBadgeText: {
    color: C.ink,
    fontSize: 12,
    fontWeight: '700',
  },
  dialogueHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  playAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.subtleBg,
    borderWidth: 1,
    borderColor: C.line,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  playAllIcon: {
    fontSize: 12,
    color: C.midnight,
  },
  playAllText: {
    fontSize: 11,
    fontWeight: '800',
    color: C.midnight,
  },
  dialogueTurnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: C.subtleBg,
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.line,
    marginBottom: 8,
  },
  dialogueSpeakerBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: C.midnight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialogueSpeakerText: {
    color: C.white,
    fontSize: 12,
    fontWeight: '800',
  },
  dialogueBubble: {
    flex: 1,
  },
  dialogueFr: {
    fontSize: 14,
    fontWeight: '800',
    color: C.midnight,
    marginBottom: 2,
  },
  dialogueTranslation: {
    fontSize: 12,
    color: C.muted,
    fontWeight: '600',
  },
  dialoguePlayBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialoguePlayIcon: {
    fontSize: 12,
    color: C.midnight,
  },
  scrambleContainer: {
    marginTop: 8,
    marginBottom: 14,
  },
  scrambleSlotArea: {
    minHeight: 64,
    backgroundColor: C.white,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: C.line,
    padding: 12,
    justifyContent: 'center',
    marginBottom: 8,
  },
  scrambleSlotRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  scramblePlaceholder: {
    color: C.muted,
    fontSize: 13,
    textAlign: 'center',
    fontWeight: '600',
  },
  scrambleSelectedTile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.pickedBg,
    borderColor: C.pickedBorder,
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  scrambleSelectedTileText: {
    color: C.midnight,
    fontSize: 15,
    fontWeight: '800',
  },
  scrambleTileRemoveIcon: {
    color: C.muted,
    fontSize: 11,
    fontWeight: '900',
  },
  scrambleResetButton: {
    alignSelf: 'flex-end',
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 8,
  },
  scrambleResetText: {
    color: C.muted,
    fontSize: 12,
    fontWeight: '700',
  },
  scrambleBank: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
    paddingVertical: 8,
  },
  scrambleBankTile: {
    backgroundColor: C.white,
    borderWidth: 1.5,
    borderColor: C.line,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: C.midnight,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  scrambleBankTileUsed: {
    backgroundColor: C.subtleBg,
    borderColor: C.line,
    opacity: 0.4,
  },
  scrambleBankTileText: {
    color: C.ink,
    fontSize: 16,
    fontWeight: '800',
  },
  scrambleBankTileTextUsed: {
    color: C.muted,
  },
  scenarioCard: {
    backgroundColor: C.white,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: C.line,
    padding: 18,
    marginBottom: 14,
  },
  scenarioHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  scenarioLocationTag: {
    color: C.goldText,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  scenarioAudioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: C.subtleBg,
    borderWidth: 1,
    borderColor: C.line,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  scenarioAudioIcon: {
    fontSize: 12,
    color: C.midnight,
  },
  scenarioContext: {
    fontSize: 13,
    lineHeight: 19,
    color: C.muted,
    fontWeight: '600',
    marginBottom: 12,
  },
  speechBubble: {
    backgroundColor: C.subtleBg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.line,
    padding: 12,
  },
  speechSpeaker: {
    fontSize: 11,
    fontWeight: '900',
    color: C.focus,
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  speechFr: {
    fontSize: 16,
    fontWeight: '800',
    color: C.midnight,
    marginBottom: 4,
  },
  speechTranslation: {
    fontSize: 12,
    color: C.muted,
    fontWeight: '600',
  },
  feedbackExplanation: {
    color: C.ink,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600',
    marginTop: 4,
    marginBottom: 8,
  },
});
};

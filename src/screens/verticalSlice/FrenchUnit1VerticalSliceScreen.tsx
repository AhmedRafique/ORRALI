import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { playPhraseAudio } from '../../audio';
import { createLearningEvent, recordLearningEvent } from '../../events';
import { UiLanguage } from '../../i18n';
import { resolveRtlLayout } from '../../i18n/useRtl';
import { Progress } from '../../types';
import { triggerHaptic } from '../../sensory';
import QuestionCompanion from '../../personas/QuestionCompanion';
import {
  FRENCH_UNIT1_ITEMS,
  hasCompleteMasteredEvidence,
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
} from '../../verticalSlice/frenchUnit1';

type Saved = NonNullable<Progress['verticalSliceFrenchUnit1']>;

interface Props {
  instructionLang: UiLanguage;
  savedProgress?: Saved;
  onSave: (saved: Saved) => Promise<boolean>;
  onExit: () => void;
}

type Exercise = {
  kind: 'listening' | 'reading' | 'writing';
  item: VerticalItem;
};

const normalize = (value: string) => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[?!']/g, '').replace(/\s+/g, ' ').trim();

export default function FrenchUnit1VerticalSliceScreen({
  instructionLang,
  savedProgress,
  onSave,
  onExit,
}: Props) {
  const rtl = resolveRtlLayout(instructionLang);
  const recoveredState = restoreVerticalSliceState(savedProgress, 18);
  const sessionLifecycle = useMemo(
    () => resolveVerticalSliceSession(savedProgress ? {
      sessionId: savedProgress.sessionId,
      phase: savedProgress.phase,
      sessionStatus: savedProgress.sessionStatus,
    } : undefined),
    [savedProgress],
  );
  const [sessionId] = useState(sessionLifecycle.sessionId);
  const [phase, setPhase] = useState<Saved['phase']>(recoveredState.phase);
  const [exerciseIndex, setExerciseIndex] = useState(recoveredState.exerciseIndex);
  const [answer, setAnswer] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; expected: string } | null>(recoveredState.feedback);
  const [evidence, setEvidence] = useState<MasteryEvidence[]>(
    savedProgress?.evidence ?? [],
  );
  const [mastery, setMastery] = useState<Saved['mastery']>(savedProgress?.mastery ?? {});
  const [dueAt, setDueAt] = useState<Saved['dueAt']>(savedProgress?.dueAt ?? {});
  const [lapseFlags, setLapseFlags] = useState(savedProgress?.lapseFlags ?? 0);
  const [introducedAt, setIntroducedAt] = useState<Saved['introducedAt']>(() => {
    return resolveIntroducedAt(
      savedProgress?.introducedAt,
      FRENCH_UNIT1_ITEMS.map((item) => item.id),
      Date.now(),
      !!savedProgress,
    );
  });
  const [saveFailed, setSaveFailed] = useState(false);
  const entranceOpacity = useRef(new Animated.Value(1)).current;
  const entranceTranslateY = useRef(new Animated.Value(0)).current;
  const feedbackOpacity = useRef(new Animated.Value(1)).current;

  const exercises = useMemo<Exercise[]>(() => [
    ...FRENCH_UNIT1_ITEMS.map((item) => ({ kind: 'listening' as const, item })),
    ...FRENCH_UNIT1_ITEMS.map((item) => ({ kind: 'reading' as const, item })),
    ...FRENCH_UNIT1_ITEMS.map((item) => ({ kind: 'writing' as const, item })),
  ], []);

  useEffect(() => {
    entranceOpacity.setValue(0);
    entranceTranslateY.setValue(12);
    const animation = Animated.parallel([
      Animated.timing(entranceOpacity, { toValue: 1, duration: 240, useNativeDriver: true }),
      Animated.timing(entranceTranslateY, { toValue: 0, duration: 240, useNativeDriver: true }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [phase, exerciseIndex, entranceOpacity, entranceTranslateY]);

  useEffect(() => {
    feedbackOpacity.setValue(feedback ? 0 : 1);
    if (!feedback) return;
    const animation = Animated.timing(feedbackOpacity, { toValue: 1, duration: 180, useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [feedback, feedbackOpacity]);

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
  ) => {
    const saved = await onSave({
      revision: 1,
      sessionId,
      phase: nextPhase,
      sessionStatus: nextPhase === 'complete' ? 'completed' : nextSessionStatus,
      exerciseIndex: normalizeRecoveredExerciseIndex(nextExerciseIndex, exercises.length),
      feedback: nextFeedback,
      completedItemIds: FRENCH_UNIT1_ITEMS.filter((item) => nextEvidence.some((attempt) => attempt.itemId === item.id && attempt.correct)).map((item) => item.id),
      mastery: nextMastery,
      dueAt: nextDueAt,
      evidenceEpoch: savedProgress?.evidenceEpoch ?? 1,
      introducedAt: nextIntroducedAt,
      evidence: nextEvidence,
      lapseFlags: nextLapseFlags,
      updatedAt: Date.now(),
    });
    setSaveFailed(!saved);
    return saved;
  };

  const terminate = async () => {
    const saved = await persist(phase, evidence, mastery, dueAt, lapseFlags, exerciseIndex, feedback, introducedAt, 'terminated');
    if (saved) onExit();
  };

  const exitCompleted = async () => {
    const saved = await persist('complete', evidence, mastery, dueAt, lapseFlags, exerciseIndex, null, introducedAt, 'completed');
    if (saved) onExit();
  };

  const lessonHeader = (phaseLabel: string) => {
    const progress = phase === 'complete'
      ? 1
      : phase === 'retrieval'
        ? verticalExerciseProgress(exerciseIndex, exercises.length, !!feedback)
        : 0;
    return (
      <View style={styles.top}>
        <Pressable
          onPress={() => {
            void triggerHaptic('light');
            void terminate();
          }}
          style={styles.close}
        >
          <Text style={styles.closeText}>×</Text>
        </Pressable>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>
        <Text style={styles.counter}>{phase === 'retrieval' ? `${exerciseIndex + 1}/${exercises.length}` : phaseLabel}</Text>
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

  const instruction = (en: string, ar: string) => instructionLang === 'ar' ? ar : en;
  const exercise = exercises[exerciseIndex];

  const choices = (item: VerticalItem) => {
    if (exercise?.kind === 'reading') {
      return FRENCH_UNIT1_ITEMS.filter((candidate) => candidate.id !== item.id).slice(0, 3).concat(item)
        .sort((a, b) => (a.id < b.id ? -1 : 1))
        .map((candidate) => candidate.target);
    }
    return FRENCH_UNIT1_ITEMS.filter((candidate) => candidate.id !== item.id).slice(0, 3).concat(item)
      .sort((a, b) => (a.id < b.id ? -1 : 1))
      .map((candidate) => instructionLang === 'ar' ? candidate.ar : candidate.en);
  };

  const submit = async () => {
    if (!exercise) return;
    const expected = exercise.kind === 'writing' ? exercise.item.target : exercise.kind === 'reading'
      ? exercise.item.target
      : instructionLang === 'ar' ? exercise.item.ar : exercise.item.en;
    const response = exercise.kind === 'writing' ? answer : picked ?? '';
    const ok = exercise.kind === 'writing'
      ? normalize(response) === normalize(expected)
      : normalize(response) === normalize(expected);
    setFeedback({ ok, expected });

    const modality = exercise.kind === 'listening' ? 'listening' : exercise.kind === 'reading' ? 'reading' : 'writing';
    const now = Date.now();
    await recordLearningEvent(createLearningEvent({
      sessionId,
      eventValidity: ok ? 'valid_correct' : 'valid_incorrect',
      languageId: 'fr',
      activityId: 'lesson',
      objectiveIds: [`item:${exercise.item.id}`, `skill:${modality}`, 'level:A1', 'unit:fr-beginner-unit1'],
      result: ok ? 'correct' : 'incorrect',
      difficulty: 'A1',
      payload: { verticalSlice: true, itemId: exercise.item.id, modality, userResponse: response },
      createdAt: now,
    }));

    const validity: MasteryEvidence['validity'] = ok ? 'valid_correct' : 'valid_incorrect';
    const nextEvidence = [...evidence, { itemId: exercise.item.id, modality, correct: ok, at: now, sessionId, validity }];
    const nextMastery = { ...mastery };
    const nextDueAt = { ...dueAt };
    if (ok) {
      const itemEvidence = nextEvidence.filter((attempt) => attempt.itemId === exercise.item.id);
      nextMastery[exercise.item.id] = isProficient(itemEvidence.map((attempt) => ({ itemId: attempt.itemId, correct: attempt.validity === 'valid_correct' ? 1 : 0, incorrect: attempt.validity === 'valid_incorrect' ? 1 : 0, modality: attempt.modality, at: attempt.at })), exercise.item.id)
        ? 'proficient'
        : nextMastery[exercise.item.id] === 'practicing' ? 'developing' : 'practicing';
      nextDueAt[exercise.item.id] = now + 24 * 60 * 60 * 1000;
    } else {
      nextDueAt[exercise.item.id] = now + 60 * 60 * 1000;
    }
    if (hasCompleteMasteredEvidence(nextEvidence, exercise.item.id, introducedAt[exercise.item.id] ?? null, lapseFlags)) {
      nextMastery[exercise.item.id] = 'mastered';
    }
    setEvidence(nextEvidence);
    setMastery(nextMastery);
    setDueAt(nextDueAt);
    await persist('feedback', nextEvidence, nextMastery, nextDueAt, lapseFlags, exerciseIndex, { ok, expected });
  };

  const continueExercise = () => {
    setFeedback(null);
    setAnswer('');
    setPicked(null);
    if (exerciseIndex + 1 < exercises.length) {
      const nextIndex = exerciseIndex + 1;
      setExerciseIndex(nextIndex);
      void persist('retrieval', evidence, mastery, dueAt, lapseFlags, nextIndex, null);
    } else {
      setPhase('complete');
      void persist('complete', evidence, mastery, dueAt, lapseFlags, exerciseIndex, null);
    }
  };

  if (phase === 'intro') {
    return (
      <View style={[styles.root, rtl.direction === 'rtl' && styles.rtl]}>
        {lessonHeader(instruction('INTRO', 'مقدمة'))}
        <Animated.View style={[styles.phaseContent, { opacity: entranceOpacity, transform: [{ translateY: entranceTranslateY }] }]}>
          <Text style={styles.eyebrow}>{instruction('FRENCH BEGINNER · UNIT 1', 'الفرنسية للمبتدئين · الوحدة 1')}</Text>
          <Text style={styles.title}>{instruction('Salutations & Courtoisie', 'التحيات والمجاملة')}</Text>
          <Text style={[styles.body, rtl.textStyle]}>{instruction('Learn six everyday greetings and courtesy phrases.', 'تعلم ست عبارات يومية للتحية والمجاملة.')}</Text>
          {saveFailed && <Text style={styles.incorrect}>{instruction('Progress could not be saved. Please retry.', 'تعذر حفظ التقدم. يرجى إعادة المحاولة.')}</Text>}
          <Pressable
            style={styles.primary}
            onPress={() => {
              void triggerHaptic('light');
              setPhase('model');
              void persist('model');
            }}
          >
            <Text style={styles.primaryText}>{instruction('Continue', 'متابعة')}</Text>
          </Pressable>
        </Animated.View>
      </View>
    );
  }

  if (phase === 'model') {
    return (
      <ScrollView contentContainerStyle={[styles.scroll, rtl.direction === 'rtl' && styles.rtl]}>
        {lessonHeader(instruction('MODEL', 'عرض'))}
        <Animated.View style={{ opacity: entranceOpacity, transform: [{ translateY: entranceTranslateY }] }}>
          <Text style={styles.eyebrow}>{instruction('MODEL', 'عرض')}</Text>
          <Text style={styles.title}>{instruction('Listen & repeat', 'استمع وكرر')}</Text>
          {FRENCH_UNIT1_ITEMS.map((item) => (
            <View key={item.id} style={styles.card}>
              <Text style={styles.target}>{item.target}</Text>
              <Text style={styles.body}>{instruction(item.en, item.ar)}</Text>
              <View style={styles.audioRow}>
                <Pressable style={styles.playButton} onPress={() => void playPhraseAudio({ id: item.id, target: item.target, en: item.en } as any, 'fr', undefined, false)}>
                  <Text style={styles.playText}>{instruction('▶  Normal', '▶  طبيعي')}</Text>
                </Pressable>
                <Pressable style={styles.slowButton} onPress={() => void playPhraseAudio({ id: item.id, target: item.target, en: item.en } as any, 'fr', undefined, true)}>
                  <Text style={styles.slowText}>{instruction('🐢 Slow', '🐢 بطيء')}</Text>
                </Pressable>
              </View>
            </View>
          ))}
          <Pressable style={styles.primary} onPress={() => { void triggerHaptic('light'); setPhase('retrieval'); void persist('retrieval'); }}>
            <Text style={styles.primaryText}>{instruction('Start retrieval', 'ابدأ الاسترجاع')}</Text>
          </Pressable>
        </Animated.View>
      </ScrollView>
    );
  }

  if (phase === 'complete') {
    return (
      <View style={[styles.root, rtl.direction === 'rtl' && styles.rtl]}>
        {lessonHeader(instruction('COMPLETE', 'اكتمل'))}
        <Animated.View style={[styles.completeCard, { opacity: entranceOpacity, transform: [{ translateY: entranceTranslateY }] }]}>
          <Text style={styles.trophy}>🏆</Text>
          <Text style={styles.eyebrow}>{instruction('UNIT 1 COMPLETE', 'اكتمال الوحدة 1')}</Text>
          <Text style={styles.completeTitle}>{instruction('Lesson Complete!', 'اكتمل الدرس!')}</Text>
          <Text style={styles.body}>{instruction('Salutations & Courtoisie', 'التحيات والمجاملة')}</Text>
          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>{exercises.length}</Text>
            <Text style={styles.metricLabel}>{instruction('EXERCISES', 'تمارين')}</Text>
          </View>
          <Text style={styles.body}>{saveFailed
            ? instruction('Progress could not be saved locally. Retry before exiting.', 'تعذر حفظ التقدم محليًا. أعد المحاولة قبل الخروج.')
            : instruction('Progress is saved locally.', 'تم حفظ التقدم محليًا.')}</Text>
          <Pressable style={styles.primary} onPress={() => { void triggerHaptic('success'); void exitCompleted(); }}><Text style={styles.primaryText}>{instruction('Finish & Return Home', 'إنهاء والعودة للرئيسية')}</Text></Pressable>
        </Animated.View>
      </View>
    );
  }

  if (!exercise) return null;
  const prompt = exercise.kind === 'listening'
    ? instruction('Listen, then choose the meaning.', 'استمع ثم اختر المعنى.')
    : exercise.kind === 'reading'
      ? instruction(`Choose the French phrase for: ${exercise.item.en}`, `اختر العبارة الفرنسية لـ: ${exercise.item.ar}`)
      : instruction(`Type the French phrase for: ${exercise.item.en}`, `اكتب العبارة الفرنسية لـ: ${exercise.item.ar}`);

  return (
    <ScrollView contentContainerStyle={[styles.scroll, rtl.direction === 'rtl' && styles.rtl]}>
      {lessonHeader(instruction('RETRIEVAL', 'استرجاع'))}
      <Animated.View style={{ opacity: entranceOpacity, transform: [{ translateY: entranceTranslateY }] }}>
        <QuestionCompanion
          courseCode="fr"
          exerciseKind={toCompanionExerciseKind(exercise.kind)}
          state={feedback ? (feedback.ok ? 'correct' : 'incorrect') : 'waiting'}
          characterIndex={exerciseIndex}
          lessonInteraction
          onPress={() => void playPhraseAudio({ id: exercise.item.id, target: exercise.item.target, en: exercise.item.en } as any, 'fr', undefined, false)}
        />
        <Text style={[styles.prompt, rtl.textStyle]}>{prompt}</Text>
        {exercise.kind === 'listening' && (
          <View style={styles.audioRow}>
            <Pressable style={styles.playButton} onPress={() => void playPhraseAudio({ id: exercise.item.id, target: exercise.item.target, en: exercise.item.en } as any, 'fr', undefined, false)}>
              <Text style={styles.playText}>{instruction('▶  Normal', '▶  طبيعي')}</Text>
            </Pressable>
            <Pressable style={styles.slowButton} onPress={() => void playPhraseAudio({ id: exercise.item.id, target: exercise.item.target, en: exercise.item.en } as any, 'fr', undefined, true)}>
              <Text style={styles.slowText}>{instruction('🐢 Slow', '🐢 بطيء')}</Text>
            </Pressable>
          </View>
        )}
        {exercise.kind === 'writing' ? (
          <TextInput value={answer} onChangeText={setAnswer} style={styles.input} autoCapitalize="sentences" />
        ) : (
          choices(exercise.item).map((choice) => (
            <Pressable
              key={choice}
              style={[styles.choice, picked === choice && styles.choiceSelected]}
              onPress={() => {
                void triggerHaptic('selection');
                setPicked(choice);
              }}
            >
              <Text style={styles.choiceText}>{choice}</Text>
            </Pressable>
          ))
        )}
        {feedback ? (
          <Animated.View style={[styles.feedbackBox, feedback.ok ? styles.feedbackGood : styles.feedbackBad, { opacity: feedbackOpacity }]}>
            <Text style={[styles.feedbackTitle, { color: feedback.ok ? '#638B70' : '#B75D61' }]}>
              {feedback.ok ? instruction('Beautifully done!', 'أحسنت!') : instruction('Not quite — keep going', 'ليس تمامًا — تابع')}
            </Text>
            <Text style={styles.feedbackAnswer}>{feedback.ok ? instruction('Your answer is correct.', 'إجابتك صحيحة.') : `${instruction('Correct answer', 'الإجابة الصحيحة')}: ${feedback.expected}`}</Text>
            <Pressable style={styles.primary} onPress={() => { void triggerHaptic(feedback.ok ? 'success' : 'light'); continueExercise(); }}><Text style={styles.primaryText}>{instruction('Continue', 'متابعة')}</Text></Pressable>
          </Animated.View>
        ) : (
          <Pressable style={styles.primary} onPress={() => { void triggerHaptic('light'); void submit(); }}><Text style={styles.primaryText}>{instruction('Check answer', 'تحقق من الإجابة')}</Text></Pressable>
        )}
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8F6F1', padding: 22, paddingTop: 25 },
  rtl: { direction: 'rtl' },
  scroll: { flexGrow: 1, backgroundColor: '#F8F6F1', padding: 22, paddingTop: 25, paddingBottom: 15 },
  phaseContent: { flex: 1, justifyContent: 'center' },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18 },
  close: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#EDE8F0', alignItems: 'center', justifyContent: 'center' },
  closeText: { color: '#1B1536', fontSize: 25, lineHeight: 28 },
  progressTrack: { flex: 1, height: 7, borderRadius: 8, backgroundColor: '#E5DFE9', overflow: 'hidden' },
  progressFill: { height: 7, borderRadius: 8, backgroundColor: '#D4AF7C' },
  counter: { color: '#827B8D', fontSize: 10, fontWeight: '800' },
  eyebrow: { color: '#9B8CA9', fontSize: 9, letterSpacing: 1.8, fontWeight: '900', marginBottom: 8 },
  title: { fontSize: 24, lineHeight: 31, fontWeight: '800', color: '#1B1536', marginBottom: 16 },
  prompt: { color: '#211B32', fontSize: 21, lineHeight: 29, fontWeight: '800', marginTop: 12, marginBottom: 16 },
  body: { fontSize: 16, color: '#4B4458', marginBottom: 16 },
  card: { backgroundColor: '#FFF', borderRadius: 15, borderWidth: 1, borderColor: '#EAE5EE', padding: 16, marginBottom: 12, shadowColor: '#1B1536', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 2 },
  target: { fontSize: 22, fontWeight: '700', color: '#211B32' },
  link: { color: '#5E4A78', fontWeight: '700', marginTop: 8 },
  primary: { backgroundColor: '#1B1536', borderRadius: 16, padding: 17, alignItems: 'center', marginTop: 16 },
  primaryText: { color: '#FFF', fontWeight: '800' },
  secondary: { borderWidth: 1, borderColor: '#30234D', borderRadius: 12, padding: 12, alignItems: 'center' },
  secondaryText: { color: '#30234D', fontWeight: '700' },
  choice: { backgroundColor: '#FFF', borderRadius: 14, borderWidth: 1, borderColor: '#D8D2DF', padding: 16, marginTop: 8 },
  choiceSelected: { borderColor: '#30234D', backgroundColor: '#EEE9F6' },
  choiceText: { color: '#211B32' },
  input: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#D8D2DF', borderRadius: 10, padding: 14, fontSize: 18 },
  correct: { color: '#638B70', marginTop: 12, fontWeight: '700' },
  incorrect: { color: '#B75D61', marginTop: 12, fontWeight: '700' },
  audioRow: { flexDirection: 'row', gap: 10, marginVertical: 8 },
  playButton: { flex: 1, backgroundColor: '#E8E3F2', borderRadius: 14, paddingVertical: 12, alignItems: 'center' },
  playText: { color: '#30234D', fontWeight: '800' },
  slowButton: { flex: 1, backgroundColor: '#F2EADB', borderRadius: 14, paddingVertical: 12, alignItems: 'center' },
  slowText: { color: '#30234D', fontWeight: '800' },
  feedbackBox: { padding: 14, borderRadius: 15, marginTop: 12 },
  feedbackGood: { backgroundColor: '#EAF2EC' },
  feedbackBad: { backgroundColor: '#F8EDEE' },
  feedbackTitle: { fontSize: 14, fontWeight: '900' },
  feedbackAnswer: { color: '#211B32', fontSize: 12, marginTop: 4 },
  completeCard: { backgroundColor: '#FFF', borderRadius: 24, borderWidth: 1, borderColor: '#EAE5EE', padding: 24, alignItems: 'center', shadowColor: '#1B1536', shadowOpacity: 0.08, shadowRadius: 12, elevation: 3 },
  trophy: { fontSize: 56, marginBottom: 12 },
  completeTitle: { color: '#1B1536', fontSize: 26, fontWeight: '900', marginBottom: 8 },
  metricCard: { backgroundColor: '#F8F6F1', borderRadius: 14, paddingVertical: 12, paddingHorizontal: 24, alignItems: 'center', marginBottom: 12 },
  metricValue: { color: '#1B1536', fontSize: 22, fontWeight: '900' },
  metricLabel: { color: '#827B8D', fontSize: 9, fontWeight: '800', letterSpacing: 1.2 },
});

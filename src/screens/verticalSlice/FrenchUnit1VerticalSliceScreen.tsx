import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { playPhraseAudio } from '../../audio';
import { createLearningEvent, recordLearningEvent } from '../../events';
import { UiLanguage } from '../../i18n';
import { resolveRtlLayout } from '../../i18n/useRtl';
import { Progress } from '../../types';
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
  const sessionLifecycle = useMemo(
    () => resolveVerticalSliceSession(savedProgress ? { sessionId: savedProgress.sessionId, phase: savedProgress.phase } : undefined),
    [savedProgress],
  );
  const [sessionId] = useState(sessionLifecycle.sessionId);
  const [phase, setPhase] = useState<Saved['phase']>(
    savedProgress?.sessionStatus === 'active' || !savedProgress?.sessionStatus
      ? savedProgress?.phase === 'complete' ? 'intro' : savedProgress?.phase ?? 'intro'
      : 'intro',
  );
  const [exerciseIndex, setExerciseIndex] = useState(() =>
    normalizeRecoveredExerciseIndex(savedProgress?.exerciseIndex, 18),
  );
  const [answer, setAnswer] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; expected: string } | null>(
    savedProgress?.phase === 'feedback' ? savedProgress.feedback ?? null : null,
  );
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

  const exercises = useMemo<Exercise[]>(() => [
    ...FRENCH_UNIT1_ITEMS.map((item) => ({ kind: 'listening' as const, item })),
    ...FRENCH_UNIT1_ITEMS.map((item) => ({ kind: 'reading' as const, item })),
    ...FRENCH_UNIT1_ITEMS.map((item) => ({ kind: 'writing' as const, item })),
  ], []);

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

  useEffect(() => {
    if (phase !== 'model' || savedProgress) return;
    setIntroducedAt((previous) => {
      const next = introduceItemsAtModel(
        previous,
        FRENCH_UNIT1_ITEMS.map((item) => item.id),
        Date.now(),
      );
      void persist('model', evidence, mastery, dueAt, lapseFlags, exerciseIndex, null, next);
      return next;
    });
  }, [phase]);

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
        <Text style={styles.title}>{instruction('French Beginner · Unit 1', 'الفرنسية للمبتدئين · الوحدة 1')}</Text>
        <Text style={[styles.body, rtl.textStyle]}>{instruction('Learn six everyday greetings and courtesy phrases.', 'تعلم ست عبارات يومية للتحية والمجاملة.')}</Text>
        {saveFailed && <Text style={styles.incorrect}>{instruction('Progress could not be saved. Please retry.', 'تعذر حفظ التقدم. يرجى إعادة المحاولة.')}</Text>}
        <Pressable style={styles.primary} onPress={() => { setPhase('model'); persist('model'); }}>
          <Text style={styles.primaryText}>{instruction('Continue', 'متابعة')}</Text>
        </Pressable>
        <Pressable style={styles.secondary} onPress={() => void terminate()}><Text style={styles.secondaryText}>{instruction('Exit', 'خروج')}</Text></Pressable>
      </View>
    );
  }

  if (phase === 'model') {
    return (
      <ScrollView contentContainerStyle={[styles.scroll, rtl.direction === 'rtl' && styles.rtl]}>
        <Text style={styles.title}>{instruction('Model', 'الموديل')}</Text>
        {FRENCH_UNIT1_ITEMS.map((item) => (
          <View key={item.id} style={styles.card}>
            <Text style={styles.target}>{item.target}</Text>
            <Text style={styles.body}>{instruction(item.en, item.ar)}</Text>
            <Pressable onPress={() => void playPhraseAudio({ id: item.id, target: item.target, en: item.en } as any, 'fr')}>
              <Text style={styles.link}>{instruction('Play', 'تشغيل')}</Text>
            </Pressable>
          </View>
        ))}
        <Pressable style={styles.primary} onPress={() => { setPhase('retrieval'); persist('retrieval'); }}>
          <Text style={styles.primaryText}>{instruction('Start retrieval', 'ابدأ الاسترجاع')}</Text>
        </Pressable>
        <Pressable style={styles.secondary} onPress={() => void terminate()}><Text style={styles.secondaryText}>{instruction('Exit', 'خروج')}</Text></Pressable>
      </ScrollView>
    );
  }

  if (phase === 'complete') {
    return (
      <View style={styles.root}>
        <Text style={styles.title}>{instruction('Unit journey complete', 'اكتملت رحلة الوحدة')}</Text>
        <Text style={styles.body}>{saveFailed
          ? instruction('Progress could not be saved locally. Retry before exiting.', 'تعذر حفظ التقدم محليًا. أعد المحاولة قبل الخروج.')
          : instruction('Progress is saved locally. This slice is not a pronunciation or educational-effectiveness claim.', 'تم حفظ التقدم محليًا. هذه الشريحة ليست ادعاءً لدقة النطق أو الفعالية التعليمية.')}</Text>
        <Pressable style={styles.primary} onPress={() => void exitCompleted()}><Text style={styles.primaryText}>{instruction('Exit', 'خروج')}</Text></Pressable>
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
      <Text style={styles.title}>{instruction('Retrieval', 'الاسترجاع')}</Text>
      <Pressable style={styles.secondary} onPress={() => void terminate()}><Text style={styles.secondaryText}>{instruction('Exit', 'خروج')}</Text></Pressable>
      <Text style={[styles.body, rtl.textStyle]}>{prompt}</Text>
      {exercise.kind === 'listening' && (
        <Pressable style={styles.secondary} onPress={() => void playPhraseAudio({ id: exercise.item.id, target: exercise.item.target, en: exercise.item.en } as any, 'fr')}>
          <Text style={styles.secondaryText}>{instruction('Play phrase', 'تشغيل العبارة')}</Text>
        </Pressable>
      )}
      {exercise.kind === 'writing' ? (
        <TextInput value={answer} onChangeText={setAnswer} style={styles.input} autoCapitalize="sentences" />
      ) : (
        choices(exercise.item).map((choice) => (
          <Pressable key={choice} style={[styles.choice, picked === choice && styles.choiceSelected]} onPress={() => setPicked(choice)}>
            <Text style={styles.choiceText}>{choice}</Text>
          </Pressable>
        ))
      )}
      {feedback ? (
        <View>
          <Text style={feedback.ok ? styles.correct : styles.incorrect}>{feedback.ok ? instruction('Correct', 'صحيح') : `${instruction('Try again', 'حاول مرة أخرى')}: ${feedback.expected}`}</Text>
          <Pressable style={styles.primary} onPress={continueExercise}><Text style={styles.primaryText}>{instruction('Continue', 'متابعة')}</Text></Pressable>
        </View>
      ) : (
        <Pressable style={styles.primary} onPress={() => void submit()}><Text style={styles.primaryText}>{instruction('Check', 'تحقق')}</Text></Pressable>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8F6F1', alignItems: 'center', justifyContent: 'center', padding: 24 },
  rtl: { direction: 'rtl' },
  scroll: { flexGrow: 1, backgroundColor: '#F8F6F1', padding: 24 },
  title: { fontSize: 24, fontWeight: '800', color: '#211B32', marginBottom: 16 },
  body: { fontSize: 16, color: '#4B4458', marginBottom: 16 },
  card: { backgroundColor: '#FFF', borderRadius: 14, padding: 16, marginBottom: 12 },
  target: { fontSize: 22, fontWeight: '700', color: '#211B32' },
  link: { color: '#5E4A78', fontWeight: '700', marginTop: 8 },
  primary: { backgroundColor: '#30234D', borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 16 },
  primaryText: { color: '#FFF', fontWeight: '800' },
  secondary: { borderWidth: 1, borderColor: '#30234D', borderRadius: 12, padding: 12, alignItems: 'center' },
  secondaryText: { color: '#30234D', fontWeight: '700' },
  choice: { backgroundColor: '#FFF', borderRadius: 10, borderWidth: 1, borderColor: '#D8D2DF', padding: 14, marginTop: 8 },
  choiceSelected: { borderColor: '#30234D', backgroundColor: '#EEE9F6' },
  choiceText: { color: '#211B32' },
  input: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#D8D2DF', borderRadius: 10, padding: 14, fontSize: 18 },
  correct: { color: '#638B70', marginTop: 12, fontWeight: '700' },
  incorrect: { color: '#B75D61', marginTop: 12, fontWeight: '700' },
});

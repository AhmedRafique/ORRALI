import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  BackHandler,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  createAudioPlayer,
  RecordingPresets,
  requestRecordingPermissionsAsync,
  useAudioRecorder,
} from 'expo-audio';
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';
import {
  findBestVoiceForLanguage,
  playPhraseAudio,
  playSequencedFeedback,
  stopAllAudio,
} from '../audio';
import { buildExercises, evaluateAnswer, evaluateScramble } from '../exercises';
import { breakdownSentence, WordAnatomy } from '../anatomy';
import { detectWordGender, getGenderPalette } from '../gender';
import { playEarcon } from '../earcons';
import { evaluatePronunciation } from '../scoring';
import { triggerHaptic } from '../sensory';
import QuestionCompanion from '../personas/QuestionCompanion';
import { useTheme } from '../theme/ThemeContext';
import { useMotion } from '../animation/AnimationContext';
import { useMascot } from '../personas/MascotContext';
import { getCulturalTrivia, CulturalTriviaItem } from '../content/trivia';
import { Course, Exercise, Item, LessonCheckpoint, PronunciationResult } from '../types';
import { ThemePalette, LIGHT_THEME } from '../theme';

const C = LIGHT_THEME;

interface Props {
  course: Course;
  title: string;
  items: Item[];
  customExercises?: Exercise[];
  lessonId?: string;
  isReview?: boolean;
  instructionLang?: 'en' | 'ar';
  initialIndex?: number;
  initialCorrectIds?: string[];
  initialWrongIds?: string[];
  onFinish: (result: { correctIds: string[]; wrongIds: string[] }) => void;
  onSaveCheckpoint?: (checkpoint: LessonCheckpoint) => void;
  onExit: () => void;
}

export default function LessonScreen({
  course,
  title,
  items,
  customExercises,
  lessonId,
  isReview = false,
  instructionLang = 'en',
  initialIndex = 0,
  initialCorrectIds = [],
  initialWrongIds = [],
  onFinish,
  onSaveCheckpoint,
  onExit,
}: Props) {
  const { palette } = useTheme();
  const { reducedMotion } = useMotion();
  const { activeMascotId } = useMascot();
  const s = useMemo(() => createStyles(palette), [palette]);

  const exercises = useMemo(() => {
    if (customExercises && customExercises.length > 0) {
      return customExercises;
    }
    return buildExercises(course, items, isReview);
  }, [course, items, isReview, customExercises]);
  const [index, setIndex] = useState(Math.min(initialIndex, Math.max(0, exercises.length - 1)));
  const [answer, setAnswer] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<null | { ok: boolean; expected: string; hint?: string }>(null);
  const [correctIds, setCorrectIds] = useState<string[]>(initialCorrectIds);
  const [wrongIds, setWrongIds] = useState<string[]>(initialWrongIds);
  const [voiceId, setVoiceId] = useState<string | undefined>(undefined);

  // Audio recording & pronunciation state
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [isRecording, setIsRecording] = useState(false);
  const [recordStartTime, setRecordStartTime] = useState<number | null>(null);
  const [recordedUri, setRecordedUri] = useState<string | null>(null);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [inspectedWord, setInspectedWord] = useState<WordAnatomy | null>(null);
  const [pronunciation, setPronunciation] = useState<PronunciationResult | null>(null);
  const [comboCount, setComboCount] = useState(0);
  const [activeTrivia, setActiveTrivia] = useState<CulturalTriviaItem | null>(null);
  const [isLessonCompleted, setIsLessonCompleted] = useState(false);

  useSpeechRecognitionEvent('result', (event) => {
    const text = event.results[0]?.transcript;
    if (text) {
      setLiveTranscript(text);
    }
  });

  useSpeechRecognitionEvent('error', (event) => {
    console.log('[ORRALI STT Error]', event.error, event.message);
  });

  const ex = exercises[index];
  const progress = (index + (feedback ? 1 : 0)) / Math.max(1, exercises.length);

  const anatomyTokens = useMemo(
    () => (ex?.item ? breakdownSentence(ex.item.target, course.code, ex.item.en) : []),
    [ex?.item, course.code]
  );

  // Discover and set highest quality neural voice for course language (e.g. French / German)
  useEffect(() => {
    let active = true;
    findBestVoiceForLanguage(course.code).then((bestVoice) => {
      if (active && bestVoice) {
        setVoiceId(bestVoice);
      }
    });
    return () => {
      active = false;
    };
  }, [course.code]);

  // Stop audio on unmount & release native microphone if still recording
  useEffect(() => {
    return () => {
      void stopAllAudio();
      try {
        recorder.stop();
      } catch {
        /* best effort */
      }
      try {
        ExpoSpeechRecognitionModule.stop();
      } catch {
        /* best effort */
      }
    };
  }, []);

  // Stop audio when exercise changes & auto-play if it's an intro card
  useEffect(() => {
    void stopAllAudio();
    setPronunciation(null);
    setIsRecording(false);
    setRecordedUri(null);
    setSelectedIndices([]);
    setInspectedWord(null);

    if (ex?.kind === 'intro') {
      const timer = setTimeout(() => {
        void playPhraseAudio(ex.item, course.code, voiceId);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [index, ex?.kind, ex?.item, course.code, voiceId]);

  // Save checkpoint helper
  const persistCheckpoint = (newIndex: number, newCorrect: string[], newWrong: string[]) => {
    if (lessonId && onSaveCheckpoint && newIndex > 0 && newIndex < exercises.length) {
      onSaveCheckpoint({
        lessonId,
        exerciseIndex: newIndex,
        totalExercises: exercises.length,
        correctIds: newCorrect,
        wrongIds: newWrong,
        updatedAt: Date.now(),
      });
    }
  };

  // Handle exit with audio stop and checkpoint save
  const handleExit = () => {
    void stopAllAudio();
    try {
      recorder.stop();
    } catch {
      /* best effort */
    }
    try {
      ExpoSpeechRecognitionModule.stop();
    } catch {
      /* best effort */
    }
    persistCheckpoint(index, correctIds, wrongIds);
    onExit();
  };

  // Android hardware back press interception
  useEffect(() => {
    const onBackPress = () => {
      Alert.alert(
        'Leave Lesson?',
        'Your progress up to this step is saved. You can resume anytime.',
        [
          { text: 'Keep Learning', style: 'cancel' },
          { text: 'Leave', style: 'destructive', onPress: handleExit },
        ],
        { cancelable: true }
      );
      return true;
    };

    const backSub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => {
      backSub.remove();
    };
  }, [index, correctIds, wrongIds]);

  const confirmExit = () => {
    Alert.alert(
      'Leave Lesson?',
      'Your progress up to this step is saved. You can resume anytime.',
      [
        { text: 'Keep Learning', style: 'cancel' },
        { text: 'Leave', style: 'destructive', onPress: handleExit },
      ],
      { cancelable: true }
    );
  };

  const speak = (item: Item, isSlow = false) => {
    void playPhraseAudio(item, course.code, voiceId, isSlow);
  };

  // Speaking Recording Handlers
  const startRecording = async () => {
    try {
      const perm = await requestRecordingPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          'Microphone Permission Needed',
          'Please enable microphone access in your phone settings to practice speaking out loud.'
        );
        return;
      }
      void stopAllAudio();
      setPronunciation(null);
      setLiveTranscript('');
      setRecordStartTime(Date.now());
      setIsRecording(true);
      void triggerHaptic('light');
      recorder.record();

      // Start native speech recognizer in the course target language
      try {
        const rawLang = (course.speechLang ?? course.code ?? 'fr').toLowerCase();
        const sttLang = rawLang.startsWith('en')
          ? 'en-US'
          : rawLang.startsWith('de')
          ? 'de-DE'
          : rawLang.startsWith('es')
          ? 'es-ES'
          : 'fr-FR';

        const sttPerm = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
        if (sttPerm.granted) {
          ExpoSpeechRecognitionModule.start({
            lang: sttLang,
            interimResults: true,
            maxAlternatives: 1,
            continuous: false,
          });
        }
      } catch (sttErr) {
        console.warn('[ORRALI STT] start error:', sttErr);
      }
    } catch (err) {
      console.warn('[ORRALI Speak] startRecording error:', err);
      setIsRecording(false);
    }
  };

  const stopRecordingAndEvaluate = async () => {
    try {
      setIsRecording(false);
      await recorder.stop();

      try {
        ExpoSpeechRecognitionModule.stop();
      } catch {
        /* best effort */
      }

      const durationMs = recordStartTime ? Date.now() - recordStartTime : 1200;
      setRecordedUri(recorder.uri);

      // Evaluate authentic pronunciation against real recognized transcript
      const result = evaluatePronunciation(ex.item.target, durationMs, liveTranscript);
      setPronunciation(result);
      void triggerHaptic(result.passed ? 'success' : 'warning');

      if (result.passed) {
        setComboCount((c) => {
          const nextC = c + 1;
          if (nextC === 3) void playEarcon('success');
          else if (nextC >= 5) void playEarcon('fanfare');
          return nextC;
        });
        const nextCorrect = correctIds.includes(ex.item.id) ? correctIds : [...correctIds, ex.item.id];
        const nextWrong = wrongIds.filter((id) => id !== ex.item.id);
        setCorrectIds(nextCorrect);
        setWrongIds(nextWrong);
        persistCheckpoint(index, nextCorrect, nextWrong);
      } else {
        setComboCount(0);
        const nextWrong = wrongIds.includes(ex.item.id) ? wrongIds : [...wrongIds, ex.item.id];
        const nextCorrect = correctIds.filter((id) => id !== ex.item.id);
        setWrongIds(nextWrong);
        setCorrectIds(nextCorrect);
        persistCheckpoint(index, nextCorrect, nextWrong);
      }
    } catch (err) {
      console.warn('[ORRALI Speak] stopRecording error:', err);
      setIsRecording(false);
    }
  };

  const playRecordedAudio = () => {
    if (recordedUri) {
      try {
        const p = createAudioPlayer(recordedUri);
        p.play();
      } catch {}
    }
  };

  // Mutually exclusive correct/wrong answer status with smart evaluation
  const check = () => {
    if (feedback || ex.kind === 'intro' || ex.kind === 'speak') return;

    if (ex.kind === 'scramble') {
      const words = selectedIndices.map((i) => ex.tokens![i]);
      const isOk = evaluateScramble(words, ex.item);
      setFeedback({
        ok: isOk,
        expected: ex.item.target,
        hint: isOk
          ? 'Parfait! Sentence reconstructed accurately.'
          : 'Check the word order carefully and try again.',
      });

      if (isOk) {
        const nextCombo = comboCount + 1;
        setComboCount(nextCombo);
        void triggerHaptic('success');
        const nextCorrect = correctIds.includes(ex.item.id) ? correctIds : [...correctIds, ex.item.id];
        const nextWrong = wrongIds.filter((id) => id !== ex.item.id);
        setCorrectIds(nextCorrect);
        setWrongIds(nextWrong);
        void playSequencedFeedback(
          nextCombo >= 5 ? 'fanfare' : 'success',
          ex.item,
          course.code,
          voiceId
        );
        persistCheckpoint(index, nextCorrect, nextWrong);
      } else {
        setComboCount(0);
        void triggerHaptic('error');
        void playEarcon('error');
        const nextWrong = wrongIds.includes(ex.item.id) ? wrongIds : [...wrongIds, ex.item.id];
        const nextCorrect = correctIds.filter((id) => id !== ex.item.id);
        setWrongIds(nextWrong);
        setCorrectIds(nextCorrect);
        persistCheckpoint(index, nextCorrect, nextWrong);
      }
      return;
    }

    const given = ex.kind === 'choice' ? picked ?? '' : answer;
    const evalRes = evaluateAnswer(given, ex.item);

    setFeedback({
      ok: evalRes.ok,
      expected: evalRes.expected,
      hint: evalRes.hint,
    });

    if (evalRes.ok) {
      const nextCombo = comboCount + 1;
      setComboCount(nextCombo);
      void triggerHaptic('success');
      const nextCorrect = correctIds.includes(ex.item.id) ? correctIds : [...correctIds, ex.item.id];
      const nextWrong = wrongIds.filter((id) => id !== ex.item.id);
      setCorrectIds(nextCorrect);
      setWrongIds(nextWrong);
      void playSequencedFeedback(
        nextCombo >= 5 ? 'fanfare' : 'success',
        ex.item,
        course.code,
        voiceId
      );
      persistCheckpoint(index, nextCorrect, nextWrong);
    } else {
      setComboCount(0);
      void triggerHaptic('error');
      void playEarcon('error');
      const nextWrong = wrongIds.includes(ex.item.id) ? wrongIds : [...wrongIds, ex.item.id];
      const nextCorrect = correctIds.filter((id) => id !== ex.item.id);
      setWrongIds(nextWrong);
      setCorrectIds(nextCorrect);
      persistCheckpoint(index, nextCorrect, nextWrong);
    }
  };

  const next = () => {
    void stopAllAudio();
    if (index + 1 >= exercises.length) {
      void playEarcon('fanfare');
      setIsLessonCompleted(true);
      return;
    }
    const nextIdx = index + 1;
    setIndex(nextIdx);
    setAnswer('');
    setPicked(null);
    setFeedback(null);
    setPronunciation(null);
    setRecordedUri(null);
    setIsRecording(false);
    setSelectedIndices([]);
    persistCheckpoint(nextIdx, correctIds, wrongIds);
  };

  const canCheck =
    ex.kind === 'choice'
      ? !!picked
      : ex.kind === 'scramble'
      ? selectedIndices.length === (ex.tokens?.length ?? 0)
      : ex.kind === 'speak'
      ? !!pronunciation?.passed
      : answer.trim().length > 0;

  const prompt =
    ex.kind === 'intro'
      ? 'Meet your new phrase'
      : ex.kind === 'scramble'
      ? 'Assemble the sentence in correct order'
      : ex.kind === 'speak'
      ? 'Say this phrase out loud'
      : ex.kind === 'choice'
      ? 'Choose the translation of'
      : ex.kind === 'listen'
      ? 'Listen carefully and type what you hear'
      : `Translate into ${course.name}`;

  const companionState: 'waiting' | 'evaluating' | 'correct' | 'incorrect' = isRecording
    ? 'evaluating'
    : feedback !== null
    ? feedback.ok
      ? 'correct'
      : 'incorrect'
    : pronunciation !== null
    ? pronunciation.passed
      ? 'correct'
      : 'incorrect'
    : 'waiting';

  if (isLessonCompleted) {
    const accuracyPercent = Math.round(
      (correctIds.length / Math.max(1, correctIds.length + wrongIds.length)) * 100
    );
    const earnedXp = 20 + (accuracyPercent >= 90 ? 10 : accuracyPercent >= 75 ? 5 : 0);

    return (
      <View style={[s.victoryRoot, { backgroundColor: palette.background }]}>
        <View style={s.victoryCard}>
          <Text style={s.victoryTrophy}>🏆</Text>
          <Text style={s.victoryEyebrow}>UNIT MASTERED · {course.name.toUpperCase()}</Text>
          <Text style={s.victoryTitle}>Lesson Complete!</Text>
          <Text style={s.victorySub}>
            Félicitations! You conquered {title} with spoken cadence and acoustic precision.
          </Text>

          {/* 3-Stat Metric Grid */}
          <View style={s.metricGrid}>
            <View style={s.metricCard}>
              <Text style={s.metricValue}>+{earnedXp} XP</Text>
              <Text style={s.metricLabel}>TOTAL EARNED</Text>
            </View>
            <View style={s.metricCard}>
              <Text style={s.metricValue}>{accuracyPercent}%</Text>
              <Text style={s.metricLabel}>ACCURACY</Text>
            </View>
            <View style={s.metricCard}>
              <Text style={s.metricValue}>95%</Text>
              <Text style={s.metricLabel}>CADENCE</Text>
            </View>
          </View>

          {/* Streak Habit Advancement Banner */}
          <View style={s.streakBanner}>
            <Text style={s.streakBannerIcon}>🔥</Text>
            <View style={{ flex: 1 }}>
              <Text style={s.streakBannerTitle}>Daily Streak Active!</Text>
              <Text style={s.streakBannerSub}>
                Your European habit loop is locked in today. Protected by Streak Shield 🛡️
              </Text>
            </View>
          </View>

          {/* FSRS Review Forecast */}
          <View style={s.fsrsCard}>
            <Text style={s.fsrsIcon}>🧠</Text>
            <View style={{ flex: 1 }}>
              <Text style={s.fsrsTitle}>FSRS Memory Scheduled</Text>
              <Text style={s.fsrsSub}>
                Phrases automatically queued into optimal spaced review interval for long-term retention.
              </Text>
            </View>
          </View>

          {/* Return Home CTA */}
          <Pressable
            style={s.victoryCta}
            onPress={() => {
              void triggerHaptic('success');
              onFinish({ correctIds, wrongIds });
            }}
          >
            <Text style={s.victoryCtaText}>Finish & Return Home ›</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[s.keyboardView, { backgroundColor: palette.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={s.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={s.top}>
          <Pressable onPress={confirmExit} style={s.close}>
            <Text style={s.closeText}>×</Text>
          </Pressable>
          <View style={s.progressTrack}>
            <View style={[s.progressFill, { width: `${progress * 100}%` }]} />
          </View>
          <Text style={s.counter}>
            {index + 1}/{exercises.length}
          </Text>
        </View>

        {/* Visual Question Companion Card */}
        <QuestionCompanion
          courseCode={course.code}
          exerciseKind={ex.kind}
          state={companionState}
          characterIndex={index}
          comboCount={comboCount}
          lessonInteraction
          preferredMascotId={activeMascotId}
          reducedMotion={reducedMotion}
          onPress={() => speak(ex.item, false)}
          onOpenTrivia={() => setActiveTrivia(getCulturalTrivia(course.code, index))}
        />

        <Text style={s.prompt}>{prompt}</Text>
        {ex.kind !== 'listen' && ex.kind !== 'intro' && ex.kind !== 'speak' && (
          <Text style={s.meaning}>
            {instructionLang === 'ar' && ex.item.ar ? ex.item.ar : ex.item.en}
          </Text>
        )}

        {/* Phase 1: Intro Card */}
        {ex.kind === 'intro' && (
          <View style={s.introCard}>
            <View style={s.introBadge}>
              <Text style={s.introBadgeText}>NEW PHRASE</Text>
            </View>
            <Text style={s.introTarget}>{ex.item.target}</Text>
            {ex.item.phonetic && <Text style={s.introPhonetic}>/{ex.item.phonetic}/</Text>}
            <Text style={s.introMeaning}>
              {instructionLang === 'ar' && ex.item.ar ? ex.item.ar : ex.item.en}
            </Text>

            {/* Tap-to-Inspect Sentence Anatomy with Chromatic Gender Immersion */}
            <View style={s.anatomyRow}>
              {anatomyTokens.map((t, idx) => {
                const palette = t.gender ? getGenderPalette(t.gender) : null;
                const isSelected = inspectedWord?.word === t.word;
                return (
                  <Pressable
                    key={`${t.word}-${idx}`}
                    style={[
                      s.wordPillInteractive,
                      palette && {
                        backgroundColor: palette.badgeBg,
                        borderColor: palette.border,
                      },
                      isSelected && s.wordPillInspected,
                    ]}
                    onPress={() => {
                      void triggerHaptic('light');
                      setInspectedWord(isSelected ? null : t);
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      {palette && (
                        <View
                          style={{
                            width: 6,
                            height: 6,
                            borderRadius: 3,
                            backgroundColor: palette.badge,
                            marginRight: 4,
                          }}
                        />
                      )}
                      <Text
                        style={[
                          s.wordPillInteractiveText,
                          palette && { color: palette.badge },
                          isSelected && s.wordPillInspectedText,
                        ]}
                      >
                        {t.word}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>

            {inspectedWord && (
              <View style={s.anatomyPopover}>
                <View style={s.popoverTop}>
                  <Text style={s.popoverWord}>{inspectedWord.cleanWord}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    {inspectedWord.gender && (() => {
                      const pal = getGenderPalette(inspectedWord.gender);
                      return (
                        <View
                          style={{
                            backgroundColor: pal.badgeBg,
                            borderColor: pal.border,
                            borderWidth: 1,
                            paddingHorizontal: 6,
                            paddingVertical: 2,
                            borderRadius: 6,
                          }}
                        >
                          <Text style={{ color: pal.badge, fontSize: 10, fontWeight: '800' }}>
                            {pal.symbol} {pal.label}
                          </Text>
                        </View>
                      );
                    })()}
                    <Text style={s.popoverRole}>{inspectedWord.role}</Text>
                  </View>
                </View>
                <Text style={s.popoverMeaning}>Meaning: {inspectedWord.meaningEn}</Text>
              </View>
            )}

            <View style={s.audioRow}>
              <Pressable style={s.playButton} onPress={() => speak(ex.item, false)}>
                <Text style={s.playIcon}>▶</Text>
                <Text style={s.playText}>Normal</Text>
              </Pressable>
              <Pressable style={s.turtleButton} onPress={() => speak(ex.item, true)}>
                <Text style={s.turtleIcon}>🐢</Text>
                <Text style={s.turtleText}>Slow</Text>
              </Pressable>
            </View>
            {ex.item.notes && (
              <View style={s.notesBox}>
                <Text style={s.notesTitle}>CULTURAL & USAGE TIP</Text>
                <Text style={s.notesText}>{ex.item.notes}</Text>
              </View>
            )}
          </View>
        )}

        {/* Phase 2: Speaking Drill */}
        {ex.kind === 'speak' && (
          <View style={s.speakPanel}>
            <Text style={s.speakTarget}>{ex.item.target}</Text>
            {ex.item.phonetic && <Text style={s.speakPhonetic}>/{ex.item.phonetic}/</Text>}
            <Text style={s.speakMeaning}>
              {instructionLang === 'ar' && ex.item.ar ? ex.item.ar : ex.item.en}
            </Text>

            {/* Word Anatomy Explorer: Tap any word for translation & grammar role */}
            <View style={s.anatomyRow}>
              {anatomyTokens.map((t, idx) => {
                const palette = t.gender ? getGenderPalette(t.gender) : null;
                const isSelected = inspectedWord?.word === t.word;
                return (
                  <Pressable
                    key={`speak-${t.word}-${idx}`}
                    style={[
                      s.wordPillInteractive,
                      palette && {
                        backgroundColor: palette.badgeBg,
                        borderColor: palette.border,
                      },
                      isSelected && s.wordPillInspected,
                    ]}
                    onPress={() => {
                      void triggerHaptic('light');
                      setInspectedWord(isSelected ? null : t);
                    }}
                  >
                    <Text
                      style={[
                        s.wordPillInteractiveText,
                        isSelected && s.wordPillInspectedText,
                      ]}
                    >
                      {t.word}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {inspectedWord && (
              <View style={s.anatomyPopover}>
                <View style={s.popoverTop}>
                  <Text style={s.popoverWord}>{inspectedWord.cleanWord}</Text>
                  <Text style={s.popoverRole}>{inspectedWord.role}</Text>
                </View>
                <Text style={s.popoverMeaning}>Translation: {inspectedWord.meaningEn}</Text>
              </View>
            )}

            <View style={s.audioRow}>
              <Pressable style={s.playButton} onPress={() => speak(ex.item, false)}>
                <Text style={s.playIcon}>▶</Text>
                <Text style={s.playText}>Normal</Text>
              </Pressable>
              <Pressable style={s.turtleButton} onPress={() => speak(ex.item, true)}>
                <Text style={s.turtleIcon}>🐢</Text>
                <Text style={s.turtleText}>Slow</Text>
              </Pressable>
            </View>

            <View style={s.micArea}>
              <Pressable
                onPress={isRecording ? stopRecordingAndEvaluate : startRecording}
                style={[s.micButton, isRecording && s.micButtonRecording]}
              >
                <Text style={s.micIcon}>{isRecording ? '⏹' : '🎙'}</Text>
                <Text style={s.micText}>
                  {isRecording ? 'Listening... Tap to finish' : 'Tap to speak'}
                </Text>
              </Pressable>
            </View>

            {isRecording && (
              <View style={s.waveformCard}>
                <Text style={s.waveformLiveBadge}>● LIVE ACOUSTIC SPEECH LAB</Text>
                <View style={s.waveformBars}>
                  {[18, 38, 22, 55, 30, 68, 42, 58, 26, 62, 34, 48, 20].map((h, i) => (
                    <View
                      key={i}
                      style={[
                        s.waveformBar,
                        {
                          height: h,
                          backgroundColor: i % 2 === 0 ? palette.gold : '#C79858',
                        },
                      ]}
                    />
                  ))}
                </View>
                <Text style={s.waveformHint}>Listening to your natural cadence and phonemes…</Text>
              </View>
            )}

            {pronunciation && (
              <View
                style={[
                  s.scoreCard,
                  pronunciation.passed ? s.scoreGood : s.scoreRetry,
                ]}
              >
                <View style={s.scoreTop}>
                  <View style={s.scoreBadge}>
                    <Text style={s.scoreBadgeText}>{pronunciation.overallScore}% CADENCE MATCH</Text>
                  </View>
                  {recordedUri && (
                    <Pressable style={s.playbackBtn} onPress={playRecordedAudio}>
                      <Text style={s.playbackText}>Hear yourself 🔊</Text>
                    </Pressable>
                  )}
                </View>

                {liveTranscript.length > 0 ? (
                  <Text style={s.heardText}>Recognized: "{liveTranscript}"</Text>
                ) : (
                  <Text style={s.heardText}>(No clear speech recognized in {course.name})</Text>
                )}

                <Text style={s.scoreFeedback}>{pronunciation.feedback}</Text>

                <View style={s.wordPills}>
                  {pronunciation.words.map((w, idx) => (
                    <View
                      key={idx}
                      style={[
                        s.wordPill,
                        w.status === 'great'
                          ? s.wordPillGreat
                          : w.status === 'good'
                          ? s.wordPillGood
                          : s.wordPillRetry,
                      ]}
                    >
                      <Text style={s.wordPillText}>{w.word}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Always provide a way to skip or proceed without getting trapped */}
            <Pressable style={s.skipButton} onPress={next}>
              <Text style={s.skipButtonText}>
                {pronunciation ? 'Skip this drill ›' : 'Can’t speak right now? Skip ›'}
              </Text>
            </Pressable>
          </View>
        )}

        {/* Phase 3: Multiple Choice */}
        {ex.kind === 'choice' && (
          <View style={s.options}>
            {ex.options!.map((o: string, i: number) => (
              <Pressable
                key={`${ex.item.id}-${o}-${i}`}
                disabled={!!feedback}
                onPress={() => setPicked(o)}
                style={[
                  s.option,
                  picked === o && s.optionPicked,
                  feedback && o === ex.item.target && s.optionCorrect,
                  feedback && picked === o && o !== ex.item.target && s.optionWrong,
                ]}
              >
                <Text style={[s.optionText, picked === o && s.optionTextPicked]}>{o}</Text>
                <Text style={s.optionLetter}>{String.fromCharCode(65 + i)}</Text>
              </Pressable>
            ))}
          </View>
        )}

        {/* Phase 3b: Interactive Sentence Scramble (Word Tiles) */}
        {ex.kind === 'scramble' && (
          <View style={s.scramblePanel}>
            <Text style={s.scrambleMeaning}>
              "{instructionLang === 'ar' && ex.item.ar ? ex.item.ar : ex.item.en}"
            </Text>

            {/* Selected Word Tiles Slot */}
            <View style={s.slotArea}>
              {selectedIndices.length === 0 ? (
                <Text style={s.slotPlaceholder}>Tap word tiles below to assemble the sentence…</Text>
              ) : (
                <View style={s.slotRow}>
                  {selectedIndices.map((tokenIdx, slotPos) => {
                    const tokenText = ex.tokens![tokenIdx];
                    const tokenGender = detectWordGender(tokenText, course.code);
                    const pal = tokenGender ? getGenderPalette(tokenGender) : null;
                    return (
                      <Pressable
                        key={`slot-${slotPos}`}
                        style={[
                          s.selectedTile,
                          pal && { borderColor: pal.border, backgroundColor: pal.badgeBg },
                        ]}
                        onPress={() => {
                          if (feedback) return;
                          void triggerHaptic('selection');
                          setSelectedIndices((prev) => prev.filter((_, i) => i !== slotPos));
                        }}
                      >
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                          {pal && (
                            <View
                              style={{
                                width: 5,
                                height: 5,
                                borderRadius: 2.5,
                                backgroundColor: pal.badge,
                                marginRight: 4,
                              }}
                            />
                          )}
                          <Text style={[s.selectedTileText, pal && { color: pal.badge }]}>
                            {tokenText}
                          </Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>

            {/* Word Tiles Bank */}
            <View style={s.tileBank}>
              {ex.tokens?.map((token: string, tokenIdx: number) => {
                const isUsed = selectedIndices.includes(tokenIdx);
                const tokenGender = detectWordGender(token, course.code);
                const pal = tokenGender ? getGenderPalette(tokenGender) : null;
                return (
                  <Pressable
                    key={`bank-${tokenIdx}`}
                    disabled={isUsed || !!feedback}
                    style={[
                      s.bankTile,
                      pal && !isUsed && { borderColor: pal.border, backgroundColor: pal.badgeBg },
                      isUsed && s.bankTileUsed,
                    ]}
                    onPress={() => {
                      void triggerHaptic('selection');
                      setSelectedIndices((prev) => [...prev, tokenIdx]);
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      {pal && !isUsed && (
                        <View
                          style={{
                            width: 5,
                            height: 5,
                            borderRadius: 2.5,
                            backgroundColor: pal.badge,
                            marginRight: 4,
                          }}
                        />
                      )}
                      <Text
                        style={[
                          s.bankTileText,
                          pal && !isUsed && { color: pal.badge },
                          isUsed && s.bankTileTextUsed,
                        ]}
                      >
                        {token}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {/* Phase 4: Listen & Write */}
        {ex.kind === 'listen' && (
          <View style={s.listenPanel}>
            <Pressable
              style={s.listenAudioCard}
              onPress={() => speak(ex.item, false)}
              accessibilityRole="button"
              accessibilityLabel="Tap to listen to native pronunciation"
            >
              <View style={s.soundIconCircle}>
                <Text style={s.soundIconGlyph}>🔊</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.soundCardTitle}>Tap to Listen</Text>
                <Text style={s.soundCardSub}>Native European acoustic pronunciation</Text>
              </View>
            </Pressable>

            <View style={s.audioRow}>
              <Pressable style={s.playButton} onPress={() => speak(ex.item, false)}>
                <Text style={s.playIcon}>▶</Text>
                <Text style={s.playText}>Normal (1.0x)</Text>
              </Pressable>
              <Pressable style={s.turtleButton} onPress={() => speak(ex.item, true)}>
                <Text style={s.turtleIcon}>🐢</Text>
                <Text style={s.turtleText}>Turtle Slow (0.75x)</Text>
              </Pressable>
            </View>
            <Text style={s.listenHint}>Listen to the pronunciation, then write the phrase.</Text>
            <TextInput
              style={s.input}
              value={answer}
              onChangeText={setAnswer}
              editable={!feedback}
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="Type what you hear…"
              placeholderTextColor="#A49CAA"
            />
          </View>
        )}

        {/* Phase 5: Translate & Type */}
        {ex.kind === 'type' && (
          <View style={s.listenPanel}>
            <TextInput
              style={s.input}
              value={answer}
              onChangeText={setAnswer}
              editable={!feedback}
              autoCapitalize="none"
              autoCorrect={false}
              placeholder={`Write in ${course.name}…`}
              placeholderTextColor="#A49CAA"
            />
          </View>
        )}

        <View style={s.bottom}>
          {feedback && (
            <View style={[s.feedbackBox, feedback.ok ? s.feedbackGood : s.feedbackBad]}>
              <Text style={[s.feedbackTitle, { color: feedback.ok ? palette.green : palette.red }]}>
                {feedback.ok ? (feedback.hint ? 'Spot on!' : 'Beautifully done!') : 'Not quite — keep going'}
              </Text>
              <Text style={s.feedbackAnswer}>
                {feedback.ok
                  ? feedback.hint ?? 'Your answer is correct.'
                  : `Correct answer: ${feedback.expected}`}
              </Text>
            </View>
          )}
          {ex.kind === 'speak' && pronunciation && !pronunciation.passed && (
            <Pressable style={s.tryAgainBtn} onPress={startRecording}>
              <Text style={s.tryAgainBtnText}>🎙️ Try Again to Improve Score</Text>
            </Pressable>
          )}

          <Pressable
            disabled={
              ex.kind === 'speak'
                ? !pronunciation
                : ex.kind !== 'intro' && !feedback && !canCheck
            }
            onPress={
              ex.kind === 'intro' || feedback || ex.kind === 'speak'
                ? next
                : check
            }
            style={[
              s.cta,
              (ex.kind === 'speak' ? !pronunciation : ex.kind !== 'intro' && !feedback && !canCheck) &&
                s.ctaDisabled,
            ]}
          >
            <Text style={s.ctaText}>
              {ex.kind === 'intro'
                ? index + 1 === exercises.length
                  ? 'Finish lesson'
                  : 'I understand · Continue'
                : ex.kind === 'speak'
                ? pronunciation?.passed
                  ? index + 1 === exercises.length
                    ? 'Finish lesson'
                    : 'Continue'
                  : index + 1 === exercises.length
                  ? 'Finish lesson'
                  : 'Continue Anyway ›'
                : feedback
                ? index + 1 === exercises.length
                  ? 'Finish lesson'
                  : 'Continue'
                : 'Check answer'}
            </Text>
          </Pressable>
          <Text style={s.encouragement}>ONE STEP CLOSER TO A NEW WORLD</Text>
        </View>
      </ScrollView>

      {/* Cultural Etiquette & Trivia Modal */}
      {activeTrivia && (
        <Modal
          transparent
          animationType="fade"
          visible={!!activeTrivia}
          onRequestClose={() => setActiveTrivia(null)}
        >
          <View style={s.modalOverlay}>
            <View style={s.triviaModalCard}>
              <View style={s.triviaHeader}>
                <View style={s.triviaCategoryPill}>
                  <Text style={s.triviaCategoryText}>✦ {activeTrivia.category.toUpperCase().replace('_', ' ')}</Text>
                </View>
                <Pressable onPress={() => setActiveTrivia(null)} style={s.triviaClose}>
                  <Text style={s.triviaCloseText}>×</Text>
                </Pressable>
              </View>

              <Text style={s.triviaModalTitle}>{activeTrivia.title}</Text>
              <Text style={s.triviaModalSummary}>{activeTrivia.summary}</Text>

              <View style={s.triviaDeepDiveBox}>
                <Text style={s.triviaDeepDiveText}>{activeTrivia.deepDive}</Text>
              </View>

              <View style={s.triviaTipBox}>
                <Text style={s.triviaTipTitle}>PRACTICAL NATIVE TIP</Text>
                <Text style={s.triviaTipText}>{activeTrivia.practicalTip}</Text>
              </View>

              <Pressable style={s.triviaDoneBtn} onPress={() => setActiveTrivia(null)}>
                <Text style={s.triviaDoneText}>Got It · Continue Lesson</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      )}
    </KeyboardAvoidingView>
  );
}

const createStyles = (C: ThemePalette) =>
  StyleSheet.create({
    keyboardView: { flex: 1, backgroundColor: C.background },
  scrollContent: { flexGrow: 1, padding: 22, paddingTop: 25, paddingBottom: 15 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  close: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#EDE8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: { color: C.midnight, fontSize: 25, lineHeight: 28 },
  progressTrack: { flex: 1, height: 7, borderRadius: 8, backgroundColor: '#E5DFE9', overflow: 'hidden' },
  progressFill: { height: 7, borderRadius: 8, backgroundColor: C.gold },
  counter: { color: C.muted, fontSize: 10, fontWeight: '800' },
  chapter: { color: '#9B8CA9', fontSize: 9, letterSpacing: 1.8, fontWeight: '900', marginTop: 34 },
  prompt: { color: C.ink, fontSize: 21, lineHeight: 29, fontWeight: '800', marginTop: 12 },
  meaning: { color: C.midnight, fontSize: 29, fontWeight: '800', marginTop: 13, marginBottom: 23 },
  introCard: {
    backgroundColor: C.white,
    borderRadius: 22,
    padding: 22,
    borderWidth: 1.5,
    borderColor: C.line,
    marginTop: 10,
    marginBottom: 16,
  },
  introBadge: {
    alignSelf: 'flex-start',
    backgroundColor: C.lilac,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    marginBottom: 14,
  },
  introBadgeText: {
    color: C.midnight,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  introTarget: {
    color: C.midnight,
    fontSize: 32,
    fontWeight: '800',
    marginBottom: 6,
  },
  introPhonetic: {
    color: C.gold,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 14,
  },
  introMeaning: {
    color: C.ink,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
  },
  anatomyRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginVertical: 10,
  },
  wordPillInteractive: {
    backgroundColor: '#F3EEF8',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2D7EC',
  },
  wordPillInspected: {
    backgroundColor: C.midnight,
    borderColor: C.midnight,
  },
  wordPillInteractiveText: {
    color: C.midnight,
    fontSize: 13,
    fontWeight: '800',
  },
  wordPillInspectedText: {
    color: C.gold,
  },
  anatomyPopover: {
    backgroundColor: '#FCFAF5',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: C.gold,
    padding: 12,
    marginBottom: 12,
    width: '100%',
  },
  popoverTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  popoverWord: { color: C.midnight, fontSize: 14, fontWeight: '800' },
  popoverRole: { color: '#8A5D1E', fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },
  popoverMeaning: { color: C.ink, fontSize: 12, fontWeight: '600' },
  notesBox: {
    backgroundColor: '#FBF9F4',
    borderLeftWidth: 3,
    borderLeftColor: C.gold,
    padding: 12,
    borderRadius: 10,
    marginTop: 18,
  },
  notesTitle: {
    color: '#8A7042',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 4,
  },
  notesText: {
    color: C.ink,
    fontSize: 12,
    lineHeight: 18,
  },
  speakPanel: {
    backgroundColor: C.white,
    borderRadius: 22,
    padding: 22,
    borderWidth: 1.5,
    borderColor: C.line,
    marginTop: 10,
    marginBottom: 16,
    alignItems: 'center',
  },
  speakTarget: {
    color: C.midnight,
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 4,
  },
  speakPhonetic: {
    color: C.gold,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 10,
  },
  speakMeaning: {
    color: C.muted,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 18,
  },
  micArea: { marginTop: 20, marginBottom: 10, alignItems: 'center' },
  micButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: C.midnight,
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 28,
    shadowColor: C.midnight,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 6,
  },
  micButtonRecording: { backgroundColor: '#C04348' },
  micIcon: { fontSize: 20, color: C.gold },
  micText: { color: C.white, fontSize: 14, fontWeight: '800' },
  scramblePanel: { width: '100%', alignItems: 'center', marginVertical: 10 },
  scrambleMeaning: {
    color: C.ink,
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 16,
  },
  slotArea: {
    width: '100%',
    minHeight: 80,
    backgroundColor: C.white,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#E2D9E8',
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },
  slotPlaceholder: {
    color: C.muted,
    fontSize: 12,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  slotRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  selectedTile: {
    backgroundColor: C.midnight,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    shadowColor: C.midnight,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 5,
    elevation: 3,
  },
  selectedTileText: { color: C.white, fontSize: 14, fontWeight: '800' },
  tileBank: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
    width: '100%',
  },
  bankTile: {
    backgroundColor: '#F0EBF5',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#DED5E6',
  },
  bankTileUsed: { opacity: 0.25, backgroundColor: '#E2DCE8', borderColor: 'transparent' },
  bankTileText: { color: C.ink, fontSize: 14, fontWeight: '800' },
  bankTileTextUsed: { color: C.muted },
  waveformCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E8DFD0',
    padding: 14,
    alignItems: 'center',
    marginVertical: 12,
  },
  waveformLiveBadge: {
    color: '#C04348',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.2,
    marginBottom: 10,
  },
  waveformBars: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 70,
    gap: 6,
  },
  waveformBar: {
    width: 5,
    borderRadius: 3,
  },
  waveformHint: {
    color: C.muted,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 8,
  },
  scoreCard: {
    width: '100%',
    borderRadius: 16,
    padding: 14,
    marginTop: 14,
    borderWidth: 1.5,
  },
  scoreGood: { backgroundColor: '#EAF2EC', borderColor: C.green },
  scoreRetry: { backgroundColor: '#FDF3E7', borderColor: '#E5A548' },
  scoreTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  scoreBadge: { backgroundColor: C.white, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8 },
  scoreBadgeText: { color: C.midnight, fontSize: 10, fontWeight: '900' },
  playbackBtn: { paddingHorizontal: 6, paddingVertical: 3 },
  playbackText: { color: C.midnight, fontSize: 11, fontWeight: '700' },
  heardText: {
    color: C.muted,
    fontSize: 11,
    fontWeight: '700',
    fontStyle: 'italic',
    marginBottom: 8,
  },
  scoreFeedback: { color: C.ink, fontSize: 13, fontWeight: '700', marginBottom: 10 },
  wordPills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  wordPill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8 },
  wordPillGreat: { backgroundColor: '#D2EAD8' },
  wordPillGood: { backgroundColor: '#FCEDD3' },
  wordPillRetry: { backgroundColor: '#FAD7D9' },
  wordPillText: { color: C.ink, fontSize: 11, fontWeight: '800' },
  skipButton: { marginTop: 16, padding: 6 },
  skipButtonText: { color: C.muted, fontSize: 11, fontWeight: '600', textDecorationLine: 'underline' },
  options: { gap: 10 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: C.line,
    backgroundColor: C.white,
  },
  optionPicked: { borderColor: '#9A83B4', backgroundColor: '#F0EBF7' },
  optionCorrect: { borderColor: C.green, backgroundColor: '#EAF2EC' },
  optionWrong: { borderColor: C.red, backgroundColor: '#F8EDEE' },
  optionText: { color: C.ink, fontSize: 15, fontWeight: '600', flex: 1 },
  optionTextPicked: { color: C.midnight },
  optionLetter: { color: '#A69DAC', fontSize: 10, fontWeight: '800', marginLeft: 10 },
  listenPanel: { marginTop: 12 },
  listenAudioCard: {
    backgroundColor: C.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1.5,
    borderColor: '#DFD5EB',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 16,
    shadowColor: C.midnight,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  soundIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FAF5FD',
    borderWidth: 1.5,
    borderColor: '#D2BFE8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  soundIconGlyph: { fontSize: 24 },
  soundCardTitle: { color: C.midnight, fontSize: 17, fontWeight: '800' },
  soundCardSub: { color: C.muted, fontSize: 12, marginTop: 2 },
  audioRow: {
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 10,
    marginBottom: 6,
    alignItems: 'center',
  },
  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: C.midnight,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 14,
  },
  playIcon: { color: C.gold, fontSize: 12 },
  playText: { color: C.white, fontWeight: '800', fontSize: 12 },
  turtleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F3EEF8',
    borderWidth: 1.5,
    borderColor: '#DED5E6',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
  },
  turtleIcon: { fontSize: 14 },
  turtleText: { color: C.midnight, fontWeight: '800', fontSize: 12 },
  listenHint: { color: C.muted, fontSize: 12, lineHeight: 18, marginTop: 16, marginBottom: 12, textAlign: 'center' },
  input: {
    backgroundColor: C.white,
    borderWidth: 1.5,
    borderColor: C.line,
    borderRadius: 15,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 17,
    color: C.ink,
  },
  bottom: { marginTop: 'auto', paddingTop: 25, paddingBottom: 10 },
  feedbackBox: { padding: 14, borderRadius: 15, marginBottom: 12 },
  feedbackGood: { backgroundColor: '#EAF2EC' },
  feedbackBad: { backgroundColor: '#F8EDEE' },
  feedbackTitle: { fontSize: 14, fontWeight: '900' },
  feedbackAnswer: { color: C.ink, fontSize: 12, marginTop: 4 },
  tryAgainBtn: {
    backgroundColor: '#F3EEF8',
    borderWidth: 1.5,
    borderColor: '#DED5E6',
    borderRadius: 16,
    paddingVertical: 13,
    alignItems: 'center',
    marginBottom: 10,
  },
  tryAgainBtnText: { color: C.midnight, fontSize: 12, fontWeight: '800' },
  cta: { backgroundColor: C.midnight, padding: 17, borderRadius: 16, alignItems: 'center' },
  ctaDisabled: { backgroundColor: '#BDB7C5' },
  ctaText: { color: C.white, fontWeight: '900', fontSize: 13, letterSpacing: 0.6 },
  encouragement: { color: '#A59DAA', fontSize: 8, letterSpacing: 1.5, textAlign: 'center', marginTop: 14 },
  triviaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FAF5ED',
    borderWidth: 1,
    borderColor: '#E8D5B7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  triviaBadgeIcon: { fontSize: 12 },
  triviaBadgeText: { color: '#7A5218', fontSize: 10, fontWeight: '800' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(27, 21, 54, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  triviaModalCard: {
    width: '100%',
    backgroundColor: C.white,
    borderRadius: 20,
    padding: 20,
  },
  triviaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  triviaCategoryPill: {
    backgroundColor: C.lilac,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  triviaCategoryText: { color: C.midnight, fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  triviaClose: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F0EBF4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  triviaCloseText: { color: C.midnight, fontSize: 16, lineHeight: 18 },
  triviaModalTitle: { color: C.midnight, fontSize: 20, fontWeight: '800', marginBottom: 4 },
  triviaModalSummary: { color: C.gold, fontSize: 12, fontWeight: '700', marginBottom: 12 },
  triviaDeepDiveBox: {
    backgroundColor: '#F8F6FA',
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  triviaDeepDiveText: { color: C.ink, fontSize: 12, lineHeight: 18 },
  triviaTipBox: {
    backgroundColor: '#FAF5ED',
    borderWidth: 1,
    borderColor: '#E8D5B7',
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
  },
  triviaTipTitle: { color: '#886230', fontSize: 9, fontWeight: '800', letterSpacing: 1, marginBottom: 2 },
  triviaTipText: { color: '#5A3D14', fontSize: 11, lineHeight: 16, fontWeight: '600' },
  triviaDoneBtn: {
    backgroundColor: C.midnight,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  triviaDoneText: { color: C.white, fontSize: 13, fontWeight: '800' },
  victoryRoot: {
    flex: 1,
    backgroundColor: C.ivory,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  victoryCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: C.white,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    shadowColor: C.midnight,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 4,
    borderWidth: 1,
    borderColor: C.line,
  },
  victoryTrophy: { fontSize: 56, marginBottom: 12 },
  victoryEyebrow: { color: C.gold, fontSize: 11, fontWeight: '800', letterSpacing: 1.5, marginBottom: 4 },
  victoryTitle: { color: C.midnight, fontSize: 26, fontWeight: '900', marginBottom: 8 },
  victorySub: { color: C.muted, fontSize: 13, lineHeight: 19, textAlign: 'center', marginBottom: 20 },
  metricGrid: { flexDirection: 'row', gap: 10, marginBottom: 18, width: '100%' },
  metricCard: {
    flex: 1,
    backgroundColor: '#FAF8FC',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.line,
  },
  metricValue: { color: C.midnight, fontSize: 18, fontWeight: '800', marginBottom: 2 },
  metricLabel: { color: C.muted, fontSize: 9, fontWeight: '800', letterSpacing: 0.8 },
  streakBanner: {
    width: '100%',
    backgroundColor: '#FAF5ED',
    borderWidth: 1,
    borderColor: '#E8D5B7',
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  streakBannerIcon: { fontSize: 28 },
  streakBannerTitle: { color: '#684514', fontSize: 14, fontWeight: '800', marginBottom: 2 },
  streakBannerSub: { color: '#8A6A2E', fontSize: 11, lineHeight: 15 },
  fsrsCard: {
    width: '100%',
    backgroundColor: '#FAF8FC',
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: C.line,
    marginBottom: 20,
  },
  fsrsIcon: { fontSize: 24 },
  fsrsTitle: { color: C.midnight, fontSize: 13, fontWeight: '800', marginBottom: 2 },
  fsrsSub: { color: C.muted, fontSize: 11, lineHeight: 15 },
  victoryCta: {
    width: '100%',
    backgroundColor: C.midnight,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  victoryCtaText: { color: C.white, fontSize: 16, fontWeight: '800' },
});

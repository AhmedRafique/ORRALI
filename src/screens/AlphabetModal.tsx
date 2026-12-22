import React, { useState, useEffect, useMemo } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { triggerHaptic } from '../sensory';
import { speakNaturalPhrase } from '../audio';
import { Course, LangCode } from '../types';
import {
  ALPHABET_REGISTRY,
  MINIMAL_PAIRS_REGISTRY,
  NUMBER_WORDS_REGISTRY,
  SPECIAL_KEYBOARD_KEYS,
  LetterRecord,
  MinimalPair,
} from '../alphabet';
import { LEVEL0_LESSON_KEYS, Level0LessonKey } from './level0/constants';
import {
  generateLevel0Quiz,
  evaluateLevel0Quiz,
  Level0QuizQuestion,
  QuizEvaluationResult,
} from './level0/quizEngine';
import { useTheme } from '../theme/ThemeContext';
import { ThemePalette } from '../theme';
import { useMotion } from '../animation/AnimationContext';

interface Props {
  visible: boolean;
  course: Course;
  initialTab?: 'alphabet' | 'numbers' | 'tens';
  instructionLang?: 'en' | 'ar';
  onClose: () => void;
  onCompleteLesson?: (lessonKey: string, earnedXp: number) => void;
}

export default function AlphabetModal({
  visible,
  course,
  initialTab = 'alphabet',
  instructionLang = 'en',
  onClose,
  onCompleteLesson,
}: Props) {
  const { palette } = useTheme();
  const { reducedMotion } = useMotion();
  const s = useMemo(function () {
    return createStyles(palette);
  }, [palette]);
  const C = palette;

  const isAr = instructionLang === 'ar';
  const [tab, setTab] = useState<'alphabet' | 'numbers' | 'tens'>(initialTab);
  const [selectedLetter, setSelectedLetter] = useState<LetterRecord | null>(null);

  // Dynamic 8-question quiz state (R2)
  const [isQuizMode, setIsQuizMode] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<Level0QuizQuestion[]>([]);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizResult, setQuizResult] = useState<QuizEvaluationResult | null>(null);

  useEffect(() => {
    if (initialTab) {
      setTab(initialTab);
      setIsQuizMode(false);
      setQuizAnswers({});
      setQuizResult(null);
    }
  }, [initialTab, visible]);

  if (!visible) return null;

  const activeLessonKey: Level0LessonKey =
    tab === 'tens'
      ? LEVEL0_LESSON_KEYS.TENS
      : tab === 'numbers'
      ? LEVEL0_LESSON_KEYS.NUMBERS
      : LEVEL0_LESSON_KEYS.ALPHABET;

  const letters = ALPHABET_REGISTRY[course.code] ?? ALPHABET_REGISTRY.en;
  const diacritics = SPECIAL_KEYBOARD_KEYS[course.code] ?? [];

  const numberWords =
    tab === 'tens'
      ? NUMBER_WORDS_REGISTRY.filter((n) => n.language === course.code && n.digit >= 30)
      : NUMBER_WORDS_REGISTRY.filter((n) => n.language === course.code && n.digit <= 20);

  const handleStartQuiz = () => {
    void triggerHaptic('selection');
    const questions = generateLevel0Quiz(activeLessonKey, course.code);
    setQuizQuestions(questions);
    setQuizAnswers({});
    setQuizResult(null);
    setIsQuizMode(true);
  };

  const handleSelectQuizAnswer = (qId: string, choice: string) => {
    void triggerHaptic('selection');
    const updated = { ...quizAnswers, [qId]: choice };
    setQuizAnswers(updated);

    if (Object.keys(updated).length === quizQuestions.length) {
      const result = evaluateLevel0Quiz(updated, quizQuestions);
      setQuizResult(result);
      if (result.passed) {
        void triggerHaptic('success');
      } else {
        void triggerHaptic('error');
      }
    }
  };

  const handlePlayLetter = (l: LetterRecord) => {
    void triggerHaptic('selection');
    setSelectedLetter(l);
    // Speaks letter name ONLY - zero auto-chaining (ORR-ALP-004 / F-09)
    void speakNaturalPhrase(l.letterName ?? l.char, course.code);
  };

  const handlePlaySound = (soundIpa: string) => {
    void triggerHaptic('light');
    // Speaks letter sound alone
    void speakNaturalPhrase(soundIpa.replace(/\//g, ''), course.code);
  };

  const handlePlayWord = (word: string) => {
    void triggerHaptic('light');
    void speakNaturalPhrase(word, course.code);
  };

  return (
    <Modal visible={visible} animationType={reducedMotion ? 'none' : 'slide'} onRequestClose={onClose}>
      <View style={s.root}>
        {/* Header */}
        <View style={s.header}>
          <View>
            <Text style={s.eyebrow}>LEVEL 0 · KINDERGARTEN PHONICS & SOUNDS</Text>
            <Text style={s.title}>{course.name} Alphabet & Literacy</Text>
            <Text style={s.subtitle}>
              Master letter sounds, handwriting strokes, and pure pronunciation from zero.
            </Text>
          </View>
          <Pressable style={s.closeBtn} onPress={onClose} hitSlop={12}>
            <Text style={s.closeText}>×</Text>
          </Pressable>
        </View>

        {/* Tab Switcher */}
        <View style={s.tabBar}>
          {[
            { id: 'alphabet' as const, label: isAr ? '🔤 الحروف (A–Z)' : '🔤 Letters (A–Z)' },
            { id: 'numbers' as const, label: isAr ? '🔢 الأرقام (0–20)' : '🔢 Numbers (0–20)' },
            { id: 'tens' as const, label: isAr ? '💯 العشرات والآلاف' : '💯 Tens & 1,000' },
          ].map((t) => (
            <Pressable
              key={t.id}
              style={[s.tabBtn, tab === t.id && s.tabBtnActive]}
              onPress={() => {
                void triggerHaptic('selection');
                setTab(t.id);
                setIsQuizMode(false);
                setQuizAnswers({});
                setQuizResult(null);
              }}
            >
              <Text style={[s.tabText, tab === t.id && s.tabTextActive]}>{t.label}</Text>
            </Pressable>
          ))}
        </View>

        <ScrollView style={s.scroll} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
          {/* TAB 1: ALPHABET LETTERS */}
          {tab === 'alphabet' && (
            <View>
              {/* Special Diacritics Bar */}
              {diacritics.length > 0 && (
                <View style={s.diacriticsCard}>
                  <Text style={s.diacriticsTitle}>KEY ACCENTS & SPECIAL CHARACTERS</Text>
                  <View style={s.diacriticsList}>
                    {diacritics.map((char) => (
                      <Pressable
                        key={char}
                        style={s.diacriticPill}
                        onPress={() => {
                          void triggerHaptic('light');
                          void speakNaturalPhrase(char, course.code);
                        }}
                      >
                        <Text style={s.diacriticText}>{char}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              )}

              {/* Letter Grid */}
              <Text style={s.sectionHeader}>TAP ANY LETTER TO HEAR SOUND & WORDS</Text>
              <View style={s.letterGrid}>
                {letters.map((l) => {
                  const isSelected = selectedLetter?.char === l.char;
                  return (
                    <Pressable
                      key={l.char}
                      style={[s.letterCard, isSelected && s.letterCardSelected]}
                      onPress={() => handlePlayLetter(l)}
                    >
                      <Text style={s.charUpper}>{l.uppercase}</Text>
                      <Text style={s.charLower}>{l.lowercase}</Text>
                      <Pressable
                        style={s.soundPill}
                        onPress={(e) => {
                          e.stopPropagation();
                          handlePlaySound(l.soundIpa);
                        }}
                      >
                        <Text style={s.soundText}>🔊 {l.soundIpa}</Text>
                      </Pressable>
                    </Pressable>
                  );
                })}
              </View>

              {/* Selected Letter Inspection Card */}
              {selectedLetter && (
                <View style={s.detailCard}>
                  <View style={s.detailTop}>
                    <View style={s.detailCharBox}>
                      <Text style={s.detailChar}>
                        {selectedLetter.uppercase} {selectedLetter.lowercase}
                      </Text>
                    </View>
                    <View style={s.detailActionsRow}>
                      <Pressable
                        style={s.detailSpeakBtn}
                        onPress={() => handlePlayLetter(selectedLetter)}
                      >
                        <Text style={s.detailSpeakIcon}>
                          🔊 {isAr ? 'اسم الحرف' : 'Name'}: "{selectedLetter.letterName}"
                        </Text>
                      </Pressable>
                      <Pressable
                        style={s.detailSoundBtn}
                        onPress={() => handlePlaySound(selectedLetter.soundIpa)}
                      >
                        <Text style={s.detailSoundIcon}>
                          👂 {isAr ? 'صوت الحرف' : 'Sound'}: {selectedLetter.soundIpa}
                        </Text>
                      </Pressable>
                    </View>
                  </View>

                  <Text style={s.examplesHeader}>
                    {isAr
                      ? 'كلمات الأمثلة المصوّرة (اضغط للاستماع فقط):'
                      : 'PICTURE WORDS (CLICK TO LISTEN ALONE):'}
                  </Text>
                  <View style={s.examplesList}>
                    {selectedLetter.exampleWords.map((ex, i) => (
                      <Pressable
                        key={i}
                        style={s.exampleItem}
                        onPress={() => handlePlayWord(ex.word)}
                      >
                        <Text style={s.exampleEmoji}>{ex.pictureEmoji}</Text>
                        <View style={{ flex: 1 }}>
                          <Text style={s.exampleTarget}>{ex.word}</Text>
                          <Text style={s.exampleTranslations}>
                            En: {ex.translationEn} · Ar: {ex.translationAr}
                          </Text>
                        </View>
                        <Text style={s.examplePhonetic}>/{ex.phonetic}/</Text>
                        <Text style={s.examplePlayIcon}>🔊</Text>
                      </Pressable>
                    ))}
                  </View>

                  {/* Stroke Direction Instructions */}
                  <View style={s.strokeBox}>
                    <Text style={s.strokeTitle}>✍️ Finger Stroke Order & Guidance:</Text>
                    {selectedLetter.strokes.map((st, i) => (
                      <Text key={i} style={s.strokeStep}>
                        Stroke {st.strokeIndex}: Move {st.direction.replace('_', ' ')}
                      </Text>
                    ))}
                  </View>
                </View>
              )}
            </View>
          )}

          {/* TAB 2 & 3: NUMBERS & TENS */}
          {(tab === 'numbers' || tab === 'tens') && (
            <View style={s.numbersContainer}>
              <Text style={s.sectionHeader}>
                {tab === 'numbers'
                  ? isAr
                    ? `الأرقام من 0 إلى 20 في ${course.name}`
                    : `NUMBERS (0 TO 20) IN ${course.name.toUpperCase()}`
                  : isAr
                  ? `العشرات والمئات والآلاف في ${course.name}`
                  : `TENS & SCALE (30 TO 1,000) IN ${course.name.toUpperCase()}`}
              </Text>
              <View style={s.numbersGrid}>
                {numberWords.map((num) => (
                  <Pressable
                    key={`${num.language}-${num.digit}`}
                    style={s.numberCard}
                    onPress={() => handlePlayWord(num.word)}
                  >
                    <Text style={s.numberDigit}>{num.digit}</Text>
                    <Text style={s.numberWord}>{num.word}</Text>
                    <Text style={s.numberIpa}>{num.pronunciationIpa}</Text>
                    <Text style={s.numberPlayIcon}>🔊</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {/* Dynamic 8-Question Mastery Quiz Section (R2) */}
          <View style={s.quizSection}>
            <View style={s.quizHeaderBox}>
              <Text style={s.quizSectionTitle}>
                {isAr
                  ? 'اختبار الإتقان (8 أسئلة · مطلوب 80% للاجتياز)'
                  : 'Level 0 Mastery Quiz (8 Questions · 80% to Pass)'}
              </Text>
              <Text style={s.quizSectionDesc}>
                {isAr
                  ? 'أجب عن الأسئلة لتأكيد إتقان المحتوى وفتح زر إكمال الدرس.'
                  : 'Pass the dynamic recognition quiz to unlock completion and earn +15 XP.'}
              </Text>
            </View>

            {!isQuizMode ? (
              <Pressable style={s.startQuizBtn} onPress={handleStartQuiz}>
                <Text style={s.startQuizBtnText}>
                  {isAr
                    ? 'بدء اختبار الإتقان (8 أسئلة) ›'
                    : 'Start Mastery Quiz (8 Questions) ›'}
                </Text>
              </Pressable>
            ) : (
              <View style={s.quizQuestionsContainer}>
                {quizQuestions.map((q, qIndex) => {
                  const selectedChoice = quizAnswers[q.id];
                  const isAnswered = selectedChoice !== undefined;
                  const isCorrect = selectedChoice === q.expectedAnswer;

                  return (
                    <View key={q.id} style={s.quizQuestionCard}>
                      <View style={s.quizQuestionHeader}>
                        <View style={s.questionNumberBadge}>
                          <Text style={s.questionNumberText}>Q{qIndex + 1}</Text>
                        </View>
                        <Text style={s.questionPromptText}>{q.prompt}</Text>
                        <Pressable
                          style={s.speakerBtn}
                          onPress={() => handlePlayWord(q.promptAudioText)}
                        >
                          <Text style={s.speakerIcon}>🔊</Text>
                        </Pressable>
                      </View>

                      <View style={s.quizChoicesGrid}>
                        {q.choices.map((choice) => {
                          const isSelected = selectedChoice === choice;
                          return (
                            <Pressable
                              key={choice}
                              style={[
                                s.quizChoiceBtn,
                                isSelected && isCorrect && s.quizChoiceCorrect,
                                isSelected && !isCorrect && s.quizChoiceWrong,
                              ]}
                              onPress={() => handleSelectQuizAnswer(q.id, choice)}
                              disabled={isAnswered}
                            >
                              <Text
                                style={[
                                  s.quizChoiceText,
                                  isSelected && isCorrect && s.quizChoiceTextCorrect,
                                  isSelected && !isCorrect && s.quizChoiceTextWrong,
                                ]}
                              >
                                {choice}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>

                      {isAnswered && (
                        <View
                          style={[
                            s.quizExplanationBox,
                            isCorrect ? s.explanationBoxCorrect : s.explanationBoxWrong,
                          ]}
                        >
                          <Text style={s.explanationText}>
                            {isCorrect ? '✓ ' : '✗ '}
                            {q.explanation}
                          </Text>
                        </View>
                      )}
                    </View>
                  );
                })}

                {/* Quiz Result Feedback */}
                {quizResult && (
                  <View
                    style={[
                      s.quizResultCard,
                      quizResult.passed ? s.quizResultPass : s.quizResultFail,
                    ]}
                  >
                    <Text style={s.quizResultTitle}>
                      {quizResult.passed
                        ? isAr
                          ? '🎉 أحسنت! تم اجتياز الاختبار بنجاح'
                          : '🎉 Excellent! Quiz Passed'
                        : isAr
                        ? 'تحتاج إلى 80% للاجتياز — راجع وجرب مرة أخرى'
                        : '80% Required to Pass — Review & Try Again'}
                    </Text>
                    <Text style={s.quizResultScore}>
                      {quizResult.correct} / {quizResult.total} (
                      {Math.round(quizResult.ratio * 100)}%)
                    </Text>
                    {!quizResult.passed && (
                      <Pressable style={s.retryQuizBtn} onPress={handleStartQuiz}>
                        <Text style={s.retryQuizBtnText}>
                          {isAr ? 'إعادة الاختبار' : 'Retry Quiz'}
                        </Text>
                      </Pressable>
                    )}
                  </View>
                )}
              </View>
            )}
          </View>

          {/* Level 0 Lesson Completion Action — Enabled ONLY on Passing Quiz */}
          <View style={s.completionBox}>
            <Pressable
              style={[
                s.completionBtn,
                !quizResult?.passed && s.completionBtnDisabled,
              ]}
              disabled={!quizResult?.passed}
              onPress={() => {
                void triggerHaptic('success');
                onCompleteLesson?.(activeLessonKey, 15);
                onClose();
              }}
            >
              <Text
                style={[
                  s.completionBtnText,
                  !quizResult?.passed && s.completionBtnTextDisabled,
                ]}
              >
                {quizResult?.passed
                  ? isAr
                    ? '✓ إكمال هذا الدرس واستلام +15 نقطة خبرة'
                    : '✓ Complete This Lesson (+15 XP) ›'
                  : isAr
                  ? 'اجتز اختبار الإتقان أعلاه لتفعيل زر الإكمال (مطلوب 80%)'
                  : 'Pass Quiz Above (80% Required) to Complete Lesson'}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const createStyles = (C: ThemePalette) =>
  StyleSheet.create({
  root: { flex: 1, backgroundColor: C.ivory },
  completionBox: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 32 },
  completionBtn: {
    backgroundColor: C.gold,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: C.midnight,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  completionBtnText: { color: C.midnight, fontSize: 14, fontWeight: '900', letterSpacing: 0.5 },
  header: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 16,
    backgroundColor: C.white,
    borderBottomWidth: 1,
    borderBottomColor: C.line,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  eyebrow: { color: C.gold, fontSize: 11, fontWeight: '800', letterSpacing: 1.5, marginBottom: 4 },
  title: { color: C.midnight, fontSize: 22, fontWeight: '900' },
  subtitle: { color: C.muted, fontSize: 13, marginTop: 2, maxWidth: 280 },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: C.elevatedSurface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: { color: C.midnight, fontSize: 18, fontWeight: '700' },
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: C.white,
    borderBottomWidth: 1,
    borderBottomColor: C.line,
    gap: 8,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: C.elevatedSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBtnActive: { backgroundColor: C.midnight },
  tabText: { color: C.muted, fontSize: 12, fontWeight: '700' },
  tabTextActive: { color: C.white, fontWeight: '800' },
  scroll: { flex: 1 },
  content: { padding: 20, paddingBottom: 48 },
  sectionHeader: {
    color: C.muted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  sectionSub: {
    color: C.muted,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 16,
  },
  diacriticsCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: C.line,
  },
  diacriticsTitle: { color: C.muted, fontSize: 10, fontWeight: '800', letterSpacing: 1, marginBottom: 10 },
  diacriticsList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  diacriticPill: {
    backgroundColor: '#FAF5FD',
    borderWidth: 1.5,
    borderColor: '#DFD1EF',
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  diacriticText: { color: C.purple, fontSize: 18, fontWeight: '800' },
  letterGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  letterCard: {
    width: 72,
    height: 84,
    backgroundColor: C.white,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: C.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letterCardSelected: {
    borderColor: C.midnight,
    backgroundColor: '#FAF8FC',
  },
  charUpper: { color: C.midnight, fontSize: 24, fontWeight: '900', lineHeight: 28 },
  charLower: { color: C.muted, fontSize: 15, fontWeight: '700' },
  soundPill: {
    backgroundColor: '#FAF5ED',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 4,
  },
  soundText: { color: '#8A6A2E', fontSize: 10, fontWeight: '800' },
  detailCard: {
    backgroundColor: C.white,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1.5,
    borderColor: C.midnight,
    marginBottom: 20,
  },
  detailTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  detailCharBox: { marginBottom: 8 },
  detailChar: { color: C.midnight, fontSize: 32, fontWeight: '900' },
  detailName: { color: C.gold, fontSize: 13, fontWeight: '700', marginTop: 2 },
  detailActionsRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  detailSpeakBtn: {
    backgroundColor: C.midnight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  detailSpeakIcon: { color: C.white, fontSize: 12, fontWeight: '800' },
  detailSoundBtn: {
    backgroundColor: '#F0EAF8',
    borderWidth: 1.5,
    borderColor: '#DFD1EF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  detailSoundIcon: { color: C.purple, fontSize: 12, fontWeight: '800' },
  examplesHeader: { color: C.muted, fontSize: 11, fontWeight: '800', letterSpacing: 1, marginBottom: 8 },
  examplesList: { gap: 8, marginBottom: 14 },
  exampleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FAF8FC',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: C.line,
  },
  exampleEmoji: { fontSize: 24 },
  exampleTarget: { color: C.midnight, fontSize: 15, fontWeight: '800' },
  exampleTranslations: { color: C.muted, fontSize: 11, marginTop: 1 },
  examplePhonetic: { color: C.gold, fontSize: 11, fontWeight: '700' },
  examplePlayIcon: { fontSize: 14 },
  strokeBox: {
    backgroundColor: '#F8F6F1',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E8DCC8',
  },
  strokeTitle: { color: C.midnight, fontSize: 12, fontWeight: '800', marginBottom: 4 },
  strokeStep: { color: C.muted, fontSize: 11, lineHeight: 16 },
  minimalPairsContainer: { gap: 14 },
  mpCard: {
    backgroundColor: C.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: C.line,
  },
  mpTop: { marginBottom: 10 },
  mpSoundPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#FAF5ED',
    borderWidth: 1,
    borderColor: '#E8D5B7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  mpSoundText: { color: '#8A6A2E', fontSize: 12, fontWeight: '800' },
  mpWordsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  mpWordBtn: {
    flex: 1,
    backgroundColor: '#FAF8FC',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.line,
  },
  mpWord: { color: C.midnight, fontSize: 18, fontWeight: '800', marginBottom: 2 },
  mpMeaning: { color: C.muted, fontSize: 11, marginBottom: 6 },
  mpPlay: { color: C.gold, fontSize: 11, fontWeight: '800' },
  mpVs: { paddingHorizontal: 10, color: C.muted, fontSize: 13, fontWeight: '800' },
  mpNoteBox: { backgroundColor: '#F8F6FA', borderRadius: 10, padding: 10 },
  mpNoteText: { color: C.ink, fontSize: 11, lineHeight: 16 },
  numbersContainer: {},
  numbersGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  numberCard: {
    width: '48%',
    backgroundColor: C.white,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: C.line,
    alignItems: 'center',
  },
  numberDigit: { color: C.gold, fontSize: 28, fontWeight: '900', marginBottom: 2 },
  numberWord: { color: C.midnight, fontSize: 16, fontWeight: '800', marginBottom: 2 },
  numberIpa: { color: C.muted, fontSize: 11, marginBottom: 6 },
  numberPlayIcon: { fontSize: 16 },
  completionBtnDisabled: {
    backgroundColor: '#EBE5EF',
    opacity: 0.8,
  },
  completionBtnTextDisabled: {
    color: '#827B8D',
    fontSize: 12,
    fontWeight: '700',
  },
  quizSection: {
    marginTop: 24,
    backgroundColor: C.white,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1.5,
    borderColor: '#E2D8EB',
  },
  quizHeaderBox: { marginBottom: 14 },
  quizSectionTitle: { color: C.midnight, fontSize: 16, fontWeight: '800', marginBottom: 4 },
  quizSectionDesc: { color: C.muted, fontSize: 12, lineHeight: 17 },
  startQuizBtn: {
    backgroundColor: C.midnight,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startQuizBtnText: { color: C.white, fontSize: 13, fontWeight: '800' },
  quizQuestionsContainer: { gap: 14 },
  quizQuestionCard: {
    backgroundColor: '#FAF8FC',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: C.line,
  },
  quizQuestionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  questionNumberBadge: {
    backgroundColor: C.lilac,
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  questionNumberText: { color: C.purple, fontSize: 12, fontWeight: '900' },
  questionPromptText: { flex: 1, color: C.midnight, fontSize: 14, fontWeight: '800' },
  speakerBtn: { padding: 6, backgroundColor: C.white, borderRadius: 8, borderWidth: 1, borderColor: C.line },
  speakerIcon: { fontSize: 14 },
  quizChoicesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  quizChoiceBtn: {
    width: '48%',
    backgroundColor: C.white,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: C.line,
    alignItems: 'center',
  },
  quizChoiceCorrect: { backgroundColor: '#EAF7EE', borderColor: C.green },
  quizChoiceWrong: { backgroundColor: '#FDEEEE', borderColor: C.red },
  quizChoiceText: { color: C.midnight, fontSize: 14, fontWeight: '800' },
  quizChoiceTextCorrect: { color: C.green },
  quizChoiceTextWrong: { color: C.red },
  quizExplanationBox: { marginTop: 10, padding: 8, borderRadius: 8 },
  explanationBoxCorrect: { backgroundColor: '#EAF7EE' },
  explanationBoxWrong: { backgroundColor: '#FDEEEE' },
  explanationText: { fontSize: 12, lineHeight: 16, fontWeight: '700', color: C.ink },
  quizResultCard: {
    marginTop: 8,
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  quizResultPass: { backgroundColor: '#EAF7EE', borderWidth: 1.5, borderColor: C.green },
  quizResultFail: { backgroundColor: '#FAF8FC', borderWidth: 1.5, borderColor: '#DFD1EF' },
  quizResultTitle: { fontSize: 15, fontWeight: '900', color: C.midnight, marginBottom: 4 },
  quizResultScore: { fontSize: 20, fontWeight: '900', color: C.purple, marginBottom: 8 },
  retryQuizBtn: { backgroundColor: C.purple, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  retryQuizBtnText: { color: C.white, fontSize: 12, fontWeight: '800' },
});

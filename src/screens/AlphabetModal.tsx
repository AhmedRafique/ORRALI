import React, { useState, useEffect } from 'react';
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

const C = {
  midnight: '#1B1536',
  purple: '#30234D',
  gold: '#D4AF7C',
  ivory: '#F8F6F1',
  card: '#FFFFFF',
  ink: '#211B32',
  muted: '#827B8D',
  line: '#EAE5EE',
  white: '#FFFFFF',
  lilac: '#EEE9F6',
  green: '#638B70',
};

interface Props {
  visible: boolean;
  course: Course;
  initialTab?: 'alphabet' | 'phonics' | 'numbers';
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
  const isAr = instructionLang === 'ar';
  const [tab, setTab] = useState<'alphabet' | 'phonics' | 'numbers'>(initialTab);
  const [selectedLetter, setSelectedLetter] = useState<LetterRecord | null>(null);
  const [quizScore, setQuizScore] = useState<number | null>(null);

  useEffect(() => {
    if (initialTab) {
      setTab(initialTab);
    }
  }, [initialTab]);

  if (!visible) return null;

  const letters = ALPHABET_REGISTRY[course.code] ?? ALPHABET_REGISTRY.en;
  const minimalPairs = MINIMAL_PAIRS_REGISTRY.filter((mp) => mp.language === course.code);
  const numberWords = NUMBER_WORDS_REGISTRY.filter((n) => n.language === course.code);
  const diacritics = SPECIAL_KEYBOARD_KEYS[course.code] ?? [];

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
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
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
            { id: 'alphabet' as const, label: '🔤 Letters (A-Z)' },
            { id: 'phonics' as const, label: '👂 Sound Pairs' },
            { id: 'numbers' as const, label: '🔢 Numbers (0-100)' },
          ].map((t) => (
            <Pressable
              key={t.id}
              style={[s.tabBtn, tab === t.id && s.tabBtnActive]}
              onPress={() => {
                void triggerHaptic('selection');
                setTab(t.id);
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
                      <View style={s.soundPill}>
                        <Text style={s.soundText}>{l.soundIpa}</Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>

              {/* Selected Letter Inspection Card */}
              {selectedLetter && (
                <View style={s.detailCard}>
                  <View style={s.detailTop}>
                    <View style={s.detailCharBox}>
                      <Text style={s.detailChar}>{selectedLetter.uppercase} {selectedLetter.lowercase}</Text>
                      <Text style={s.detailName}>Name: "{selectedLetter.letterName}"</Text>
                    </View>
                    <Pressable
                      style={s.detailSpeakBtn}
                      onPress={() => handlePlayLetter(selectedLetter)}
                    >
                      <Text style={s.detailSpeakIcon}>🔊 Play Sound</Text>
                    </Pressable>
                  </View>

                  <Text style={s.examplesHeader}>PICTURE WORDS (CLICK TO LISTEN):</Text>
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

          {/* TAB 2: MINIMAL SOUND PAIRS */}
          {tab === 'phonics' && (
            <View style={s.minimalPairsContainer}>
              <Text style={s.sectionHeader}>CONFUSABLE ACOUSTIC SOUND DISCRIMINATION</Text>
              <Text style={s.sectionSub}>
                Train your ear to distinguish tricky vowel lengths, consonants, and liaisons.
              </Text>

              {minimalPairs.map((mp) => (
                <View key={mp.id} style={s.mpCard}>
                  <View style={s.mpTop}>
                    <View style={s.mpSoundPill}>
                      <Text style={s.mpSoundText}>{mp.soundA} vs {mp.soundB}</Text>
                    </View>
                  </View>

                  <View style={s.mpWordsRow}>
                    <Pressable style={s.mpWordBtn} onPress={() => handlePlayWord(mp.wordA)}>
                      <Text style={s.mpWord}>{mp.wordA}</Text>
                      <Text style={s.mpMeaning}>"{mp.meaningA}"</Text>
                      <Text style={s.mpPlay}>🔊 Listen</Text>
                    </Pressable>
                    <Text style={s.mpVs}>vs</Text>
                    <Pressable style={s.mpWordBtn} onPress={() => handlePlayWord(mp.wordB)}>
                      <Text style={s.mpWord}>{mp.wordB}</Text>
                      <Text style={s.mpMeaning}>"{mp.meaningB}"</Text>
                      <Text style={s.mpPlay}>🔊 Listen</Text>
                    </Pressable>
                  </View>

                  <View style={s.mpNoteBox}>
                    <Text style={s.mpNoteText}>💡 {mp.confusableNote}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* TAB 3: NUMBERS 0-1000 */}
          {tab === 'numbers' && (
            <View style={s.numbersContainer}>
              <Text style={s.sectionHeader}>NUMBERS (0 TO 1,000) IN {course.name.toUpperCase()}</Text>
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

          {/* Level 0 Lesson Completion Action */}
          <View style={s.completionBox}>
            <Pressable
              style={s.completionBtn}
              onPress={() => {
                void triggerHaptic('success');
                const key =
                  tab === 'numbers'
                    ? 'l0_numbers'
                    : tab === 'phonics'
                    ? 'l0_phonics'
                    : 'l0_alphabet';
                onCompleteLesson?.(key, 15);
                onClose();
              }}
            >
              <Text style={s.completionBtnText}>
                {isAr
                  ? '✓ إكمال هذا الدرس واستلام +15 نقطة خبرة'
                  : '✓ Complete This Lesson (+15 XP) ›'}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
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
    backgroundColor: '#F0EBF5',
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
    backgroundColor: '#F4EEF8',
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
  detailCharBox: {},
  detailChar: { color: C.midnight, fontSize: 32, fontWeight: '900' },
  detailName: { color: C.gold, fontSize: 13, fontWeight: '700', marginTop: 2 },
  detailSpeakBtn: {
    backgroundColor: C.midnight,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  detailSpeakIcon: { color: C.white, fontSize: 12, fontWeight: '800' },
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
});

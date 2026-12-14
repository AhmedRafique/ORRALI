import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { triggerHaptic } from '../sensory';
import { playEarcon } from '../earcons';
import { Course, LangCode } from '../types';

const C = {
  midnight: '#1B1536',
  purple: '#30234D',
  gold: '#D4AF7C',
  ivory: '#F8F6F1',
  ink: '#211B32',
  muted: '#827B8D',
  line: '#EAE5EE',
  white: '#FFFFFF',
  lilac: '#EEE9F6',
  cardBg: '#FFFFFF',
  goldBg: '#FBF7F0',
};

interface Props {
  visible: boolean;
  courses: Course[];
  onFinish: (selectedLang: LangCode, dailyGoal: number, takePlacement: boolean) => void;
}

export default function OnboardingModal({ visible, courses, onFinish }: Props) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedLang, setSelectedLang] = useState<LangCode>('fr');
  const [dailyGoal, setDailyGoal] = useState<number>(20);
  const [startingMode, setStartingMode] = useState<'beginner' | 'placement'>('beginner');

  if (!visible) return null;

  const currentCourse = courses.find((c) => c.code === selectedLang) ?? courses[0];

  const handleNext = () => {
    void triggerHaptic('selection');
    if (step === 1) {
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    } else {
      void triggerHaptic('success');
      void playEarcon('success');
      onFinish(selectedLang, dailyGoal, startingMode === 'placement');
    }
  };

  return (
    <Modal visible={visible} animationType="fade" transparent={false}>
      <View style={s.root}>
        {/* Progress indicator at top */}
        <View style={s.header}>
          <View style={s.stepPills}>
            <View style={[s.stepPill, step >= 1 && s.stepPillActive]} />
            <View style={[s.stepPill, step >= 2 && s.stepPillActive]} />
            <View style={[s.stepPill, step >= 3 && s.stepPillActive]} />
          </View>
          <Text style={s.stepCounter}>STEP {step} OF 3</Text>
        </View>

        {/* STEP 1: Choose Language */}
        {step === 1 && (
          <View style={s.stepBody}>
            <Text style={s.eyebrow}>WELCOME TO ORRALI</Text>
            <Text style={s.heroTitle}>Choose your world.</Text>
            <Text style={s.subtitle}>
              Master authentic spoken language through acoustic cadence, street fluency, and deep cultural nuance.
            </Text>

            <View style={s.optionsList}>
              {courses.map((course) => {
                const isSelected = selectedLang === course.code;
                const details =
                  course.code === 'fr'
                    ? { tag: 'PARISIAN STREET FLUENCY', desc: 'Liaisons, authentic verlan slang & natural cadence.' }
                    : course.code === 'de'
                    ? { tag: 'BERLINER SCHNAUZE', desc: 'Modal particles, noun case governance & spoken rhythm.' }
                    : { tag: 'CASTILIAN URBAN RHYTHM', desc: 'Everyday idioms, subjunctive triggers & conversational retorts.' };

                return (
                  <Pressable
                    key={course.code}
                    style={[s.optionCard, isSelected && s.optionCardSelected]}
                    onPress={() => {
                      void triggerHaptic('selection');
                      setSelectedLang(course.code);
                    }}
                  >
                    <View style={s.cardFlagWrap}>
                      <Text style={s.cardFlag}>{course.flag}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={s.cardTitleRow}>
                        <Text style={s.cardTitle}>{course.name}</Text>
                        <View style={[s.miniTag, isSelected && s.miniTagSelected]}>
                          <Text style={[s.miniTagText, isSelected && s.miniTagTextSelected]}>{details.tag}</Text>
                        </View>
                      </View>
                      <Text style={s.cardDesc}>{details.desc}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {/* STEP 2: Daily Commitment */}
        {step === 2 && (
          <View style={s.stepBody}>
            <Text style={s.eyebrow}>DAILY HABIT ENGINE</Text>
            <Text style={s.heroTitle}>Set your commitment.</Text>
            <Text style={s.subtitle}>
              Consistent daily micro-practice prevents memory decay and activates long-term fluency.
            </Text>

            <View style={s.optionsList}>
              {[
                {
                  xp: 10,
                  emoji: '☕',
                  name: 'Casual',
                  time: '~5 mins / day',
                  desc: 'A light morning spark. Ideal for busy travelers and relaxed learners.',
                },
                {
                  xp: 20,
                  emoji: '⚡',
                  name: 'Steady (Recommended)',
                  time: '~10 mins / day',
                  desc: 'Optimal spaced repetition balance. Solid daily retention and progress.',
                },
                {
                  xp: 30,
                  emoji: '🚀',
                  name: 'Serious',
                  time: '~15 mins / day',
                  desc: 'Fast-track immersion. Rapid mastery of grammar and conversational retorts.',
                },
              ].map((g) => {
                const isSelected = dailyGoal === g.xp;
                return (
                  <Pressable
                    key={g.xp}
                    style={[s.optionCard, isSelected && s.optionCardSelected]}
                    onPress={() => {
                      void triggerHaptic('selection');
                      setDailyGoal(g.xp);
                    }}
                  >
                    <View style={s.cardFlagWrap}>
                      <Text style={s.cardFlag}>{g.emoji}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={s.cardTitleRow}>
                        <Text style={s.cardTitle}>{g.name}</Text>
                        <Text style={s.goalXpBadge}>{g.xp} XP / DAY</Text>
                      </View>
                      <Text style={s.timeText}>{g.time}</Text>
                      <Text style={s.cardDesc}>{g.desc}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {/* STEP 3: Starting Point */}
        {step === 3 && (
          <View style={s.stepBody}>
            <Text style={s.eyebrow}>CEFR LEVEL PLACEMENT</Text>
            <Text style={s.heroTitle}>Where are you starting?</Text>
            <Text style={s.subtitle}>
              We personalize your journey in {currentCourse.name} from your very first tap.
            </Text>

            <View style={s.optionsList}>
              <Pressable
                style={[s.optionCard, startingMode === 'beginner' && s.optionCardSelected]}
                onPress={() => {
                  void triggerHaptic('selection');
                  setStartingMode('beginner');
                }}
              >
                <View style={s.cardFlagWrap}>
                  <Text style={s.cardFlag}>🌱</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.cardTitle}>I am starting from scratch</Text>
                  <Text style={s.cardDesc}>
                    Begin at Unit 1: Foundations. We'll guide you step-by-step through core vocabulary and pronunciation.
                  </Text>
                </View>
              </Pressable>

              <Pressable
                style={[s.optionCard, startingMode === 'placement' && s.optionCardSelected]}
                onPress={() => {
                  void triggerHaptic('selection');
                  setStartingMode('placement');
                }}
              >
                <View style={s.cardFlagWrap}>
                  <Text style={s.cardFlag}>🧭</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={s.cardTitleRow}>
                    <Text style={s.cardTitle}>I already know some {currentCourse.name}</Text>
                    <View style={[s.miniTag, { backgroundColor: C.gold }]}>
                      <Text style={[s.miniTagText, { color: C.midnight }]}>FAST-TRACK</Text>
                    </View>
                  </View>
                  <Text style={s.cardDesc}>
                    Take a quick 2-minute adaptive placement test to test out of basics and unlock higher units with retroactive XP!
                  </Text>
                </View>
              </Pressable>
            </View>
          </View>
        )}

        {/* Bottom CTA */}
        <View style={s.footer}>
          <Pressable style={s.ctaBtn} onPress={handleNext}>
            <Text style={s.ctaText}>
              {step === 3
                ? startingMode === 'placement'
                  ? 'Start Placement Test ›'
                  : 'Start First Lesson ›'
                : 'Continue ›'}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.ivory, padding: 24, justifyContent: 'space-between' },
  header: { marginTop: 32, marginBottom: 20 },
  stepPills: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  stepPill: { flex: 1, height: 4, borderRadius: 2, backgroundColor: '#E5DFEB' },
  stepPillActive: { backgroundColor: C.midnight },
  stepCounter: { color: C.muted, fontSize: 10, letterSpacing: 1.5, fontWeight: '800' },
  stepBody: { flex: 1, justifyContent: 'center' },
  eyebrow: { color: C.gold, fontSize: 10, letterSpacing: 2, fontWeight: '800', marginBottom: 4 },
  heroTitle: { color: C.midnight, fontSize: 32, fontWeight: '800', marginBottom: 8 },
  subtitle: { color: C.muted, fontSize: 14, lineHeight: 21, marginBottom: 24 },
  optionsList: { gap: 12 },
  optionCard: {
    backgroundColor: C.cardBg,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1.5,
    borderColor: C.line,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  optionCardSelected: {
    borderColor: C.midnight,
    backgroundColor: '#FAF8FC',
  },
  cardFlagWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: C.lilac,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardFlag: { fontSize: 24 },
  cardTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
  cardTitle: { color: C.midnight, fontSize: 16, fontWeight: '800' },
  cardDesc: { color: C.muted, fontSize: 12, lineHeight: 17, marginTop: 2 },
  timeText: { color: C.gold, fontSize: 11, fontWeight: '700', marginBottom: 2 },
  goalXpBadge: { color: C.midnight, fontSize: 10, fontWeight: '800' },
  miniTag: { backgroundColor: C.lilac, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  miniTagSelected: { backgroundColor: C.midnight },
  miniTagText: { color: C.midnight, fontSize: 8, fontWeight: '800', letterSpacing: 0.5 },
  miniTagTextSelected: { color: C.white },
  footer: { marginTop: 24, marginBottom: 12 },
  ctaBtn: {
    backgroundColor: C.midnight,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  ctaText: { color: C.white, fontSize: 16, fontWeight: '800' },
});

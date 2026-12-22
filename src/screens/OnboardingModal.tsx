import { useState , useMemo } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { triggerHaptic } from '../sensory';
import { playEarcon } from '../earcons';
import { Course, LangCode } from '../types';
import { useTheme } from '../theme/ThemeContext';
import { ThemePalette } from '../theme';
import { useMotion } from '../animation/AnimationContext';

interface Props {
  visible: boolean;
  courses: Course[];
  onFinish: (selectedLang: LangCode, dailyGoal: number, takePlacement: boolean) => void;
  onSkip?: () => void;
}

export default function OnboardingModal({ visible, courses, onFinish, onSkip }: Props) {
  const { palette } = useTheme();
  const { reducedMotion } = useMotion();
  const s = useMemo(() => createStyles(palette), [palette]);
  const C = useMemo(() => ({
    ...palette,
    cardBg: palette.isDark ? palette.surface : palette.card,
    cardBgAlt: palette.isDark ? palette.elevatedSurface : palette.elevatedSurface,
    paper: palette.elevatedSurface,
    blue: palette.information,
    cyan: palette.information,
    coral: palette.error,
  }), [palette]);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedLang, setSelectedLang] = useState<LangCode>('fr');
  const [dailyGoal, setDailyGoal] = useState<number>(20);
  const [startingMode, setStartingMode] = useState<'beginner' | 'placement'>('beginner');

  if (!visible) return null;

  const currentCourse = courses.find((c) => c.code === selectedLang) ?? courses[0];

  const handleSkip = () => {
    void triggerHaptic('selection');
    if (onSkip) {
      onSkip();
    } else {
      onFinish('fr', 20, false);
    }
  };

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
    <Modal visible={visible} animationType={reducedMotion ? 'none' : 'fade'} transparent={false}>
      <View style={s.root}>
        {/* Top Header with Brand and Skippable Button */}
        <View style={s.header}>
          <View style={s.topNavRow}>
            <View style={s.brandRow}>
              <Text style={s.brandMonogram}>✦</Text>
              <Text style={s.brandWordmark}>ORRALI</Text>
            </View>
            <Pressable style={s.skipBtn} onPress={handleSkip} hitSlop={12}>
              <Text style={s.skipText}>Skip ›</Text>
            </Pressable>
          </View>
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
            <Text style={s.eyebrow}>SPEAK FROM DAY ONE · EUROPEAN TRIAD</Text>
            <Text style={s.heroTitle}>Welcome to ORRALI.</Text>
            <Text style={s.subtitle}>
              Learn to speak French, German, or Spanish naturally through acoustic rhythm, studio audio, and friendly cultural mascots.
            </Text>

            <View style={s.optionsList}>
              {courses.map((course) => {
                const isSelected = selectedLang === course.code;
                const details =
                  course.code === 'fr'
                    ? {
                        tag: 'PARISIAN FLUENCY',
                        desc: 'Everyday conversational fluency from Parisian streets to bistros',
                      }
                    : course.code === 'de'
                    ? {
                        tag: 'CLEAR SPOKEN RHYTHM',
                        desc: 'Authentic spoken rhythm, clear pronunciation & real-world German',
                      }
                    : {
                        tag: 'VIBRANT CONVERSATION',
                        desc: 'Expressive Castilian rhythm, lively conversation & cultural dialogs',
                      };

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
            <Text style={s.eyebrow}>DAILY MICRO-PRACTICE</Text>
            <Text style={s.heroTitle}>Choose your pace.</Text>
            <Text style={s.subtitle}>
              Just 5 to 15 minutes of daily spoken micro-practice builds lasting acoustic fluency.
            </Text>

            <View style={s.optionsList}>
              {[
                {
                  xp: 10,
                  emoji: '☕',
                  name: 'Casual',
                  time: '~5 mins / day',
                  desc: 'A light, relaxed daily spark. Great for kids and busy schedules.',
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
                  name: 'Immersive',
                  time: '~15 mins / day',
                  desc: 'Fast-track oral fluency. Rapid conversational retorts and story comprehension.',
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
            <Text style={s.eyebrow}>EXPERIENCE LEVEL</Text>
            <Text style={s.heroTitle}>Where are you starting?</Text>
            <Text style={s.subtitle}>
              Whether you are a curious child, a beginner, or refreshing your skills, we personalize your path.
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
                  <Text style={s.cardTitle}>Starting from scratch</Text>
                  <Text style={s.cardDesc}>
                    Begin at Unit 1 with guided speech, acoustic pronunciation, and helpful tap-to-inspect word translations.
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
                    Take a 2-minute adaptive placement check to test out of basics and unlock higher units with bonus XP!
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

const createStyles = (palette: ThemePalette) => {
  const isDark = palette.isDark;
  const C = {
    ...palette,
    card: palette.card,
    cardBg: isDark ? palette.surface : palette.card,
    cardBgAlt: isDark ? palette.elevatedSurface : palette.elevatedSurface,
    paper: palette.elevatedSurface,
    blue: palette.information,
    cyan: palette.information,
    coral: palette.error,
  };
  return StyleSheet.create({
  root: { flex: 1, backgroundColor: C.ivory, padding: 24, justifyContent: 'space-between' },
  header: { marginTop: 24, marginBottom: 16 },
  topNavRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  brandMonogram: { color: C.gold, fontSize: 18, fontWeight: '800' },
  brandWordmark: { color: C.midnight, fontSize: 16, fontWeight: '900', letterSpacing: 2 },
  skipBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: C.lilac,
  },
  skipText: { color: C.midnight, fontSize: 12, fontWeight: '700' },
  stepPills: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  stepPill: { flex: 1, height: 4, borderRadius: 2, backgroundColor: '#E5DFEB' },
  stepPillActive: { backgroundColor: C.midnight },
  stepCounter: { color: C.muted, fontSize: 10, letterSpacing: 1.5, fontWeight: '800' },
  stepBody: { flex: 1, justifyContent: 'center' },
  eyebrow: { color: C.gold, fontSize: 10, letterSpacing: 2, fontWeight: '800', marginBottom: 4 },
  heroTitle: { color: C.midnight, fontSize: 28, fontWeight: '800', marginBottom: 8 },
  subtitle: { color: C.muted, fontSize: 14, lineHeight: 21, marginBottom: 20 },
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
};

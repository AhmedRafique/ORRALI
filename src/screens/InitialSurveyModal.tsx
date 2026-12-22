import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Course } from '../types';
import { triggerHaptic } from '../sensory';
import { useTheme } from '../theme/ThemeContext';
import { ThemePalette } from '../theme';
import { useMotion } from '../animation/AnimationContext';

interface Props {
  visible: boolean;
  course: Course;
  instructionLang?: 'en' | 'ar';
  onComplete: (result: {
    ageGroup: 'kid' | 'teen' | 'adult';
    knowledgeLevel: 'zero' | 'elementary' | 'intermediate';
    learnerMode: 'kid' | 'standard' | 'adult_pro';
  }) => void;
}

export default function InitialSurveyModal({
  visible,
  course,
  instructionLang = 'en',
  onComplete,
}: Props) {
  const { palette } = useTheme();
  const { reducedMotion } = useMotion();
  const s = useMemo(function () {
    return createStyles(palette);
  }, [palette]);

  const isAr = instructionLang === 'ar';
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedAge, setSelectedAge] = useState<'kid' | 'teen' | 'adult'>('adult');
  const [selectedKnowledge, setSelectedKnowledge] = useState<
    'zero' | 'elementary' | 'intermediate'
  >('zero');

  const handleFinish = () => {
    void triggerHaptic('success');
    const mode = selectedAge === 'kid' ? 'kid' : selectedAge === 'teen' ? 'standard' : 'adult_pro';
    onComplete({
      ageGroup: selectedAge,
      knowledgeLevel: selectedKnowledge,
      learnerMode: mode,
    });
  };

  return (
    <Modal visible={visible} animationType={reducedMotion ? 'none' : 'slide'} transparent>
      <SafeAreaView style={s.overlay}>
        <View style={s.modalCard}>
          {/* Header Progress Tracker */}
          <View style={s.headerRow}>
            <View style={s.badgePill}>
              <Text style={s.badgePillText}>
                {isAr ? `تخصيص مسار التعلم · خطوة ${step} من 2` : `PERSONALIZED ONBOARDING · STEP ${step} OF 2`}
              </Text>
            </View>
            <Text style={s.flagIcon}>{course.flag}</Text>
          </View>

          <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
            {step === 1 ? (
              /* --- STEP 1: AGE GROUP --- */
              <View>
                <Text style={s.title}>{isAr ? 'كم عمرك؟' : 'How old are you?'}</Text>
                <Text style={s.subtitle}>
                  {isAr
                    ? 'نقوم بضبط حجم الخط، وصعوبة التمارين، وتفاعل الشخصيات لراحتك التامة.'
                    : 'We customize typography size, voice tempo, and character guidance to fit you best.'}
                </Text>

                <View style={s.optionsList}>
                  {/* Option 1: Kid */}
                  <Pressable
                    style={[s.optionCard, selectedAge === 'kid' && s.optionCardActive]}
                    onPress={() => {
                      void triggerHaptic('selection');
                      setSelectedAge('kid');
                    }}
                  >
                    <Text style={s.optionIcon}>🧒</Text>
                    <View style={s.optionInfo}>
                      <Text style={[s.optionTitle, selectedAge === 'kid' && s.optionTitleActive]}>
                        {isAr ? 'طفل (٦ – ١٢ سنة)' : 'Child (6–12 years)'}
                      </Text>
                      <Text style={s.optionDesc}>
                        {isAr
                          ? 'أزرار أكبر، شخصيات مرحة، وأصوات واضحة وبطيئة.'
                          : 'Extra large touch targets, playful mascot animations, and gentle audio speed.'}
                      </Text>
                    </View>
                    <View style={[s.radioCircle, selectedAge === 'kid' && s.radioCircleActive]}>
                      {selectedAge === 'kid' && <View style={s.radioInner} />}
                    </View>
                  </Pressable>

                  {/* Option 2: Teen */}
                  <Pressable
                    style={[s.optionCard, selectedAge === 'teen' && s.optionCardActive]}
                    onPress={() => {
                      void triggerHaptic('selection');
                      setSelectedAge('teen');
                    }}
                  >
                    <Text style={s.optionIcon}>🧑</Text>
                    <View style={s.optionInfo}>
                      <Text style={[s.optionTitle, selectedAge === 'teen' && s.optionTitleActive]}>
                        {isAr ? 'يافع (١٣ – ١٧ سنة)' : 'Teen (13–17 years)'}
                      </Text>
                      <Text style={s.optionDesc}>
                        {isAr
                          ? 'توازن مثالي بين الألعاب، القواعد، ومحادثات الحياة اليومية.'
                          : 'Balanced gamification, modern conversational themes, and street fluency.'}
                      </Text>
                    </View>
                    <View style={[s.radioCircle, selectedAge === 'teen' && s.radioCircleActive]}>
                      {selectedAge === 'teen' && <View style={s.radioInner} />}
                    </View>
                  </Pressable>

                  {/* Option 3: Adult */}
                  <Pressable
                    style={[s.optionCard, selectedAge === 'adult' && s.optionCardActive]}
                    onPress={() => {
                      void triggerHaptic('selection');
                      setSelectedAge('adult');
                    }}
                  >
                    <Text style={s.optionIcon}>👨‍💼</Text>
                    <View style={s.optionInfo}>
                      <Text style={[s.optionTitle, selectedAge === 'adult' && s.optionTitleActive]}>
                        {isAr ? 'بالغ (١٨+ سنة)' : 'Adult (18+ years)'}
                      </Text>
                      <Text style={s.optionDesc}>
                        {isAr
                          ? 'وضع متقدم، محاكاة مواقف العمل والسفر، وعمق لغوي أسرع.'
                          : 'Dense curriculum, travel & career roleplay, and deep grammatical mastery.'}
                      </Text>
                    </View>
                    <View style={[s.radioCircle, selectedAge === 'adult' && s.radioCircleActive]}>
                      {selectedAge === 'adult' && <View style={s.radioInner} />}
                    </View>
                  </Pressable>
                </View>
              </View>
            ) : (
              /* --- STEP 2: KNOWLEDGE LEVEL --- */
              <View>
                <Text style={s.title}>
                  {isAr ? `ما هو مستواك في ${course.name}؟` : `How much ${course.name} do you know?`}
                </Text>
                <Text style={s.subtitle}>
                  {isAr
                    ? 'سنضعك في النقطة المثالية لتتعلم دون ملل أو ارتباك.'
                    : 'We will place you at the right node so you never feel lost or bored.'}
                </Text>

                <View style={s.optionsList}>
                  {/* Option 1: Complete Beginner */}
                  <Pressable
                    style={[s.optionCard, selectedKnowledge === 'zero' && s.optionCardActive]}
                    onPress={() => {
                      void triggerHaptic('selection');
                      setSelectedKnowledge('zero');
                    }}
                  >
                    <Text style={s.optionIcon}>🌱</Text>
                    <View style={s.optionInfo}>
                      <Text
                        style={[s.optionTitle, selectedKnowledge === 'zero' && s.optionTitleActive]}
                      >
                        {isAr ? 'مبتدئ من الصفر (المستوى 0)' : 'Complete Beginner (Level 0)'}
                      </Text>
                      <Text style={s.optionDesc}>
                        {isAr
                          ? 'ابدأ من أصوات الحروف الأبجدية، والنطق الصحيح، والأرقام من 0 إلى 20.'
                          : 'Start with letter phonics, alphabet tracing, and numbers 0 to 20.'}
                      </Text>
                    </View>
                    <View
                      style={[s.radioCircle, selectedKnowledge === 'zero' && s.radioCircleActive]}
                    >
                      {selectedKnowledge === 'zero' && <View style={s.radioInner} />}
                    </View>
                  </Pressable>

                  {/* Option 2: Elementary / A1-A2 */}
                  <Pressable
                    style={[s.optionCard, selectedKnowledge === 'elementary' && s.optionCardActive]}
                    onPress={() => {
                      void triggerHaptic('selection');
                      setSelectedKnowledge('elementary');
                    }}
                  >
                    <Text style={s.optionIcon}>🌿</Text>
                    <View style={s.optionInfo}>
                      <Text
                        style={[
                          s.optionTitle,
                          selectedKnowledge === 'elementary' && s.optionTitleActive,
                        ]}
                      >
                        {isAr ? 'أعرف بعض الأساسيات (A1 – A2)' : 'I Know Some Basics (A1–A2)'}
                      </Text>
                      <Text style={s.optionDesc}>
                        {isAr
                          ? 'أعرف الحروف والتحيات البسيطة وأريد تكوين جمل كاملة.'
                          : 'Familiar with letters and simple greetings; ready for conversational phrases.'}
                      </Text>
                    </View>
                    <View
                      style={[
                        s.radioCircle,
                        selectedKnowledge === 'elementary' && s.radioCircleActive,
                      ]}
                    >
                      {selectedKnowledge === 'elementary' && <View style={s.radioInner} />}
                    </View>
                  </Pressable>

                  {/* Option 3: Intermediate / B1+ */}
                  <Pressable
                    style={[
                      s.optionCard,
                      selectedKnowledge === 'intermediate' && s.optionCardActive,
                    ]}
                    onPress={() => {
                      void triggerHaptic('selection');
                      setSelectedKnowledge('intermediate');
                    }}
                  >
                    <Text style={s.optionIcon}>🌳</Text>
                    <View style={s.optionInfo}>
                      <Text
                        style={[
                          s.optionTitle,
                          selectedKnowledge === 'intermediate' && s.optionTitleActive,
                        ]}
                      >
                        {isAr ? 'متوسط أو أعلى (B1+)' : 'Intermediate or Higher (B1+)'}
                      </Text>
                      <Text style={s.optionDesc}>
                        {isAr
                          ? 'أستطيع التحدث وأريد اختبار تحديد المستوى السريع للقفز للأمام.'
                          : 'Take the adaptive CEFR placement test to unlock advanced units.'}
                      </Text>
                    </View>
                    <View
                      style={[
                        s.radioCircle,
                        selectedKnowledge === 'intermediate' && s.radioCircleActive,
                      ]}
                    >
                      {selectedKnowledge === 'intermediate' && <View style={s.radioInner} />}
                    </View>
                  </Pressable>
                </View>
              </View>
            )}
          </ScrollView>

          {/* Bottom Navigation CTA */}
          <View style={s.footer}>
            {step === 2 && (
              <Pressable
                style={s.backBtn}
                onPress={() => {
                  void triggerHaptic('selection');
                  setStep(1);
                }}
              >
                <Text style={s.backBtnText}>{isAr ? '‹ السابق' : '‹ Back'}</Text>
              </Pressable>
            )}
            <Pressable
              style={[s.nextBtn, step === 1 && { flex: 1 }]}
              onPress={() => {
                if (step === 1) {
                  void triggerHaptic('selection');
                  setStep(2);
                } else {
                  handleFinish();
                }
              }}
            >
              <Text style={s.nextBtnText}>
                {step === 1
                  ? isAr
                    ? 'المتابعة للمستوى ‹'
                    : 'Continue to Knowledge Level ›'
                  : isAr
                  ? 'ابدأ مسارك التعليمي الآن ✦'
                  : 'Start Your Journey Now ✦'}
              </Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const createStyles = (palette: ThemePalette) => {
  const isDark = palette.isDark;
  return StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: palette.overlay,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 16,
    },
    modalCard: {
      backgroundColor: palette.card,
      borderRadius: 24,
      width: '100%',
      maxWidth: 520,
      maxHeight: '90%',
      padding: 24,
      borderWidth: 1.5,
      borderColor: palette.border,
      shadowColor: palette.primary,
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.2,
      shadowRadius: 20,
      elevation: 10,
    },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    badgePill: {
      backgroundColor: palette.elevatedSurface,
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 8,
      alignSelf: 'flex-start',
      maxWidth: '80%',
    },
    badgePillText: {
      color: palette.primary,
      fontSize: 10,
      fontWeight: '900',
      letterSpacing: 1,
    },
    flagIcon: { fontSize: 26 },
    content: { paddingBottom: 16 },
    title: {
      color: palette.textPrimary,
      fontSize: 24,
      fontWeight: '900',
      marginBottom: 6,
    },
    subtitle: {
      color: palette.textSecondary,
      fontSize: 13,
      lineHeight: 18,
      marginBottom: 20,
    },
    optionsList: { gap: 12 },
    optionCard: {
      backgroundColor: palette.card,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1.5,
      borderColor: palette.border,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    optionCardActive: {
      borderColor: palette.primary,
      backgroundColor: isDark ? '#261F3D' : '#FAF6FE',
    },
    optionIcon: { fontSize: 28 },
    optionInfo: { flex: 1 },
    optionTitle: {
      color: palette.textPrimary,
      fontSize: 15,
      fontWeight: '800',
      marginBottom: 2,
    },
    optionTitleActive: {
      color: palette.primary,
    },
    optionDesc: {
      color: palette.textSecondary,
      fontSize: 12,
      lineHeight: 16,
    },
    radioCircle: {
      width: 22,
      height: 22,
      borderRadius: 11,
      borderWidth: 2,
      borderColor: palette.border,
      justifyContent: 'center',
      alignItems: 'center',
    },
    radioCircleActive: {
      borderColor: palette.primary,
    },
    radioInner: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: palette.primary,
    },
    footer: {
      flexDirection: 'row',
      gap: 10,
      marginTop: 16,
      paddingTop: 16,
      borderTopWidth: 1,
      borderTopColor: palette.border,
    },
    backBtn: {
      paddingHorizontal: 16,
      paddingVertical: 14,
      borderRadius: 14,
      backgroundColor: palette.elevatedSurface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    backBtnText: {
      color: palette.textPrimary,
      fontSize: 14,
      fontWeight: '800',
    },
    nextBtn: {
      flex: 2,
      paddingVertical: 14,
      borderRadius: 14,
      backgroundColor: palette.progressFill,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: palette.primary,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 2,
    },
    nextBtnText: {
      color: isDark ? '#0D0A1B' : '#1B1536',
      fontSize: 14,
      fontWeight: '900',
      letterSpacing: 0.5,
    },
  });
};

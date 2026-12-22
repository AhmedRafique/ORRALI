import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  AppearancePreference,
  THEME_METADATA,
  ThemeId,
} from '../theme';
import { useTheme } from '../theme/ThemeContext';
import { useMotion } from '../animation/AnimationContext';
import { useMascot } from '../personas/MascotContext';
import { ThemePreviewCard } from '../components/ThemePreviewCard';
import { MascotContainer } from '../components/MascotContainer';
import { triggerHaptic } from '../sensory';
import { UiLanguage } from '../i18n';

interface Props {
  visible: boolean;
  onClose: () => void;
  instructionLang?: UiLanguage;
}

const THEME_IDS: ThemeId[] = [
  'signature',
  'lavender',
  'ocean',
  'sage',
  'rose',
  'golden',
  'midnight',
];

export function ThemeAppearanceModal({ visible, onClose, instructionLang = 'en' }: Props) {
  const isAr = instructionLang === 'ar';
  const { themeId, themeMode, appearance, palette, tokens, setThemeId, setAppearance } = useTheme();
  const { reducedMotion, setPreference } = useMotion();
  const { activeMascotId, availableMascots, setActiveMascotId } = useMascot();

  const [activeTab, setActiveTab] = useState<'themes' | 'mascots' | 'motion'>('themes');

  const handleAppearanceChange = async (pref: AppearancePreference) => {
    void triggerHaptic('selection');
    await setAppearance(pref);
  };

  const handleMotionToggle = async (isReduced: boolean) => {
    void triggerHaptic('selection');
    await setPreference(isReduced ? 'reduced' : 'standard');
  };

  return (
    <Modal
      visible={visible}
      animationType={reducedMotion ? 'none' : 'slide'}
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={[styles.root, { backgroundColor: palette.background }, isAr && styles.rtl]}>
        {/* Header Bar */}
        <View style={[styles.header, { borderBottomColor: palette.border }, isAr && styles.headerRtl]}>
          <View>
            <Text style={[styles.eyebrow, { color: palette.gold }, isAr && styles.textRtl]}>
              {isAr ? 'تخصيص أورالي' : 'ORRALI PERSONALIZATION'}
            </Text>
            <Text style={[styles.title, { color: palette.textPrimary }, isAr && styles.textRtl]}>
              {isAr ? 'السمات والمرافقون' : 'Theme & Companions'}
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isAr ? 'إغلاق الإعدادات' : 'Close theme settings'}
            onPress={() => {
              void triggerHaptic('light');
              onClose();
            }}
            style={[styles.closeBtn, { backgroundColor: palette.elevatedSurface }]}
          >
            <Text style={[styles.closeText, { color: palette.textPrimary }]}>{'×'}</Text>
          </Pressable>
        </View>

        {/* Section Navigation Tabs */}
        <View style={[styles.tabsRow, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === 'themes' }}
            onPress={() => {
              void triggerHaptic('selection');
              setActiveTab('themes');
            }}
            style={[
              styles.tabBtn,
              activeTab === 'themes' && { backgroundColor: palette.primary },
            ]}
          >
            <Text
              style={[
                styles.tabText,
                { color: activeTab === 'themes' ? palette.primaryForeground : palette.textSecondary },
              ]}
            >
              {isAr ? '🎨 السمات' : '🎨 Themes'}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === 'mascots' }}
            onPress={() => {
              void triggerHaptic('selection');
              setActiveTab('mascots');
            }}
            style={[
              styles.tabBtn,
              activeTab === 'mascots' && { backgroundColor: palette.primary },
            ]}
          >
            <Text
              style={[
                styles.tabText,
                { color: activeTab === 'mascots' ? palette.primaryForeground : palette.textSecondary },
              ]}
            >
              {isAr ? '🧑‍🍳 المرافقون' : '🧑‍🍳 Companions'}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === 'motion' }}
            onPress={() => {
              void triggerHaptic('selection');
              setActiveTab('motion');
            }}
            style={[
              styles.tabBtn,
              activeTab === 'motion' && { backgroundColor: palette.primary },
            ]}
          >
            <Text
              style={[
                styles.tabText,
                { color: activeTab === 'motion' ? palette.primaryForeground : palette.textSecondary },
              ]}
            >
              {isAr ? '⚡ الحركة' : '⚡ Motion'}
            </Text>
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* TAB 1: THEMES & APPEARANCE */}
          {activeTab === 'themes' && (
            <View>
              {/* Appearance Mode Selector */}
              <View style={[styles.sectionCard, { backgroundColor: palette.card, borderColor: palette.border }]}>
                <Text style={[styles.sectionHeader, { color: palette.textPrimary }, isAr && styles.textRtl]}>
                  {isAr ? 'نمط المظهر' : 'Appearance Mode'}
                </Text>
                <Text style={[styles.sectionDesc, { color: palette.textSecondary }, isAr && styles.textRtl]}>
                  {isAr
                    ? 'اختر بين المظهر النهاري الساطع أو الوضع الليلي الهادئ.'
                    : 'Choose whether ORRALI follows daylight brightness or deep evening OLED dark.'}
                </Text>

                <View style={styles.appearanceRow}>
                  {(['light', 'dark', 'system'] as AppearancePreference[]).map((pref) => {
                    const isSelected = appearance === pref;
                    const label = pref === 'light'
                      ? (isAr ? '☀️ فاتح' : '☀️ Light')
                      : pref === 'dark'
                        ? (isAr ? '🌙 داكن' : '🌙 Dark')
                        : (isAr ? '⚙️ تلقائي' : '⚙️ System');
                    return (
                      <Pressable
                        key={pref}
                        accessibilityRole="button"
                        accessibilityState={{ selected: isSelected }}
                        onPress={() => handleAppearanceChange(pref)}
                        style={[
                          styles.appearancePill,
                          {
                            borderColor: isSelected ? palette.primary : palette.border,
                            backgroundColor: isSelected ? palette.primary : palette.surface,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.appearanceText,
                            {
                              color: isSelected ? palette.primaryForeground : palette.textPrimary,
                              fontWeight: isSelected ? '800' : '600',
                            },
                          ]}
                        >
                          {label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* 7 Curated Theme Palettes */}
              <Text style={[styles.catalogTitle, { color: palette.textPrimary }, isAr && styles.textRtl]}>
                {isAr ? 'تشكيلة السمات المنتقاة' : 'Curated Color Palettes'}
              </Text>
              <Text style={[styles.catalogSubtitle, { color: palette.textSecondary }, isAr && styles.textRtl]}>
                {isAr
                  ? 'اضغط على أي سمة لتغيير مظهر التطبيق بالكامل فورًا.'
                  : 'Tap any palette to transform the entire application immediately.'}
              </Text>

              {THEME_IDS.map((id) => (
                <ThemePreviewCard
                  key={id}
                  meta={THEME_METADATA[id]}
                  selected={themeId === id}
                  mode={themeMode}
                  onSelect={(newId) => void setThemeId(newId)}
                  isAr={isAr}
                />
              ))}
            </View>
          )}

          {/* TAB 2: COMPANION MASCOTS */}
          {activeTab === 'mascots' && (
            <View>
              <View style={[styles.sectionCard, { backgroundColor: palette.card, borderColor: palette.border }]}>
                <Text style={[styles.sectionHeader, { color: palette.textPrimary }, isAr && styles.textRtl]}>
                  {isAr ? 'المرافق التعليمي' : 'Your Learning Companion'}
                </Text>
                <Text style={[styles.sectionDesc, { color: palette.textSecondary }, isAr && styles.textRtl]}>
                  {isAr
                    ? 'اختر المرافق الودود الذي يرافقك خلال الدروس والاحتفالات والتوجيهات.'
                    : 'Choose the friendly companion who accompanies you through lessons, celebrations, and feedback.'}
                </Text>
              </View>

              {availableMascots.map((mascot) => (
                <MascotContainer
                  key={mascot.id}
                  mascot={mascot}
                  selected={activeMascotId === mascot.id}
                  onSelect={(id) => void setActiveMascotId(id)}
                  isAr={isAr}
                />
              ))}
            </View>
          )}

          {/* TAB 3: MOTION & ACCESSIBILITY */}
          {activeTab === 'motion' && (
            <View>
              <View style={[styles.sectionCard, { backgroundColor: palette.card, borderColor: palette.border }]}>
                <Text style={[styles.sectionHeader, { color: palette.textPrimary }, isAr && styles.textRtl]}>
                  {isAr ? 'تفضيلات الحركة والرسوم' : 'Motion & Animation Preferences'}
                </Text>
                <Text style={[styles.sectionDesc, { color: palette.textSecondary }, isAr && styles.textRtl]}>
                  {isAr
                    ? 'تخصيص فيزياء الحركة والانتقالات لتناسب راحتك البصرية أثناء التعلم.'
                    : 'Customize the motion physics and transitions throughout the learning journey.'}
                </Text>

                <View style={styles.motionOptionRow}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: !reducedMotion }}
                    onPress={() => handleMotionToggle(false)}
                    style={[
                      styles.motionCard,
                      {
                        backgroundColor: !reducedMotion ? palette.elevatedSurface : palette.surface,
                        borderColor: !reducedMotion ? palette.primary : palette.border,
                      },
                    ]}
                  >
                    <Text style={styles.motionIcon}>{'⚡'}</Text>
                    <Text style={[styles.motionTitle, { color: palette.textPrimary }, isAr && styles.textRtl]}>
                      {isAr ? 'الحركة الطبيعية' : 'Standard Motion'}
                    </Text>
                    <Text style={[styles.motionSub, { color: palette.textSecondary }, isAr && styles.textRtl]}>
                      {isAr
                        ? 'انتقالات وانسيابية طبيعية ومؤثرات احتفالية ناعمة.'
                        : 'Smooth native spring bounces, celebratory waggles, and fluid phase entrances.'}
                    </Text>
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: reducedMotion }}
                    onPress={() => handleMotionToggle(true)}
                    style={[
                      styles.motionCard,
                      {
                        backgroundColor: reducedMotion ? palette.elevatedSurface : palette.surface,
                        borderColor: reducedMotion ? palette.primary : palette.border,
                      },
                    ]}
                  >
                    <Text style={styles.motionIcon}>{'🌿'}</Text>
                    <Text style={[styles.motionTitle, { color: palette.textPrimary }, isAr && styles.textRtl]}>
                      {isAr ? 'الحركة المخففة' : 'Reduced Motion'}
                    </Text>
                    <Text style={[styles.motionSub, { color: palette.textSecondary }, isAr && styles.textRtl]}>
                      {isAr
                        ? 'انتقالات فورية بدون اهتزازات للحفاظ على راحة العين.'
                        : 'Instant transitions, eliminated camera bounces, and calm accessible layout.'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  rtl: {
    direction: 'rtl',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  headerRtl: {
    flexDirection: 'row-reverse',
  },
  textRtl: {
    textAlign: 'right',
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: 24,
    lineHeight: 28,
    fontWeight: '700',
  },
  tabsRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 8,
    borderRadius: 12,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabText: {
    fontSize: 12,
    fontWeight: '700',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  sectionCard: {
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4,
  },
  sectionDesc: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '500',
    marginBottom: 14,
  },
  appearanceRow: {
    flexDirection: 'row',
    gap: 8,
  },
  appearancePill: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appearanceText: {
    fontSize: 12,
  },
  catalogTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: 8,
    marginBottom: 4,
  },
  catalogSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 14,
  },
  motionOptionRow: {
    gap: 12,
  },
  motionCard: {
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 14,
  },
  motionIcon: {
    fontSize: 22,
    marginBottom: 6,
  },
  motionTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 4,
  },
  motionSub: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '500',
  },
});

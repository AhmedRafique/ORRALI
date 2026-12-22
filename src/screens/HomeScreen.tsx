import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { playPhraseAudio, stopAllAudio } from '../audio';
import { playEarcon } from '../earcons';
import { triggerHaptic } from '../sensory';
import { getWordOfTheDay, isDailySparkClaimed, DailySparkWord } from '../wordOfDay';
import { stories } from '../content/index';
import { isDue } from '../srs';
import { dayKey, getEffectiveStreak } from '../store';
import { Course, Exercise, GrammarCapsule, LangCode, Progress, StoryScenario } from '../types';
import ExpressReviewModal from './ExpressReviewModal';
import StreakVaultModal from './StreakVaultModal';
import LeaguesModal from './LeaguesModal';
import GoalCelebrationModal from './GoalCelebrationModal';
import AlphabetModal from './AlphabetModal';
import { LEVEL0_LESSON_KEYS } from './level0/constants';
import { resolveLeagueTier } from '../leagues';
import { t, UiLanguage } from '../i18n';
import { useTheme } from '../theme/ThemeContext';
import { useMotion } from '../animation/AnimationContext';
import { ThemePalette } from '../theme';
import WorldMapView from '../world/WorldMapView';
import { InteractiveMapBuilding } from '../world/types';

interface Props {
  courses: Course[];
  course: Course;
  progress: Progress;
  onPickCourse: (code: LangCode) => void;
  onStartLesson: (id: string) => void;
  onStartReview: () => void;
  onSetDailyGoal: (goal: number) => void;
  onCompleteStory?: (storyId: string, earnedXp: number) => void;
  onClaimDailySpark?: (sparkWord: DailySparkWord) => void;
  onCompleteExpressReview?: (result: { correctIds: string[]; wrongIds: string[]; earnedXp: number }) => void;
  onNavigateToPractice?: () => void;
  onRechargeShield?: () => void;
  onSetLearnerMode?: (mode: 'kid' | 'adult_pro' | 'standard') => void;
  onSetInstructionLanguage?: (lang: 'en' | 'ar') => void;
  onCompleteL0Lesson?: (lessonKey: string, earnedXp: number) => void;
}

export default function HomeScreen({
  courses,
  course,
  progress,
  onPickCourse,
  onStartLesson,
  onStartReview,
  onSetDailyGoal,
  onCompleteStory,
  onClaimDailySpark,
  onCompleteExpressReview,
  onNavigateToPractice,
  onRechargeShield,
  onSetLearnerMode,
  onSetInstructionLanguage,
  onCompleteL0Lesson,
}: Props) {
  const { palette } = useTheme();
  const { reducedMotion } = useMotion();
  const s = useMemo(() => createStyles(palette), [palette]);
  const [activeCapsule, setActiveCapsule] = useState<GrammarCapsule | null>(null);
  const [activeStory, setActiveStory] = useState<StoryScenario | null>(null);
  const [storyAnswer, setStoryAnswer] = useState<number | null>(null);
  const [storyCompleted, setStoryCompleted] = useState(false);
  const [isSparkFlipped, setIsSparkFlipped] = useState(false);
  const [isExpressReviewOpen, setIsExpressReviewOpen] = useState(false);
  const [isStreakVaultOpen, setIsStreakVaultOpen] = useState(false);
  const [isLeaguesOpen, setIsLeaguesOpen] = useState(false);
  const [isGoalCelebrationOpen, setIsGoalCelebrationOpen] = useState(false);
  const [isAlphabetOpen, setIsAlphabetOpen] = useState(false);
  const [alphabetInitialTab, setAlphabetInitialTab] = useState<'alphabet' | 'numbers' | 'tens'>('alphabet');
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');

  const isL0AlphaDone = !!progress.completed[LEVEL0_LESSON_KEYS.ALPHABET];
  const isL0NumDone = !!progress.completed[LEVEL0_LESSON_KEYS.NUMBERS];
  const isL0TensDone = !!progress.completed[LEVEL0_LESSON_KEYS.TENS];

  const today = dayKey(new Date());
  const sparkWord = useMemo(() => getWordOfTheDay(course.code), [course.code]);
  const sparkClaimed = useMemo(() => isDailySparkClaimed(progress, today), [progress, today]);

  const isArabicInstruction = progress.instructionLanguage === 'ar';
  const uiLang: UiLanguage = isArabicInstruction ? 'ar' : 'en';
  const visibleCourses = useMemo(() => {
    return courses.filter((c) => {
      if (!isArabicInstruction && c.code === 'en') return false;
      return true;
    });
  }, [courses, isArabicInstruction]);

  const weeklyXp = Math.min(progress.xp, (progress.dailyXp || 25) * 5 + 65);
  const currentLeagueTier = useMemo(() => resolveLeagueTier(weeklyXp), [weeklyXp]);

  const goal = progress.dailyGoal || 20;
  const todayXp = progress.dailyXpDay === today ? progress.dailyXp : 0;
  const goalProgress = Math.min(1, todayXp / Math.max(1, goal));
  const completedCount = course.lessons.filter((l) => !!progress.completed[l.id]).length;
  const allItems = course.lessons.flatMap((l) => l.items);
  const dueCount = allItems.filter((i) => isDue(progress.cards[i.id])).length;
  const shields = progress.streakShields ?? 1;

  // Next active lesson or resume checkpoint target
  const nextTarget = useMemo(() => {
    // 1. Check for active checkpoint
    for (const lesson of course.lessons) {
      const cp = progress.checkpoints?.[lesson.id];
      if (cp && cp.exerciseIndex > 0 && cp.exerciseIndex < cp.totalExercises) {
        return { lesson, isCheckpoint: true, checkpointIndex: cp.exerciseIndex };
      }
    }
    // 2. Next uncompleted lesson
    const firstIncomplete = course.lessons.find((l) => !progress.completed[l.id]);
    if (firstIncomplete) {
      return { lesson: firstIncomplete, isCheckpoint: false, checkpointIndex: 0 };
    }
    // 3. Fallback: all done, offer replay of first
    return { lesson: course.lessons[0], isCheckpoint: false, checkpointIndex: 0, allCompleted: true };
  }, [course.lessons, progress.checkpoints, progress.completed]);

  // Filter conversational stories for current language
  const courseStories = stories.filter((s) => s.courseCode === course.code);

  const playStoryTurnAudio = (target: string) => {
    void playPhraseAudio({ id: 'turn', target, en: '' }, course.code);
  };

  const handleFinishStory = () => {
    if (!activeStory) return;
    void stopAllAudio();
    if (onCompleteStory) {
      onCompleteStory(activeStory.id, 15);
    }
    setActiveStory(null);
    setStoryAnswer(null);
    setStoryCompleted(false);
  };

  function handleSelectBuilding(building: InteractiveMapBuilding) {
    if (onNavigateToPractice) {
      onNavigateToPractice();
    } else {
      const firstIncomplete = course.lessons.find((l) => !progress.completed[l.id]);
      if (firstIncomplete) {
        onStartLesson(firstIncomplete.id);
      }
    }
  }

  if (viewMode === 'map') {
    return (
      <View style={{ flex: 1 }}>
        <WorldMapView
          course={course}
          progress={progress}
          onSelectBuilding={handleSelectBuilding}
          onToggleViewMode={() => setViewMode('list')}
        />
      </View>
    );
  }

  return (
    <ScrollView style={[s.root, { backgroundColor: palette.background }]} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
      {/* Top Header */}
      <View style={s.header}>
        <View>
          <Text style={s.eyebrow}>{isArabicInstruction ? 'مسارك التعليمي' : 'YOUR GUIDED PATH'}</Text>
          <Text style={s.brand}>
            ORRALI<Text style={s.brandDot}>.</Text>
          </Text>
          <Text style={s.tagline}>{t('about_tagline', uiLang)}</Text>
        </View>
        <View style={s.headerBadges}>
          <Pressable
            style={s.leaguePill}
            onPress={() => {
              void triggerHaptic('selection');
              setIsLeaguesOpen(true);
            }}
          >
            <Text style={s.leaguePillText} numberOfLines={1} ellipsizeMode="tail">
              {currentLeagueTier.badge} {currentLeagueTier.title}
            </Text>
          </Pressable>
          <Pressable
            style={s.streakPill}
            onPress={() => {
              void triggerHaptic('selection');
              setIsStreakVaultOpen(true);
            }}
          >
            <Text style={s.streakIcon}>✦</Text>
            <Text style={s.streakText}>
              {getEffectiveStreak(progress)}d {shields > 0 ? `· 🛡️ ${shields}` : ''}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Instruction Language Switcher (Arabic vs English) */}
      <View style={s.instructionLangRow}>
        <Text style={s.instructionLangLabel}>
          {isArabicInstruction ? 'لغة الشرح:' : 'Instruction:'}
        </Text>
        <View style={s.instructionButtons}>
          <Pressable
            style={[s.instructionBtn, !isArabicInstruction && s.instructionBtnActive]}
            onPress={() => {
              void triggerHaptic('selection');
              onSetInstructionLanguage?.('en');
            }}
          >
            <Text style={[s.instructionBtnText, !isArabicInstruction && s.instructionBtnTextActive]}>
              🇬🇧 English
            </Text>
          </Pressable>
          <Pressable
            style={[s.instructionBtn, isArabicInstruction && s.instructionBtnActive]}
            onPress={() => {
              void triggerHaptic('selection');
              onSetInstructionLanguage?.('ar');
            }}
          >
            <Text style={[s.instructionBtnText, isArabicInstruction && s.instructionBtnTextActive]}>
              🇸🇦 العربية
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Language World Switcher */}
      <View style={s.courseSelectorRow}>
        {visibleCourses.map((c) => {
          const active = c.code === course.code;
          return (
            <Pressable
              key={c.code}
              onPress={() => {
                void triggerHaptic('selection');
                onPickCourse(c.code);
              }}
              style={[s.langChip, active && s.langChipActive]}
            >
              <Text style={s.langFlag}>{c.flag}</Text>
              <Text style={[s.langName, active && s.langNameActive]}>{c.name}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* HERO: Up Next Action Card */}
      {nextTarget && (
        <View style={s.heroCard}>
          <View style={s.heroTop}>
            <View style={s.heroBadge}>
              <Text style={s.heroBadgeText} numberOfLines={1} ellipsizeMode="tail">
                {nextTarget.isCheckpoint
                  ? t('resume_lesson', uiLang)
                  : nextTarget.allCompleted
                  ? t('all_completed', uiLang)
                  : t('up_next', uiLang)}
              </Text>
            </View>
            <Text style={s.heroLevelBadge}>{nextTarget.lesson.level?.split(' · ')[0] ?? 'A1'}</Text>
          </View>

          <Text style={s.heroTitle}>{nextTarget.lesson.title}</Text>
          <Text style={s.heroSub}>
            {nextTarget.lesson.subtitle ?? `${nextTarget.lesson.items.length} core phrases to master`}
          </Text>

          <Pressable
            style={s.heroCta}
            onPress={() => {
              void triggerHaptic('selection');
              onStartLesson(nextTarget.lesson.id);
            }}
          >
            <Text style={s.heroCtaText}>
              {nextTarget.isCheckpoint
                ? isArabicInstruction
                  ? `المتابعة من الخطوة ${nextTarget.checkpointIndex + 1} ›`
                  : `Continue from Step ${nextTarget.checkpointIndex + 1} ›`
                : nextTarget.allCompleted
                ? isArabicInstruction
                  ? 'مراجعة وتكرار ›'
                  : 'Practice & Replay ›'
                : isArabicInstruction
                ? 'ابدأ الدرس الآن ›'
                : 'Start Lesson ›'}
            </Text>
          </Pressable>
        </View>
      )}

      {/* Spaced Repetition Due Card */}
      {dueCount > 0 && (
        <View style={s.srsCard}>
          <View style={s.srsLeft}>
            <Text style={s.srsIcon}>✧</Text>
            <View style={{ flex: 1 }}>
              <Text style={s.srsTitle}>Memory Review Due</Text>
              <Text style={s.srsDesc}>
                {dueCount} {dueCount === 1 ? 'card' : 'cards'} ready for spaced repetition review.
              </Text>
            </View>
          </View>
          <View style={s.srsActions}>
            <Pressable
              style={s.srsBtnFull}
              onPress={() => {
                void triggerHaptic('selection');
                onStartReview();
              }}
            >
              <Text style={s.srsBtnFullText}>Practice Due ›</Text>
            </Pressable>
            <Pressable
              style={s.srsBtnExpress}
              onPress={() => {
                void triggerHaptic('selection');
                setIsExpressReviewOpen(true);
              }}
            >
              <Text style={s.srsBtnExpressText}>⚡ 3-Min Express</Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* Daily Goal & Spark Track */}
      <View style={s.goalCard}>
        <View style={s.goalTop}>
          <View>
            <Text style={s.cardKicker}>DAILY GOAL</Text>
            <Text style={s.goalTitle}>Keep your spark alive</Text>
          </View>
          <View style={s.goalBadge}>
            <Text style={s.goalBadgeText}>
              ✧ {todayXp}/{goal} XP
            </Text>
          </View>
        </View>
        <View style={s.track}>
          <View style={[s.trackFill, { width: `${goalProgress * 100}%` }]} />
        </View>
        <View style={s.goalBottom}>
          {goalProgress >= 1 ? (
            <Pressable
              style={s.celebratePill}
              onPress={() => {
                void triggerHaptic('success');
                setIsGoalCelebrationOpen(true);
              }}
            >
              <Text style={s.celebratePillText}>🎉 Goal Met · Celebrate 🏆</Text>
            </Pressable>
          ) : (
            <Text style={s.goalHint}>
              {`${Math.max(0, goal - todayXp)} XP left to reach your goal`}
            </Text>
          )}
          <View style={s.goalControls}>
            {[10, 20, 30].map((v) => (
              <Pressable
                key={v}
                onPress={() => onSetDailyGoal(v)}
                style={[s.goalChoice, goal === v && s.goalChoiceActive]}
              >
                <Text style={[s.goalChoiceText, goal === v && s.goalChoiceTextActive]}>{v}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>

      {/* Daily Word of the Day Micro-Spark */}
      <View style={s.sparkCard}>
        <View style={s.sparkTop}>
          <View style={s.sparkBadge}>
            <Text style={s.sparkBadgeText} numberOfLines={1} ellipsizeMode="tail">
              ✦ WORD OF THE DAY · {sparkWord.category.toUpperCase()}
            </Text>
          </View>
          {sparkClaimed ? (
            <View style={s.sparkClaimedPill}>
              <Text style={s.sparkClaimedText}>✓ +5 XP CLAIMED</Text>
            </View>
          ) : (
            <Pressable
              style={s.claimSparkBtn}
              onPress={() => {
                void triggerHaptic('success');
                void playEarcon('success');
                onClaimDailySpark?.(sparkWord);
              }}
            >
              <Text style={s.claimSparkText}>Claim +5 XP Spark</Text>
            </Pressable>
          )}
        </View>

        <Pressable
          style={s.sparkBody}
          onPress={() => {
            void triggerHaptic('selection');
            setIsSparkFlipped(!isSparkFlipped);
          }}
        >
          {!isSparkFlipped ? (
            <View>
              <Text style={s.sparkPhrase}>{sparkWord.phrase}</Text>
              <Text style={s.sparkPhonetic}>/{sparkWord.phonetic}/</Text>
              <Text style={s.sparkMeaning}>"{sparkWord.meaningEn}"</Text>
              <Text style={s.sparkFlipHint}>Tap card for cultural insight ↻</Text>
            </View>
          ) : (
            <View>
              <Text style={s.sparkInsightTitle}>Cultural Context & Wisdom</Text>
              <Text style={s.sparkInsightText}>{sparkWord.culturalInsight}</Text>
              <Text style={s.sparkFlipHint}>Tap card to flip back ↻</Text>
            </View>
          )}
        </Pressable>
      </View>

      {/* 2D Spatial City Map Switcher Banner */}
      <Pressable
        style={s.mapModeBanner}
        onPress={() => {
          void triggerHaptic('selection');
          setViewMode('map');
        }}
      >
        <View style={s.mapBannerLeft}>
          <Text style={s.mapBannerIcon}>🗺️</Text>
          <View style={{ flex: 1 }}>
            <Text style={s.mapBannerTitle}>Explore 2D Spatial City Map</Text>
            <Text style={s.mapBannerSub}>Interactive city districts with day & night ambient lighting</Text>
          </View>
        </View>
        <Text style={s.mapBannerArrow}>›</Text>
      </Pressable>

      {/* Practice Studios Teaser Banner */}
      {onNavigateToPractice && (
        <Pressable
          style={s.studiosBanner}
          onPress={() => {
            void triggerHaptic('selection');
            onNavigateToPractice();
          }}
        >
          <View style={s.studiosBannerLeft}>
            <Text style={s.studiosBannerIcon}>⚡</Text>
            <View style={{ flex: 1 }}>
              <Text style={s.studiosBannerTitle}>Interactive Practice Studios</Text>
              <Text style={s.studiosBannerSub}>
                Speaking Lab · Missions · Sentence Forge · Master Diplomas
              </Text>
            </View>
          </View>
          <Text style={s.studiosBannerArrow}>OPEN ›</Text>
        </Pressable>
      )}

      {/* Level 0 Alphabet & Phonics Foundation Card (ORR-ALP-001) */}
      <Pressable
        style={s.alphabetHeroCard}
        onPress={() => {
          void triggerHaptic('selection');
          setIsAlphabetOpen(true);
        }}
      >
        <View style={s.alphabetHeroTop}>
          <View style={s.alphabetIconWrap}>
            <Text style={s.alphabetHeroIcon}>🔤</Text>
          </View>
          <View style={{ flex: 1 }}>
            <View style={s.alphabetBadgeRow}>
              <Text style={s.alphabetBadge}>LEVEL 0 · PHONICS FOUNDATION</Text>
            </View>
            <Text style={s.alphabetCardTitle}>{course.name} Alphabet & Sounds</Text>
            <Text style={s.alphabetCardSub}>
              Start from zero: Letter shapes, sounds, accents & finger handwriting.
            </Text>
          </View>
          <Text style={s.alphabetArrow}>›</Text>
        </View>
      </Pressable>

      {/* Learning Path Header */}
      <View style={s.sectionHeader}>
        <View>
          <Text style={s.sectionTitle}>Curriculum Path</Text>
          <Text style={s.sectionSub}>
            {completedCount} of {course.lessons.length} chapters completed
          </Text>
        </View>
        <Text style={s.pathPercent}>
          {Math.round((completedCount / Math.max(1, course.lessons.length)) * 100)}%
        </Text>
      </View>
      <View style={s.pathTrack}>
        <View style={[s.pathFill, { width: `${(completedCount / Math.max(1, course.lessons.length)) * 100}%` }]} />
      </View>

      {/* LEVEL 0: PHONICS, ALPHABET & NUMBERS (ORR-ALP-001) */}
      <View style={s.tierHeader}>
        <Text style={s.tierHeaderText}>
          {isArabicInstruction ? 'المستوى 0 · الحروف والأصوات والأرقام' : 'LEVEL 0 · PHONICS, LETTERS & NUMBERS'}
        </Text>
      </View>

      {/* Node 0.1: Sounds and Letters */}
      <Pressable
        style={[s.level0Card, isL0AlphaDone && s.level0CardDone]}
        onPress={() => {
          void triggerHaptic('selection');
          setAlphabetInitialTab('alphabet');
          setIsAlphabetOpen(true);
        }}
      >
        <View style={[s.level0Badge, isL0AlphaDone && s.level0BadgeDone]}>
          <Text style={[s.level0BadgeText, isL0AlphaDone && s.level0BadgeTextDone]}>
            {isL0AlphaDone ? '✓' : '0.1'}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.lessonTitle}>🔤 {isArabicInstruction ? 'أصوات الحروف والنطق (A–Z)' : 'Sounds & Letter Phonics (A–Z)'}</Text>
          <Text style={s.lessonMeta}>
            {isArabicInstruction ? 'الحروف الأبجدية، الأصوات والنطق وتتبع الخط' : 'Full A–Z alphabet, letter sounds, and stroke tracing'}
          </Text>
        </View>
        <Text style={[s.lessonAction, isL0AlphaDone && s.lessonActionDone]}>
          {isL0AlphaDone ? (isArabicInstruction ? 'مكتمل ✓' : 'DONE ✓') : (isArabicInstruction ? 'ابدأ ›' : 'START ›')}
        </Text>
      </Pressable>

      {/* Node 0.2: Numbers 0 to 20 */}
      <Pressable
        style={[s.level0Card, isL0NumDone && s.level0CardDone]}
        onPress={() => {
          void triggerHaptic('selection');
          setAlphabetInitialTab('numbers');
          setIsAlphabetOpen(true);
        }}
      >
        <View style={[s.level0Badge, isL0NumDone && s.level0BadgeDone]}>
          <Text style={[s.level0BadgeText, isL0NumDone && s.level0BadgeTextDone]}>
            {isL0NumDone ? '✓' : '0.2'}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.lessonTitle}>🔢 {isArabicInstruction ? 'الأرقام من 0 إلى 20' : 'Numbers 0 to 20'}</Text>
          <Text style={s.lessonMeta}>
            {isArabicInstruction ? 'نطق الأرقام والعد بالصوت' : `Pronunciation and counting in ${course.name}`}
          </Text>
        </View>
        <Text style={[s.lessonAction, isL0NumDone && s.lessonActionDone]}>
          {isL0NumDone ? (isArabicInstruction ? 'مكتمل ✓' : 'DONE ✓') : (isArabicInstruction ? 'ابدأ ›' : 'START ›')}
        </Text>
      </Pressable>

      {/* Node 0.3: Tens, Hundreds & Thousands */}
      <Pressable
        style={[s.level0Card, isL0TensDone && s.level0CardDone]}
        onPress={() => {
          void triggerHaptic('selection');
          setAlphabetInitialTab('tens');
          setIsAlphabetOpen(true);
        }}
      >
        <View style={[s.level0Badge, isL0TensDone && s.level0BadgeDone]}>
          <Text style={[s.level0BadgeText, isL0TensDone && s.level0BadgeTextDone]}>
            {isL0TensDone ? '✓' : '0.3'}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.lessonTitle}>💯 {isArabicInstruction ? 'العشرات والمئات والآلاف' : 'Tens, Hundreds & 1,000'}</Text>
          <Text style={s.lessonMeta}>
            {isArabicInstruction ? 'مضاعفات العشرة، الأسعار والعد المتقدم' : 'Counting milestones and everyday number scales'}
          </Text>
        </View>
        <Text style={[s.lessonAction, isL0TensDone && s.lessonActionDone]}>
          {isL0TensDone ? (isArabicInstruction ? 'مكتمل ✓' : 'DONE ✓') : (isArabicInstruction ? 'ابدأ ›' : 'START ›')}
        </Text>
      </Pressable>

      {/* Chapters list */}
      {course.lessons.map((lesson, i) => {
        const done = !!progress.completed[lesson.id];
        const unlocked = i === 0 || !!progress.completed[course.lessons[i - 1].id];
        const isA1 = i < 10;
        const isA2 = i >= 10 && i < 20;
        const isB = i >= 20 && i < 25;
        const isC1 = i >= 25;

        // Tier separator label
        const showTierHeader =
          i === 0 || i === 10 || i === 20 || i === 25;
        const tierTitle =
          i === 0
            ? 'CEFR A1 · FOUNDATIONS'
            : i === 10
            ? 'CEFR A2 · ELEMENTARY'
            : i === 20
            ? 'CEFR B1 & B2 · INTERMEDIATE'
            : 'CEFR C1 & STREET FLUENCY';

        return (
          <View key={lesson.id} style={s.chapterWrapper}>
            {showTierHeader && (
              <View style={s.tierHeader}>
                <Text style={s.tierHeaderText}>{tierTitle}</Text>
              </View>
            )}

            <Pressable
              disabled={!unlocked}
              onPress={() => onStartLesson(lesson.id)}
              style={[s.lessonCard, !unlocked && s.lessonLocked]}
            >
              <View style={[s.lessonNumber, done && s.lessonNumberDone, !unlocked && s.lessonNumberLocked]}>
                <Text style={[s.lessonNumberText, done && s.lessonNumberTextDone]}>
                  {done ? '✓' : String(i + 1).padStart(2, '0')}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.lessonTitle}>{lesson.title}</Text>
                <Text style={s.lessonMeta}>
                  {lesson.items.length} phrases · {lesson.subtitle ?? lesson.level}
                </Text>
              </View>
              <Text style={s.lessonAction}>{done ? 'REPLAY' : unlocked ? 'START  ›' : '🔒'}</Text>
            </Pressable>

            {lesson.grammarCapsule && unlocked && (
              <Pressable
                style={s.capsulePill}
                onPress={() => setActiveCapsule(lesson.grammarCapsule!)}
              >
                <Text style={s.capsuleSpark}>✦</Text>
                <Text style={s.capsuleTag}>{lesson.grammarCapsule.tag}:</Text>
                <Text style={s.capsuleTitle} numberOfLines={1}>
                  {lesson.grammarCapsule.title}
                </Text>
                <Text style={s.capsuleArrow}>›</Text>
              </Pressable>
            )}
          </View>
        );
      })}

      {/* Real-Life Conversational Stories */}
      {courseStories.length > 0 && (
        <>
          <View style={[s.sectionHeader, { marginTop: 24 }]}>
            <View>
              <Text style={s.sectionTitle}>Conversational Stories</Text>
              <Text style={s.sectionSub}>Follow authentic dialogues and test your ear</Text>
            </View>
          </View>
          <View style={s.storiesList}>
            {courseStories.map((story) => {
              const isDone = !!progress.completedStories?.[story.id];
              return (
                <Pressable
                  key={story.id}
                  style={[s.storyCard, isDone && s.storyCardDone]}
                  onPress={() => {
                    setActiveStory(story);
                    setStoryAnswer(null);
                    setStoryCompleted(false);
                  }}
                >
                  <View style={s.storyIconCircle}>
                    <Text style={s.storyIcon}>{story.dialog[0]?.avatar ?? '📖'}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.storyTitle}>{story.title}</Text>
                    <Text style={s.storySubtitle}>{story.subtitle}</Text>
                  </View>
                  <Text style={[s.storyAction, isDone && s.storyActionDone]}>
                    {isDone ? '✓ DONE' : 'LISTEN ›'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </>
      )}

      <Text style={s.footer}>MADE FOR CURIOUS MINDS  ·  ORRALI</Text>

      {/* Grammar Capsule Viewer Modal */}
      {activeCapsule && (
        <Modal
          transparent
          animationType={reducedMotion ? 'none' : 'fade'}
          visible={!!activeCapsule}
          onRequestClose={() => setActiveCapsule(null)}
        >
          <View style={s.modalOverlay}>
            <View style={s.capsuleCard}>
              <View style={s.capsuleHeader}>
                <View style={s.capsuleModalBadge}>
                  <Text style={s.capsuleModalBadgeText}>✦ {activeCapsule.tag}</Text>
                </View>
                <Pressable onPress={() => setActiveCapsule(null)} style={s.capsuleClose}>
                  <Text style={s.capsuleCloseText}>×</Text>
                </Pressable>
              </View>

              <Text style={s.capsuleModalTitle}>{activeCapsule.title}</Text>
              <View style={s.capsuleSummaryBox}>
                <Text style={s.capsuleSummaryText}>{activeCapsule.summary}</Text>
              </View>

              <Text style={s.capsuleExplanation}>{activeCapsule.explanation}</Text>

              <Text style={s.examplesHeader}>KEY EXAMPLES</Text>
              <ScrollView style={s.examplesScroll} showsVerticalScrollIndicator={false}>
                {activeCapsule.examples.map((ex, idx) => (
                  <View key={idx} style={s.exampleRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={s.exampleTarget}>{ex.target}</Text>
                      <Text style={s.exampleEn}>{ex.en}</Text>
                      {ex.note && <Text style={s.exampleNote}>{ex.note}</Text>}
                    </View>
                  </View>
                ))}
              </ScrollView>

              <Pressable style={s.capsuleDoneBtn} onPress={() => setActiveCapsule(null)}>
                <Text style={s.capsuleDoneText}>I Understand</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      )}

      {/* Story Scenario Player Modal */}
      {activeStory && (
        <Modal
          transparent
          animationType={reducedMotion ? 'none' : 'fade'}
          visible={!!activeStory}
          onRequestClose={() => setActiveStory(null)}
        >
          <View style={s.modalOverlay}>
            <View style={s.storyModalCard}>
              <View style={s.capsuleHeader}>
                <View style={s.capsuleModalBadge}>
                  <Text style={s.capsuleModalBadgeText}>📖 {activeStory.level}</Text>
                </View>
                <Pressable onPress={() => setActiveStory(null)} style={s.capsuleClose}>
                  <Text style={s.capsuleCloseText}>×</Text>
                </Pressable>
              </View>

              <Text style={s.storyModalTitle}>{activeStory.title}</Text>
              <Text style={s.storyModalSub}>{activeStory.subtitle}</Text>

              <ScrollView style={s.dialogScroll} showsVerticalScrollIndicator={false}>
                {activeStory.dialog.map((turn, idx) => (
                  <View key={idx} style={s.turnRow}>
                    <Text style={s.turnAvatar}>{turn.avatar}</Text>
                    <View style={s.turnBubble}>
                      <View style={s.turnHeader}>
                        <Text style={s.turnSpeaker}>{turn.speaker}</Text>
                        <Pressable onPress={() => playStoryTurnAudio(turn.target)}>
                          <Text style={s.turnAudioIcon}>🔊</Text>
                        </Pressable>
                      </View>
                      <Text style={s.turnTarget}>{turn.target}</Text>
                      <Text style={s.turnEn}>{turn.en}</Text>
                    </View>
                  </View>
                ))}

                {/* Comprehension Question at bottom */}
                <View style={s.storyQuestionBox}>
                  <Text style={s.questionBadge}>COMPREHENSION CHECK</Text>
                  <Text style={s.questionPrompt}>{activeStory.question.prompt}</Text>
                  <View style={{ gap: 8, marginTop: 10 }}>
                    {activeStory.question.options.map((opt, optIdx) => {
                      const isPicked = storyAnswer === optIdx;
                      const isCorrect = optIdx === activeStory.question.correctIndex;
                      return (
                        <Pressable
                          key={optIdx}
                          disabled={storyCompleted}
                          onPress={() => {
                            setStoryAnswer(optIdx);
                            if (isCorrect) setStoryCompleted(true);
                          }}
                          style={[
                            s.storyOption,
                            isPicked && (isCorrect ? s.storyOptionCorrect : s.storyOptionWrong),
                          ]}
                        >
                          <Text
                            style={[
                              s.storyOptionText,
                              isPicked && (isCorrect ? s.storyOptionTextCorrect : s.storyOptionTextWrong),
                            ]}
                          >
                            {opt}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  {storyAnswer !== null && (
                    <Text
                      style={[
                        s.storyQuestionFeedback,
                        { color: storyAnswer === activeStory.question.correctIndex ? palette.green : palette.red },
                      ]}
                    >
                      {storyAnswer === activeStory.question.correctIndex
                        ? `Spot on! +15 XP · ${activeStory.question.explanation}`
                        : 'Not quite. Listen to the conversation and try again!'}
                    </Text>
                  )}
                </View>
              </ScrollView>

              <Pressable
                disabled={!storyCompleted}
                style={[s.storyDoneBtn, !storyCompleted && s.storyDoneBtnDisabled]}
                onPress={handleFinishStory}
              >
                <Text style={s.storyDoneText}>
                  {storyCompleted ? 'Complete Story (+15 XP)' : 'Answer check above to continue'}
                </Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      )}

      {/* 3-Minute Express Review Modal */}
      <ExpressReviewModal
        visible={isExpressReviewOpen}
        course={course}
        progress={progress}
        onFinish={(result) => {
          setIsExpressReviewOpen(false);
          onCompleteExpressReview?.(result);
        }}
        onClose={() => setIsExpressReviewOpen(false)}
      />

      {/* Streak Shield Vault Modal */}
      <StreakVaultModal
        visible={isStreakVaultOpen}
        course={course}
        progress={progress}
        onRechargeShield={() => onRechargeShield?.()}
        onClose={() => setIsStreakVaultOpen(false)}
      />

      {/* European Cultural Leagues & Quests Modal */}
      <LeaguesModal
        visible={isLeaguesOpen}
        progress={progress}
        onClose={() => setIsLeaguesOpen(false)}
      />

      {/* Daily Habit Goal Celebration Modal */}
      <GoalCelebrationModal
        visible={isGoalCelebrationOpen}
        progress={progress}
        course={course}
        onClose={() => setIsGoalCelebrationOpen(false)}
        onSetLearnerMode={onSetLearnerMode}
      />

      {/* Level 0 Alphabet & Literacy Studio Modal */}
      <AlphabetModal
        visible={isAlphabetOpen}
        course={course}
        initialTab={alphabetInitialTab}
        instructionLang={uiLang}
        onClose={() => setIsAlphabetOpen(false)}
        onCompleteLesson={(key, xp) => {
          onCompleteL0Lesson?.(key, xp);
        }}
      />
    </ScrollView>
  );
}

const createStyles = (C: ThemePalette) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: C.background },
  content: { padding: 20, paddingTop: 24, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  headerBadges: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eyebrow: { color: C.muted, fontSize: 12, letterSpacing: 1.5, fontWeight: '800' },
  brand: { color: C.midnight, fontSize: 28, fontWeight: '800', marginTop: 2 },
  brandDot: { color: C.gold },
  tagline: { color: C.muted, fontSize: 13, marginTop: 2, fontWeight: '500' },
  leaguePill: {
    backgroundColor: C.isDark ? '#2D2111' : '#FAF5ED',
    borderWidth: 1,
    borderColor: C.isDark ? '#593E1A' : '#E8D5B7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    maxWidth: 160,
    flexShrink: 1,
  },
  leaguePillText: { color: C.isDark ? '#ECC78B' : '#684514', fontSize: 12, fontWeight: '800' },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: C.card,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
  },
  streakIcon: { color: C.progressFill, fontSize: 13, fontWeight: '800' },
  streakText: { color: C.textPrimary, fontSize: 12, fontWeight: '800' },
  instructionLangRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: C.card,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 12,
  },
  instructionLangLabel: { color: C.textPrimary, fontSize: 12, fontWeight: '800' },
  instructionButtons: { flexDirection: 'row', gap: 6 },
  instructionBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: C.elevatedSurface,
    borderWidth: 1,
    borderColor: C.border,
  },
  instructionBtnActive: {
    backgroundColor: C.primary,
    borderColor: C.primary,
  },
  instructionBtnText: { color: C.textSecondary, fontSize: 12, fontWeight: '700' },
  instructionBtnTextActive: { color: C.primaryForeground, fontWeight: '800' },
  level0Card: {
    backgroundColor: C.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1.5,
    borderColor: C.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 10,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  level0CardDone: {
    backgroundColor: C.isDark ? '#152C21' : '#F5FAF6',
    borderColor: C.isDark ? '#2A5941' : '#C3E2CC',
  },
  level0Badge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: C.elevatedSurface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.border,
  },
  level0BadgeDone: {
    backgroundColor: C.isDark ? '#1D3B2D' : '#E2F2E7',
    borderColor: C.isDark ? '#2A5941' : '#97D2A7',
  },
  level0BadgeText: { color: C.primary, fontSize: 13, fontWeight: '900' },
  level0BadgeTextDone: { color: C.success },
  lessonActionDone: { color: C.success, fontWeight: '900' },
  courseSelectorRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  langChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.card,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
  },
  langChipActive: {
    borderColor: C.primary,
    backgroundColor: C.elevatedSurface,
  },
  langFlag: { fontSize: 16 },
  langName: { color: C.textSecondary, fontSize: 12, fontWeight: '700' },
  langNameActive: { color: C.primary, fontWeight: '800' },
  heroCard: {
    backgroundColor: C.primary,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  heroBadge: {
    backgroundColor: C.isDark ? '#261F3D' : '#3B2F57',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    maxWidth: '75%',
    flexShrink: 1,
  },
  heroBadgeText: { color: C.primaryForeground, fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  heroLevelBadge: { color: C.progressFill, fontSize: 11, fontWeight: '800' },
  heroTitle: { color: C.primaryForeground, fontSize: 22, fontWeight: '800', marginBottom: 4 },
  heroSub: { color: C.isDark ? C.textSecondary : '#C8B7D9', fontSize: 12, lineHeight: 17, marginBottom: 16 },
  heroCta: {
    backgroundColor: C.progressFill,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  heroCtaText: { color: C.primary, fontSize: 14, fontWeight: '800' },
  srsCard: {
    backgroundColor: C.isDark ? '#2B1E0C' : '#FAF5ED',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: C.isDark ? '#543C1B' : '#E8D5B7',
    marginBottom: 16,
  },
  srsLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  srsIcon: { color: C.progressFill, fontSize: 20, fontWeight: '800' },
  srsTitle: { color: C.isDark ? '#ECC78B' : '#684514', fontSize: 14, fontWeight: '800' },
  srsDesc: { color: C.isDark ? C.textSecondary : '#886230', fontSize: 11, marginTop: 1 },
  srsActions: { flexDirection: 'row', gap: 8 },
  srsBtnFull: {
    flex: 1,
    backgroundColor: C.progressFill,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  srsBtnFullText: { color: C.primaryForeground, fontSize: 12, fontWeight: '800' },
  srsBtnExpress: {
    backgroundColor: C.card,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.isDark ? '#543C1B' : '#E8D5B7',
    alignItems: 'center',
  },
  srsBtnExpressText: { color: C.isDark ? '#ECC78B' : '#684514', fontSize: 12, fontWeight: '800' },
  goalCard: {
    backgroundColor: C.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 16,
  },
  goalTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  cardKicker: { color: C.textSecondary, fontSize: 12, letterSpacing: 1.5, fontWeight: '800' },
  goalTitle: { color: C.textPrimary, fontSize: 18, fontWeight: '800', marginTop: 2 },
  goalBadge: { backgroundColor: C.elevatedSurface, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  goalBadgeText: { color: C.primary, fontSize: 12, fontWeight: '800' },
  track: { height: 8, borderRadius: 4, backgroundColor: C.progressTrack, overflow: 'hidden', marginBottom: 10 },
  trackFill: { height: 8, backgroundColor: C.progressFill, borderRadius: 4 },
  goalBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  goalHint: { color: C.textSecondary, fontSize: 12, flex: 1 },
  celebratePill: {
    backgroundColor: C.isDark ? '#2B1E0C' : '#FAF5ED',
    borderWidth: 1.5,
    borderColor: C.isDark ? '#543C1B' : '#E8D5B7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  celebratePillText: {
    color: C.isDark ? '#ECC78B' : '#8A6A2E',
    fontSize: 12,
    fontWeight: '800',
  },
  goalControls: { flexDirection: 'row', gap: 6 },
  goalChoice: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: C.elevatedSurface,
  },
  goalChoiceActive: { backgroundColor: C.primary },
  goalChoiceText: { color: C.textSecondary, fontSize: 12, fontWeight: '700' },
  goalChoiceTextActive: { color: C.primaryForeground, fontWeight: '800' },
  sparkCard: {
    backgroundColor: C.white,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: C.line,
    marginBottom: 18,
  },
  sparkTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 8 },
  sparkBadge: {
    backgroundColor: C.lilac,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    maxWidth: '65%',
    flexShrink: 1,
    alignSelf: 'flex-start',
  },
  sparkBadgeText: { color: C.midnight, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  sparkClaimedPill: {
    backgroundColor: C.isDark ? '#152C21' : '#E8F3EB',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  sparkClaimedText: { color: C.success, fontSize: 12, fontWeight: '800' },
  claimSparkBtn: { backgroundColor: C.progressFill, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  claimSparkText: { color: C.primaryForeground, fontSize: 12, fontWeight: '800' },
  sparkBody: { paddingVertical: 4 },
  sparkPhrase: { color: C.textPrimary, fontSize: 20, fontWeight: '800', marginBottom: 2 },
  sparkPhonetic: { color: C.progressFill, fontSize: 13, fontWeight: '700', marginBottom: 4 },
  sparkMeaning: { color: C.textPrimary, fontSize: 14, fontWeight: '600', marginBottom: 6 },
  sparkFlipHint: { color: C.textSecondary, fontSize: 10, fontStyle: 'italic' },
  sparkInsightTitle: { color: C.textPrimary, fontSize: 13, fontWeight: '800', marginBottom: 4 },
  sparkInsightText: { color: C.textPrimary, fontSize: 12, lineHeight: 18, marginBottom: 6 },
  mapModeBanner: {
    backgroundColor: C.card,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: C.border,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  mapBannerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  mapBannerIcon: { fontSize: 26 },
  mapBannerTitle: { color: C.textPrimary, fontSize: 16, fontWeight: '800' },
  mapBannerSub: { color: C.textSecondary, fontSize: 12, marginTop: 2 },
  mapBannerArrow: { color: C.textSecondary, fontSize: 20, fontWeight: '600' },
  studiosBanner: {
    backgroundColor: C.elevatedSurface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: C.border,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  studiosBannerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  studiosBannerIcon: { fontSize: 24 },
  studiosBannerTitle: { color: C.primary, fontSize: 16, fontWeight: '800' },
  studiosBannerSub: { color: C.textSecondary, fontSize: 12, marginTop: 2 },
  studiosBannerArrow: { color: C.primary, fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  alphabetHeroCard: {
    backgroundColor: C.elevatedSurface,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1.5,
    borderColor: C.border,
    marginBottom: 20,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  alphabetHeroTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  alphabetIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: C.card,
    borderWidth: 1.5,
    borderColor: C.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  alphabetHeroIcon: { fontSize: 24 },
  alphabetBadgeRow: { marginBottom: 3 },
  alphabetBadge: { color: C.primary, fontSize: 10, fontWeight: '900', letterSpacing: 1.2 },
  alphabetCardTitle: { color: C.textPrimary, fontSize: 17, fontWeight: '800' },
  alphabetCardSub: { color: C.textSecondary, fontSize: 12, lineHeight: 17, marginTop: 2 },
  alphabetArrow: { color: C.primary, fontSize: 22, fontWeight: '700' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 10 },
  sectionTitle: { color: C.textPrimary, fontSize: 20, fontWeight: '800' },
  sectionSub: { color: C.textSecondary, fontSize: 13, marginTop: 2 },
  pathPercent: { color: C.progressFill, fontSize: 15, fontWeight: '800' },
  pathTrack: { height: 6, borderRadius: 3, backgroundColor: C.progressTrack, overflow: 'hidden', marginBottom: 18 },
  pathFill: { height: 6, backgroundColor: C.progressFill, borderRadius: 3 },
  tierHeader: {
    marginTop: 16,
    marginBottom: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  tierHeaderText: { color: C.textSecondary, fontSize: 12, letterSpacing: 1.5, fontWeight: '800' },
  chapterWrapper: { marginBottom: 10 },
  lessonCard: {
    backgroundColor: C.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: C.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  lessonLocked: { opacity: 0.6, backgroundColor: C.elevatedSurface },
  lessonNumber: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.elevatedSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lessonNumberDone: { backgroundColor: C.isDark ? '#1D3B2D' : '#E0F0E4' },
  lessonNumberLocked: { backgroundColor: C.elevatedSurface },
  lessonNumberText: { color: C.primary, fontSize: 12, fontWeight: '800' },
  lessonNumberTextDone: { color: C.success, fontSize: 14, fontWeight: '800' },
  lessonTitle: { color: C.textPrimary, fontSize: 15, fontWeight: '800' },
  lessonMeta: { color: C.textSecondary, fontSize: 11, marginTop: 2 },
  lessonAction: { color: C.primary, fontSize: 11, fontWeight: '800' },
  capsulePill: {
    marginTop: 6,
    marginLeft: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: C.elevatedSurface,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  capsuleSpark: { color: C.progressFill, fontSize: 10 },
  capsuleTag: { color: C.primary, fontSize: 9, fontWeight: '800' },
  capsuleTitle: { color: C.textPrimary, fontSize: 10, fontWeight: '600', maxWidth: 200 },
  capsuleArrow: { color: C.textSecondary, fontSize: 12 },
  storiesList: { gap: 8, marginTop: 8 },
  storyCard: {
    backgroundColor: C.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: C.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  storyCardDone: { backgroundColor: C.card },
  storyIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: C.elevatedSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  storyIcon: { fontSize: 18 },
  storyTitle: { color: C.textPrimary, fontSize: 14, fontWeight: '800' },
  storySubtitle: { color: C.textSecondary, fontSize: 11, marginTop: 2 },
  storyAction: { color: C.primary, fontSize: 11, fontWeight: '800' },
  storyActionDone: { color: C.success },
  footer: {
    color: C.textSecondary,
    fontSize: 9,
    letterSpacing: 2,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 24,
    marginBottom: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: C.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  capsuleCard: {
    width: '100%',
    maxHeight: '85%',
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1.5,
    borderColor: C.border,
  },
  capsuleHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  capsuleModalBadge: { backgroundColor: C.elevatedSurface, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  capsuleModalBadgeText: { color: C.primary, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  capsuleClose: { width: 30, height: 30, borderRadius: 15, backgroundColor: C.elevatedSurface, alignItems: 'center', justifyContent: 'center' },
  capsuleCloseText: { color: C.textPrimary, fontSize: 18, lineHeight: 20 },
  capsuleModalTitle: { color: C.textPrimary, fontSize: 20, fontWeight: '800', marginBottom: 10 },
  capsuleSummaryBox: { backgroundColor: C.elevatedSurface, padding: 12, borderRadius: 10, marginBottom: 12 },
  capsuleSummaryText: { color: C.primary, fontSize: 12, fontWeight: '700', lineHeight: 17 },
  capsuleExplanation: { color: C.textPrimary, fontSize: 13, lineHeight: 19, marginBottom: 14 },
  examplesHeader: { color: C.textSecondary, fontSize: 9, letterSpacing: 1.5, fontWeight: '800', marginBottom: 8 },
  examplesScroll: { maxHeight: 180, marginBottom: 16 },
  exampleRow: { backgroundColor: C.elevatedSurface, padding: 10, borderRadius: 8, marginBottom: 6 },
  exampleTarget: { color: C.textPrimary, fontSize: 13, fontWeight: '800' },
  exampleEn: { color: C.textSecondary, fontSize: 11, marginTop: 2 },
  exampleNote: { color: C.progressFill, fontSize: 10, fontStyle: 'italic', marginTop: 2 },
  capsuleDoneBtn: { backgroundColor: C.primary, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  capsuleDoneText: { color: C.primaryForeground, fontSize: 13, fontWeight: '800' },
  storyModalCard: { width: '100%', maxHeight: '85%', backgroundColor: C.card, borderRadius: 20, padding: 20, borderWidth: 1.5, borderColor: C.border },
  storyModalTitle: { color: C.textPrimary, fontSize: 20, fontWeight: '800', marginBottom: 2 },
  storyModalSub: { color: C.textSecondary, fontSize: 12, marginBottom: 14 },
  dialogScroll: { maxHeight: 380, marginBottom: 16 },
  turnRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  turnAvatar: { fontSize: 22, marginTop: 2 },
  turnBubble: { flex: 1, backgroundColor: C.elevatedSurface, borderRadius: 12, padding: 10 },
  turnHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  turnSpeaker: { color: C.textSecondary, fontSize: 10, fontWeight: '800' },
  turnAudioIcon: { fontSize: 14 },
  turnTarget: { color: C.textPrimary, fontSize: 14, fontWeight: '800' },
  turnEn: { color: C.textPrimary, fontSize: 11, marginTop: 2 },
  storyQuestionBox: { backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderRadius: 12, padding: 12, marginTop: 12 },
  questionBadge: { color: C.progressFill, fontSize: 9, letterSpacing: 1.5, fontWeight: '800', marginBottom: 4 },
  questionPrompt: { color: C.textPrimary, fontSize: 13, fontWeight: '800' },
  storyOption: { backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderRadius: 8, padding: 10 },
  storyOptionCorrect: { borderColor: C.success, backgroundColor: C.isDark ? '#152C21' : '#F2FAF4' },
  storyOptionWrong: { borderColor: C.error, backgroundColor: C.isDark ? '#33171B' : '#FAF2F3' },
  storyOptionText: { color: C.textPrimary, fontSize: 12, fontWeight: '600' },
  storyOptionTextCorrect: { color: C.success, fontWeight: '800' },
  storyOptionTextWrong: { color: C.error, fontWeight: '800' },
  storyQuestionFeedback: { fontSize: 11, fontWeight: '700', marginTop: 8 },
  storyDoneBtn: { backgroundColor: C.primary, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  storyDoneBtnDisabled: { opacity: 0.5 },
  storyDoneText: { color: C.primaryForeground, fontSize: 13, fontWeight: '800' },
});

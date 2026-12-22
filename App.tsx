import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { courses, allCourses } from './src/content';
import HomeScreen from './src/screens/HomeScreen';
import PracticeScreen from './src/screens/PracticeScreen';
import LessonScreen from './src/screens/LessonScreen';
import FrenchUnit1VerticalSliceScreen from './src/screens/verticalSlice/FrenchUnit1VerticalSliceScreen';
import ProgressScreen from './src/screens/ProgressScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import OnboardingModal from './src/screens/OnboardingModal';
import PlacementTestModal from './src/screens/PlacementTestModal';
import ErrorBoundary from './src/errorBoundary';
import InitialSurveyModal from './src/screens/InitialSurveyModal';
import { completeL0Lesson } from './src/screens/level0/progress';
import { t, UiLanguage } from './src/i18n';
import { review, isDue, newCard } from './src/srs';
import {
  recordAttemptToDb,
  recordLearningEventToDb,
  recordLearningEventsBatchToDb,
  queryLearningEventsFromDb,
} from './src/db';
import {
  setEventPersistenceHandler,
  createLearningEvent,
  recordLearningEvent,
  recordLearningEventsBatch,
  deriveObjectiveIds,
} from './src/events';
import { createMissionCompletionEvents } from './src/missions/engine';
import { getMissionById } from './src/missions/catalog';
import { MissionScoreBreakdown } from './src/missions/types';
import { createWritingCompletionEvents } from './src/writing/engine';
import { getWritingChallengeById } from './src/writing/catalog';
import { WritingCorrectionResult } from './src/writing/types';
import { evaluateBadges } from './src/badges';
import { getThemeColors, toggleTheme, ThemeMode, ThemeId, AppearancePreference, ThemePalette } from './src/theme';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { MotionProvider } from './src/animation/AnimationContext';
import { MascotProvider } from './src/personas/MascotContext';
import { DailySparkWord } from './src/wordOfDay';
import {
  dayKey,
  emptyProgress,
  loadLanguage,
  loadProgress,
  loadThemeMode,
  loadThemeId,
  loadAppearancePreference,
  loadMascotPreference,
  loadReducedMotionPreference,
  saveLanguage,
  saveProgress,
  saveThemeMode,
  touchStreak,
} from './src/store';
import { Exercise, Item, LangCode, LessonCheckpoint, Progress } from './src/types';

// Wire SQLite persistence to the standardized Learning Events telemetry engine
setEventPersistenceHandler({
  recordEvent: recordLearningEventToDb,
  recordBatch: recordLearningEventsBatchToDb,
  queryEvents: queryLearningEventsFromDb,
});

type Session = {
  title: string;
  items: Item[];
  lessonId?: string;
  initialIndex?: number;
  initialCorrectIds?: string[];
  initialWrongIds?: string[];
  customExercises?: Exercise[];
} | null;

type Tab = 'home' | 'practice' | 'journey' | 'profile';

interface BootState {
  progress: Progress;
  lang: LangCode;
  themeId: ThemeId;
  appearance: AppearancePreference;
  mascotId: string;
  reducedMotion: boolean;
}

export default function App() {
  const [bootState, setBootState] = useState<BootState | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      loadProgress(),
      loadLanguage(),
      loadThemeId(),
      loadAppearancePreference(),
      loadMascotPreference(),
      loadReducedMotionPreference(),
    ])
      .then(([savedProgress, savedLanguage, savedThemeId, savedAppearance, savedMascot, savedMotion]) => {
        if (!active) return;
        setBootState({
          progress: savedProgress,
          lang: savedLanguage,
          themeId: (savedThemeId as ThemeId) || 'signature',
          appearance: (savedAppearance as AppearancePreference) || 'system',
          mascotId: savedMascot || 'pierre',
          reducedMotion: Boolean(savedMotion),
        });
      })
      .catch(() => {
        if (!active) return;
        setBootState({
          progress: emptyProgress(),
          lang: 'fr',
          themeId: 'signature',
          appearance: 'system',
          mascotId: 'pierre',
          reducedMotion: false,
        });
      });

    return () => {
      active = false;
    };
  }, []);

  if (!bootState) {
    return null; // Instant native handoff without flash of default theme/mascot
  }

  return (
    <ThemeProvider initialThemeId={bootState.themeId} initialAppearance={bootState.appearance}>
      <MotionProvider initialReducedMotion={bootState.reducedMotion}>
        <MascotProvider initialMascotId={bootState.mascotId}>
          <AppContent initialProgress={bootState.progress} initialLang={bootState.lang} />
        </MascotProvider>
      </MotionProvider>
    </ThemeProvider>
  );
}

function AppContent({
  initialProgress,
  initialLang,
}: {
  initialProgress: Progress;
  initialLang: LangCode;
}) {
  const { themeMode, palette, isDark, toggleMode } = useTheme();
  const s = useMemo(() => createStyles(palette), [palette]);
  const [progress, setProgress] = useState<Progress>(initialProgress);
  const [code, setCode] = useState<LangCode>(initialLang);
  const [session, setSession] = useState<Session>(null);
  const [isFrenchUnit1VerticalSliceOpen, setIsFrenchUnit1VerticalSliceOpen] = useState(false);
  const [tab, setTab] = useState<Tab>('home');
  const [isPlacementOpen, setIsPlacementOpen] = useState(false);
  const theme = palette;

  const toggleActiveTheme = useCallback(() => {
    void toggleMode();
  }, [toggleMode]);

  const [resumeTarget, setResumeTarget] = useState<{
    lesson: { id: string; title: string; items: Item[] };
    checkpoint: LessonCheckpoint;
  } | null>(null);
  const [isSurveyOpen, setIsSurveyOpen] = useState(!initialProgress.hasCompletedInitialSurvey);

  const uiLang: UiLanguage = progress?.instructionLanguage === 'ar' ? 'ar' : 'en';
  const course = allCourses.find((c) => c.code === code) ?? allCourses[0];

  const pickCourse = useCallback((next: LangCode) => {
    setCode(next);
    void saveLanguage(next);
  }, []);

  const updateProgress = useCallback((next: Progress) => {
    setProgress(next);
    void saveProgress(next);
  }, []);

  const saveCheckpoint = useCallback((cp: LessonCheckpoint) => {
    setProgress((prev) => {
      if (!prev) return prev;
      const next = {
        ...prev,
        checkpoints: {
          ...(prev.checkpoints ?? {}),
          [cp.lessonId]: cp,
        },
      };
      void saveProgress(next);
      return next;
    });
  }, []);

  const finish = useCallback(
    (res: { correctIds: string[]; wrongIds: string[] }) => {
      const current = progress ?? emptyProgress();
      let p = touchStreak(current);
      const cards = { ...p.cards };
      const finalCorrectIds = res.correctIds.filter((id) => !res.wrongIds.includes(id));
      const finalWrongIds = res.wrongIds.filter((id) => !res.correctIds.includes(id));
      const wrong = new Set(finalWrongIds);

      for (const id of new Set([...finalCorrectIds, ...finalWrongIds])) {
        const isCorrect = !wrong.has(id);
        cards[id] = review(cards[id], isCorrect);
        void recordAttemptToDb(id, course.code, 'lesson', isCorrect);

        const event = createLearningEvent({
          languageId: course.code,
          activityId: 'lesson',
          objectiveIds: deriveObjectiveIds({
            itemId: id,
            activityId: 'lesson',
          }),
          result: isCorrect ? 'correct' : 'incorrect',
          difficulty: 'A1',
          durationMs: 0,
          hintsUsed: 0,
          attemptsCount: 1,
          confidence: 1.0,
          payload: { itemId: id, lessonTitle: session?.title },
        });
        void recordLearningEvent(event);
      }

      // Ensure any skipped items in the completed lesson are initialized in spaced repetition
      for (const item of session?.items ?? []) {
        if (!cards[item.id]) {
          cards[item.id] = newCard();
        }
      }

      const earnedXp = finalCorrectIds.length * 5;
      const today = dayKey(new Date());
      const currentCourseXp = p.courseXp?.[course.code] ?? 0;

      // Clear checkpoint upon lesson completion
      const checkpoints = { ...(p.checkpoints ?? {}) };
      if (session?.lessonId) {
        delete checkpoints[session.lessonId];
      }

      p = {
        ...p,
        cards,
        checkpoints,
        xp: p.xp + earnedXp,
        courseXp: {
          ...(p.courseXp ?? {}),
          [course.code]: currentCourseXp + earnedXp,
        },
        dailyXp: (p.dailyXpDay === today ? p.dailyXp : 0) + earnedXp,
        dailyXpDay: today,
        completed: session?.lessonId ? { ...p.completed, [session.lessonId]: true } : p.completed,
      };

      const { updatedProgress } = evaluateBadges(p, courses);
      p = updatedProgress;

      setProgress(p);
      void saveProgress(p);
      setSession(null);
      setTab('home');
    },
    [course.code, progress, session],
  );

  const completeStory = useCallback(
    (storyId: string, earnedXp: number) => {
      const current = progress ?? emptyProgress();
      const alreadyDone = !!current.completedStories?.[storyId];
      const storyXp = alreadyDone ? 0 : earnedXp;

      let p = touchStreak(current);
      const today = dayKey(new Date());
      const currentCourseXp = p.courseXp?.[course.code] ?? 0;
      p = {
        ...p,
        xp: p.xp + storyXp,
        courseXp: {
          ...(p.courseXp ?? {}),
          [course.code]: currentCourseXp + storyXp,
        },
        dailyXp: (p.dailyXpDay === today ? p.dailyXp : 0) + storyXp,
        dailyXpDay: today,
        completedStories: {
          ...(p.completedStories ?? {}),
          [storyId]: true,
        },
      };
      const { updatedProgress } = evaluateBadges(p, courses);
      updateProgress(updatedProgress);
    },
    [course.code, progress, updateProgress],
  );

  const startRemedialWorkout = useCallback((exercises: Exercise[]) => {
    const items = exercises.map((e) => e.item);
    const unique = Array.from(new Map(items.map((i) => [i.id, i])).values());
    setSession({
      title: 'Mistake Clinic Workout',
      items: unique,
      customExercises: exercises,
    });
  }, []);

  const completeRoleplay = useCallback(
    (earnedXp: number) => {
      const current = progress ?? emptyProgress();
      let p = touchStreak(current);
      const today = dayKey(new Date());
      const currentCourseXp = p.courseXp?.[course.code] ?? 0;
      p = {
        ...p,
        xp: p.xp + earnedXp,
        courseXp: {
          ...(p.courseXp ?? {}),
          [course.code]: currentCourseXp + earnedXp,
        },
        dailyXp: (p.dailyXpDay === today ? p.dailyXp : 0) + earnedXp,
        dailyXpDay: today,
      };
      const { updatedProgress } = evaluateBadges(p, courses);
      updateProgress(updatedProgress);
    },
    [course.code, progress, updateProgress],
  );

  const completeSpeedRecall = useCallback(
    (earnedXp: number) => {
      const current = progress ?? emptyProgress();
      let p = touchStreak(current);
      const today = dayKey(new Date());
      const currentCourseXp = p.courseXp?.[course.code] ?? 0;
      p = {
        ...p,
        xp: p.xp + earnedXp,
        courseXp: {
          ...(p.courseXp ?? {}),
          [course.code]: currentCourseXp + earnedXp,
        },
        dailyXp: (p.dailyXpDay === today ? p.dailyXp : 0) + earnedXp,
        dailyXpDay: today,
      };
      const { updatedProgress } = evaluateBadges(p, courses);
      updateProgress(updatedProgress);
    },
    [course.code, progress, updateProgress],
  );

  const completeCommuterSession = useCallback(
    (earnedXp: number) => {
      const current = progress ?? emptyProgress();
      let p = touchStreak(current);
      const today = dayKey(new Date());
      const currentCourseXp = p.courseXp?.[course.code] ?? 0;
      p = {
        ...p,
        xp: p.xp + earnedXp,
        courseXp: {
          ...(p.courseXp ?? {}),
          [course.code]: currentCourseXp + earnedXp,
        },
        dailyXp: (p.dailyXpDay === today ? p.dailyXp : 0) + earnedXp,
        dailyXpDay: today,
      };
      const { updatedProgress } = evaluateBadges(p, courses);
      updateProgress(updatedProgress);
    },
    [course.code, progress, updateProgress],
  );

  const completeRadioLab = useCallback(
    (earnedXp: number) => {
      const current = progress ?? emptyProgress();
      let p = touchStreak(current);
      const today = dayKey(new Date());
      const currentCourseXp = p.courseXp?.[course.code] ?? 0;
      p = {
        ...p,
        xp: p.xp + earnedXp,
        courseXp: {
          ...(p.courseXp ?? {}),
          [course.code]: currentCourseXp + earnedXp,
        },
        dailyXp: (p.dailyXpDay === today ? p.dailyXp : 0) + earnedXp,
        dailyXpDay: today,
      };
      const { updatedProgress } = evaluateBadges(p, courses);
      updateProgress(updatedProgress);
    },
    [course.code, progress, updateProgress],
  );

  const completeExpressReview = useCallback(
    (result: { correctIds: string[]; wrongIds: string[]; earnedXp: number }) => {
      const current = progress ?? emptyProgress();
      let p = touchStreak(current);
      
      const cards = { ...p.cards };
      const wrong = new Set(result.wrongIds);
      
      for (const id of new Set([...result.correctIds, ...result.wrongIds])) {
        const isCorrect = !wrong.has(id);
        cards[id] = review(cards[id] ?? newCard(), isCorrect);
        void recordAttemptToDb(id, course.code, 'express', isCorrect);

        const event = createLearningEvent({
          languageId: course.code,
          activityId: 'express_review',
          objectiveIds: deriveObjectiveIds({
            itemId: id,
            activityId: 'express_review',
          }),
          result: isCorrect ? 'correct' : 'incorrect',
          difficulty: 'A1',
          durationMs: 0,
          hintsUsed: 0,
          attemptsCount: 1,
          confidence: 1.0,
          payload: { itemId: id },
        });
        void recordLearningEvent(event);
      }

      const today = dayKey(new Date());
      const currentCourseXp = p.courseXp?.[course.code] ?? 0;
      p = {
        ...p,
        cards,
        xp: p.xp + result.earnedXp,
        courseXp: {
          ...(p.courseXp ?? {}),
          [course.code]: currentCourseXp + result.earnedXp,
        },
        dailyXp: (p.dailyXpDay === today ? p.dailyXp : 0) + result.earnedXp,
        dailyXpDay: today,
      };
      
      const { updatedProgress } = evaluateBadges(p, courses);
      updateProgress(updatedProgress);
    },
    [course.code, progress, updateProgress],
  );

  const completeVerbGym = useCallback(
    (earnedXp: number) => {
      const current = progress ?? emptyProgress();
      let p = touchStreak(current);
      const today = dayKey(new Date());
      const currentCourseXp = p.courseXp?.[course.code] ?? 0;
      p = {
        ...p,
        xp: p.xp + earnedXp,
        courseXp: {
          ...(p.courseXp ?? {}),
          [course.code]: currentCourseXp + earnedXp,
        },
        dailyXp: (p.dailyXpDay === today ? p.dailyXp : 0) + earnedXp,
        dailyXpDay: today,
      };
      const { updatedProgress } = evaluateBadges(p, courses);
      updateProgress(updatedProgress);
    },
    [course.code, progress, updateProgress],
  );

  const completeShadowStudio = useCallback(
    (earnedXp: number) => {
      const current = progress ?? emptyProgress();
      let p = touchStreak(current);
      const today = dayKey(new Date());
      const currentCourseXp = p.courseXp?.[course.code] ?? 0;
      p = {
        ...p,
        xp: p.xp + earnedXp,
        courseXp: {
          ...(p.courseXp ?? {}),
          [course.code]: currentCourseXp + earnedXp,
        },
        dailyXp: (p.dailyXpDay === today ? p.dailyXp : 0) + earnedXp,
        dailyXpDay: today,
      };
      const { updatedProgress } = evaluateBadges(p, courses);
      updateProgress(updatedProgress);
    },
    [course.code, progress, updateProgress],
  );

  const completeCafeLibrary = useCallback(
    (earnedXp: number) => {
      const current = progress ?? emptyProgress();
      let p = touchStreak(current);
      const today = dayKey(new Date());
      const currentCourseXp = p.courseXp?.[course.code] ?? 0;
      p = {
        ...p,
        xp: p.xp + earnedXp,
        courseXp: {
          ...(p.courseXp ?? {}),
          [course.code]: currentCourseXp + earnedXp,
        },
        dailyXp: (p.dailyXpDay === today ? p.dailyXp : 0) + earnedXp,
        dailyXpDay: today,
      };
      const { updatedProgress } = evaluateBadges(p, courses);
      updateProgress(updatedProgress);
    },
    [course.code, progress, updateProgress],
  );

  const passMilestoneExam = useCallback(
    (earnedXp: number, diplomaKey: string) => {
      const current = progress ?? emptyProgress();
      const alreadyCertified = !!current.diplomas?.[diplomaKey];
      const examXp = alreadyCertified ? 0 : earnedXp;

      let p = touchStreak(current);
      const today = dayKey(new Date());
      const currentCourseXp = p.courseXp?.[course.code] ?? 0;
      p = {
        ...p,
        xp: p.xp + examXp,
        courseXp: {
          ...(p.courseXp ?? {}),
          [course.code]: currentCourseXp + examXp,
        },
        dailyXp: (p.dailyXpDay === today ? p.dailyXp : 0) + examXp,
        dailyXpDay: today,
        diplomas: {
          ...(p.diplomas ?? {}),
          [diplomaKey]: Date.now(),
        },
      };
      const { updatedProgress } = evaluateBadges(p, courses);
      updateProgress(updatedProgress);
    },
    [course.code, progress, updateProgress],
  );

  const applyPlacement = useCallback(
    (updatedProgress: Progress) => {
      const { updatedProgress: finalProgress } = evaluateBadges(updatedProgress, courses);
      updateProgress(finalProgress);
    },
    [courses, updateProgress],
  );

  // App opens directly into the main interface without blocking onboarding modals
  const isNewUser = false;

  const handleFinishOnboarding = useCallback(
    (selectedLang: LangCode, chosenGoal: number, takePlacement: boolean) => {
      pickCourse(selectedLang);
      const current = progress ?? emptyProgress();
      const updated: Progress = {
        ...current,
        hasCompletedOnboarding: true,
        dailyGoal: chosenGoal,
      };
      updateProgress(updated);
      if (takePlacement) {
        setIsPlacementOpen(true);
      } else {
        const targetCourse = allCourses.find((c) => c.code === selectedLang) ?? allCourses[0];
        const firstLesson = targetCourse.lessons[0];
        if (firstLesson) {
          setSession({ title: firstLesson.title, items: firstLesson.items, lessonId: firstLesson.id });
        }
      }
    },
    [pickCourse, progress, updateProgress],
  );

  const claimDailySpark = useCallback(
    (sparkWord: DailySparkWord) => {
      const current = progress ?? emptyProgress();
      const today = dayKey(new Date());
      if (current.dailySparkClaimedDay === today) return;

      let p = touchStreak(current);
      const currentCourseXp = p.courseXp?.[course.code] ?? 0;
      p = {
        ...p,
        xp: p.xp + sparkWord.bonusXp,
        courseXp: {
          ...(p.courseXp ?? {}),
          [course.code]: currentCourseXp + sparkWord.bonusXp,
        },
        dailyXp: (p.dailyXpDay === today ? p.dailyXp : 0) + sparkWord.bonusXp,
        dailyXpDay: today,
        dailySparkClaimedDay: today,
      };
      const { updatedProgress } = evaluateBadges(p, courses);
      updateProgress(updatedProgress);
    },
    [course.code, progress, updateProgress],
  );

  const completeMission = useCallback(
    (result: { missionId: string; score: MissionScoreBreakdown }) => {
      const mission = getMissionById(result.missionId);
      if (mission) {
        const events = createMissionCompletionEvents(mission, result.score);
        void recordLearningEventsBatch(events);
      }

      if (result.score.earnedXp > 0) {
        const current = progress ?? emptyProgress();
        let p = touchStreak(current);
        const today = dayKey(new Date());
        const currentCourseXp = p.courseXp?.[course.code] ?? 0;
        p = {
          ...p,
          xp: p.xp + result.score.earnedXp,
          courseXp: {
            ...(p.courseXp ?? {}),
            [course.code]: currentCourseXp + result.score.earnedXp,
          },
          dailyXp: (p.dailyXpDay === today ? p.dailyXp : 0) + result.score.earnedXp,
          dailyXpDay: today,
          completedMissions: {
            ...(p.completedMissions ?? {}),
            [result.missionId]: Date.now(),
          },
        };
        const { updatedProgress } = evaluateBadges(p, courses);
        updateProgress(updatedProgress);
      }
    },
    [course.code, courses, progress, updateProgress],
  );

  const completeWritingLab = useCallback(
    (result: { challengeId: string; correction: WritingCorrectionResult }) => {
      const challenge = getWritingChallengeById(result.challengeId);
      if (challenge) {
        const events = createWritingCompletionEvents(challenge, result.correction);
        void recordLearningEventsBatch(events);
      }

      if (result.correction.earnedXp > 0) {
        const current = progress ?? emptyProgress();
        let p = touchStreak(current);
        const today = dayKey(new Date());
        const currentCourseXp = p.courseXp?.[course.code] ?? 0;
        p = {
          ...p,
          xp: p.xp + result.correction.earnedXp,
          courseXp: {
            ...(p.courseXp ?? {}),
            [course.code]: currentCourseXp + result.correction.earnedXp,
          },
          dailyXp: (p.dailyXpDay === today ? p.dailyXp : 0) + result.correction.earnedXp,
          dailyXpDay: today,
        };
        const { updatedProgress } = evaluateBadges(p, courses);
        updateProgress(updatedProgress);
      }
    },
    [course.code, courses, progress, updateProgress],
  );

  const completeVideoLounge = useCallback(
    (earnedXp: number) => {
      if (earnedXp <= 0) return;
      const current = progress ?? emptyProgress();
      let p = touchStreak(current);
      const today = dayKey(new Date());
      const currentCourseXp = p.courseXp?.[course.code] ?? 0;
      p = {
        ...p,
        xp: p.xp + earnedXp,
        courseXp: {
          ...(p.courseXp ?? {}),
          [course.code]: currentCourseXp + earnedXp,
        },
        dailyXp: (p.dailyXpDay === today ? p.dailyXp : 0) + earnedXp,
        dailyXpDay: today,
      };
      const { updatedProgress } = evaluateBadges(p, courses);
      updateProgress(updatedProgress);
    },
    [course.code, courses, progress, updateProgress],
  );

  const completeMatrixDrill = useCallback(
    (earnedXp: number) => {
      if (earnedXp <= 0) return;
      const current = progress ?? emptyProgress();
      let p = touchStreak(current);
      const today = dayKey(new Date());
      const currentCourseXp = p.courseXp?.[course.code] ?? 0;
      p = {
        ...p,
        xp: p.xp + earnedXp,
        courseXp: {
          ...(p.courseXp ?? {}),
          [course.code]: currentCourseXp + earnedXp,
        },
        dailyXp: (p.dailyXpDay === today ? p.dailyXp : 0) + earnedXp,
        dailyXpDay: today,
      };
      const { updatedProgress } = evaluateBadges(p, courses);
      updateProgress(updatedProgress);
    },
    [course.code, courses, progress, updateProgress],
  );

  const completeEarTraining = useCallback(
    (earnedXp: number) => {
      if (earnedXp <= 0) return;
      const current = progress ?? emptyProgress();
      let p = touchStreak(current);
      const today = dayKey(new Date());
      const currentCourseXp = p.courseXp?.[course.code] ?? 0;
      p = {
        ...p,
        xp: p.xp + earnedXp,
        courseXp: {
          ...(p.courseXp ?? {}),
          [course.code]: currentCourseXp + earnedXp,
        },
        dailyXp: (p.dailyXpDay === today ? p.dailyXp : 0) + earnedXp,
        dailyXpDay: today,
      };
      const { updatedProgress } = evaluateBadges(p, courses);
      updateProgress(updatedProgress);
    },
    [course.code, courses, progress, updateProgress],
  );

  const completePhonemeClinic = useCallback(
    (earnedXp: number) => {
      if (earnedXp <= 0) return;
      const current = progress ?? emptyProgress();
      let p = touchStreak(current);
      const today = dayKey(new Date());
      const currentCourseXp = p.courseXp?.[course.code] ?? 0;
      p = {
        ...p,
        xp: p.xp + earnedXp,
        courseXp: {
          ...(p.courseXp ?? {}),
          [course.code]: currentCourseXp + earnedXp,
        },
        dailyXp: (p.dailyXpDay === today ? p.dailyXp : 0) + earnedXp,
        dailyXpDay: today,
      };
      const { updatedProgress } = evaluateBadges(p, courses);
      updateProgress(updatedProgress);
    },
    [course.code, courses, progress, updateProgress],
  );

  const completeSyntaxRadar = useCallback(
    (earnedXp: number) => {
      if (earnedXp <= 0) return;
      const current = progress ?? emptyProgress();
      let p = touchStreak(current);
      const today = dayKey(new Date());
      const currentCourseXp = p.courseXp?.[course.code] ?? 0;
      p = {
        ...p,
        xp: p.xp + earnedXp,
        courseXp: {
          ...(p.courseXp ?? {}),
          [course.code]: currentCourseXp + earnedXp,
        },
        dailyXp: (p.dailyXpDay === today ? p.dailyXp : 0) + earnedXp,
        dailyXpDay: today,
      };
      const { updatedProgress } = evaluateBadges(p, courses);
      updateProgress(updatedProgress);
    },
    [course.code, courses, progress, updateProgress],
  );

  const completeRapidRetort = useCallback(
    (earnedXp: number) => {
      if (earnedXp <= 0) return;
      const current = progress ?? emptyProgress();
      let p = touchStreak(current);
      const today = dayKey(new Date());
      const currentCourseXp = p.courseXp?.[course.code] ?? 0;
      p = {
        ...p,
        xp: p.xp + earnedXp,
        courseXp: {
          ...(p.courseXp ?? {}),
          [course.code]: currentCourseXp + earnedXp,
        },
        dailyXp: (p.dailyXpDay === today ? p.dailyXp : 0) + earnedXp,
        dailyXpDay: today,
      };
      const { updatedProgress } = evaluateBadges(p, courses);
      updateProgress(updatedProgress);
    },
    [course.code, courses, progress, updateProgress],
  );

  const awardCertificate = useCallback(
    (_certificate: unknown, earnedXp: number) => {
      if (earnedXp <= 0) return;
      const current = progress ?? emptyProgress();
      let p = touchStreak(current);
      const today = dayKey(new Date());
      const currentCourseXp = p.courseXp?.[course.code] ?? 0;
      p = {
        ...p,
        xp: p.xp + earnedXp,
        courseXp: {
          ...(p.courseXp ?? {}),
          [course.code]: currentCourseXp + earnedXp,
        },
        dailyXp: (p.dailyXpDay === today ? p.dailyXp : 0) + earnedXp,
        dailyXpDay: today,
      };
      const { updatedProgress } = evaluateBadges(p, courses);
      updateProgress(updatedProgress);
    },
    [course.code, courses, progress, updateProgress],
  );

  if (!progress) {
    return (
      <SafeAreaView style={[s.loading, { backgroundColor: palette.background }]}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
      </SafeAreaView>
    );
  }

  const startLesson = (id: string) => {
    const lesson = course.lessons.find((item) => item.id === id);
    if (!lesson) return;
    if (course.code === 'fr' && id === 'fr-1') {
      setIsFrenchUnit1VerticalSliceOpen(true);
      return;
    }

    // Check if there is an in-progress checkpoint for this lesson
    const cp = progress?.checkpoints?.[id];
    if (cp && cp.exerciseIndex > 0 && cp.exerciseIndex < cp.totalExercises) {
      setResumeTarget({ lesson, checkpoint: cp });
      return;
    }

    setSession({ title: lesson.title, items: lesson.items, lessonId: lesson.id });
  };

  return (
    <ErrorBoundary>
      <SafeAreaView style={[s.root, { backgroundColor: palette.background }]}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
      {isFrenchUnit1VerticalSliceOpen ? (
        <FrenchUnit1VerticalSliceScreen
          instructionLang={uiLang}
          learnerMode={progress?.learnerMode ?? 'standard'}
          savedProgress={progress?.verticalSliceFrenchUnit1}
          onSave={async (savedProgress) => {
            const current = progress ?? emptyProgress();
            const next = { ...current, verticalSliceFrenchUnit1: savedProgress };
            setProgress(next);
            return saveProgress(next);
          }}
          onExit={() => setIsFrenchUnit1VerticalSliceOpen(false)}
        />
      ) : session ? (
        <LessonScreen
          course={course}
          title={session.title}
          items={session.items}
          customExercises={session.customExercises}
          lessonId={session.lessonId}
          isReview={!session.lessonId}
          instructionLang={uiLang}
          initialIndex={session.initialIndex}
          initialCorrectIds={session.initialCorrectIds}
          initialWrongIds={session.initialWrongIds}
          onFinish={finish}
          onSaveCheckpoint={saveCheckpoint}
          onExit={() => setSession(null)}
        />
      ) : (
        <>
          <View style={s.content}>
            {tab === 'home' && (
              <HomeScreen
                courses={allCourses}
                course={course}
                progress={progress}
                onPickCourse={pickCourse}
                onStartLesson={startLesson}
                onSetDailyGoal={(goal) => updateProgress({ ...progress, dailyGoal: goal })}
                onSetLearnerMode={(mode) => {
                  const current = progress ?? emptyProgress();
                  updateProgress({ ...current, learnerMode: mode });
                }}
                onSetInstructionLanguage={(lang) => {
                  const current = progress ?? emptyProgress();
                  updateProgress({ ...current, instructionLanguage: lang });
                }}
                onCompleteL0Lesson={(key, earnedXp) => {
                  const current = progress ?? emptyProgress();
                  const { progress: updated } = completeL0Lesson(current, key, earnedXp);
                  updateProgress(updated);
                }}
                onCompleteStory={completeStory}
                onClaimDailySpark={claimDailySpark}
                onCompleteExpressReview={completeExpressReview}
                onNavigateToPractice={() => setTab('practice')}
                onRechargeShield={() => {
                  const current = progress ?? emptyProgress();
                  const nextShields = Math.min(2, (current.streakShields ?? 1) + 1);
                  updateProgress({ ...current, streakShields: nextShields });
                }}
                onStartReview={() => {
                  const due = course.lessons
                    .flatMap((lesson) => lesson.items)
                    .filter((item) => isDue(progress.cards[item.id]))
                    .slice(0, 8);
                  if (due.length) setSession({ title: 'Practice', items: due });
                }}
              />
            )}
            {tab === 'practice' && (
              <PracticeScreen
                course={course}
                progress={progress}
                onStartRemedialWorkout={startRemedialWorkout}
                onCompleteRoleplay={completeRoleplay}
                onCompleteSpeedRecall={completeSpeedRecall}
                onCompleteCommuterSession={completeCommuterSession}
                onCompleteRadioLab={completeRadioLab}
                onCompleteVerbGym={completeVerbGym}
                onCompleteShadowStudio={completeShadowStudio}
                onCompleteCafeLibrary={completeCafeLibrary}
                onApplyPlacement={applyPlacement}
                onPassMilestoneExam={passMilestoneExam}
                onCompleteMission={completeMission}
                onCompleteWritingLab={completeWritingLab}
                onCompleteVideoLounge={completeVideoLounge}
                onCompleteMatrixDrill={completeMatrixDrill}
                onCompleteEarTraining={completeEarTraining}
                onCompletePhonemeClinic={completePhonemeClinic}
                onCompleteSyntaxRadar={completeSyntaxRadar}
                onCompleteRapidRetort={completeRapidRetort}
                onAwardCertificate={awardCertificate}
              />
            )}
            {tab === 'journey' && <ProgressScreen courses={courses} progress={progress} />}
            {tab === 'profile' && (
              <ProfileScreen
                courses={courses}
                code={code}
                progress={progress}
                themeMode={themeMode}
                onPickCourse={pickCourse}
                onSetDailyGoal={(goal) => updateProgress({ ...progress, dailyGoal: goal })}
                onToggleTheme={toggleActiveTheme}
                onApplyPlacement={applyPlacement}
              />
            )}
          </View>
          <View style={[s.tabBar, { backgroundColor: palette.card, borderTopColor: palette.border }]}>
            <TabButton label={t('tab_learn', uiLang)} symbol="⌂" active={tab === 'home'} onPress={() => setTab('home')} />
            <TabButton label={t('tab_practice', uiLang)} symbol="⚡" active={tab === 'practice'} onPress={() => setTab('practice')} />
            <TabButton label={t('tab_progress', uiLang)} symbol="✧" active={tab === 'journey'} onPress={() => setTab('journey')} />
            <TabButton label={t('tab_profile', uiLang)} symbol="◉" active={tab === 'profile'} onPress={() => setTab('profile')} />
          </View>
        </>
      )}

      {/* One-Time Initial Age & Knowledge Survey Modal */}
      {isSurveyOpen && (
        <InitialSurveyModal
          visible={isSurveyOpen}
          course={course}
          instructionLang={uiLang}
          onComplete={(survey) => {
            setIsSurveyOpen(false);
            const current = progress ?? emptyProgress();
            const updated: Progress = {
              ...current,
              hasCompletedInitialSurvey: true,
              learnerAgeGroup: survey.ageGroup,
              initialKnowledgeLevel: survey.knowledgeLevel,
              learnerMode: survey.learnerMode,
            };
            updateProgress(updated);
            if (survey.knowledgeLevel === 'intermediate') {
              setIsPlacementOpen(true);
            }
          }}
        />
      )}

      {resumeTarget && (
        <Modal
          transparent
          animationType="fade"
          visible={!!resumeTarget}
          onRequestClose={() => setResumeTarget(null)}
        >
          <View style={s.modalOverlay}>
            <View style={s.modalCard}>
              <View style={s.modalBadge}>
                <Text style={s.modalBadgeText}>SAVED PROGRESS</Text>
              </View>
              <Text style={s.modalTitle}>Continue {resumeTarget.lesson.title}?</Text>
              <Text style={s.modalDesc}>
                You stopped at step {resumeTarget.checkpoint.exerciseIndex + 1} of{' '}
                {resumeTarget.checkpoint.totalExercises}. Would you like to resume or start fresh?
              </Text>
              <View style={s.modalActions}>
                <Pressable
                  style={s.modalResumeBtn}
                  onPress={() => {
                    const { lesson, checkpoint } = resumeTarget;
                    setResumeTarget(null);
                    setSession({
                      title: lesson.title,
                      items: lesson.items,
                      lessonId: lesson.id,
                      initialIndex: checkpoint.exerciseIndex,
                      initialCorrectIds: checkpoint.correctIds,
                      initialWrongIds: checkpoint.wrongIds,
                    });
                  }}
                >
                  <Text style={s.modalResumeText}>
                    Continue from Step {resumeTarget.checkpoint.exerciseIndex + 1}
                  </Text>
                </Pressable>
                <Pressable
                  style={s.modalRestartBtn}
                  onPress={() => {
                    const { lesson } = resumeTarget;
                    if (progress) {
                      const cps = { ...(progress.checkpoints ?? {}) };
                      delete cps[lesson.id];
                      updateProgress({ ...progress, checkpoints: cps });
                    }
                    setResumeTarget(null);
                    setSession({
                      title: lesson.title,
                      items: lesson.items,
                      lessonId: lesson.id,
                      initialIndex: 0,
                      initialCorrectIds: [],
                      initialWrongIds: [],
                    });
                  }}
                >
                  <Text style={s.modalRestartText}>Start from Beginning</Text>
                </Pressable>
                <Pressable style={s.modalCancelBtn} onPress={() => setResumeTarget(null)}>
                  <Text style={s.modalCancelText}>Cancel</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      )}

      {/* First-Time User Onboarding */}
      <OnboardingModal
        visible={isNewUser}
        courses={courses}
        onFinish={handleFinishOnboarding}
        onSkip={() => handleFinishOnboarding('fr', 20, false)}
      />

      {/* Fast-Track Placement Test Modal */}
      {isPlacementOpen && (
        <PlacementTestModal
          visible={isPlacementOpen}
          course={course}
          progress={progress}
          onApply={(up) => {
            setIsPlacementOpen(false);
            applyPlacement(up);
          }}
          onClose={() => setIsPlacementOpen(false)}
        />
      )}
      </SafeAreaView>
      </ErrorBoundary>
      );
      }

function TabButton({
  label,
  symbol,
  active,
  onPress,
}: {
  label: string;
  symbol: string;
  active: boolean;
  onPress: () => void;
}) {
  const { palette } = useTheme();
  const s = useMemo(() => createStyles(palette), [palette]);
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={s.tabButton}
    >
      <Text style={[s.tabSymbol, { color: active ? palette.primary : palette.textSecondary }]}>
        {symbol}
      </Text>
      <Text style={[s.tabLabel, { color: active ? palette.primary : palette.textSecondary }]}>
        {label}
      </Text>
      {active && <View style={[s.tabIndicator, { backgroundColor: palette.primary }]} />}
    </Pressable>
  );
}

const createStyles = (C: ThemePalette) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: C.background },
    content: { flex: 1 },
    loading: { flex: 1, backgroundColor: C.background, alignItems: 'center', justifyContent: 'center' },
    loadingText: { color: C.textSecondary, fontSize: 12, marginTop: 14 },
    tabBar: {
      height: 66,
      backgroundColor: C.card,
      borderTopWidth: 1,
      borderTopColor: C.border,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-around',
      paddingHorizontal: 16,
    },
    tabButton: { flex: 1, height: 60, alignItems: 'center', justifyContent: 'center', gap: 2 },
    tabSymbol: { color: C.textSecondary, fontSize: 21, lineHeight: 25 },
    tabLabel: { color: C.textSecondary, fontSize: 9, fontWeight: '700', letterSpacing: 0.3 },
    tabActive: { color: C.primary },
    tabIndicator: { position: 'absolute', bottom: 0, width: 18, height: 3, borderRadius: 3, backgroundColor: C.primary },
    modalOverlay: {
      flex: 1,
      backgroundColor: C.overlay,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 24,
    },
    modalCard: {
      width: '100%',
      backgroundColor: C.card,
      borderRadius: 24,
      padding: 24,
      alignItems: 'center',
      borderWidth: 1.5,
      borderColor: C.border,
      shadowColor: C.primary,
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.18,
      shadowRadius: 20,
      elevation: 10,
    },
    modalBadge: {
      backgroundColor: C.elevatedSurface,
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 8,
      marginBottom: 14,
    },
    modalBadgeText: {
      color: C.primary,
      fontSize: 9,
      fontWeight: '900',
      letterSpacing: 1.2,
    },
    modalTitle: {
      color: C.textPrimary,
      fontSize: 22,
      fontWeight: '800',
      textAlign: 'center',
      marginBottom: 8,
    },
    modalDesc: {
      color: C.textSecondary,
      fontSize: 13,
      lineHeight: 19,
      textAlign: 'center',
      marginBottom: 24,
    },
    modalActions: { width: '100%', gap: 10 },
    modalResumeBtn: {
      backgroundColor: C.primary,
      paddingVertical: 16,
      borderRadius: 16,
      alignItems: 'center',
    },
    modalResumeText: { color: C.primaryForeground, fontWeight: '800', fontSize: 14 },
    modalRestartBtn: {
      backgroundColor: C.elevatedSurface,
      borderWidth: 1,
      borderColor: C.border,
      paddingVertical: 14,
      borderRadius: 16,
      alignItems: 'center',
    },
    modalRestartText: { color: C.textPrimary, fontWeight: '700', fontSize: 13 },
    modalCancelBtn: { paddingVertical: 10, alignItems: 'center' },
    modalCancelText: { color: C.textSecondary, fontSize: 12, fontWeight: '600' },
  });

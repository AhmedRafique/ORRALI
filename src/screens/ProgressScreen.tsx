import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { getEffectiveStreak } from '../store';
import { Course, Progress } from '../types';
import { calculateCEFRReadiness } from '../milestones/readinessScore';
import { CEFRLevel } from '../milestones';
import { useTheme } from '../theme/ThemeContext';
import { ThemePalette } from '../theme';
import { useMemo } from 'react';

export default function ProgressScreen({ courses, progress }: { courses: Course[]; progress: Progress }) {
  const { palette } = useTheme();
  const s = useMemo(() => createStyles(palette), [palette]);
  const totalLessons = courses.reduce((sum, c) => sum + c.lessons.length, 0);
  const completed = Object.keys(progress?.completed ?? {}).length;
  const learnedCards = Object.keys(progress?.cards ?? {}).length;
  const mastered = Object.values(progress?.cards ?? {}).filter((card) => (card?.interval ?? 0) >= 21).length;

  const primaryCourse = courses[0];
  const cefrLevels: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
  const readinessEvaluations = cefrLevels.map((lvl) => calculateCEFRReadiness(primaryCourse, progress, lvl));

  return (
    <ScrollView style={[s.root, { backgroundColor: palette.background }]} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
      <Text style={s.kicker}>YOUR PERSONAL JOURNEY</Text>
      <Text style={s.title}>Every step counts.</Text>
      <Text style={s.subtitle}>A little progress, repeated with care, becomes something remarkable.</Text>

      <View style={s.hero}>
        <Text style={s.heroLabel}>TOTAL EXPERIENCE</Text>
        <Text style={s.xp}>
          {progress.xp} <Text style={s.xpUnit}>XP</Text>
        </Text>
        <View style={s.heroBottom}>
          <Text style={s.heroMeta}>✦ {getEffectiveStreak(progress)} day streak</Text>
          <Text style={s.heroMeta}>
            {completed}/{totalLessons} lessons
          </Text>
        </View>
      </View>

      <View style={s.stats}>
        <View style={s.stat}>
          <Text style={s.statValue}>{completed}</Text>
          <Text style={s.statLabel}>Lessons done</Text>
        </View>
        <View style={s.stat}>
          <Text style={s.statValue}>{learnedCards}</Text>
          <Text style={s.statLabel}>Cards practiced</Text>
        </View>
        <View style={s.stat}>
          <Text style={s.statValue}>{mastered}</Text>
          <Text style={s.statLabel}>Long-term cards</Text>
        </View>
      </View>

      {/* CEFR Readiness Radar */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>CEFR Exam Readiness Radar</Text>
        <View style={s.readinessList}>
          {readinessEvaluations.map((evalRes) => (
            <View key={evalRes.level} style={s.readinessCard}>
              <View style={s.readinessHeader}>
                <View style={s.readinessLevelPill}>
                  <Text style={s.readinessLevelText}>CEFR {evalRes.level}</Text>
                </View>
                <Text style={s.readinessScoreText}>{evalRes.score}%</Text>
              </View>
              <View style={s.track}>
                <View
                  style={[
                    s.fill,
                    {
                      width: `${evalRes.score}%`,
                      backgroundColor: evalRes.score >= 70 ? palette.success : palette.progressFill,
                    },
                  ]}
                />
              </View>
              <Text style={s.readinessRec}>{evalRes.recommendation}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={s.section}>
        <Text style={s.sectionTitle}>Your worlds</Text>
        {courses.map((course) => {
          const done = course.lessons.filter((lesson) => !!progress?.completed?.[lesson.id]).length;
          const ratio = done / Math.max(1, course.lessons.length);
          const courseXp = progress.courseXp?.[course.code] ?? 0;
          return (
            <View key={course.code} style={s.course}>
              <View style={s.courseTop}>
                <Text style={s.flag}>{course.flag}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={s.courseName}>{course.name}</Text>
                  <Text style={s.courseMeta}>
                    {done} of {course.lessons.length} chapters · {courseXp} XP
                  </Text>
                </View>
                <Text style={s.percent}>{Math.round(ratio * 100)}%</Text>
              </View>
              <View style={s.track}>
                <View style={[s.fill, { width: `${ratio * 100}%` }]} />
              </View>
            </View>
          );
        })}
      </View>

      <View style={s.note}>
        <Text style={s.noteTitle}>A note from ORRALI</Text>
        <Text style={s.noteText}>
          Progress isn't about being perfect. It's about returning, discovering, and growing at your own pace.
        </Text>
      </View>
    </ScrollView>
  );
}

const createStyles = (C: ThemePalette) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: C.background },
    content: { padding: 22, paddingTop: 28, paddingBottom: 36 },
    kicker: { color: C.textSecondary, fontSize: 9, letterSpacing: 2, fontWeight: '800' },
    title: { color: C.textPrimary, fontSize: 28, fontWeight: '800', marginTop: 8 },
    subtitle: { color: C.textSecondary, fontSize: 12, lineHeight: 19, marginTop: 7, marginBottom: 22 },
    hero: { backgroundColor: C.primary, borderRadius: 23, padding: 21 },
    heroLabel: { color: C.isDark ? C.textSecondary : '#C8B7D9', fontSize: 9, letterSpacing: 1.6, fontWeight: '800' },
    xp: { color: C.primaryForeground, fontSize: 42, fontWeight: '800', marginTop: 8 },
    xpUnit: { color: C.progressFill, fontSize: 17 },
    heroBottom: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 18,
      paddingTop: 14,
      borderTopWidth: 1,
      borderTopColor: C.isDark ? C.border : 'rgba(255, 255, 255, 0.25)',
    },
    heroMeta: { color: C.primaryForeground, fontSize: 11, fontWeight: '700' },
    stats: { flexDirection: 'row', gap: 9, marginTop: 13 },
    stat: {
      flex: 1,
      backgroundColor: C.card,
      borderRadius: 16,
      padding: 13,
      borderWidth: 1,
      borderColor: C.border,
    },
    statValue: { color: C.textPrimary, fontSize: 22, fontWeight: '800' },
    statLabel: { color: C.textSecondary, fontSize: 9, marginTop: 5 },
    section: { marginTop: 28 },
    sectionTitle: { color: C.textPrimary, fontSize: 18, fontWeight: '800', marginBottom: 13 },
    readinessList: { gap: 10 },
    readinessCard: {
      backgroundColor: C.card,
      borderRadius: 16,
      padding: 14,
      borderWidth: 1,
      borderColor: C.border,
    },
    readinessHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
    readinessLevelPill: { backgroundColor: C.elevatedSurface, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
    readinessLevelText: { color: C.primary, fontSize: 10, fontWeight: '800' },
    readinessScoreText: { color: C.textPrimary, fontSize: 14, fontWeight: '800' },
    readinessRec: { color: C.textSecondary, fontSize: 11, lineHeight: 16, marginTop: 6 },
    course: {
      backgroundColor: C.card,
      borderRadius: 17,
      borderWidth: 1,
      borderColor: C.border,
      padding: 15,
      marginBottom: 10,
    },
    courseTop: { flexDirection: 'row', alignItems: 'center', gap: 11 },
    flag: { fontSize: 26 },
    courseName: { color: C.textPrimary, fontSize: 14, fontWeight: '800' },
    courseMeta: { color: C.textSecondary, fontSize: 10, marginTop: 3 },
    percent: { color: C.primary, fontSize: 12, fontWeight: '800' },
    track: { height: 6, borderRadius: 6, backgroundColor: C.progressTrack, overflow: 'hidden', marginTop: 13 },
    fill: { height: 6, borderRadius: 6, backgroundColor: C.progressFill },
    note: { backgroundColor: C.isDark ? '#152C21' : '#EAF2EC', borderRadius: 17, padding: 16, marginTop: 15 },
    noteTitle: { color: C.success, fontSize: 12, fontWeight: '800' },
    noteText: { color: C.textPrimary, fontSize: 12, lineHeight: 18, marginTop: 4 },
  });

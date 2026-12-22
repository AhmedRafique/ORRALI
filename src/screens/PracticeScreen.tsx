import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { triggerHaptic } from '../sensory';
import { Course, Exercise, GrammarCapsule, LangCode, Progress, RoleplayScenario } from '../types';
import { ROLEPLAY_SCENARIOS } from '../companion/roleplay';
import { CEFRLevel } from '../milestones';
import { isDue } from '../srs';

// Interactive Modals
import MistakeClinicModal from './MistakeClinicModal';
import RoleplayModal from './RoleplayModal';
import TutorModal from './TutorModal';
import LexiconModal from './LexiconModal';
import SpeedRecallModal from './SpeedRecallModal';
import MilestoneExamModal from './MilestoneExamModal';
import CommuterAudioModal from './CommuterAudioModal';
import RadioLabModal from './RadioLabModal';
import VerbGymModal from './VerbGymModal';
import ShadowStudioModal from './ShadowStudioModal';
import CafeLibraryModal from './CafeLibraryModal';
import PlacementTestModal from './PlacementTestModal';
import MissionModal from './MissionModal';
import WritingLabModal from './WritingLabModal';
import VideoLoungeModal from './VideoLoungeModal';
import MatrixDrillModal from './MatrixDrillModal';
import CharacterLoungeModal from './CharacterLoungeModal';
import EarTrainerModal from './EarTrainerModal';
import PhonemeClinicModal from './PhonemeClinicModal';
import SyntaxRadarModal from './SyntaxRadarModal';
import RapidRetortModal from './RapidRetortModal';
import MasterCertificationModal from './MasterCertificationModal';
import { MasterDiplomaCertificate } from '../milestones/certification';
import { MissionScoreBreakdown } from '../missions/types';
import { WritingCorrectionResult } from '../writing/types';
import { useTheme } from '../theme/ThemeContext';
import { ThemePalette } from '../theme';

interface Props {
  course: Course;
  progress: Progress;
  onStartRemedialWorkout?: (exercises: Exercise[]) => void;
  onCompleteRoleplay?: (earnedXp: number) => void;
  onCompleteSpeedRecall?: (earnedXp: number) => void;
  onPassMilestoneExam?: (earnedXp: number, diplomaKey: string) => void;
  onCompleteCommuterSession?: (earnedXp: number) => void;
  onCompleteRadioLab?: (earnedXp: number) => void;
  onCompleteVerbGym?: (earnedXp: number) => void;
  onCompleteShadowStudio?: (earnedXp: number) => void;
  onCompleteCafeLibrary?: (earnedXp: number) => void;
  onApplyPlacement?: (updatedProgress: Progress) => void;
  onCompleteMission?: (result: { missionId: string; score: MissionScoreBreakdown }) => void;
  onCompleteWritingLab?: (result: { challengeId: string; correction: WritingCorrectionResult }) => void;
  onCompleteVideoLounge?: (earnedXp: number) => void;
  onCompleteMatrixDrill?: (earnedXp: number) => void;
  onCompleteEarTraining?: (earnedXp: number) => void;
  onCompletePhonemeClinic?: (earnedXp: number) => void;
  onCompleteSyntaxRadar?: (earnedXp: number) => void;
  onCompleteRapidRetort?: (earnedXp: number) => void;
  onAwardCertificate?: (certificate: MasterDiplomaCertificate, earnedXp: number) => void;
}

export default function PracticeScreen({
  course,
  progress,
  onStartRemedialWorkout,
  onCompleteRoleplay,
  onCompleteSpeedRecall,
  onPassMilestoneExam,
  onCompleteCommuterSession,
  onCompleteRadioLab,
  onCompleteVerbGym,
  onCompleteShadowStudio,
  onCompleteCafeLibrary,
  onApplyPlacement,
  onCompleteMission,
  onCompleteWritingLab,
  onCompleteVideoLounge,
  onCompleteMatrixDrill,
  onCompleteEarTraining,
  onCompletePhonemeClinic,
  onCompleteSyntaxRadar,
  onCompleteRapidRetort,
  onAwardCertificate,
}: Props) {
  const { palette } = useTheme();
  const s = useMemo(() => createStyles(palette), [palette]);
  // Modal states
  const [isTutorOpen, setIsTutorOpen] = useState(false);
  const [isClinicOpen, setIsClinicOpen] = useState(false);
  const [isLexiconOpen, setIsLexiconOpen] = useState(false);
  const [isSpeedRecallOpen, setIsSpeedRecallOpen] = useState(false);
  const [activeExamLevel, setActiveExamLevel] = useState<CEFRLevel | null>(null);
  const [activeRoleplay, setActiveRoleplay] = useState<RoleplayScenario | null>(null);
  const [isCommuterOpen, setIsCommuterOpen] = useState(false);
  const [isRadioLabOpen, setIsRadioLabOpen] = useState(false);
  const [isVerbGymOpen, setIsVerbGymOpen] = useState(false);
  const [isShadowStudioOpen, setIsShadowStudioOpen] = useState(false);
  const [isCafeLibraryOpen, setIsCafeLibraryOpen] = useState(false);
  const [isPlacementOpen, setIsPlacementOpen] = useState(false);
  const [isMissionsOpen, setIsMissionsOpen] = useState(false);
  const [isWritingLabOpen, setIsWritingLabOpen] = useState(false);
  const [isVideoLoungeOpen, setIsVideoLoungeOpen] = useState(false);
  const [isMatrixDrillOpen, setIsMatrixDrillOpen] = useState(false);
  const [isCharacterLoungeOpen, setIsCharacterLoungeOpen] = useState(false);
  const [isEarTrainerOpen, setIsEarTrainerOpen] = useState(false);
  const [isPhonemeClinicOpen, setIsPhonemeClinicOpen] = useState(false);
  const [isSyntaxRadarOpen, setIsSyntaxRadarOpen] = useState(false);
  const [isRapidRetortOpen, setIsRapidRetortOpen] = useState(false);
  const [isCertificationOpen, setIsCertificationOpen] = useState(false);
  const [roleplayIdx, setRoleplayIdx] = useState(0);

  const roleplayScenarios = ROLEPLAY_SCENARIOS.filter((s) => s.courseCode === course.code);
  const allItems = course.lessons.flatMap((l) => l.items);
  const dueCount = allItems.filter((i) => isDue(progress.cards[i.id])).length;

  return (
    <ScrollView style={[s.root, { backgroundColor: palette.background }]} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
      {/* Studio Header */}
      <View style={s.header}>
        <Text style={s.eyebrow}>IMMERSION & DRILL ECOSYSTEM</Text>
        <Text style={s.title}>Practice Studios</Text>
        <Text style={s.subtitle}>
          Master pronunciation, spontaneous conversation, sentence morphology, and certified CEFR fluency.
        </Text>
      </View>

      {/* STUDIO 1: Speaking & Listening Lab */}
      <View style={s.studioSection}>
        <View style={s.studioHeaderRow}>
          <Text style={s.studioEmoji}>🎙️</Text>
          <View style={{ flex: 1 }}>
            <Text style={s.studioTitle}>Speaking & Listening Lab</Text>
            <Text style={s.studioSub}>Acoustic discrimination, native speed, mimicry & hands-free audio</Text>
          </View>
        </View>

        <View style={s.studioGrid}>
          <Pressable
            style={s.studioCard}
            onPress={() => {
              void triggerHaptic('selection');
              setIsEarTrainerOpen(true);
            }}
          >
            <View style={s.cardTop}>
              <Text style={s.cardIcon}>🎧</Text>
              <View style={s.badgePill}>
                <Text style={s.badgeText}>SPEED 1.5x</Text>
              </View>
            </View>
            <Text style={s.cardTitle}>Fast Native Ear Trainer</Text>
            <Text style={s.cardDesc}>
              Acoustic rate scaling (0.75x–1.5x), street ambiance & boundary liaison detection.
            </Text>
          </Pressable>

          <Pressable
            style={s.studioCard}
            onPress={() => {
              void triggerHaptic('selection');
              setIsPhonemeClinicOpen(true);
            }}
          >
            <View style={s.cardTop}>
              <Text style={s.cardIcon}>👄</Text>
              <View style={s.badgePill}>
                <Text style={s.badgeText}>PHONEMES</Text>
              </View>
            </View>
            <Text style={s.cardTitle}>Phoneme Clinic</Text>
            <Text style={s.cardDesc}>
              Minimal pairs, French nasal vowels, German umlauts & articulatory mouth mechanics.
            </Text>
          </Pressable>

          <Pressable
            style={s.studioCard}
            onPress={() => {
              void triggerHaptic('selection');
              setIsShadowStudioOpen(true);
            }}
          >
            <View style={s.cardTop}>
              <Text style={s.cardIcon}>🎙️</Text>
              <View style={s.badgePill}>
                <Text style={s.badgeText}>MIMICRY</Text>
              </View>
            </View>
            <Text style={s.cardTitle}>Shadowing Studio</Text>
            <Text style={s.cardDesc}>
              Side-by-side native listening, microphone recording & acoustic cadence matching.
            </Text>
          </Pressable>

          <Pressable
            style={s.studioCard}
            onPress={() => {
              void triggerHaptic('selection');
              setIsCommuterOpen(true);
            }}
          >
            <View style={s.cardTop}>
              <Text style={s.cardIcon}>🚶</Text>
              <View style={s.badgePill}>
                <Text style={s.badgeText}>HANDS-FREE</Text>
              </View>
            </View>
            <Text style={s.cardTitle}>Commuter Audio</Text>
            <Text style={s.cardDesc}>
              Pimsleur-style walking audio loop: prompt, pause, normal repeat & slow turtle breakdown.
            </Text>
          </Pressable>

          <Pressable
            style={s.studioCard}
            onPress={() => {
              void triggerHaptic('selection');
              setIsRadioLabOpen(true);
            }}
          >
            <View style={s.cardTop}>
              <Text style={s.cardIcon}>📻</Text>
              <View style={s.badgePill}>
                <Text style={s.badgeText}>DICTATION</Text>
              </View>
            </View>
            <Text style={s.cardTitle}>Radio Lab Dictation</Text>
            <Text style={s.cardDesc}>
              Connected speech dictation, cloze gap assembly & acoustic liaison analysis.
            </Text>
          </Pressable>
        </View>
      </View>

      {/* STUDIO 2: Conversational Immersion Studio */}
      <View style={s.studioSection}>
        <View style={s.studioHeaderRow}>
          <Text style={s.studioEmoji}>💬</Text>
          <View style={{ flex: 1 }}>
            <Text style={s.studioTitle}>Conversational Immersion</Text>
            <Text style={s.studioSub}>High-stakes scenarios, spontaneous retorts & cultural narratives</Text>
          </View>
        </View>

        <View style={s.studioGrid}>
          <Pressable
            style={[s.studioCard, s.highlightCard]}
            onPress={() => {
              void triggerHaptic('selection');
              setIsMissionsOpen(true);
            }}
          >
            <View style={s.cardTop}>
              <Text style={s.cardIcon}>🎯</Text>
              <View style={[s.badgePill, { backgroundColor: palette.gold }]}>
                <Text style={[s.badgeText, { color: palette.primary }]}>SIGNATURE</Text>
              </View>
            </View>
            <Text style={[s.cardTitle, { color: palette.gold }]}>Real-Life Missions</Text>
            <Text style={s.cardDesc}>
              30 branching real-world missions across Travel, Daily Life & Work with curveballs.
            </Text>
          </Pressable>

          <Pressable
            style={s.studioCard}
            onPress={() => {
              void triggerHaptic('selection');
              setIsRapidRetortOpen(true);
            }}
          >
            <View style={s.cardTop}>
              <Text style={s.cardIcon}>⚡</Text>
              <View style={s.badgePill}>
                <Text style={s.badgeText}>10s DUEL</Text>
              </View>
            </View>
            <Text style={s.cardTitle}>Rapid Retort Duels</Text>
            <Text style={s.cardDesc}>
              High-pressure 10s social comebacks, pub banter & natural discourse filler scoring.
            </Text>
          </Pressable>

          <Pressable
            style={s.studioCard}
            onPress={() => {
              const courseScenarios = ROLEPLAY_SCENARIOS.filter((s) => s.courseCode === course.code);
              const sc =
                courseScenarios[roleplayIdx % Math.max(1, courseScenarios.length)] ??
                ROLEPLAY_SCENARIOS[0];
              setRoleplayIdx((i) => i + 1);
              setActiveRoleplay(sc);
            }}
          >
            <View style={s.cardTop}>
              <Text style={s.cardIcon}>🎭</Text>
              <View style={s.badgePill}>
                <Text style={s.badgeText}>ROLEPLAY</Text>
              </View>
            </View>
            <Text style={s.cardTitle}>Conversational Roleplay</Text>
            <Text style={s.cardDesc}>
              Bistros, train ticket counters & street encounters with emotion-aware personas.
            </Text>
          </Pressable>

          <Pressable
            style={s.studioCard}
            onPress={() => {
              void triggerHaptic('selection');
              setIsCharacterLoungeOpen(true);
            }}
          >
            <View style={s.cardTop}>
              <Text style={s.cardIcon}>👥</Text>
              <View style={s.badgePill}>
                <Text style={s.badgeText}>CHARACTERS</Text>
              </View>
            </View>
            <Text style={s.cardTitle}>Character Lounge</Text>
            <Text style={s.cardDesc}>
              Cultural dossiers for 9 personas, regional etiquette secrets & progressive voice greetings.
            </Text>
          </Pressable>

          <Pressable
            style={s.studioCard}
            onPress={() => {
              void triggerHaptic('selection');
              setIsCafeLibraryOpen(true);
            }}
          >
            <View style={s.cardTop}>
              <Text style={s.cardIcon}>📚</Text>
              <View style={s.badgePill}>
                <Text style={s.badgeText}>STORIES</Text>
              </View>
            </View>
            <Text style={s.cardTitle}>Café Library</Text>
            <Text style={s.cardDesc}>
              Tap-to-read continuous cultural narratives, chromatic gender tags & audiobook narration.
            </Text>
          </Pressable>

          <Pressable
            style={s.studioCard}
            onPress={() => {
              void triggerHaptic('selection');
              setIsVideoLoungeOpen(true);
            }}
          >
            <View style={s.cardTop}>
              <Text style={s.cardIcon}>🎬</Text>
              <View style={s.badgePill}>
                <Text style={s.badgeText}>VIDEO</Text>
              </View>
            </View>
            <Text style={s.cardTitle}>Video Immersion Lounge</Text>
            <Text style={s.cardDesc}>
              Authentic cultural video clips with bilingual tap-to-inspect subtitles & community goals.
            </Text>
          </Pressable>
        </View>
      </View>

      {/* STUDIO 3: Grammar & Sentence Workshop */}
      <View style={s.studioSection}>
        <View style={s.studioHeaderRow}>
          <Text style={s.studioEmoji}>🧠</Text>
          <View style={{ flex: 1 }}>
            <Text style={s.studioTitle}>Grammar & Sentence Workshop</Text>
            <Text style={s.studioSub}>Combinatorial syntax, verb conjugations & dependency trees</Text>
          </View>
        </View>

        <View style={s.studioGrid}>
          <Pressable
            style={s.studioCard}
            onPress={() => {
              void triggerHaptic('selection');
              setIsMatrixDrillOpen(true);
            }}
          >
            <View style={s.cardTop}>
              <Text style={s.cardIcon}>⚡</Text>
              <View style={s.badgePill}>
                <Text style={s.badgeText}>SYNTAX FORGE</Text>
              </View>
            </View>
            <Text style={s.cardTitle}>Sentence Forge Matrix</Text>
            <Text style={s.cardDesc}>
              Combinatorial slot substitution & zero-gap morphology across German cases & French agreements.
            </Text>
          </Pressable>

          <Pressable
            style={s.studioCard}
            onPress={() => {
              void triggerHaptic('selection');
              setIsVerbGymOpen(true);
            }}
          >
            <View style={s.cardTop}>
              <Text style={s.cardIcon}>🏋️‍♂️</Text>
              <View style={s.badgePill}>
                <Text style={s.badgeText}>CONJUGATION</Text>
              </View>
            </View>
            <Text style={s.cardTitle}>The Verb Gym</Text>
            <Text style={s.cardDesc}>
              Slot-machine conjugation drills across Present, Past, and Imperfect tenses for FR/DE/ES.
            </Text>
          </Pressable>

          <Pressable
            style={s.studioCard}
            onPress={() => {
              void triggerHaptic('selection');
              setIsSyntaxRadarOpen(true);
            }}
          >
            <View style={s.cardTop}>
              <Text style={s.cardIcon}>🌳</Text>
              <View style={s.badgePill}>
                <Text style={s.badgeText}>DEPENDENCY</Text>
              </View>
            </View>
            <Text style={s.cardTitle}>Syntax Radar</Text>
            <Text style={s.cardDesc}>
              Interactive dependency trees, case governance, COD agreement & subjunctive triggers.
            </Text>
          </Pressable>

          <Pressable
            style={s.studioCard}
            onPress={() => {
              void triggerHaptic('selection');
              setIsWritingLabOpen(true);
            }}
          >
            <View style={s.cardTop}>
              <Text style={s.cardIcon}>✍️</Text>
              <View style={s.badgePill}>
                <Text style={s.badgeText}>WRITING</Text>
              </View>
            </View>
            <Text style={s.cardTitle}>Writing Lab</Text>
            <Text style={s.cardDesc}>
              Free-form sentence composition with instant 8-point error detection & native debriefs.
            </Text>
          </Pressable>

          <Pressable
            style={s.studioCard}
            onPress={() => {
              void triggerHaptic('selection');
              setIsTutorOpen(true);
            }}
          >
            <View style={s.cardTop}>
              <Text style={s.cardIcon}>🤖</Text>
              <View style={s.badgePill}>
                <Text style={s.badgeText}>AI TUTOR</Text>
              </View>
            </View>
            <Text style={s.cardTitle}>Ask ORRALI AI Tutor</Text>
            <Text style={s.cardDesc}>
              Clear, child-friendly explanations of tricky grammar rules with translated examples.
            </Text>
          </Pressable>
        </View>
      </View>

      {/* STUDIO 4: Mastery, Review & Diplomas */}
      <View style={s.studioSection}>
        <View style={s.studioHeaderRow}>
          <Text style={s.studioEmoji}>🎓</Text>
          <View style={{ flex: 1 }}>
            <Text style={s.studioTitle}>Mastery & Assessment</Text>
            <Text style={s.studioSub}>Vocabulary dictionary, error remediation & official CEFR certifications</Text>
          </View>
        </View>

        <View style={s.studioGrid}>
          <Pressable
            style={s.studioCard}
            onPress={() => {
              void triggerHaptic('selection');
              setIsCertificationOpen(true);
            }}
          >
            <View style={s.cardTop}>
              <Text style={s.cardIcon}>🏆</Text>
              <View style={[s.badgePill, { backgroundColor: palette.gold }]}>
                <Text style={[s.badgeText, { color: palette.primary }]}>ACCREDITED</Text>
              </View>
            </View>
            <Text style={[s.cardTitle, { color: palette.gold }]}>Master Certification</Text>
            <Text style={s.cardDesc}>
              4-Pillar CEFR simulation exams with cryptographic verification seals & master diplomas.
            </Text>
          </Pressable>

          <Pressable
            style={s.studioCard}
            onPress={() => {
              void triggerHaptic('selection');
              setIsClinicOpen(true);
            }}
          >
            <View style={s.cardTop}>
              <Text style={s.cardIcon}>🏥</Text>
              <View style={s.badgePill}>
                <Text style={s.badgeText}>REMEDIAL</Text>
              </View>
            </View>
            <Text style={s.cardTitle}>Smart Mistake Clinic</Text>
            <Text style={s.cardDesc}>
              Personalized workouts targeting your most frequent stumbles loaded from SQLite history.
            </Text>
          </Pressable>

          <Pressable
            style={s.studioCard}
            onPress={() => {
              void triggerHaptic('selection');
              setIsLexiconOpen(true);
            }}
          >
            <View style={s.cardTop}>
              <Text style={s.cardIcon}>📖</Text>
              <View style={s.badgePill}>
                <Text style={s.badgeText}>DICTIONARY</Text>
              </View>
            </View>
            <Text style={s.cardTitle}>Smart Lexicon & Flashcards</Text>
            <Text style={s.cardDesc}>
              Searchable 540-item dictionary, survival domain filters & dual-speed flashcard review.
            </Text>
          </Pressable>

          <Pressable
            style={s.studioCard}
            onPress={() => {
              void triggerHaptic('selection');
              setIsSpeedRecallOpen(true);
            }}
          >
            <View style={s.cardTop}>
              <Text style={s.cardIcon}>⚡</Text>
              <View style={s.badgePill}>
                <Text style={s.badgeText}>ARCADE</Text>
              </View>
            </View>
            <Text style={s.cardTitle}>Speed Recall Arcade</Text>
            <Text style={s.cardDesc}>
              60-second rapid-fire matching challenge with combo multipliers & tier XP bounties.
            </Text>
          </Pressable>

          <Pressable
            style={s.studioCard}
            onPress={() => {
              void triggerHaptic('selection');
              setActiveExamLevel('A1');
            }}
          >
            <View style={s.cardTop}>
              <Text style={s.cardIcon}>🏅</Text>
              <View style={s.badgePill}>
                <Text style={s.badgeText}>CEFR EXAMS</Text>
              </View>
            </View>
            <Text style={s.cardTitle}>Milestone Synthesis Exams</Text>
            <Text style={s.cardDesc}>
              Official 12-question synthesis exams awarding Gold Diplomas in your permanent profile.
            </Text>
          </Pressable>

          <Pressable
            style={s.studioCard}
            onPress={() => {
              void triggerHaptic('selection');
              setIsPlacementOpen(true);
            }}
          >
            <View style={s.cardTop}>
              <Text style={s.cardIcon}>🧭</Text>
              <View style={s.badgePill}>
                <Text style={s.badgeText}>FAST-TRACK</Text>
              </View>
            </View>
            <Text style={s.cardTitle}>CEFR Placement Test</Text>
            <Text style={s.cardDesc}>
              Test out of beginner units and jump ahead directly to A2, B1, or B2 with retroactive XP.
            </Text>
          </Pressable>
        </View>
      </View>

      <Text style={s.footer}>ORRALI PRACTICE STUDIOS  ·  BEYOND THE FAMILIAR</Text>

      {/* RENDER MODALS */}
      <TutorModal visible={isTutorOpen} courseCode={course.code} onClose={() => setIsTutorOpen(false)} />
      <MistakeClinicModal
        visible={isClinicOpen}
        course={course}
        progress={progress}
        onStartRemedialWorkout={(exs: Exercise[]) => {
          setIsClinicOpen(false);
          onStartRemedialWorkout?.(exs);
        }}
        onClose={() => setIsClinicOpen(false)}
      />
      <LexiconModal visible={isLexiconOpen} course={course} progress={progress} onClose={() => setIsLexiconOpen(false)} />
      <SpeedRecallModal
        visible={isSpeedRecallOpen}
        course={course}
        onFinish={(xp: number) => {
          setIsSpeedRecallOpen(false);
          onCompleteSpeedRecall?.(xp);
        }}
        onClose={() => setIsSpeedRecallOpen(false)}
      />
      {activeExamLevel && (
        <MilestoneExamModal
          visible={!!activeExamLevel}
          course={course}
          level={activeExamLevel}
          onPass={(xp: number, key: string) => {
            setActiveExamLevel(null);
            onPassMilestoneExam?.(xp, key);
          }}
          onClose={() => setActiveExamLevel(null)}
        />
      )}
      {activeRoleplay && (
        <RoleplayModal
          visible={!!activeRoleplay}
          scenario={activeRoleplay}
          onFinishRoleplay={(xp: number) => {
            setActiveRoleplay(null);
            onCompleteRoleplay?.(xp);
          }}
          onClose={() => setActiveRoleplay(null)}
        />
      )}
      <CommuterAudioModal
        visible={isCommuterOpen}
        course={course}
        items={allItems}
        onFinish={(xp: number) => {
          setIsCommuterOpen(false);
          onCompleteCommuterSession?.(xp);
        }}
        onClose={() => setIsCommuterOpen(false)}
      />
      <RadioLabModal
        visible={isRadioLabOpen}
        course={course}
        onFinish={(xp: number) => {
          setIsRadioLabOpen(false);
          onCompleteRadioLab?.(xp);
        }}
        onClose={() => setIsRadioLabOpen(false)}
      />
      <VerbGymModal
        visible={isVerbGymOpen}
        course={course}
        onFinish={(xp: number) => {
          setIsVerbGymOpen(false);
          onCompleteVerbGym?.(xp);
        }}
        onClose={() => setIsVerbGymOpen(false)}
      />
      <ShadowStudioModal
        visible={isShadowStudioOpen}
        course={course}
        onFinish={(xp: number) => {
          setIsShadowStudioOpen(false);
          onCompleteShadowStudio?.(xp);
        }}
        onClose={() => setIsShadowStudioOpen(false)}
      />
      <CafeLibraryModal
        visible={isCafeLibraryOpen}
        course={course}
        onFinish={(xp: number) => {
          setIsCafeLibraryOpen(false);
          onCompleteCafeLibrary?.(xp);
        }}
        onClose={() => setIsCafeLibraryOpen(false)}
      />
      <PlacementTestModal
        visible={isPlacementOpen}
        course={course}
        progress={progress}
        onApply={(up) => {
          setIsPlacementOpen(false);
          onApplyPlacement?.(up);
        }}
        onClose={() => setIsPlacementOpen(false)}
      />
      <MissionModal
        visible={isMissionsOpen}
        course={course}
        onFinish={(res) => {
          setIsMissionsOpen(false);
          onCompleteMission?.(res);
        }}
        onClose={() => setIsMissionsOpen(false)}
      />
      <WritingLabModal
        visible={isWritingLabOpen}
        course={course}
        onFinish={(res) => {
          setIsWritingLabOpen(false);
          onCompleteWritingLab?.(res);
        }}
        onClose={() => setIsWritingLabOpen(false)}
      />
      <VideoLoungeModal
        visible={isVideoLoungeOpen}
        course={course}
        onFinishComprehension={(xp) => {
          setIsVideoLoungeOpen(false);
          onCompleteVideoLounge?.(xp);
        }}
        onClose={() => setIsVideoLoungeOpen(false)}
      />
      <MatrixDrillModal
        visible={isMatrixDrillOpen}
        course={course}
        onFinishDrill={(xp) => {
          setIsMatrixDrillOpen(false);
          onCompleteMatrixDrill?.(xp);
        }}
        onClose={() => setIsMatrixDrillOpen(false)}
      />
      <CharacterLoungeModal
        visible={isCharacterLoungeOpen}
        currentLang={course.code}
        progress={progress}
        onClose={() => setIsCharacterLoungeOpen(false)}
      />
      <EarTrainerModal
        visible={isEarTrainerOpen}
        course={course}
        onFinish={(xp) => {
          setIsEarTrainerOpen(false);
          onCompleteEarTraining?.(xp);
        }}
        onClose={() => setIsEarTrainerOpen(false)}
      />
      <PhonemeClinicModal
        visible={isPhonemeClinicOpen}
        course={course}
        onFinish={(xp) => {
          setIsPhonemeClinicOpen(false);
          onCompletePhonemeClinic?.(xp);
        }}
        onClose={() => setIsPhonemeClinicOpen(false)}
      />
      <SyntaxRadarModal
        visible={isSyntaxRadarOpen}
        course={course}
        onFinish={(xp) => {
          setIsSyntaxRadarOpen(false);
          onCompleteSyntaxRadar?.(xp);
        }}
        onClose={() => setIsSyntaxRadarOpen(false)}
      />
      <RapidRetortModal
        visible={isRapidRetortOpen}
        course={course}
        onFinish={(xp) => {
          setIsRapidRetortOpen(false);
          onCompleteRapidRetort?.(xp);
        }}
        onClose={() => setIsRapidRetortOpen(false)}
      />
      <MasterCertificationModal
        visible={isCertificationOpen}
        course={course}
        progress={progress}
        onAwardCertificate={(cert, xp) => {
          setIsCertificationOpen(false);
          onAwardCertificate?.(cert, xp);
        }}
        onClose={() => setIsCertificationOpen(false)}
      />
    </ScrollView>
  );
}

const createStyles = (C: ThemePalette) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: C.background },
    content: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 48 },
    header: { marginBottom: 24 },
    eyebrow: { color: C.textSecondary, fontSize: 12, letterSpacing: 1.5, fontWeight: '800' },
    title: { color: C.textPrimary, fontSize: 28, fontWeight: '900', marginTop: 4 },
    subtitle: { color: C.textSecondary, fontSize: 14, lineHeight: 21, marginTop: 4 },
    studioSection: { marginBottom: 32 },
    studioHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
    studioEmoji: { fontSize: 26 },
    studioTitle: { color: C.textPrimary, fontSize: 20, fontWeight: '800' },
    studioSub: { color: C.textSecondary, fontSize: 13, marginTop: 2, lineHeight: 18 },
    studioGrid: { gap: 12 },
    studioCard: {
      backgroundColor: C.card,
      borderRadius: 18,
      padding: 18,
      borderWidth: 1,
      borderColor: C.border,
      shadowColor: C.primary,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 6,
      elevation: 2,
    },
    highlightCard: {
      borderColor: C.progressFill,
      backgroundColor: C.isDark ? '#2B1E0C' : '#FCFAF6',
      borderWidth: 1.5,
    },
    cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    cardIcon: { fontSize: 24 },
    badgePill: {
      backgroundColor: C.elevatedSurface,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
      maxWidth: '65%',
      flexShrink: 1,
      alignSelf: 'flex-start',
    },
    badgeText: { color: C.primary, fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
    cardTitle: { color: C.textPrimary, fontSize: 17, fontWeight: '800', marginBottom: 4 },
    cardDesc: { color: C.textSecondary, fontSize: 13, lineHeight: 18 },
    footer: {
      color: C.textSecondary,
      fontSize: 11,
      letterSpacing: 1.5,
      fontWeight: '800',
      textAlign: 'center',
      marginTop: 24,
      marginBottom: 12,
    },
  });

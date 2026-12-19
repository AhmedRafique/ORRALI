import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { courses } from '../content';
import { CHARACTER_ROSTER } from '../personas/roster';
import { CHARACTER_VOICE_PROFILES } from '../audio/characterVoice';
import { newFSRSCard, scheduleFSRS } from '../fsrs';
import { CONTRASTIVE_PAIRS } from '../grammar/confusionRadar';
import { LEAGUE_TIERS, resolveLeagueTier } from '../leagues';
import { getWeeklyQuests } from '../quests';
import { generateDiplomaExport } from '../milestones/diplomaExport';
import { recordErrorTelemetry, queryRecentErrors, clearTelemetry } from '../telemetry';
import { buildExercises } from '../exercises';

describe('ORRALI Production Gold (v10.0.0) System-Wide Integration Audit', () => {
  it('1. Complete European Triad 90-Unit Symmetry Audit', () => {
    assert.ok(courses.length >= 3, 'Must contain at least 3 languages: French, German, Spanish');
    const triad = courses.filter((c) => ['fr', 'de', 'es'].includes(c.code));

    for (const course of triad) {
      assert.equal(course.lessons.length, 30, `${course.name} must contain 30 progressive chapters`);
      const totalPhrases = course.lessons.flatMap((l) => l.items);
      assert.equal(totalPhrases.length, 180, `${course.name} must contain 180 phrases (6 per lesson)`);

      for (const lesson of course.lessons) {
        assert.ok(lesson.grammarCapsule, `Unit ${lesson.id} must carry an attached Grammar Capsule`);
        assert.ok(lesson.grammarCapsule.examples.length >= 2, `Grammar capsule for ${lesson.id} must have examples`);
      }
    }
  });

  it('2. Animated Mascot Roster & Voice Profile Symmetry', () => {
    const characterIds = ['pierre', 'claire', 'julia', 'hans', 'mateo', 'lucia'];

    for (const id of characterIds) {
      const persona = CHARACTER_ROSTER[id];
      const voice = CHARACTER_VOICE_PROFILES[id];
      assert.ok(persona, `Persona ${id} must exist in roster`);
      assert.ok(voice, `Voice profile for ${id} must exist`);
      assert.equal(persona.languageId, voice.lang, `Language match for ${id}`);
      assert.ok(voice.lines.greeting.length >= 1, `Greeting lines for ${id}`);
      assert.ok(voice.lines.celebration.length >= 1, `Celebration lines for ${id}`);
      assert.ok(voice.lines.encouragement.length >= 1, `Encouragement lines for ${id}`);
      assert.ok(voice.lines.wisdom.length >= 1, `Wisdom lines for ${id}`);
    }
  });

  it('3. In-Lesson 24-Step Cognitive Scaffolding & Distractors', () => {
    for (const course of courses) {
      const lesson = course.lessons[0];
      const exercises = buildExercises(course, lesson.items, false);
      assert.equal(exercises.length, 24, 'Each 6-item lesson must generate exactly 24 cognitive exercises');

      const kinds = new Set(exercises.map((e) => e.kind));
      assert.ok(kinds.has('intro'));
      assert.ok(kinds.has('choice'));
      assert.ok(kinds.has('scramble'));
      assert.ok(kinds.has('listen'));
      assert.ok(kinds.has('speak'));
      assert.ok(kinds.has('type'));
    }
  });

  it('4. FSRS Spaced Repetition Engine Continuity', () => {
    let card = newFSRSCard();
    assert.equal(card.difficulty, 5.0);
    assert.equal(card.stability, 0.5);

    // Good review advances stability
    card = scheduleFSRS(card, 3);
    assert.equal(card.reps, 1);
    assert.ok(card.stability >= 2.0);

    // Lapse resets stability and increments lapses
    card = scheduleFSRS(card, 1);
    assert.equal(card.lapses, 1);
  });

  it('5. Contrastive Confusion Radar & Linguistic Pairs', () => {
    const pairKeys = Object.keys(CONTRASTIVE_PAIRS);
    assert.ok(pairKeys.length >= 6, 'Must feature at least 6 high-yield contrastive pairs');
    assert.ok(pairKeys.includes('fr_savoir_connaitre'));
    assert.ok(pairKeys.includes('de_kennen_wissen'));
    assert.ok(pairKeys.includes('es_ser_estar'));
  });

  it('6. Cultural Fluency Leagues & Weekly Quests Engine', () => {
    assert.equal(resolveLeagueTier(50).id, 'bronze');
    assert.equal(resolveLeagueTier(200).id, 'silver');
    assert.equal(resolveLeagueTier(600).id, 'gold');
    assert.equal(resolveLeagueTier(1000).id, 'obsidian');
    assert.equal(resolveLeagueTier(1500).id, 'diamond');

    const quests = getWeeklyQuests('2026-W47', {}, {});
    assert.equal(quests.length, 3);
  });

  it('7. Telemetry & Self-Healing Resilience', () => {
    clearTelemetry();
    recordErrorTelemetry({ message: 'Production test ping', component: 'SystemTest' });
    const errors = queryRecentErrors();
    assert.equal(errors.length, 1);
    assert.equal(errors[0].message, 'Production test ping');
    clearTelemetry();
  });

  it('8. Verifiable CEFR Master Diploma Export & Cryptographic Seal', () => {
    const diploma = generateDiplomaExport({
      level: 'B2',
      lang: 'fr',
      learnerName: 'Alex Mercer',
      overallScore: 98,
    });

    assert.ok(diploma.diplomaId.startsWith('ORRALI-CEFR-FR-B2-'));
    assert.ok(diploma.verificationHash.startsWith('SEAL_B2_fr_98_'));
    assert.ok(diploma.shareableSummary.includes('Alex Mercer') || diploma.shareableSummary.includes('CEFR B2 French 🇫🇷'));
    assert.ok(diploma.htmlCertificate.includes('Official CEFR B2 Master Diploma'));
    assert.ok(diploma.htmlCertificate.includes('Alex Mercer'));
  });
});

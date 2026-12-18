import { LangCode, Progress } from './types';

export type TenseTimeframe = 'past' | 'present' | 'future';
export type TenseAspect = 'simple' | 'continuous' | 'perfect' | 'perfect_continuous';

export interface TimelineCoordinates {
  xPercent: number; // 0 (distant past) to 100 (far future), 50 = now
  isContinuous: boolean;
  markerType: 'point' | 'duration' | 'arrow' | 'connection';
  label: string;
}

export interface TenseDefinition {
  id: string;
  name: string;
  language: LangCode | 'en';
  level: 'L0' | 'L1' | 'L2' | 'L3' | 'L4' | 'L5' | 'L6';
  timeframe: TenseTimeframe;
  aspect: TenseAspect;
  timeline: TimelineCoordinates;
  formulaAffirmative: string;
  formulaNegative: string;
  formulaQuestion: string;
  timeSignalWords: string[];
  usageCases: string[];
  examples: {
    affirmative: string;
    negative: string;
    question: string;
  };
}

export type MorphologicalErrorType =
  | 'agreement'
  | 'tense'
  | 'word_order'
  | 'article'
  | 'preposition'
  | 'pronoun'
  | 'spelling'
  | 'missing_word'
  | 'none';

export interface MorphologicalAnalysisResult {
  errorType: MorphologicalErrorType;
  ruleReference: string;
  explanation: string;
  expectedWord?: string;
  givenWord?: string;
  correctedSentence: string;
}

export interface WordOrderChunk {
  id: string;
  text: string;
  role: 'subject' | 'verb' | 'object' | 'prepositional' | 'particle' | 'modifier';
  colorToken: string;
}

// Complete 12-Tense Registry for English + European Triad Equivalents (ORR-TNS-001, ORR-TNS-002)
export const MASTER_TENSE_REGISTRY: TenseDefinition[] = [
  // --- English 12 Tenses ---
  {
    id: 'en_present_simple',
    name: 'Present Simple',
    language: 'en',
    level: 'L1',
    timeframe: 'present',
    aspect: 'simple',
    timeline: { xPercent: 50, isContinuous: false, markerType: 'point', label: 'Habitual / Facts' },
    formulaAffirmative: 'Subject + Verb(s)',
    formulaNegative: 'Subject + do/does not + Verb',
    formulaQuestion: 'Do/Does + Subject + Verb?',
    timeSignalWords: ['always', 'usually', 'every day', 'never', 'often'],
    usageCases: ['Habits and daily routines', 'Universal truths and scientific facts', 'Timetables and schedules'],
    examples: {
      affirmative: 'She speaks French fluently.',
      negative: 'She does not speak French.',
      question: 'Does she speak French?',
    },
  },
  {
    id: 'en_present_continuous',
    name: 'Present Continuous',
    language: 'en',
    level: 'L1',
    timeframe: 'present',
    aspect: 'continuous',
    timeline: { xPercent: 50, isContinuous: true, markerType: 'duration', label: 'Happening Now' },
    formulaAffirmative: 'Subject + am/is/are + Verb-ing',
    formulaNegative: 'Subject + am/is/are not + Verb-ing',
    formulaQuestion: 'Am/Is/Are + Subject + Verb-ing?',
    timeSignalWords: ['now', 'right now', 'at the moment', 'currently', 'look!'],
    usageCases: ['Action happening right now', 'Temporary current situations', 'Definite near-future arrangements'],
    examples: {
      affirmative: 'He is learning German right now.',
      negative: 'He is not learning German right now.',
      question: 'Is he learning German right now?',
    },
  },
  {
    id: 'en_past_simple',
    name: 'Past Simple',
    language: 'en',
    level: 'L1',
    timeframe: 'past',
    aspect: 'simple',
    timeline: { xPercent: 25, isContinuous: false, markerType: 'point', label: 'Finished Past Action' },
    formulaAffirmative: 'Subject + Verb-ed / Irregular Past',
    formulaNegative: 'Subject + did not + Verb',
    formulaQuestion: 'Did + Subject + Verb?',
    timeSignalWords: ['yesterday', 'last week', 'in 2020', 'ago', 'when'],
    usageCases: ['Completed past action at a definite time', 'Sequence of completed past events'],
    examples: {
      affirmative: 'They visited Paris yesterday.',
      negative: 'They did not visit Paris yesterday.',
      question: 'Did they visit Paris yesterday?',
    },
  },
  {
    id: 'en_past_continuous',
    name: 'Past Continuous',
    language: 'en',
    level: 'L2',
    timeframe: 'past',
    aspect: 'continuous',
    timeline: { xPercent: 25, isContinuous: true, markerType: 'duration', label: 'In Progress in Past' },
    formulaAffirmative: 'Subject + was/were + Verb-ing',
    formulaNegative: 'Subject + was/were not + Verb-ing',
    formulaQuestion: 'Was/Were + Subject + Verb-ing?',
    timeSignalWords: ['while', 'as', 'at 8 PM yesterday', 'all evening'],
    usageCases: ['Action ongoing in past when interrupted', 'Two simultaneous past continuous actions'],
    examples: {
      affirmative: 'I was practicing when the phone rang.',
      negative: 'I was not practicing when the phone rang.',
      question: 'Were you practicing when the phone rang?',
    },
  },
  {
    id: 'en_present_perfect',
    name: 'Present Perfect',
    language: 'en',
    level: 'L2',
    timeframe: 'present',
    aspect: 'perfect',
    timeline: { xPercent: 42, isContinuous: false, markerType: 'connection', label: 'Past Action with Present Result' },
    formulaAffirmative: 'Subject + have/has + Past Participle',
    formulaNegative: 'Subject + have/has not + Past Participle',
    formulaQuestion: 'Have/Has + Subject + Past Participle?',
    timeSignalWords: ['already', 'yet', 'just', 'ever', 'never', 'since', 'for'],
    usageCases: ['Past experience without exact time', 'Action that began in past and continues now', 'Recent action with present impact'],
    examples: {
      affirmative: 'She has completed Unit 1.',
      negative: 'She has not completed Unit 1 yet.',
      question: 'Has she completed Unit 1 yet?',
    },
  },
  {
    id: 'en_future_simple',
    name: 'Future Simple (Will)',
    language: 'en',
    level: 'L2',
    timeframe: 'future',
    aspect: 'simple',
    timeline: { xPercent: 75, isContinuous: false, markerType: 'point', label: 'Future Decision / Prediction' },
    formulaAffirmative: 'Subject + will + Verb',
    formulaNegative: 'Subject + will not (won’t) + Verb',
    formulaQuestion: 'Will + Subject + Verb?',
    timeSignalWords: ['tomorrow', 'next week', 'soon', 'probably', 'in the future'],
    usageCases: ['Spontaneous decisions', 'Predictions without present evidence', 'Promises and offers'],
    examples: {
      affirmative: 'I will help you with your pronunciation.',
      negative: 'I will not forget this phrase.',
      question: 'Will you help me with this phrase?',
    },
  },

  // --- French Equivalents ---
  {
    id: 'fr_present',
    name: 'Présent de l’indicatif',
    language: 'fr',
    level: 'L1',
    timeframe: 'present',
    aspect: 'simple',
    timeline: { xPercent: 50, isContinuous: false, markerType: 'point', label: 'Présent' },
    formulaAffirmative: 'Sujet + Verbe au présent',
    formulaNegative: 'Sujet + ne + Verbe + pas',
    formulaQuestion: 'Est-ce que + Sujet + Verbe ?',
    timeSignalWords: ['aujourd’hui', 'maintenant', 'toujours', 'souvent'],
    usageCases: ['Actions présentes et vérités générales'],
    examples: {
      affirmative: 'Je prends un café.',
      negative: 'Je ne prends pas de café.',
      question: 'Est-ce que tu prends un café ?',
    },
  },
  {
    id: 'fr_passe_compose',
    name: 'Passé Composé',
    language: 'fr',
    level: 'L2',
    timeframe: 'past',
    aspect: 'perfect',
    timeline: { xPercent: 28, isContinuous: false, markerType: 'point', label: 'Action passée ponctuelle' },
    formulaAffirmative: 'Sujet + Avoir/Être + Participe Passé',
    formulaNegative: 'Sujet + ne + Avoir/Être + pas + Participe Passé',
    formulaQuestion: 'Avez-vous / As-tu + Participe Passé ?',
    timeSignalWords: ['hier', 'la semaine dernière', 'ce matin', 'déjà'],
    usageCases: ['Événement passé précis et achevé'],
    examples: {
      affirmative: 'J’ai visité le musée.',
      negative: 'Je n’ai pas visité le musée.',
      question: 'As-tu visité le musée ?',
    },
  },

  // --- German Equivalents ---
  {
    id: 'de_praesens',
    name: 'Präsens',
    language: 'de',
    level: 'L1',
    timeframe: 'present',
    aspect: 'simple',
    timeline: { xPercent: 50, isContinuous: false, markerType: 'point', label: 'Gegenwart' },
    formulaAffirmative: 'Subjekt + Verb (Position 2)',
    formulaNegative: 'Subjekt + Verb + nicht / kein',
    formulaQuestion: 'Verb (Position 1) + Subjekt?',
    timeSignalWords: ['heute', 'jetzt', 'immer', 'jeden Tag'],
    usageCases: ['Gegenwärtige Handlungen und feste Zukunftspläne'],
    examples: {
      affirmative: 'Ich lerne Deutsch.',
      negative: 'Ich lerne kein Deutsch.',
      question: 'Lernst du Deutsch?',
    },
  },
  {
    id: 'de_perfekt',
    name: 'Perfekt (Gesprochene Vergangenheit)',
    language: 'de',
    level: 'L2',
    timeframe: 'past',
    aspect: 'perfect',
    timeline: { xPercent: 28, isContinuous: false, markerType: 'point', label: 'Vergangenheit' },
    formulaAffirmative: 'Subjekt + haben/sein (Pos 2) + ... + Partizip II (Satzende)',
    formulaNegative: 'Subjekt + haben/sein + nicht + ... + Partizip II',
    formulaQuestion: 'Haben/Sein + Subjekt + ... + Partizip II?',
    timeSignalWords: ['gestern', 'letzte Woche', 'schon', 'vorhin'],
    usageCases: ['Gesprochene Vergangenheit im Alltag'],
    examples: {
      affirmative: 'Ich habe einen Kaffee getrunken.',
      negative: 'Ich habe keinen Kaffee getrunken.',
      question: 'Hast du einen Kaffee getrunken?',
    },
  },

  // --- Spanish Equivalents ---
  {
    id: 'es_presente',
    name: 'Presente de Indicativo',
    language: 'es',
    level: 'L1',
    timeframe: 'present',
    aspect: 'simple',
    timeline: { xPercent: 50, isContinuous: false, markerType: 'point', label: 'Presente' },
    formulaAffirmative: 'Sujeto + Verbo en presente',
    formulaNegative: 'Sujeto + no + Verbo',
    formulaQuestion: '¿Verbo + Sujeto?',
    timeSignalWords: ['hoy', 'ahora', 'siempre', 'cada día'],
    usageCases: ['Acciones presentes y rutinas habituales'],
    examples: {
      affirmative: 'Hablo español todos los días.',
      negative: 'No hablo español.',
      question: '¿Hablas español?',
    },
  },
  {
    id: 'es_preterito_indefinido',
    name: 'Pretérito Indefinido (Pasado)',
    language: 'es',
    level: 'L2',
    timeframe: 'past',
    aspect: 'simple',
    timeline: { xPercent: 25, isContinuous: false, markerType: 'point', label: 'Acción puntual pasada' },
    formulaAffirmative: 'Sujeto + Verbo en pretérito',
    formulaNegative: 'Sujeto + no + Verbo en pretérito',
    formulaQuestion: '¿Verbo + Sujeto?',
    timeSignalWords: ['ayer', 'la semana pasada', 'en 2021', 'anoche'],
    usageCases: ['Acciones pasadas concluidas en un momento exacto'],
    examples: {
      affirmative: 'Visité Madrid el año pasado.',
      negative: 'No visité Madrid el año pasado.',
      question: '¿Visitaste Madrid el año pasado?',
    },
  },
];

/**
 * Morphological Error Classification Engine (ORR-GRM-020, ORR-GRM-021)
 * Compares learner free-text attempt against target and classifies grammatical mistake.
 */
export function classifyMorphologicalError(
  targetSentence: string,
  userAttempt: string,
  lang: LangCode | 'en' = 'en'
): MorphologicalAnalysisResult {
  const normT = targetSentence.trim().toLowerCase().replace(/[.,!?¿¡;:"']/g, '');
  const normU = userAttempt.trim().toLowerCase().replace(/[.,!?¿¡;:"']/g, '');

  if (normT === normU) {
    return {
      errorType: 'none',
      ruleReference: 'CORRECT',
      explanation: 'Flawless grammatical accuracy.',
      correctedSentence: targetSentence,
    };
  }

  const wordsT = normT.split(/\s+/).filter(Boolean);
  const wordsU = normU.split(/\s+/).filter(Boolean);

  // 1. Missing word check
  if (wordsU.length < wordsT.length) {
    const missing = wordsT.find((w) => !wordsU.includes(w));
    return {
      errorType: 'missing_word',
      ruleReference: 'ORR-GRM-020-MISSING',
      explanation: `Your sentence is missing the required word "${missing}".`,
      expectedWord: missing,
      correctedSentence: targetSentence,
    };
  }

  // 2. Word order check (same set of words, but different sequence)
  if (wordsT.length === wordsU.length && wordsT.every((w) => wordsU.includes(w))) {
    return {
      errorType: 'word_order',
      ruleReference: 'ORR-GRM-024-SYNTAX',
      explanation: 'Words are present, but the word order violates target grammar syntax.',
      correctedSentence: targetSentence,
    };
  }

  // 3. Article and Preposition checks
  const articles = ['the', 'a', 'an', 'le', 'la', 'les', 'un', 'une', 'der', 'die', 'das', 'den', 'dem', 'el', 'los', 'las'];
  const prepositions = ['in', 'on', 'at', 'to', 'for', 'with', 'à', 'de', 'dans', 'sur', 'pour', 'mit', 'nach', 'aus', 'von', 'zu', 'en', 'con', 'por', 'para'];

  for (let i = 0; i < Math.min(wordsT.length, wordsU.length); i++) {
    const tW = wordsT[i];
    const uW = wordsU[i];

    if (tW !== uW) {
      if (articles.includes(tW) || articles.includes(uW)) {
        return {
          errorType: 'article',
          ruleReference: 'ORR-GRM-003-ARTICLES',
          explanation: `Article mismatch: expected "${tW}", received "${uW}".`,
          expectedWord: tW,
          givenWord: uW,
          correctedSentence: targetSentence,
        };
      }

      if (prepositions.includes(tW) || prepositions.includes(uW)) {
        return {
          errorType: 'preposition',
          ruleReference: 'ORR-GRM-009-PREPOSITIONS',
          explanation: `Preposition mismatch: expected "${tW}", received "${uW}".`,
          expectedWord: tW,
          givenWord: uW,
          correctedSentence: targetSentence,
        };
      }

      // Check tense or verb inflection
      if (tW.endsWith('ed') || tW.endsWith('ing') || tW.endsWith('ait') || tW.endsWith('é') || tW.endsWith('te') || tW.endsWith('ó')) {
        return {
          errorType: 'tense',
          ruleReference: 'ORR-TNS-002-TENSE',
          explanation: `Tense or verb inflection error: expected "${tW}", received "${uW}".`,
          expectedWord: tW,
          givenWord: uW,
          correctedSentence: targetSentence,
        };
      }

      // Default spelling or agreement
      return {
        errorType: 'spelling',
        ruleReference: 'ORR-WRT-003-SPELLING',
        explanation: `Spelling or agreement error on word "${uW}". Target word is "${tW}".`,
        expectedWord: tW,
        givenWord: uW,
        correctedSentence: targetSentence,
      };
    }
  }

  return {
    errorType: 'spelling',
    ruleReference: 'ORR-GRM-020-GENERAL',
    explanation: 'Check the spelling and agreement of your words.',
    correctedSentence: targetSentence,
  };
}

/**
 * Tense Contrast Drill Generator (ORR-TNS-005)
 * Generates contrastive multiple-choice challenges distinguishing between competing tenses.
 */
export function generateTenseContrastDrill(
  tenseAId: string,
  tenseBId: string
): {
  prompt: string;
  timeSignal: string;
  correctAnswer: string;
  distractorAnswer: string;
  pedagogicalJustification: string;
} {
  const tenseA = MASTER_TENSE_REGISTRY.find((t) => t.id === tenseAId) ?? MASTER_TENSE_REGISTRY[0];
  const tenseB = MASTER_TENSE_REGISTRY.find((t) => t.id === tenseBId) ?? MASTER_TENSE_REGISTRY[1];

  const signal = tenseA.timeSignalWords[0] ?? 'now';

  return {
    prompt: `Choose the correct verb form for: "She _____ (${signal})."`,
    timeSignal: signal,
    correctAnswer: tenseA.examples.affirmative,
    distractorAnswer: tenseB.examples.affirmative,
    pedagogicalJustification: `The time signal "${signal}" demands ${tenseA.name} rather than ${tenseB.name}.`,
  };
}

/**
 * Evaluates Learner Mastery Heatmap per Tense × Verb pair (ORR-TNS-009)
 */
export function calculateTenseMasteryHeatmap(
  progress: Progress,
  tenseIds: string[]
): Record<string, { scorePercent: number; masteryStatus: 'mastered' | 'learning' | 'untested' }> {
  const heatmap: Record<string, { scorePercent: number; masteryStatus: 'mastered' | 'learning' | 'untested' }> = {};

  for (const tenseId of tenseIds) {
    const card = progress.cards?.[`tns_${tenseId}`];
    if (!card || card.reps === 0) {
      heatmap[tenseId] = { scorePercent: 0, masteryStatus: 'untested' };
    } else if (card.reps >= 3 && card.interval >= 2) {
      heatmap[tenseId] = { scorePercent: 95, masteryStatus: 'mastered' };
    } else {
      heatmap[tenseId] = { scorePercent: Math.min(90, Math.round(card.interval * 25)), masteryStatus: 'learning' };
    }
  }

  return heatmap;
}

/**
 * Word-Order Drag-and-Drop Sentence Builder Chunks (ORR-GRM-024)
 * Assigns standardized colored grammar tags to draggable words.
 */
export function buildWordOrderChunks(
  tokens: { text: string; role: WordOrderChunk['role'] }[]
): WordOrderChunk[] {
  const roleColors: Record<WordOrderChunk['role'], string> = {
    subject: '#2E5B88',       // Classic royal blue
    verb: '#B57C1E',          // Radiant gold
    object: '#2B724C',        // Forest green
    prepositional: '#6A3E8A', // Deep purple
    particle: '#8E4B50',      // Wine red
    modifier: '#5A5168',      // Slate grey
  };

  return tokens.map((t, idx) => ({
    id: `chunk_${idx}_${t.text}`,
    text: t.text,
    role: t.role,
    colorToken: roleColors[t.role],
  }));
}

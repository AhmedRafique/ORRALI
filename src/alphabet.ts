import { LangCode, Progress } from './types';

export interface AlphabetExampleWord {
  word: string;
  translationEn: string;
  translationAr: string;
  pictureEmoji: string;
  phonetic: string;
}

export interface LetterRecord {
  char: string;
  uppercase: string;
  lowercase: string;
  letterName: string;
  soundIpa: string;
  exampleWords: AlphabetExampleWord[];
  strokes: StrokeStep[];
}

export interface StrokePoint {
  x: number;
  y: number;
}

export interface StrokeStep {
  strokeIndex: number;
  direction: 'down' | 'up' | 'horizontal_right' | 'horizontal_left' | 'curve_clockwise' | 'curve_counter';
  start: StrokePoint;
  end: StrokePoint;
}

export interface MinimalPair {
  id: string;
  soundA: string;
  soundB: string;
  wordA: string;
  wordB: string;
  meaningA: string;
  meaningB: string;
  confusableNote: string;
  language: LangCode | 'en';
}

export interface PhonemeGraphemeRule {
  grapheme: string;
  phonemeIpa: string;
  ruleType: 'digraph' | 'diphthong' | 'accent' | 'silent_letter';
  exampleWord: string;
  exampleMeaning: string;
}

export interface NumberWordEntry {
  digit: number;
  word: string;
  pronunciationIpa: string;
  language: LangCode | 'en';
}

export interface L1ContrastHurdle {
  pair: string;
  nativeArabicIssue: string;
  targetSound: string;
  arabicApproximation: string;
  practiceWords: string[];
}

// Special in-app keyboard diacritics per language (ORR-ALP-008)
export const SPECIAL_KEYBOARD_KEYS: Record<string, string[]> = {
  fr: ['é', 'è', 'ê', 'ë', 'à', 'â', 'ç', 'î', 'ï', 'ô', 'ù', 'û', 'œ', 'æ'],
  de: ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'],
  es: ['á', 'é', 'í', 'ó', 'ú', 'ü', 'ñ', 'Ñ', '¿', '¡'],
  en: ["'", '-', 'ç', 'é'], // Loanwords & contractions
};

// L1 Contrast Tables for Arabic Native Speakers (ORR-ALP-016)
export const ARABIC_L1_CONTRASTS: Record<string, L1ContrastHurdle[]> = {
  en: [
    {
      pair: '/p/ vs /b/',
      nativeArabicIssue: 'Arabic lacks the voiceless bilabial plosive /p/, leading learners to pronounce "park" as "bark".',
      targetSound: '/p/ (voiceless aspiration)',
      arabicApproximation: 'ب (voiced /b/)',
      practiceWords: ['pat / bat', 'pin / bin', 'pear / bear', 'rope / robe'],
    },
    {
      pair: '/v/ vs /f/',
      nativeArabicIssue: 'Standard Arabic lacks the voiced labiodental fricative /v/, causing "very" to sound like "ferry".',
      targetSound: '/v/ (vocal cords vibrate)',
      arabicApproximation: 'ف (voiceless /f/)',
      practiceWords: ['van / fan', 'vine / fine', 'vault / fault', 'leave / leaf'],
    },
    {
      pair: 'short /ɪ/ vs long /iː/',
      nativeArabicIssue: 'Tension distinction between short lax "ship" and long tense "sheep".',
      targetSound: '/ɪ/ (lax, open)',
      arabicApproximation: 'ي (tense /iː/)',
      practiceWords: ['ship / sheep', 'hit / heat', 'sit / seat', 'fit / feet'],
    },
  ],
  fr: [
    {
      pair: '/u/ vs /y/',
      nativeArabicIssue: 'The French front rounded vowel /y/ (as in "tu") does not exist in Arabic and is confused with back /u/ ("tout").',
      targetSound: '/y/ (tongue forward like "ee", lips rounded like "oo")',
      arabicApproximation: 'و (back /u/)',
      practiceWords: ['tu / tout', 'vu / vous', 'du / doux', 'su / sous'],
    },
    {
      pair: 'nasal vowels (/ɑ̃/, /ɛ̃/, /ɔ̃/)',
      nativeArabicIssue: 'French nasal vowels air flows through nose and mouth simultaneously without pronouncing final /n/.',
      targetSound: 'Nasal resonance without closing with "n"',
      arabicApproximation: 'تنوين (Tanween)',
      practiceWords: ['vin', 'pain', 'bon', 'vent'],
    },
  ],
  de: [
    {
      pair: '/ç/ (ich-Laut) vs /x/ (ach-Laut)',
      nativeArabicIssue: 'Distinction between palatal fricative /ç/ after front vowels and velar /x/ (like Arabic خ).',
      targetSound: '/ç/ (soft hiss behind teeth)',
      arabicApproximation: 'خ (/x/)',
      practiceWords: ['ich / ach', 'dich / doch', 'echt / Nacht'],
    },
    {
      pair: 'Umlauts (/øː/, /yː/)',
      nativeArabicIssue: 'Front rounded vowels ö and ü require simultaneous lip rounding and high front tongue.',
      targetSound: 'ö / ü',
      arabicApproximation: 'ي / و blend',
      practiceWords: ['schön / schon', 'Tür / Tour', 'hören / huren'],
    },
  ],
  es: [
    {
      pair: 'Single /r/ vs Trilled /rr/',
      nativeArabicIssue: 'Tapped alveolar tap /ɾ/ vs multiple alveolar trill /r/.',
      targetSound: '/r/ (alveolar trill)',
      arabicApproximation: 'ر (single tap)',
      practiceWords: ['pero / perro', 'caro / carro', 'coral / corral'],
    },
  ],
};

import {
  EN_ALPHABET,
  FR_ALPHABET,
  DE_ALPHABET,
  ES_ALPHABET,
  COMPLETE_NUMBER_REGISTRY,
} from './alphabetData';

// Core Alphabet Registries for Level 0 Foundations (ORR-ALP-001, ORR-ALP-002) - All 26-27 Letters
export const ALPHABET_REGISTRY: Record<string, LetterRecord[]> = {
  en: EN_ALPHABET,
  fr: FR_ALPHABET,
  de: DE_ALPHABET,
  es: ES_ALPHABET,
};

// Minimal-Pair Listening Discrimination Registry (ORR-ALP-007)
export const MINIMAL_PAIRS_REGISTRY: MinimalPair[] = [
  {
    id: 'mp_en_p_b',
    soundA: '/p/',
    soundB: '/b/',
    wordA: 'pat',
    wordB: 'bat',
    meaningA: 'Gentle tap',
    meaningB: 'Baseball club / Animal',
    confusableNote: 'Voiceless /p/ requires a gentle puff of air, unlike voiced /b/.',
    language: 'en',
  },
  {
    id: 'mp_en_v_f',
    soundA: '/v/',
    soundB: '/f/',
    wordA: 'van',
    wordB: 'fan',
    meaningA: 'Large vehicle',
    meaningB: 'Cooling device',
    confusableNote: 'Vibrate your vocal cords for /v/, but not for /f/.',
    language: 'en',
  },
  {
    id: 'mp_en_i_ee',
    soundA: '/ɪ/',
    soundB: '/iː/',
    wordA: 'ship',
    wordB: 'sheep',
    meaningA: 'Large ocean boat',
    meaningB: 'Woolly farm animal',
    confusableNote: 'Short /ɪ/ is relaxed; long /iː/ smiles tensely.',
    language: 'en',
  },
  {
    id: 'mp_fr_u_ou',
    soundA: '/y/',
    soundB: '/u/',
    wordA: 'tu',
    wordB: 'tout',
    meaningA: 'You (informal)',
    meaningB: 'All / Everything',
    confusableNote: 'For /y/ (tu), shape tongue like "ee" while rounding lips.',
    language: 'fr',
  },
  {
    id: 'mp_de_ch1_ch2',
    soundA: '/ç/',
    soundB: '/x/',
    wordA: 'ich',
    wordB: 'ach',
    meaningA: 'I',
    meaningB: 'Oh / Alas',
    confusableNote: 'The ich-Laut is palatal; the ach-Laut is deep velar.',
    language: 'de',
  },
  {
    id: 'mp_es_r_rr',
    soundA: '/ɾ/',
    soundB: '/r/',
    wordA: 'pero',
    wordB: 'perro',
    meaningA: 'But',
    meaningB: 'Dog',
    confusableNote: 'Single /r/ is a single tap; /rr/ is an energetic tongue trill.',
    language: 'es',
  },
];

// Comprehensive Number Words Registry (0 - 1000) (ORR-ALP-011)
export const NUMBER_WORDS_REGISTRY: NumberWordEntry[] = COMPLETE_NUMBER_REGISTRY;

/**
 * Syllable Awareness & Clapping Segmenter (ORR-ALP-013)
 * Breaks words into audible rhythmic syllables with clap counts.
 */
export function segmentSyllables(word: string): { syllables: string[]; clapCount: number } {
  if (!word || word.trim().length === 0) {
    return { syllables: [], clapCount: 0 };
  }

  const clean = word.trim().toLowerCase().replace(/[.,!?¿¡;:"']/g, '');

  // Regex syllable approximation across Western Romance/Germanic languages
  const matches = clean.match(/[^aeiouyáéíóúäöü]*[aeiouyáéíóúäöü]+(?:[^aeiouyáéíóúäöü]+(?![aeiouyáéíóúäöü]))?/gi);

  if (!matches || matches.length === 0) {
    return { syllables: [clean], clapCount: 1 };
  }

  return {
    syllables: matches,
    clapCount: matches.length,
  };
}

/**
 * Finger Stroke Order & Direction Validator (ORR-ALP-004)
 * Validates drawn strokes against canonical letter geometry.
 */
export function validateStrokeOrder(
  expectedStrokes: StrokeStep[],
  drawnStrokes: { strokeIndex: number; direction: string }[]
): { valid: boolean; errorStep?: number; hint?: string } {
  if (drawnStrokes.length !== expectedStrokes.length) {
    return {
      valid: false,
      errorStep: drawnStrokes.length,
      hint: `Expected ${expectedStrokes.length} distinct strokes, received ${drawnStrokes.length}.`,
    };
  }

  for (let i = 0; i < expectedStrokes.length; i++) {
    const exp = expectedStrokes[i];
    const drawn = drawnStrokes[i];

    if (drawn.direction !== exp.direction) {
      return {
        valid: false,
        errorStep: i + 1,
        hint: `Stroke ${i + 1} should move ${exp.direction.replace('_', ' ')}.`,
      };
    }
  }

  return { valid: true };
}

/**
 * Checks Level 0 Alphabet Mastery Gate per P-01 (ORR-ALP-015)
 */
export function isL0AlphabetMastered(
  progress: Progress,
  langCode: string
): { isMastered: boolean; masteredLettersCount: number; totalLettersCount: number } {
  const letters = ALPHABET_REGISTRY[langCode] ?? ALPHABET_REGISTRY.en;
  let masteredCount = 0;

  for (const letter of letters) {
    const cardAudio = progress.cards?.[`alp_audio_${langCode}_${letter.char.toLowerCase()}`];
    const cardLetter = progress.cards?.[`alp_letter_${langCode}_${letter.char.toLowerCase()}`];

    // Mastered requires passing both directions with interval >= 2 and reps >= 3
    const isAudioOk = cardAudio && cardAudio.reps >= 3 && cardAudio.interval >= 2;
    const isLetterOk = cardLetter && cardLetter.reps >= 3 && cardLetter.interval >= 2;

    if (isAudioOk && isLetterOk) {
      masteredCount++;
    }
  }

  return {
    isMastered: masteredCount === letters.length && letters.length > 0,
    masteredLettersCount: masteredCount,
    totalLettersCount: letters.length,
  };
}

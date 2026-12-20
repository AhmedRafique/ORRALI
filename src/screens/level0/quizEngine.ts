import { ALPHABET_REGISTRY, NUMBER_WORDS_REGISTRY, LetterRecord, NumberWordEntry } from '../../alphabet';
import { LEVEL0_LESSON_KEYS, Level0LessonKey, PASSING_QUIZ_RATIO } from './constants';

export interface Level0QuizQuestion {
  id: string;
  prompt: string;
  promptAudioText: string;
  expectedAnswer: string;
  choices: string[];
  explanation: string;
}

export interface QuizEvaluationResult {
  total: number;
  correct: number;
  ratio: number;
  passed: boolean;
}

/**
 * Dynamically builds an 8-question quiz for the specified Level 0 lesson and language (R2).
 * Questions are generated deterministically or pseudo-randomly from registry data.
 */
export function generateLevel0Quiz(
  lessonKey: Level0LessonKey,
  langCode: string
): Level0QuizQuestion[] {
  const questions: Level0QuizQuestion[] = [];

  if (lessonKey === LEVEL0_LESSON_KEYS.ALPHABET) {
    const letters = ALPHABET_REGISTRY[langCode] ?? ALPHABET_REGISTRY.en;
    if (letters.length < 4) return [];

    // 4 letter sound/name questions
    for (let i = 0; i < 4; i++) {
      const target = letters[i * 2 % letters.length];
      const otherLetters = letters.filter((l) => l.char !== target.char);
      const distractors = otherLetters.slice(0, 3).map((l) => l.char);
      const choices = [target.char, ...distractors].sort(() => 0.5 - ((i + 1) % 3));

      questions.push({
        id: `q_alpha_sound_${i}`,
        prompt: `Which letter makes the sound "${target.soundIpa}"?`,
        promptAudioText: target.letterName ?? target.char,
        expectedAnswer: target.char,
        choices,
        explanation: `Letter ${target.char} has the name "${target.letterName}" and sound ${target.soundIpa}.`,
      });
    }

    // 4 word-association questions
    for (let i = 0; i < 4; i++) {
      const target = letters[(i * 3 + 1) % letters.length];
      const wordObj = target.exampleWords[0] ?? { word: target.char, pictureEmoji: '📝' };
      const otherLetters = letters.filter((l) => l.char !== target.char);
      const distractors = otherLetters.slice(0, 3).map((l) => l.char);
      const choices = [target.char, ...distractors].sort(() => 0.5 - ((i + 2) % 3));

      questions.push({
        id: `q_alpha_word_${i}`,
        prompt: `Which letter does "${wordObj.word}" ${wordObj.pictureEmoji} start with?`,
        promptAudioText: wordObj.word,
        expectedAnswer: target.char,
        choices,
        explanation: `"${wordObj.word}" starts with the letter ${target.char}.`,
      });
    }
  } else if (lessonKey === LEVEL0_LESSON_KEYS.NUMBERS) {
    // Numbers 0 to 20 ONLY
    const num0To20 = NUMBER_WORDS_REGISTRY.filter(
      (n) => n.language === langCode && n.digit <= 20
    );
    if (num0To20.length < 4) return [];

    // 4 sound to digit questions
    for (let i = 0; i < 4; i++) {
      const target = num0To20[(i * 3 + 1) % num0To20.length];
      const distractors = num0To20
        .filter((n) => n.digit !== target.digit)
        .slice(0, 3)
        .map((n) => String(n.digit));
      const choices = [String(target.digit), ...distractors].sort(() => 0.5 - ((i + 1) % 3));

      questions.push({
        id: `q_num_digit_${i}`,
        prompt: `Listen: tap the digit for "${target.word}".`,
        promptAudioText: target.word,
        expectedAnswer: String(target.digit),
        choices,
        explanation: `"${target.word}" represents the digit ${target.digit}.`,
      });
    }

    // 4 digit to word questions
    for (let i = 0; i < 4; i++) {
      const target = num0To20[(i * 4 + 2) % num0To20.length];
      const distractors = num0To20
        .filter((n) => n.digit !== target.digit)
        .slice(0, 3)
        .map((n) => n.word);
      const choices = [target.word, ...distractors].sort(() => 0.5 - ((i + 2) % 3));

      questions.push({
        id: `q_num_word_${i}`,
        prompt: `What is the word for digit ${target.digit}?`,
        promptAudioText: target.word,
        expectedAnswer: target.word,
        choices,
        explanation: `The digit ${target.digit} is written and spoken as "${target.word}".`,
      });
    }
  } else if (lessonKey === LEVEL0_LESSON_KEYS.TENS) {
    // Tens, Hundreds & 1000 ONLY
    const tensAndUp = NUMBER_WORDS_REGISTRY.filter(
      (n) => n.language === langCode && n.digit >= 30
    );
    if (tensAndUp.length < 4) return [];

    for (let i = 0; i < 8; i++) {
      const target = tensAndUp[i % tensAndUp.length];
      const distractors = tensAndUp
        .filter((n) => n.digit !== target.digit)
        .slice(0, 3)
        .map((n) => n.word);
      const choices = [target.word, ...distractors].sort(() => 0.5 - ((i + 1) % 3));

      questions.push({
        id: `q_tens_${i}`,
        prompt: `What is the word for ${target.digit}?`,
        promptAudioText: target.word,
        expectedAnswer: target.word,
        choices,
        explanation: `${target.digit} is spoken as "${target.word}" (${target.pronunciationIpa}).`,
      });
    }
  }

  return questions;
}

/**
 * Evaluates a Level 0 quiz score against the 80% pass threshold.
 */
export function evaluateLevel0Quiz(
  answers: Record<string, string>,
  questions: Level0QuizQuestion[]
): QuizEvaluationResult {
  if (questions.length === 0) {
    return { total: 0, correct: 0, ratio: 0, passed: false };
  }

  let correct = 0;
  for (const q of questions) {
    if (answers[q.id] === q.expectedAnswer) {
      correct++;
    }
  }

  const ratio = correct / questions.length;
  return {
    total: questions.length,
    correct,
    ratio,
    passed: ratio >= PASSING_QUIZ_RATIO,
  };
}

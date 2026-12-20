export const LEVEL0_LESSON_KEYS = {
  ALPHABET: 'l0_alphabet',
  NUMBERS: 'l0_numbers',
  TENS: 'l0_tens',
} as const;

export type Level0LessonKey = (typeof LEVEL0_LESSON_KEYS)[keyof typeof LEVEL0_LESSON_KEYS];

export const PASSING_QUIZ_RATIO = 0.8; // 80% required to pass (e.g. 7 of 8 correct)

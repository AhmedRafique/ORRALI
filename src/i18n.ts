export type UiLanguage = 'en' | 'ar';
export type NumeralFormat = 'western' | 'eastern_arabic';

export interface TranslationParams {
  count?: number;
  name?: string;
  [key: string]: any;
}

export const ENGLISH_STRINGS: Record<string, string> = {
  app_name: 'ORRALI',
  tagline: 'Acoustic Fluency & Spoken Confidence',
  skip: 'Skip ›',
  continue: 'Continue ›',
  check: 'Check',
  welcome_title: 'Welcome to ORRALI',
  welcome_subtitle: 'Learn to speak French, German, or Spanish naturally through acoustic rhythm and studio audio.',
  choose_language: 'Choose your world',
  daily_goal: 'Daily Goal',
  daily_goal_hint: '{count, plural, one {# XP left to reach your goal} other {# XP left to reach your goal}}',
  streak_active: '{count, plural, one {# Day Streak} other {# Day Streak}}',
  streak_shield_protected: 'Protected by Streak Shield',
  lesson_complete: 'Lesson Complete!',
  accuracy: 'Accuracy',
  total_earned: 'Total Earned',
  practice_title: 'Practice Studios',
  practice_subtitle: 'Reinforce listening, speaking, grammar, and acoustic memory.',
  report_mistake: 'Report a mistake',
  parent_gate_title: 'Parent Access Gate',
  parent_gate_desc: 'Please solve this math problem to access parent settings:',
  kid_mode: 'Kid Mode',
  adult_pro_mode: 'Adult Pro Mode',
  standard_mode: 'Standard Mode',
  offline_notice: 'You are currently offline. Local lessons remain fully playable.',
  try_again: 'Try again',
  tab_learn: 'Learn',
  tab_practice: 'Practice',
  tab_progress: 'Progress',
  tab_profile: 'Profile',
  instruction_label: 'Instruction:',
  choose_target: 'Target Language:',
  level_0_header: 'LEVEL 0 · PHONICS, LETTERS & NUMBERS',
  level_0_1_title: 'Sounds & Letter Phonics (A–Z)',
  level_0_1_sub: 'Full A–Z alphabet, letter sounds, and stroke tracing',
  level_0_2_title: 'Numbers 0 to 20',
  level_0_2_sub: 'Pronunciation and counting',
  level_0_3_title: 'Tens, Hundreds & 1,000',
  level_0_3_sub: 'Counting milestones and everyday number scales',
  start_btn: 'START ›',
  practice_btn: 'PRACTICE ›',
  up_next: 'UP NEXT · RECOMMENDED',
  resume_lesson: 'RESUME LESSON · IN PROGRESS',
  all_completed: 'ALL COMPLETE · REPLAY ANY',
  word_of_day: 'WORD OF THE DAY',
  claimed: '✓ CLAIMED',
  claim_xp: 'Claim +5 XP',
  about_tagline: 'Beyond the familiar.',
  about_desc: 'A new world of possibilities. Discover · Connect · Grow.',
  settings_title: 'Settings & Preferences',
  dark_mode: 'Midnight Dark Mode',
  learning_mode: 'Learning Mode',
};

export const ARABIC_STRINGS: Record<string, string> = {
  app_name: 'أورالي',
  tagline: 'الطلاقة الصوتية والثقة في التحدث',
  skip: 'تخطي ›',
  continue: 'متابعة ›',
  check: 'تحقق',
  welcome_title: 'مرحبًا بك في أورالي',
  welcome_subtitle: 'تعلّم التحدث بالفرنسية أو الألمانية أو الإسبانية أو الإنجليزية بصوت طبيعي ونطق معتمد.',
  choose_language: 'اختر لغتك المستهدفة',
  daily_goal: 'الهدف اليومي',
  daily_goal_hint: '{count, plural, one {متبقي نقطة واحدة للهدف} other {متبقي # نقطة للهدف}}',
  streak_active: '{count, plural, one {يوم واحد متتالي} other {# أيام متتالية}}',
  streak_shield_protected: 'محمي بدرع الحفاظ على الحماس',
  lesson_complete: 'اكتمل الدرس بنجاح!',
  accuracy: 'الدقة',
  total_earned: 'مجموع النقاط',
  practice_title: 'استوديوهات التدريب',
  practice_subtitle: 'عزّز مهارات الاستماع، والتحدث، والجرامر، والذاكرة الصوتية.',
  report_mistake: 'الإبلاغ عن خطأ',
  parent_gate_title: 'بوابة ولي الأمر',
  parent_gate_desc: 'يرجى حل هذه المسألة الرياضية للوصول إلى إعدادات الوالدين:',
  kid_mode: 'وضع الأطفال',
  adult_pro_mode: 'وضع الكبار المتقدم',
  standard_mode: 'الوضع القياسي',
  offline_notice: 'أنت غير متصل بالإنترنت حاليًا. الدروس المحملة تعمل بالكامل بدون اتصال.',
  try_again: 'أعد المحاولة',
  tab_learn: 'تعلّم',
  tab_practice: 'تدرّب',
  tab_progress: 'تقدّم',
  tab_profile: 'الحساب',
  instruction_label: 'لغة الشرح:',
  choose_target: 'اللغة المستهدفة:',
  level_0_header: 'المستوى 0 · الحروف والأصوات والأرقام',
  level_0_1_title: 'أصوات الحروف والنطق (A–Z)',
  level_0_1_sub: 'الحروف الأبجدية، الأصوات والنطق وتتبع الخط',
  level_0_2_title: 'الأرقام من 0 إلى 20',
  level_0_2_sub: 'نطق الأرقام والعد بالصوت',
  level_0_3_title: 'العشرات والمئات والآلاف',
  level_0_3_sub: 'مضاعفات العشرة، الأسعار والعد المتقدم',
  start_btn: 'ابدأ ›',
  practice_btn: 'تدرّب ›',
  up_next: 'التالي · موصى به',
  resume_lesson: 'استئناف الدرس · قيد التقدم',
  all_completed: 'اكتمل الكل · أعد أي درس',
  word_of_day: 'كلمة اليوم',
  claimed: '✓ تم الاستلام',
  claim_xp: 'استلم +5 نقاط',
  about_tagline: 'أبعد من المألوف.',
  about_desc: 'عالم جديد من الإمكانات. استكشف · تواصل · انطلق.',
  settings_title: 'الإعدادات والتفضيلات',
  dark_mode: 'الوضع الليلي',
  learning_mode: 'وضع العرض التعليمي',
};

const EASTERN_ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

/**
 * Converts numbers between Western digits (1, 2, 3) and Eastern Arabic digits (١, ٢, ٣) (ORR-LOC-005)
 */
export function formatNumber(num: number | string, format: NumeralFormat = 'western'): string {
  const str = String(num);
  if (format === 'western') return str;

  return str.replace(/\d/g, (d) => EASTERN_ARABIC_DIGITS[parseInt(d, 10)]);
}

/**
 * Returns true if UI language requires Right-to-Left layout mirroring (ORR-LOC-001, ORR-ACC-009)
 */
export function isRtlLanguage(uiLang: UiLanguage): boolean {
  return uiLang === 'ar';
}

/**
 * Detects text script direction dynamically for mixed-script displays (ORR-ALP-017)
 */
export function getTextDirection(text: string): 'rtl' | 'ltr' {
  if (!text) return 'ltr';
  // Arabic Unicode range \u0600-\u06FF, \u0750-\u077F, \u08A0-\u08FF
  const hasArabic = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(text);
  return hasArabic ? 'rtl' : 'ltr';
}

/**
 * Evaluates ICU plural formatting and parameter interpolation (ORR-LOC-003)
 */
export function t(key: string, uiLang: UiLanguage = 'en', params?: TranslationParams): string {
  const table = uiLang === 'ar' ? ARABIC_STRINGS : ENGLISH_STRINGS;
  let template = table[key] ?? ENGLISH_STRINGS[key] ?? key;

  if (!params) return template;

  // ICU Plural regex: {count, plural, one {...} other {...}}
  const pluralMatch = template.match(/\{count,\s*plural,\s*one\s*\{([^}]+)\}\s*other\s*\{([^}]+)\}\}/);
  if (pluralMatch && params.count !== undefined) {
    const replacement = params.count === 1 ? pluralMatch[1] : pluralMatch[2];
    template = template.replace(pluralMatch[0], replacement);
  }

  // Replace # or {count} with actual count
  if (params.count !== undefined) {
    template = template.replace(/#/g, String(params.count)).replace(/\{count\}/g, String(params.count));
  }

  // Parameter interpolation e.g. {name}
  for (const [k, v] of Object.entries(params)) {
    template = template.replace(new RegExp(`\{${k}\}`, 'g'), String(v));
  }

  return template;
}

/**
 * Pseudo-localization generator for CI string expansion testing (ORR-LOC-002, ORR-LOC-008)
 * Transforms text with accented glyphs and pads length by +40% to expose clipping.
 */
export function pseudoLocalize(text: string): string {
  const map: Record<string, string> = {
    a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú',
    A: 'Á', E: 'É', I: 'Í', O: 'Ó', U: 'Ú',
    c: 'ç', C: 'Ç', n: 'ñ', N: 'Ñ',
  };

  const transformed = text
    .split('')
    .map((ch) => map[ch] ?? ch)
    .join('');

  // Pad by +40% length with boundary brackets
  const padLen = Math.ceil(text.length * 0.4);
  const pad = '~'.repeat(padLen);
  return `[${transformed} ${pad}]`;
}

/**
 * Validates 100% key parity between Arabic and English string tables (ORR-LOC-002)
 */
export function validateStringTableCompleteness(): { isComplete: boolean; missingKeys: string[] } {
  const enKeys = Object.keys(ENGLISH_STRINGS);
  const arKeys = new Set(Object.keys(ARABIC_STRINGS));

  const missingKeys = enKeys.filter((k) => !arKeys.has(k));
  return {
    isComplete: missingKeys.length === 0,
    missingKeys,
  };
}

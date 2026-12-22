import {
  applyRestorationAttempt as applyCentralRestorationAttempt,
  evaluateRestoration as evaluateCentralRestoration,
  hasCompleteMasteredEvidence as hasCentralCompleteMasteredEvidence,
  isProficientEvidence,
  localCalendarDayKey as centralLocalCalendarDayKey,
  MasteryEvidenceRecord,
  RestorationEvaluation,
  deduplicateEvidence,
  recordItemLapse,
  clearItemLapse,
  evaluateItemMasteryTransition as evaluateCentralMasteryTransition,
  EvaluateMasteryTransitionParams,
  MasteryTransitionResult,
  PedagogicalMasteryState,
} from '../mastery';

export {
  deduplicateEvidence,
  recordItemLapse,
  clearItemLapse,
  evaluateCentralMasteryTransition as evaluateItemMasteryTransition,
};

export type VerticalItem = {
  id: string;
  target: string;
  en: string;
  ar: string;
  pronunciation: string;
  explanationEn: string;
  explanationAr: string;
  visualRef: string;
};

export function getVisualBadge(visualRef: string): { icon: string; labelEn: string; labelAr: string } {
  switch (visualRef) {
    case 'greeting-door':
      return { icon: '☀️ 🚪', labelEn: 'Morning & Daytime Greeting', labelAr: 'تحية الصباح والنهار' };
    case 'evening-cafe':
      return { icon: '🌙 ☕', labelEn: 'Evening Gathering', labelAr: 'اللقاء المسائي' };
    case 'thanks-gift':
      return { icon: '🤝 🎁', labelEn: 'Showing Deep Gratitude', labelAr: 'التعبير عن الشكر والامتنان' };
    case 'polite-request':
      return { icon: '🥐 🙋', labelEn: 'Polite Request at Counter', labelAr: 'طلب مهذب عند الخدمة' };
    case 'farewell-door':
      return { icon: '👋 🚶', labelEn: 'Departing & Saying Farewell', labelAr: 'المغادرة وتوديع الآخرين' };
    case 'two-speakers':
      return { icon: '💬 👥', labelEn: 'Conversational Check-in', labelAr: 'تبادل السؤال والاطمئنان' };
    case 'cafe-scene':
      return { icon: '☕ 🥐', labelEn: 'Café Counter & Order', labelAr: 'منصة المقهى والطلب' };
    default:
      return { icon: '🇫🇷 📖', labelEn: 'French Cultural Scene', labelAr: 'مشهد ثقافي فرنسي' };
  }
}

export const FRENCH_UNIT1_ITEMS: VerticalItem[] = [
  {
    id: 'fr-vs-1',
    target: 'Bonjour',
    en: 'Hello',
    ar: 'مرحبًا',
    pronunciation: 'bohn-zhoor',
    explanationEn: 'A polite all-purpose greeting for meeting someone or entering a shop.',
    explanationAr: 'تحية مهذبة عامة عند مقابلة شخص أو دخول متجر.',
    visualRef: 'greeting-door',
  },
  {
    id: 'fr-vs-2',
    target: 'Bonsoir',
    en: 'Good evening',
    ar: 'مساء الخير',
    pronunciation: 'bohn-swahr',
    explanationEn: 'A polite greeting used in the late afternoon and evening when meeting someone. For parting, use «Au revoir» or «Bonne soirée».',
    explanationAr: 'تحية مهذبة تُستخدم في المساء عند لقاء شخص ما. وللوداع، تُستخدم «Au revoir» أو «Bonne soirée».',
    visualRef: 'evening-cafe',
  },
  {
    id: 'fr-vs-3',
    target: 'Merci beaucoup',
    en: 'Thank you very much',
    ar: 'شكرًا جزيلًا',
    pronunciation: 'mair-see boh-koo',
    explanationEn: 'A clear, polite way to show strong thanks.',
    explanationAr: 'عبارة مهذبة وواضحة للتعبير عن الشكر الكبير.',
    visualRef: 'thanks-gift',
  },
  {
    id: 'fr-vs-4',
    target: "S'il vous plaît",
    en: 'Please (formal)',
    ar: 'من فضلك (رسمي)',
    pronunciation: 'seel voo pleh',
    explanationEn: 'Use vous in polite requests to strangers or staff.',
    explanationAr: 'تستخدم «vous» في الطلبات المهذبة مع الغرباء أو الموظفين.',
    visualRef: 'polite-request',
  },
  {
    id: 'fr-vs-5',
    target: 'Au revoir',
    en: 'Goodbye',
    ar: 'إلى اللقاء',
    pronunciation: 'oh ruh-vwahr',
    explanationEn: 'A standard farewell for everyday situations.',
    explanationAr: 'عبارة وداع معيارية للحياة اليومية.',
    visualRef: 'farewell-door',
  },
  {
    id: 'fr-vs-6',
    target: 'Comment ça va ?',
    en: 'How are you?',
    ar: 'كيف حالك؟',
    pronunciation: 'koh-mahn sah vah',
    explanationEn: 'A friendly everyday question; a simple reply can be «Ça va bien, merci».',
    explanationAr: 'سؤال ودّي يومي؛ يمكن الرد ببساطة «Ça va bien, merci».',
    visualRef: 'two-speakers',
  },
];

export const FRENCH_UNIT1_CAFE_VOCABULARY = {
  id: 'fr-vs-cafe',
  target: 'Un café',
  en: 'A coffee',
  ar: 'قهوة',
  pronunciation: 'uhn kah-fay',
  explanationEn: 'The core item ordered at a French café counter; combine with «S’il vous plaît» for a complete, polite request.',
  explanationAr: 'الصنف الأساسي الذي يُطلب عند منصة المقهى الفرنسي؛ ادمجه مع «S’il vous plaît» لطلب مهذب وكامل.',
  visualRef: 'cafe-scene',
} as const;

export const FRENCH_UNIT1_NOTICING = [
  {
    id: 'bonjour-bonsoir',
    en: 'Bonjour is the safe daytime greeting; Bonsoir is used in the evening when meeting people.',
    ar: 'تُعد Bonjour التحية الآمنة نهارًا؛ بينما تُستخدم Bonsoir مساءً عند لقاء الأشخاص.',
  },
  {
    id: 'formal-you',
    en: '«S’il vous plaît» uses polite «vous» for respectful communication with strangers and staff. «S’il te plaît» is for friends and family.',
    ar: 'تستخدم «S’il vous plaît» ضمير الاحترام «vous» للتواصل المهذب مع الغرباء والموظفين، بينما تستخدم «S’il te plaît» مع الأصدقاء والعائلة.',
  },
  {
    id: 'conversation',
    en: 'A greeting and a follow-up question can start a natural, friendly conversation.',
    ar: 'يمكن للتحية والسؤال اللاحق أن يطلقا محادثة ودية وطبيعية.',
  },
] as const;

export const FRENCH_UNIT1_DIALOGUE = [
  { speaker: 'A', fr: 'Bonjour !', en: 'Hello!', ar: 'مرحبًا!' },
  { speaker: 'B', fr: 'Bonjour !', en: 'Hello!', ar: 'مرحبًا!' },
  { speaker: 'A', fr: 'Comment ça va ?', en: 'How are you?', ar: 'كيف حالك؟' },
  { speaker: 'B', fr: 'Ça va bien, merci.', en: 'I’m well, thank you.', ar: 'أنا بخير، شكرًا.' },
] as const;

export type ScenarioStep = {
  id: string;
  targetItemId: string;
  objectiveIds: string[];
  targetItem: VerticalItem;
  speaker: string;
  contextEn: string;
  contextAr: string;
  speechFr: string;
  speechEn: string;
  speechAr: string;
  promptEn: string;
  promptAr: string;
  correctResponse: string;
  distractors: string[];
  explanationEn: string;
  explanationAr: string;
};

export const FRENCH_UNIT1_SCENARIO_STEPS: ScenarioStep[] = [
  {
    id: 'cafe-step-1',
    targetItemId: 'fr-vs-1',
    objectiveIds: ['item:fr-vs-1', 'skill:reading', 'level:A1', 'unit:fr-beginner-unit1'],
    targetItem: FRENCH_UNIT1_ITEMS[0],
    speaker: 'Serveur',
    contextEn: 'You enter a Parisian café in the afternoon. The server welcomes you.',
    contextAr: 'تدخل مقهى باريسي في فترة بعد الظهر. يُرحّب بك النادل.',
    speechFr: 'Bonjour ! Bienvenue. Vous désirez quelque chose ?',
    speechEn: 'Hello! Welcome. Would you like something?',
    speechAr: 'مرحبًا! أهلاً بك. هل ترغب في شيء ما؟',
    promptEn: 'How do you greet the server politely upon entering?',
    promptAr: 'كيف ترد التحية على النادل بأدب عند الدخول؟',
    correctResponse: 'Bonjour !',
    distractors: ['Bonsoir !', 'Au revoir !', 'Merci beaucoup !'],
    explanationEn: '«Bonjour !» is the natural, polite daytime greeting when entering any café or shop.',
    explanationAr: '«Bonjour !» هي التحية النهارية الطبيعية والمهذبة عند دخول أي مقهى أو متجر.',
  },
  {
    id: 'cafe-step-2',
    targetItemId: 'fr-vs-4',
    objectiveIds: ['item:fr-vs-4', 'item:fr-vs-cafe', 'skill:reading', 'level:A1', 'unit:fr-beginner-unit1'],
    targetItem: FRENCH_UNIT1_ITEMS[3],
    speaker: 'Serveur',
    contextEn: 'The server asks for your order. Order a coffee with French courtesy.',
    contextAr: 'يسأل النادل عما ترغب في تناوله. اطلب قهوتك بأسلوب اللياقة الفرنسي.',
    speechFr: 'Bonjour ! Que désirez-vous prendre ?',
    speechEn: 'Hello! What would you like to have?',
    speechAr: 'مرحبًا! ماذا ترغب في تناوله؟',
    promptEn: 'Make a complete, polite coffee request:',
    promptAr: 'قدّم طلبًا كاملًا ومهذبًا للقهوة:',
    correctResponse: "Un café, s'il vous plaît.",
    distractors: ["S'il vous plaît.", 'Au revoir !', 'Comment ça va ?'],
    explanationEn: 'A complete response names the item and ends with formal courtesy: «Un café, s’il vous plaît.»',
    explanationAr: 'يرد الطلب الكامل بتسمية الصنف مع اللياقة الرسمية: «Un café, s’il vous plaît.»',
  },
  {
    id: 'cafe-step-3',
    targetItemId: 'fr-vs-5',
    objectiveIds: ['item:fr-vs-5', 'item:fr-vs-3', 'skill:reading', 'level:A1', 'unit:fr-beginner-unit1'],
    targetItem: FRENCH_UNIT1_ITEMS[4],
    speaker: 'Serveur',
    contextEn: 'Your coffee arrives and the server checks on you. Decline further items politely and say goodbye.',
    contextAr: 'تصل قهوتك ويسألك النادل إن كنت بحاجة لشيء آخر. اعتذر بلباقة وودّعه قبل المغادرة.',
    speechFr: 'Voilà votre café. Vous désirez autre chose ? — Bonne journée !',
    speechEn: 'Here is your coffee. Anything else? — Have a good day!',
    speechAr: 'تفضل قهوتك. هل ترغب في شيء آخر؟ — أتمنى لك يوماً طيباً!',
    promptEn: 'Decline further items politely and say farewell:',
    promptAr: 'اعتذر بلباقة وودّع النادل قبل المغادرة:',
    correctResponse: 'Non, merci. Au revoir !',
    distractors: ['Bonjour !', "S'il vous plaît !", 'Comment ça va ?'],
    explanationEn: '«Non, merci. Au revoir !» politely declines further service and delivers the proper parting farewell.',
    explanationAr: '«Non, merci. Au revoir !» تعتذر بلباقة عن طلبات أخرى وتقدم الوداع اللائق عند الخروج.',
  },
];

export const FRENCH_UNIT1_SCENARIO = {
  en: 'You enter a café. Greet the server, ask politely for help, and say goodbye.',
  ar: 'تدخل مقهى. حيي الموظف، اطلب المساعدة بأدب، ثم قل وداعًا.',
  prompts: [
    { fr: 'Bonjour !', en: 'Greet the server upon arrival.', ar: 'حيّ الموظف عند الدخول.' },
    { fr: "Un café, s'il vous plaît.", en: 'Make a complete polite request.', ar: 'قدّم طلبًا كاملًا ومهذبًا.' },
    { fr: 'Merci beaucoup.', en: 'Show sincere gratitude when served.', ar: 'عبّر عن شكرك الصادق عند التقديم.' },
    { fr: 'Non, merci. Au revoir !', en: 'Decline further items and leave politely.', ar: 'اعتذر بلباقة وودّع بأدب عند المغادرة.' },
  ],
} as const;

export type VerticalExerciseKind =
  | 'listening'
  | 'reading'
  | 'writing'
  | 'matching'
  | 'scramble'
  | 'scenario'
  | 'review';

export function toCompanionExerciseKind(kind: VerticalExerciseKind): 'listen' | 'choice' | 'type' | 'scramble' {
  if (kind === 'listening') return 'listen';
  if (kind === 'scramble') return 'scramble';
  if (kind === 'reading' || kind === 'matching' || kind === 'scenario' || kind === 'review') return 'choice';
  return 'type';
}

export function tokenizeFrenchPhrase(target: string): string[] {
  return target
    .trim()
    .split(/\s+/)
    .map((word) => word.replace(/^[.,!?;:]+|[.,!?;:]+$/g, ''))
    .filter((word) => word.length > 0);
}

export type VerticalExercise = {
  kind: VerticalExerciseKind;
  item: VerticalItem;
  tokens?: string[];
  scenarioStep?: ScenarioStep;
};

export function buildFrenchUnit1Exercises(items: VerticalItem[] = FRENCH_UNIT1_ITEMS): VerticalExercise[] {
  return [
    ...items.slice(0, 3).map((item) => ({ kind: 'listening' as const, item })),
    ...items.slice(1, 4).map((item) => ({ kind: 'reading' as const, item })),
    ...items.slice(2, 5).map((item) => ({ kind: 'writing' as const, item })),
    ...items.slice(0, 2).map((item) => ({ kind: 'matching' as const, item })),
    ...items.slice(3, 5).map((item) => {
      const cleanTokens = tokenizeFrenchPhrase(item.target);
      const shuffled = cleanTokens.length > 1 ? [...cleanTokens].reverse() : cleanTokens;
      return {
        kind: 'scramble' as const,
        item,
        tokens: shuffled,
      };
    }),
    ...FRENCH_UNIT1_SCENARIO_STEPS.map((step) => ({
      kind: 'scenario' as const,
      item: step.targetItem,
      scenarioStep: step,
    })),
    ...items.slice(4, 6).map((item) => ({ kind: 'review' as const, item })),
  ];
}

export function verticalExerciseProgress(index: number, total: number, includesFeedback = false): number {
  if (total <= 0) return 0;
  return Math.max(0, Math.min(1, (index + (includesFeedback ? 1 : 0)) / total));
}

export type ProficientEvidence = {
  itemId: string;
  correct: number;
  incorrect: number;
  modality: string;
  at: number;
};

export function isProficient(evidence: ProficientEvidence[], itemId: string): boolean {
  return isProficientEvidence(evidence, itemId);
}

export type MasteryEvidence = MasteryEvidenceRecord;

export function hasCompleteMasteredEvidence(
  evidence: MasteryEvidence[],
  itemId: string,
  introducedAt: number | null,
  lapseFlags: number,
  evidenceEpoch?: number,
): boolean {
  return hasCentralCompleteMasteredEvidence(evidence as MasteryEvidenceRecord[], itemId, introducedAt, lapseFlags, evidenceEpoch);
}

export function evaluateRestoration(
  evidence: MasteryEvidence[],
  itemId: string,
  introducedAt: number | null,
  evidenceEpoch: number,
  previousPeak: 'proficient' | 'mastered',
): RestorationEvaluation {
  return evaluateCentralRestoration(evidence as MasteryEvidenceRecord[], itemId, introducedAt, evidenceEpoch, previousPeak);
}

export function applyRestorationAttempt(
  currentSuccessCount: number,
  attemptValidity: MasteryEvidence['validity'],
): number {
  return applyCentralRestorationAttempt(currentSuccessCount, attemptValidity);
}

export function createSessionId(scope: string, now = Date.now(), nonce = `${Math.random()}`): string {
  return `${scope}:${now}:${nonce.replace(/\./g, '')}`;
}

export function migrateLegacyVerticalSlice(raw: unknown): unknown {
  if (!raw || typeof raw !== 'object') return raw;
  const progress = raw as Record<string, any>;
  if (progress.verticalSliceFrenchUnit1?.revision === 1) return progress.verticalSliceFrenchUnit1;
  return undefined;
}

export function resolveVerticalSliceSession(saved: {
  sessionId: string;
  phase: string;
  sessionStatus?: 'active' | 'completed' | 'terminated';
} | undefined, now = Date.now(), nonce = `${Math.random()}`): { sessionId: string; isRestored: boolean } {
  if (saved && (saved.sessionStatus ?? 'active') === 'active' && saved.phase !== 'complete') {
    return { sessionId: saved.sessionId, isRestored: true };
  }
  return { sessionId: createSessionId('fr-beginner-unit1', now, nonce), isRestored: false };
}

export function resolveIntroducedAt(
  saved: Record<string, number | null> | undefined,
  itemIds: string[],
  now = Date.now(),
  legacyRecord = false,
): Record<string, number | null> {
  if (saved) {
    return Object.fromEntries(itemIds.map((itemId) => [itemId, saved[itemId] ?? null]));
  }
  if (legacyRecord) {
    return Object.fromEntries(itemIds.map((itemId) => [itemId, null]));
  }
  return Object.fromEntries(itemIds.map((itemId) => [itemId, null]));
}

export function introduceItemsAtModel(
  current: Record<string, number | null>,
  itemIds: string[],
  now = Date.now(),
): Record<string, number | null> {
  return Object.fromEntries(itemIds.map((itemId) => [itemId, current[itemId] ?? now]));
}

export function normalizeRecoveredExerciseIndex(index: number | undefined, exerciseCount: number): number {
  if (!Number.isFinite(index) || index === undefined) return 0;
  return Math.max(0, Math.min(exerciseCount - 1, Math.floor(index)));
}

export function recoverPhase(savedPhase: string | undefined): 'intro' | 'model' | 'retrieval' | 'feedback' | 'complete' {
  if (savedPhase === 'intro' || savedPhase === 'model' || savedPhase === 'retrieval' || savedPhase === 'feedback' || savedPhase === 'complete') {
    return savedPhase;
  }
  return 'intro';
}

export function restoreVerticalSliceState(saved: {
  phase?: string;
  sessionStatus?: 'active' | 'completed' | 'terminated';
  exerciseIndex?: number;
  feedback?: { ok: boolean; expected: string } | null;
} | undefined, exerciseCount: number): {
  phase: 'intro' | 'model' | 'retrieval' | 'feedback' | 'complete';
  exerciseIndex: number;
  feedback: { ok: boolean; expected: string } | null;
} {
  if (!saved || (saved.sessionStatus ?? 'active') !== 'active' || saved.phase === 'complete') {
    return { phase: 'intro', exerciseIndex: 0, feedback: null };
  }
  const phase = recoverPhase(saved.phase);
  return {
    phase,
    exerciseIndex: normalizeRecoveredExerciseIndex(saved.exerciseIndex, exerciseCount),
    feedback: phase === 'feedback' ? saved.feedback ?? null : null,
  };
}

export function localCalendarDayKey(timestamp: number, utcOffsetMinutes = -new Date(timestamp).getTimezoneOffset()): string {
  return centralLocalCalendarDayKey(timestamp, utcOffsetMinutes);
}

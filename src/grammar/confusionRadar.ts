import { LangCode } from '../types';

export interface ContrastivePair {
  id: string;
  lang: LangCode;
  termA: string;
  termB: string;
  ruleTitle: string;
  explanation: string;
  exampleA: { text: string; en: string };
  exampleB: { text: string; en: string };
  commonTriggerWords: string[];
}

export const CONTRASTIVE_PAIRS: Record<string, ContrastivePair> = {
  // French Pairs
  'fr_savoir_connaitre': {
    id: 'fr_savoir_connaitre',
    lang: 'fr',
    termA: 'savoir',
    termB: 'connaître',
    ruleTitle: 'Savoir (Facts/Skills) vs. Connaître (Familiarity with People/Places)',
    explanation:
      'Use savoir for facts, how-to skills, and subordinate clauses (que, où, quand). Use connaître for people, cities, books, and nouns you are familiar with.',
    exampleA: { text: 'Je sais parler français.', en: 'I know how to speak French (skill).' },
    exampleB: { text: 'Je connais bien Paris.', en: 'I know Paris well (familiar place).' },
    commonTriggerWords: ['sais', 'sait', 'savons', 'savez', 'connais', 'connait', 'connaissons'],
  },
  'fr_amener_apporter': {
    id: 'fr_amener_apporter',
    lang: 'fr',
    termA: 'amener',
    termB: 'apporter',
    ruleTitle: 'Amener (Living Beings) vs. Apporter (Inanimate Objects)',
    explanation:
      'Amener is used for beings that can move themselves (friends, pets, children). Apporter is used for things you carry in your hands (coffee, gifts, umbrellas).',
    exampleA: { text: 'J’amène mon ami à la fête.', en: 'I bring my friend to the party.' },
    exampleB: { text: 'J’apporte une bouteille de vin.', en: 'I bring a bottle of wine.' },
    commonTriggerWords: ['amène', 'amènes', 'apporte', 'apportes'],
  },

  // German Pairs
  'de_kennen_wissen': {
    id: 'de_kennen_wissen',
    lang: 'de',
    termA: 'kennen',
    termB: 'wissen',
    ruleTitle: 'Kennen (Familiarity) vs. Wissen (Factual Information)',
    explanation:
      'Kennen takes a direct noun object (a person, song, city). Wissen takes factual information, question words (wann, wer, wo), or dass clauses.',
    exampleA: { text: 'Ich kenne diesen Musiker.', en: 'I know this musician (familiar).' },
    exampleB: { text: 'Ich weiß, wo der Bahnhof ist.', en: 'I know where the train station is (fact).' },
    commonTriggerWords: ['kenne', 'kennst', 'kennt', 'weiß', 'weißt', 'wissen'],
  },
  'de_stellen_legen': {
    id: 'de_stellen_legen',
    lang: 'de',
    termA: 'stellen',
    termB: 'legen',
    ruleTitle: 'Stellen (Upright Placement) vs. Legen (Horizontal Flat Placement)',
    explanation:
      'Stellen puts an object standing upright (bottles, glasses, vases). Legen places an object lying flat (books, carpets, pens). Both take Akkusativ for direction!',
    exampleA: { text: 'Ich stelle die Flasche auf den Tisch.', en: 'I place the bottle (upright) on the table.' },
    exampleB: { text: 'Ich lege das Buch auf das Bett.', en: 'I lay the book (flat) on the bed.' },
    commonTriggerWords: ['stelle', 'stellst', 'stellt', 'lege', 'legst', 'legt'],
  },

  // Spanish Pairs
  'es_ser_estar': {
    id: 'es_ser_estar',
    lang: 'es',
    termA: 'ser',
    termB: 'estar',
    ruleTitle: 'Ser (Identity/Essence) vs. Estar (State/Location)',
    explanation:
      'Ser defines identity, nationality, profession, origin, and inherent qualities. Estar defines physical location, temporary mood, and ongoing progressive actions (estar + gerund).',
    exampleA: { text: 'Soy profesor y soy de Madrid.', en: 'I am a teacher and I am from Madrid (identity).' },
    exampleB: { text: 'Estoy en casa y estoy cansado.', en: 'I am at home and I am tired (location & state).' },
    commonTriggerWords: ['soy', 'eres', 'es', 'somos', 'estoy', 'estás', 'está', 'estamos'],
  },
  'es_por_para': {
    id: 'es_por_para',
    lang: 'es',
    termA: 'por',
    termB: 'para',
    ruleTitle: 'Por (Cause, Means, Duration) vs. Para (Purpose, Recipient, Deadline)',
    explanation:
      'Por points backward to the cause ("because of", "by means of", "in exchange for"). Para points forward to the destination, recipient ("for you"), or future deadline ("para mañana").',
    exampleA: { text: 'Gracias por tu ayuda.', en: 'Thank you for your help (cause).' },
    exampleB: { text: 'Este regalo es para ti.', en: 'This gift is for you (recipient).' },
    commonTriggerWords: ['por', 'para'],
  },
};

/**
 * Diagnoses whether a mistake or phrase involves a known contrastive confusion.
 */
export function diagnoseConfusion(
  text: string,
  lang: LangCode,
): ContrastivePair | null {
  const normalized = text.toLowerCase().trim();
  const pairs = Object.values(CONTRASTIVE_PAIRS).filter((p) => p.lang === lang);

  for (const pair of pairs) {
    for (const trigger of pair.commonTriggerWords) {
      const regex = new RegExp(`\\b${trigger}\\b`, 'i');
      if (regex.test(normalized)) {
        return pair;
      }
    }
  }

  return null;
}

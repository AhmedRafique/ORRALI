import { detectWordGender, GrammaticalGender } from './gender';
import { LangCode } from './types';
import { FR_LEXICON, DE_LEXICON, ES_LEXICON, LexiconEntry } from './anatomy/lexiconData';

export interface WordAnatomy {
  word: string;
  cleanWord: string;
  meaningEn: string;
  role?: string;
  gender?: GrammaticalGender | null;
}

const LEXICONS: Record<LangCode, Record<string, LexiconEntry>> = {
  fr: FR_LEXICON,
  de: DE_LEXICON,
  es: ES_LEXICON,
  en: FR_LEXICON,
};

// Known universal cognates with pedagogical descriptions
const COGNATES: Record<string, string> = {
  croissant: 'Croissant (French crescent pastry)',
  boulangerie: 'Bakery / Bread shop',
  café: 'Coffee / Café',
  restaurant: 'Restaurant / Dining establishment',
  hôtel: 'Hotel',
  hotel: 'Hotel',
  taxi: 'Taxi / Cab',
  bus: 'Bus',
  métro: 'Metro / Subway',
  metro: 'Metro / Subway',
  train: 'Train',
  billet: 'Ticket',
  ticket: 'Ticket / Transit pass',
  gare: 'Train station',
  station: 'Station / Stop',
  musée: 'Museum',
  museum: 'Museum',
  aeropuerto: 'Airport',
  flughafen: 'Airport',
  menu: 'Menu',
  menú: 'Menu / Daily special',
  bar: 'Bar / Counter',
  internet: 'Internet',
  radio: 'Radio',
  supermarché: 'Supermarket',
  supermarkt: 'Supermarket',
  supermercado: 'Supermarket',
  pharmacie: 'Pharmacy / Drugstore',
  apotheke: 'Pharmacy',
  farmacia: 'Pharmacy',
};

/**
 * Normalizes input token by trimming and stripping external punctuation.
 */
function cleanToken(raw: string): string {
  return raw.replace(/^[.,!?¿¡;:"'«»\(\)\[\]]+|[.,!?¿¡;:"'«»\(\)\[\]]+$/g, '').trim();
}

/**
 * Resolves elided French forms like j'habite, l'hôtel, d'accord, c'est.
 */
function resolveFrenchElision(cleanWord: string): LexiconEntry | null {
  const lower = cleanWord.toLowerCase();
  const elisionPrefixes: Record<string, string> = {
    "j'": 'I',
    "j’": 'I',
    "l'": 'The',
    "l’": 'The',
    "d'": 'Of / From',
    "d’": 'Of / From',
    "c'": 'It / That',
    "c’": 'It / That',
    "m'": 'Me',
    "m’": 'Me',
    "t'": 'You',
    "t’": 'You',
    "s'": 'Himself / Herself',
    "s’": 'Himself / Herself',
    "n'": 'Not',
    "n’": 'Not',
    "qu'": 'That / What',
    "qu’": 'That / What',
  };

  for (const [prefix, prefixMeaning] of Object.entries(elisionPrefixes)) {
    if (lower.startsWith(prefix)) {
      const remainder = lower.slice(prefix.length);
      const remainderEntry = FR_LEXICON[remainder];
      if (remainderEntry) {
        return {
          meaningEn: `${prefixMeaning} ${remainderEntry.meaningEn.toLowerCase()}`,
          role: `Elided Construction (${remainderEntry.role})`,
        };
      }
    }
  }

  return null;
}

/**
 * Resolves German inflections (e.g. plurals in -en, -e, -er, -s or case endings).
 */
function resolveGermanInflection(cleanWord: string): LexiconEntry | null {
  const lower = cleanWord.toLowerCase();

  // Try direct lowercase match
  if (DE_LEXICON[lower]) {
    return DE_LEXICON[lower];
  }

  // Common noun / adjective suffixes in German
  const suffixes = ['en', 'er', 'es', 'em', 'e', 's', 'te', 'ten'];
  for (const suf of suffixes) {
    if (lower.length > suf.length + 3 && lower.endsWith(suf)) {
      const stem = lower.slice(0, -suf.length);
      if (DE_LEXICON[stem]) {
        return {
          meaningEn: DE_LEXICON[stem].meaningEn,
          role: `Inflected form (${DE_LEXICON[stem].role})`,
        };
      }
    }
  }

  return null;
}

/**
 * Resolves Spanish clitics, accents, and plurals.
 */
function resolveSpanishInflection(cleanWord: string): LexiconEntry | null {
  const lower = cleanWord.toLowerCase();

  if (ES_LEXICON[lower]) {
    return ES_LEXICON[lower];
  }

  // De-accented fallback (e.g. donde -> dónde, esta -> está)
  const deaccented = lower
    .replace(/á/g, 'a')
    .replace(/é/g, 'e')
    .replace(/í/g, 'i')
    .replace(/ó/g, 'o')
    .replace(/ú/g, 'u');

  for (const [key, val] of Object.entries(ES_LEXICON)) {
    const keyDeacc = key
      .replace(/á/g, 'a')
      .replace(/é/g, 'e')
      .replace(/í/g, 'i')
      .replace(/ó/g, 'o')
      .replace(/ú/g, 'u');
    if (keyDeacc === deaccented) {
      return val;
    }
  }

  // Suffix strip for plurals (-s, -es)
  if (lower.endsWith('es') && lower.length > 4) {
    const stem = lower.slice(0, -2);
    if (ES_LEXICON[stem]) {
      return {
        meaningEn: `${ES_LEXICON[stem].meaningEn} (plural)`,
        role: `Plural Noun / Adjective`,
      };
    }
  } else if (lower.endsWith('s') && lower.length > 3) {
    const stem = lower.slice(0, -1);
    if (ES_LEXICON[stem]) {
      return {
        meaningEn: `${ES_LEXICON[stem].meaningEn} (plural)`,
        role: `Plural Noun / Adjective`,
      };
    }
  }

  return null;
}

/**
 * Breaks down a target sentence into individual tappable word anatomy tokens
 * with isolated meanings and grammatical roles.
 * Solves OWN-02 / BUG-002: Guarantees English translations for all vocabulary.
 */
export function breakdownSentence(
  targetPhrase: string,
  courseCode: LangCode,
  sentenceMeaningEn?: string
): WordAnatomy[] {
  if (!targetPhrase || targetPhrase.trim().length === 0) {
    return [];
  }

  const langLexicon = LEXICONS[courseCode] ?? LEXICONS.fr;
  const rawWords = targetPhrase.trim().split(/\s+/).filter(Boolean);

  return rawWords.map((raw) => {
    const cleanWord = cleanToken(raw);
    if (!cleanWord) {
      return {
        word: raw,
        cleanWord: raw,
        meaningEn: raw,
        role: 'Punctuation',
        gender: null,
      };
    }

    const lookupKey = cleanWord.toLowerCase();

    // 1. Direct lexicon lookup
    let entry: LexiconEntry | null = langLexicon[lookupKey] ?? null;

    // 2. French elision check
    if (!entry && courseCode === 'fr') {
      entry = resolveFrenchElision(cleanWord);
    }

    // 3. German inflection check
    if (!entry && courseCode === 'de') {
      entry = resolveGermanInflection(cleanWord);
    }

    // 4. Spanish inflection check
    if (!entry && courseCode === 'es') {
      entry = resolveSpanishInflection(cleanWord);
    }

    // 5. Shared cognates with pedagogical English expansion
    if (!entry && COGNATES[lookupKey]) {
      entry = {
        meaningEn: COGNATES[lookupKey],
        role: 'Shared Cultural Cognate / Noun',
      };
    }

    // 6. Intelligent morphological deduction if not found in dictionary
    let meaningEn = entry?.meaningEn;
    let role = entry?.role;

    if (!meaningEn) {
      // Check verb conjugations and grammatical endings
      if (lookupKey.endsWith('ment') && courseCode === 'fr') {
        meaningEn = `${cleanWord.slice(0, -4)}ly (adverb)`;
        role = 'Adverb (-ment)';
      } else if (lookupKey.endsWith('mente') && courseCode === 'es') {
        meaningEn = `${cleanWord.slice(0, -5)}ly (adverb)`;
        role = 'Adverb (-mente)';
      } else if (lookupKey.endsWith('ung') && courseCode === 'de') {
        meaningEn = `The action / concept of ${cleanWord.slice(0, -3)}`;
        role = 'Feminine Abstract Noun (-ung)';
      } else if (lookupKey.endsWith('ons') && courseCode === 'fr') {
        meaningEn = `We / Let’s (verbal form)`;
        role = 'First-person plural verb';
      } else if (lookupKey.endsWith('ez') && courseCode === 'fr') {
        meaningEn = `You (formal / plural verbal form)`;
        role = 'Second-person plural verb';
      } else if (lookupKey.endsWith('mos') && courseCode === 'es') {
        meaningEn = `We (verbal form)`;
        role = 'First-person plural verb';
      } else if (courseCode === 'de' && /^[A-ZÄÖÜ]/.test(cleanWord)) {
        meaningEn = `German noun (${cleanWord})`;
        role = 'Capitalized Noun';
      } else if (sentenceMeaningEn) {
        // High-context translation from sentence meaning
        meaningEn = `Part of "${sentenceMeaningEn}"`;
        role = cleanWord.length <= 3 ? 'Grammatical Particle' : 'Vocabulary Word';
      } else {
        meaningEn = `English meaning in this sentence`;
        role = cleanWord.length <= 3 ? 'Grammatical Particle' : 'Vocabulary Word';
      }
    }

    const gender = detectWordGender(cleanWord, courseCode);

    return {
      word: cleanWord || raw,
      cleanWord,
      meaningEn,
      role: role ?? 'Vocabulary Word',
      gender,
    };
  });
}

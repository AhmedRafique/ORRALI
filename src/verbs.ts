import { LangCode } from './types';
import { norm } from './exercises';

export type VerbTense = 'present' | 'past';

export interface VerbDef {
  infinitive: string;
  en: string;
  conjugations: Record<VerbTense, Record<string, string>>;
}

export interface VerbChallenge {
  infinitive: string;
  en: string;
  pronoun: string;
  tense: VerbTense;
  answer: string;
}

export const VERB_DB: Record<LangCode, VerbDef[]> = {
  fr: [
    {
      infinitive: 'être',
      en: 'to be',
      conjugations: {
        present: {
          'Je': 'suis',
          'Tu': 'es',
          'Il/Elle': 'est',
          'Nous': 'sommes',
          'Vous': 'êtes',
          'Ils/Elles': 'sont',
        },
        past: {
          "J'": 'ai été',
          'Tu': 'as été',
          'Il/Elle': 'a été',
          'Nous': 'avons été',
          'Vous': 'avez été',
          'Ils/Elles': 'ont été',
        },
      },
    },
    {
      infinitive: 'avoir',
      en: 'to have',
      conjugations: {
        present: {
          "J'": 'ai',
          'Tu': 'as',
          'Il/Elle': 'a',
          'Nous': 'avons',
          'Vous': 'avez',
          'Ils/Elles': 'ont',
        },
        past: {
          "J'": 'ai eu',
          'Tu': 'as eu',
          'Il/Elle': 'a eu',
          'Nous': 'avons eu',
          'Vous': 'avez eu',
          'Ils/Elles': 'ont eu',
        },
      },
    },
    {
      infinitive: 'aller',
      en: 'to go',
      conjugations: {
        present: {
          'Je': 'vais',
          'Tu': 'vas',
          'Il/Elle': 'va',
          'Nous': 'allons',
          'Vous': 'allez',
          'Ils/Elles': 'vont',
        },
        past: {
          'Je': 'suis allé',
          'Tu': 'es allé',
          'Il/Elle': 'est allé',
          'Nous': 'sommes allés',
          'Vous': 'êtes allés',
          'Ils/Elles': 'sont allés',
        },
      },
    },
    {
      infinitive: 'faire',
      en: 'to do / to make',
      conjugations: {
        present: {
          'Je': 'fais',
          'Tu': 'fais',
          'Il/Elle': 'fait',
          'Nous': 'faisons',
          'Vous': 'faites',
          'Ils/Elles': 'font',
        },
        past: {
          "J'": 'ai fait',
          'Tu': 'as fait',
          'Il/Elle': 'a fait',
          'Nous': 'avons fait',
          'Vous': 'avez fait',
          'Ils/Elles': 'ont fait',
        },
      },
    },
    {
      infinitive: 'pouvoir',
      en: 'can / to be able to',
      conjugations: {
        present: {
          'Je': 'peux',
          'Tu': 'peux',
          'Il/Elle': 'peut',
          'Nous': 'pouvons',
          'Vous': 'pouvez',
          'Ils/Elles': 'peuvent',
        },
        past: {
          "J'": 'ai pu',
          'Tu': 'as pu',
          'Il/Elle': 'a pu',
          'Nous': 'avons pu',
          'Vous': 'avez pu',
          'Ils/Elles': 'ont pu',
        },
      },
    },
    {
      infinitive: 'vouloir',
      en: 'to want',
      conjugations: {
        present: {
          'Je': 'veux',
          'Tu': 'veux',
          'Il/Elle': 'veut',
          'Nous': 'voulons',
          'Vous': 'voulez',
          'Ils/Elles': 'veulent',
        },
        past: {
          "J'": 'ai voulu',
          'Tu': 'as voulu',
          'Il/Elle': 'a voulu',
          'Nous': 'avons voulu',
          'Vous': 'avez voulu',
          'Ils/Elles': 'ont voulu',
        },
      },
    },
    {
      infinitive: 'prendre',
      en: 'to take',
      conjugations: {
        present: {
          'Je': 'prends',
          'Tu': 'prends',
          'Il/Elle': 'prend',
          'Nous': 'prenons',
          'Vous': 'prenez',
          'Ils/Elles': 'prennent',
        },
        past: {
          "J'": 'ai pris',
          'Tu': 'as pris',
          'Il/Elle': 'a pris',
          'Nous': 'avons pris',
          'Vous': 'avez pris',
          'Ils/Elles': 'ont pris',
        },
      },
    },
    {
      infinitive: 'parler',
      en: 'to speak',
      conjugations: {
        present: {
          'Je': 'parle',
          'Tu': 'parles',
          'Il/Elle': 'parle',
          'Nous': 'parlons',
          'Vous': 'parlez',
          'Ils/Elles': 'parlent',
        },
        past: {
          "J'": 'ai parlé',
          'Tu': 'as parlé',
          'Il/Elle': 'a parlé',
          'Nous': 'avons parlé',
          'Vous': 'avez parlé',
          'Ils/Elles': 'ont parlé',
        },
      },
    },
  ],
  de: [
    {
      infinitive: 'sein',
      en: 'to be',
      conjugations: {
        present: {
          'ich': 'bin',
          'du': 'bist',
          'er/sie/es': 'ist',
          'wir': 'sind',
          'ihr': 'seid',
          'sie/Sie': 'sind',
        },
        past: {
          'ich': 'war',
          'du': 'warst',
          'er/sie/es': 'war',
          'wir': 'waren',
          'ihr': 'wart',
          'sie/Sie': 'waren',
        },
      },
    },
    {
      infinitive: 'haben',
      en: 'to have',
      conjugations: {
        present: {
          'ich': 'habe',
          'du': 'hast',
          'er/sie/es': 'hat',
          'wir': 'haben',
          'ihr': 'habt',
          'sie/Sie': 'haben',
        },
        past: {
          'ich': 'hatte',
          'du': 'hattest',
          'er/sie/es': 'hatte',
          'wir': 'hatten',
          'ihr': 'hattet',
          'sie/Sie': 'hatten',
        },
      },
    },
    {
      infinitive: 'werden',
      en: 'to become',
      conjugations: {
        present: {
          'ich': 'werde',
          'du': 'wirst',
          'er/sie/es': 'wird',
          'wir': 'werden',
          'ihr': 'werdet',
          'sie/Sie': 'werden',
        },
        past: {
          'ich': 'wurde',
          'du': 'wurdest',
          'er/sie/es': 'wurde',
          'wir': 'wurden',
          'ihr': 'wurdet',
          'sie/Sie': 'wurden',
        },
      },
    },
    {
      infinitive: 'können',
      en: 'can / to be able to',
      conjugations: {
        present: {
          'ich': 'kann',
          'du': 'kannst',
          'er/sie/es': 'kann',
          'wir': 'können',
          'ihr': 'könnt',
          'sie/Sie': 'können',
        },
        past: {
          'ich': 'konnte',
          'du': 'konntest',
          'er/sie/es': 'konnte',
          'wir': 'konnten',
          'ihr': 'konntet',
          'sie/Sie': 'konnten',
        },
      },
    },
    {
      infinitive: 'müssen',
      en: 'must / to have to',
      conjugations: {
        present: {
          'ich': 'muss',
          'du': 'musst',
          'er/sie/es': 'muss',
          'wir': 'müssen',
          'ihr': 'müsst',
          'sie/Sie': 'müssen',
        },
        past: {
          'ich': 'musste',
          'du': 'musstest',
          'er/sie/es': 'musste',
          'wir': 'mussten',
          'ihr': 'musstet',
          'sie/Sie': 'mussten',
        },
      },
    },
    {
      infinitive: 'gehen',
      en: 'to go',
      conjugations: {
        present: {
          'ich': 'gehe',
          'du': 'gehst',
          'er/sie/es': 'geht',
          'wir': 'gehen',
          'ihr': 'geht',
          'sie/Sie': 'gehen',
        },
        past: {
          'ich': 'ging',
          'du': 'gingst',
          'er/sie/es': 'ging',
          'wir': 'gingen',
          'ihr': 'gingt',
          'sie/Sie': 'gingen',
        },
      },
    },
    {
      infinitive: 'machen',
      en: 'to do / to make',
      conjugations: {
        present: {
          'ich': 'mache',
          'du': 'machst',
          'er/sie/es': 'macht',
          'wir': 'machen',
          'ihr': 'macht',
          'sie/Sie': 'machen',
        },
        past: {
          'ich': 'machte',
          'du': 'machtest',
          'er/sie/es': 'machte',
          'wir': 'machten',
          'ihr': 'machtet',
          'sie/Sie': 'machten',
        },
      },
    },
    {
      infinitive: 'sprechen',
      en: 'to speak',
      conjugations: {
        present: {
          'ich': 'spreche',
          'du': 'sprichst',
          'er/sie/es': 'spricht',
          'wir': 'sprechen',
          'ihr': 'sprecht',
          'sie/Sie': 'sprechen',
        },
        past: {
          'ich': 'sprach',
          'du': 'sprachst',
          'er/sie/es': 'sprach',
          'wir': 'sprachen',
          'ihr': 'spracht',
          'sie/Sie': 'sprachen',
        },
      },
    },
  ],
  es: [
    {
      infinitive: 'ser',
      en: 'to be (permanent)',
      conjugations: {
        present: {
          'yo': 'soy',
          'tú': 'eres',
          'él/ella': 'es',
          'nosotros': 'somos',
          'vosotros': 'sois',
          'ellos/ellas': 'son',
        },
        past: {
          'yo': 'fui',
          'tú': 'fuiste',
          'él/ella': 'fue',
          'nosotros': 'fuimos',
          'vosotros': 'fuisteis',
          'ellos/ellas': 'fueron',
        },
      },
    },
    {
      infinitive: 'estar',
      en: 'to be (location/state)',
      conjugations: {
        present: {
          'yo': 'estoy',
          'tú': 'estás',
          'él/ella': 'está',
          'nosotros': 'estamos',
          'vosotros': 'estáis',
          'ellos/ellas': 'están',
        },
        past: {
          'yo': 'estuve',
          'tú': 'estuviste',
          'él/ella': 'estuvo',
          'nosotros': 'estuvimos',
          'vosotros': 'estuvisteis',
          'ellos/ellas': 'estuvieron',
        },
      },
    },
    {
      infinitive: 'ir',
      en: 'to go',
      conjugations: {
        present: {
          'yo': 'voy',
          'tú': 'vas',
          'él/ella': 'va',
          'nosotros': 'vamos',
          'vosotros': 'vais',
          'ellos/ellas': 'van',
        },
        past: {
          'yo': 'fui',
          'tú': 'fuiste',
          'él/ella': 'fue',
          'nosotros': 'fuimos',
          'vosotros': 'fuisteis',
          'ellos/ellas': 'fueron',
        },
      },
    },
    {
      infinitive: 'tener',
      en: 'to have',
      conjugations: {
        present: {
          'yo': 'tengo',
          'tú': 'tienes',
          'él/ella': 'tiene',
          'nosotros': 'tenemos',
          'vosotros': 'tenéis',
          'ellos/ellas': 'tienen',
        },
        past: {
          'yo': 'tuve',
          'tú': 'tuviste',
          'él/ella': 'tuvo',
          'nosotros': 'tuvimos',
          'vosotros': 'tuvisteis',
          'ellos/ellas': 'tuvieron',
        },
      },
    },
    {
      infinitive: 'hacer',
      en: 'to do / to make',
      conjugations: {
        present: {
          'yo': 'hago',
          'tú': 'haces',
          'él/ella': 'hace',
          'nosotros': 'hacemos',
          'vosotros': 'hacéis',
          'ellos/ellas': 'hacen',
        },
        past: {
          'yo': 'hice',
          'tú': 'hiciste',
          'él/ella': 'hizo',
          'nosotros': 'hicimos',
          'vosotros': 'hicisteis',
          'ellos/ellas': 'hicieron',
        },
      },
    },
    {
      infinitive: 'poder',
      en: 'can / to be able to',
      conjugations: {
        present: {
          'yo': 'puedo',
          'tú': 'puedes',
          'él/ella': 'puede',
          'nosotros': 'podemos',
          'vosotros': 'podéis',
          'ellos/ellas': 'pueden',
        },
        past: {
          'yo': 'pude',
          'tú': 'pudiste',
          'él/ella': 'pudo',
          'nosotros': 'pudimos',
          'vosotros': 'pudisteis',
          'ellos/ellas': 'pudieron',
        },
      },
    },
    {
      infinitive: 'querer',
      en: 'to want',
      conjugations: {
        present: {
          'yo': 'quiero',
          'tú': 'quieres',
          'él/ella': 'quiere',
          'nosotros': 'queremos',
          'vosotros': 'queréis',
          'ellos/ellas': 'quieren',
        },
        past: {
          'yo': 'quise',
          'tú': 'quisiste',
          'él/ella': 'quiso',
          'nosotros': 'quisimos',
          'vosotros': 'quisisteis',
          'ellos/ellas': 'quisieron',
        },
      },
    },
    {
      infinitive: 'hablar',
      en: 'to speak',
      conjugations: {
        present: {
          'yo': 'hablo',
          'tú': 'hablas',
          'él/ella': 'habla',
          'nosotros': 'hablamos',
          'vosotros': 'habláis',
          'ellos/ellas': 'hablan',
        },
        past: {
          'yo': 'hablé',
          'tú': 'hablaste',
          'él/ella': 'habló',
          'nosotros': 'hablamos',
          'vosotros': 'hablasteis',
          'ellos/ellas': 'hablaron',
        },
      },
    },
  ],
  en: [
    {
      infinitive: 'be',
      en: 'to be',
      conjugations: {
        present: {
          'I': 'am',
          'You': 'are',
          'He/She/It': 'is',
          'We': 'are',
          'They': 'are',
        },
        past: {
          'I': 'was',
          'You': 'were',
          'He/She/It': 'was',
          'We': 'were',
          'They': 'were',
        },
      },
    },
    {
      infinitive: 'have',
      en: 'to have',
      conjugations: {
        present: {
          'I': 'have',
          'You': 'have',
          'He/She/It': 'has',
          'We': 'have',
          'They': 'have',
        },
        past: {
          'I': 'had',
          'You': 'had',
          'He/She/It': 'had',
          'We': 'had',
          'They': 'had',
        },
      },
    },
    {
      infinitive: 'go',
      en: 'to go',
      conjugations: {
        present: {
          'I': 'go',
          'You': 'go',
          'He/She/It': 'goes',
          'We': 'go',
          'They': 'go',
        },
        past: {
          'I': 'went',
          'You': 'went',
          'He/She/It': 'went',
          'We': 'went',
          'They': 'went',
        },
      },
    },
    {
      infinitive: 'speak',
      en: 'to speak',
      conjugations: {
        present: {
          'I': 'speak',
          'You': 'speak',
          'He/She/It': 'speaks',
          'We': 'speak',
          'They': 'speak',
        },
        past: {
          'I': 'spoke',
          'You': 'spoke',
          'He/She/It': 'spoke',
          'We': 'spoke',
          'They': 'spoke',
        },
      },
    },
  ],
};

/**
 * Generates a random conjugation challenge from the database
 */
export function generateVerbChallenge(lang: LangCode): VerbChallenge {
  const list = VERB_DB[lang] || VERB_DB.fr;
  const verb = list[Math.floor(Math.random() * list.length)];
  const tense: VerbTense = Math.random() > 0.5 ? 'present' : 'past';
  const pronouns = Object.keys(verb.conjugations[tense]);
  const pronoun = pronouns[Math.floor(Math.random() * pronouns.length)];
  const answer = verb.conjugations[tense][pronoun];

  return {
    infinitive: verb.infinitive,
    en: verb.en,
    pronoun,
    tense,
    answer,
  };
}

/**
 * Evaluates the user's conjugation answer
 */
export function evaluateConjugation(userAnswer: string, expectedAnswer: string): boolean {
  return norm(userAnswer) === norm(expectedAnswer);
}

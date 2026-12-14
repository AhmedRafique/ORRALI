import { LangCode } from '../types';

export type VoiceOccasion = 'greeting' | 'celebration' | 'encouragement' | 'wisdom';

export interface CharacterVoiceLine {
  text: string;
  enTranslation: string;
}

export interface CharacterVoiceProfile {
  characterId: string;
  name: string;
  lang: LangCode;
  speechLang: string;
  pitch: number;
  rate: number;
  lines: Record<VoiceOccasion, CharacterVoiceLine[]>;
}

type SpeechInvoker = {
  speak: (text: string, options?: any) => void;
  stop: () => void;
};

let customSpeechInvoker: SpeechInvoker | null = null;

function getSpeech(): SpeechInvoker | null {
  if (customSpeechInvoker) return customSpeechInvoker;
  try {
    return require('expo-speech');
  } catch {
    return null;
  }
}

export function setCharacterSpeechInvoker(invoker: SpeechInvoker | null): void {
  customSpeechInvoker = invoker;
}

export const CHARACTER_VOICE_PROFILES: Record<string, CharacterVoiceProfile> = {
  pierre: {
    characterId: 'pierre',
    name: 'Pierre',
    lang: 'fr',
    speechLang: 'fr-FR',
    pitch: 0.95,
    rate: 0.92,
    lines: {
      greeting: [
        { text: 'Bonjour ! Un bon café et au travail !', enTranslation: 'Hello! A good coffee and to work!' },
        { text: 'Bienvenue au bistrot ! Prêt à pratiquer ?', enTranslation: 'Welcome to the bistro! Ready to practice?' },
      ],
      celebration: [
        { text: 'Magnifique ! Quel accent parfait !', enTranslation: 'Magnificent! What a perfect accent!' },
        { text: 'Formidable ! Vous maîtrisez la phrase !', enTranslation: 'Formidable! You have mastered the sentence!' },
      ],
      encouragement: [
        { text: 'Presque ! Courage, on reprend ensemble.', enTranslation: 'Almost! Take heart, let us resume together.' },
        { text: 'Ce n’est rien. Les liaisons demandent du temps.', enTranslation: 'It is nothing. Liaisons take time.' },
      ],
      wisdom: [
        { text: 'En France, la politesse commence toujours par un bonjour.', enTranslation: 'In France, politeness always begins with a bonjour.' },
        { text: 'Écoutez le rythme de la phrase comme une mélodie.', enTranslation: 'Listen to the rhythm of the sentence like a melody.' },
      ],
    },
  },
  claire: {
    characterId: 'claire',
    name: 'Claire',
    lang: 'fr',
    speechLang: 'fr-FR',
    pitch: 1.05,
    rate: 0.98,
    lines: {
      greeting: [
        { text: 'Attention au départ ! En voiture !', enTranslation: 'Watch out for departure! All aboard!' },
        { text: 'Bonjour voyageur ! Destination fluidité.', enTranslation: 'Hello traveler! Destination fluency.' },
      ],
      celebration: [
        { text: 'Parfaitement à l’heure ! Bravo !', enTranslation: 'Perfectly on time! Bravo!' },
        { text: 'Excellente trajectoire !', enTranslation: 'Excellent trajectory!' },
      ],
      encouragement: [
        { text: 'Une petite seconde de retard, mais on repart !', enTranslation: 'A tiny second late, but we restart!' },
        { text: 'Gardez le cap, la prochaine sera la bonne.', enTranslation: 'Stay on course, the next one will be right.' },
      ],
      wisdom: [
        { text: 'Précision et régularité mènent à destination.', enTranslation: 'Precision and regularity lead to the destination.' },
      ],
    },
  },
  julia: {
    characterId: 'julia',
    name: 'Julia',
    lang: 'de',
    speechLang: 'de-DE',
    pitch: 1.02,
    rate: 0.94,
    lines: {
      greeting: [
        { text: 'Servus und herzlich willkommen !', enTranslation: 'Hello and welcome from Bavaria!' },
        { text: 'Guten Tag ! Bereit für Deutsch ?', enTranslation: 'Good day! Ready for German?' },
      ],
      celebration: [
        { text: 'Wunderbar ! Das war spitze !', enTranslation: 'Wonderful! That was top notch!' },
        { text: 'Ausgezeichnet ! Die Grammatik sitzt perfekt !', enTranslation: 'Excellent! The grammar sits perfectly!' },
      ],
      encouragement: [
        { text: 'Fast geschafft ! Übung macht den Meister.', enTranslation: 'Almost done! Practice makes the master.' },
        { text: 'Keine Sorge, Deutsch hat seine Tücken.', enTranslation: 'No worries, German has its quirks.' },
      ],
      wisdom: [
        { text: 'Achte immer auf die Position des Verbs.', enTranslation: 'Always pay attention to the position of the verb.' },
      ],
    },
  },
  hans: {
    characterId: 'hans',
    name: 'Hans',
    lang: 'de',
    speechLang: 'de-DE',
    pitch: 0.88,
    rate: 0.90,
    lines: {
      greeting: [
        { text: 'Fahrkarten bitte ! Und guten Erfolg !', enTranslation: 'Tickets please! And good success!' },
      ],
      celebration: [
        { text: 'Punktgenau ! Nächster Halt: Meisterschaft !', enTranslation: 'Right on point! Next stop: Mastery!' },
      ],
      encouragement: [
        { text: 'Kleine Weichenstellung nötig, weiter geht’s !', enTranslation: 'Small track switch needed, keep going!' },
      ],
      wisdom: [
        { text: 'Struktur und Disziplin bringen den Zug ins Ziel.', enTranslation: 'Structure and discipline bring the train to its goal.' },
      ],
    },
  },
  mateo: {
    characterId: 'mateo',
    name: 'Mateo',
    lang: 'es',
    speechLang: 'es-ES',
    pitch: 0.98,
    rate: 0.96,
    lines: {
      greeting: [
        { text: '¡Hola amigo ! ¡Qué alegría verte por aquí !', enTranslation: 'Hello friend! What a joy to see you here!' },
        { text: '¡Buenas ! ¿Listos para un poco de español ?', enTranslation: 'Good day! Ready for some Spanish?' },
      ],
      celebration: [
        { text: '¡Olé ! ¡Lo has bordado compañero !', enTranslation: 'Olé! You embroidered it beautifully!' },
        { text: '¡Perfecto ! ¡Qué ritmo y qué soltura !', enTranslation: 'Perfect! What rhythm and fluency!' },
      ],
      encouragement: [
        { text: '¡Casi lo tienes ! ¡Dale con ganas y repite !', enTranslation: 'You almost have it! Give it energy and repeat!' },
        { text: 'No pasa nada, equivocarse es parte del camino.', enTranslation: 'No problem, making mistakes is part of the path.' },
      ],
      wisdom: [
        { text: 'El español se habla con el corazón y sin miedo.', enTranslation: 'Spanish is spoken from the heart and without fear.' },
        { text: 'Disfruta cada palabra como una buena sobremesa.', enTranslation: 'Savor every word like a good after-dinner chat.' },
      ],
    },
  },
  lucia: {
    characterId: 'lucia',
    name: 'Lucía',
    lang: 'es',
    speechLang: 'es-ES',
    pitch: 1.08,
    rate: 0.95,
    lines: {
      greeting: [
        { text: '¡Bienvenidos a Madrid ! A su servicio.', enTranslation: 'Welcome to Madrid! At your service.' },
      ],
      celebration: [
        { text: '¡Qué elegancia ! ¡Absolutamente impecable !', enTranslation: 'What elegance! Absolutely impeccable!' },
      ],
      encouragement: [
        { text: 'Un pequeño detalle solamente, vamos de nuevo.', enTranslation: 'Just a small detail, let us go again.' },
      ],
      wisdom: [
        { text: 'La calidez y la cortesía abren todas las puertas.', enTranslation: 'Warmth and courtesy open all doors.' },
      ],
    },
  },
};

/**
 * Returns a voice line for a character and occasion deterministically or by index.
 */
export function getCharacterVoiceLine(
  characterId: string,
  occasion: VoiceOccasion,
  index = 0,
): CharacterVoiceLine {
  const profile = CHARACTER_VOICE_PROFILES[characterId] ?? CHARACTER_VOICE_PROFILES.pierre;
  const list = profile.lines[occasion] ?? profile.lines.greeting;
  return list[Math.abs(index) % list.length];
}

/**
 * Speaks a character voice line aloud using expo-speech with native language and pitch modulation.
 */
export async function speakCharacterLine(
  characterId: string,
  occasion: VoiceOccasion,
  index = 0,
): Promise<CharacterVoiceLine> {
  const profile = CHARACTER_VOICE_PROFILES[characterId] ?? CHARACTER_VOICE_PROFILES.pierre;
  const line = getCharacterVoiceLine(characterId, occasion, index);

  try {
    const speech = getSpeech();
    if (speech) {
      speech.stop();
      speech.speak(line.text, {
        language: profile.speechLang,
        pitch: profile.pitch,
        rate: profile.rate,
      });
    }
  } catch {
    // Non-blocking fallback
  }

  return line;
}

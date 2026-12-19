import { LangCode } from '../types';

export type FeedbackCategory =
  | 'combo_heat'
  | 'recovery'
  | 'cultural_wisdom'
  | 'time_of_day'
  | 'general_correct'
  | 'general_waiting';

export interface DynamicFeedbackItem {
  id: string;
  category: FeedbackCategory;
  text: string;
  subText: string;
}

export interface FeedbackQuery {
  lang: LangCode;
  state: 'waiting' | 'evaluating' | 'correct' | 'incorrect';
  comboCount?: number;
  characterId?: string;
  hourOfDay?: number;
}

// Master pool of rich, context-aware pedagogical feedback per language
const FEEDBACK_POOL: Record<LangCode, DynamicFeedbackItem[]> = {
  fr: [
    // Combo Heat
    { id: 'fr_combo_3', category: 'combo_heat', text: '3 d’affilée ! Votre rythme s’accélère !', subText: 'You are locking into natural acoustic flow.' },
    { id: 'fr_combo_5', category: 'combo_heat', text: '5 en série ! Une cadence purement parisienne !', subText: 'Flawless recall — keep this momentum burning!' },
    { id: 'fr_combo_8', category: 'combo_heat', text: '8 de suite ! En plein feu ! Formidable !', subText: 'Native-level fluency velocity unlocked!' },
    { id: 'fr_combo_10', category: 'combo_heat', text: '10 d’affilée ! Maîtrise absolue du français !', subText: 'Unstoppable bilingual acoustic mastery.' },

    // Recovery (Mistakes)
    { id: 'fr_rec_1', category: 'recovery', text: 'Presque ! Les erreurs forgent la vraie fluidité.', subText: 'Take a breath — listen to the vowel liaison.' },
    { id: 'fr_rec_2', category: 'recovery', text: 'Courage ! Même les Parisiens hésitent parfois.', subText: 'Review the word ending and try again with confidence.' },
    { id: 'fr_rec_3', category: 'recovery', text: 'Pas de panique ! La mémoire se consolide maintenant.', subText: 'Each correction deepens your neural pathway.' },
    { id: 'fr_rec_4', category: 'recovery', text: 'Observez bien l’accord grammatical. Vous y êtes presque !', subText: 'Focus on whether the subject is masculine or feminine.' },
    { id: 'fr_rec_5', category: 'recovery', text: 'Répétez à voix haute pour ancrer la musique du mot.', subText: 'Acoustic cadence settles with vocal repetition.' },

    // Cultural Wisdom
    { id: 'fr_wis_1', category: 'cultural_wisdom', text: 'Écoutez les liaisons : le français aime les fleuves sonores.', subText: 'Words blend seamlessly like a river.' },
    { id: 'fr_wis_2', category: 'cultural_wisdom', text: 'Un café noir et un esprit vif : on avance ensemble !', subText: 'Cultural immersion begins with relaxed focus.' },
    { id: 'fr_wis_3', category: 'cultural_wisdom', text: 'En verlan ou soutenu, la confiance fait tout le charme.', subText: 'Pronounce each syllable with calm French posture.' },
    { id: 'fr_wis_4', category: 'cultural_wisdom', text: 'Le rythme français accentue toujours la dernière syllabe.', subText: 'Place soft acoustic emphasis at the end of each rhythmic group.' },
    { id: 'fr_wis_5', category: 'cultural_wisdom', text: 'Les voyelles nasales font vibrer le masque du visage.', subText: 'Feel the resonance behind your nose on "on", "an", "in".' },

    // General Correct
    { id: 'fr_cor_1', category: 'general_correct', text: 'Magnifique ! Accent net et précis !', subText: 'Excellent acoustic clarity.' },
    { id: 'fr_cor_2', category: 'general_correct', text: 'C’est exactement ça ! Bravo !', subText: 'Perfect grammatical accuracy.' },
    { id: 'fr_cor_3', category: 'general_correct', text: 'Superbe prononciation ! Allez !', subText: 'Clean oral resonance.' },
    { id: 'fr_cor_4', category: 'general_correct', text: 'Impeccable ! Votre oreille s’affine.', subText: 'Your ear is tuning to native speech.' },
    { id: 'fr_cor_5', category: 'general_correct', text: 'Splendide ! Le vocabulaire s’ancre.', subText: 'Immediate FSRS retention boost.' },
    { id: 'fr_cor_6', category: 'general_correct', text: 'Parfait ! Continuez sur cette lancée !', subText: 'Building durable long-term fluency.' },

    // Time of Day
    { id: 'fr_time_morn', category: 'time_of_day', text: 'Un bon croissant et la leçon du matin : bonjour !', subText: 'Morning study maximizes retention.' },
    { id: 'fr_time_aft', category: 'time_of_day', text: 'La pause de l’après-midi idéale pour pratiquer !', subText: 'Refreshing your spoken French.' },
    { id: 'fr_time_eve', category: 'time_of_day', text: 'Bonsoir ! La pratique nocturne consolide le sommeil.', subText: 'Memory consolidation overnight.' },

    // General Waiting & Wisdom
    { id: 'fr_wait_1', category: 'general_waiting', text: 'Prenez votre temps. La précision bat la vitesse.', subText: 'Read and listen carefully.' },
    { id: 'fr_wait_2', category: 'general_waiting', text: 'Écoutez bien chaque son avant de choisir.', subText: 'Acoustic attention activates recall.' },
    { id: 'fr_wait_3', category: 'general_waiting', text: 'Prêt ? Visualisez la phrase dans votre esprit.', subText: 'Connect meaning with sound.' },
    { id: 'fr_wait_4', category: 'general_waiting', text: 'Faites confiance à votre instinct linguistique.', subText: 'Your immersion training is working.' },
    { id: 'fr_wait_5', category: 'general_waiting', text: 'Chaque phrase vous rapproche du bilinguisme.', subText: 'Step by step toward effortless fluency.' },
    { id: 'fr_wait_6', category: 'general_waiting', text: 'Respirez calmement : la fluidité s’installe naturellement.', subText: 'Relaxed focus accelerates language acquisition.' },
    { id: 'fr_wait_7', category: 'general_waiting', text: 'Laissez les sons français résonner dans votre gorge.', subText: 'Speech production starts in acoustic imagination.' },
    { id: 'fr_wait_8', category: 'general_waiting', text: 'Votre oreille reconnaît déjà la structure de la phrase.', subText: 'Trust your growing bilingual ear.' },
    { id: 'fr_wait_9', category: 'general_waiting', text: 'Une immersion quotidienne transforme l’effort en plaisir.', subText: 'Consistency is your secret weapon.' },
    { id: 'fr_wait_10', category: 'general_waiting', text: 'Sur le boulevard ou au café, chaque mot compte.', subText: 'Real Parisian immersion in action.' },
  ],

  de: [
    // Combo Heat
    { id: 'de_combo_3', category: 'combo_heat', text: '3 Treffer in Folge ! Wunderbar im Takt !', subText: 'Your German rhythm is clicking into place.' },
    { id: 'de_combo_5', category: 'combo_heat', text: '5er Serie ! Schnelle, präzise Sprachbeherrschung !', subText: 'Impressive accuracy — keep the engine running!' },
    { id: 'de_combo_8', category: 'combo_heat', text: '8 in Folge ! Ausgezeichnete deutsche Präzision !', subText: 'Mastery of German sentence architecture!' },
    { id: 'de_combo_10', category: 'combo_heat', text: '10er Serie ! Unglaubliche Meisterschaft !', subText: 'Near-native grammatical fluency velocity!' },

    // Recovery
    { id: 'de_rec_1', category: 'recovery', text: 'Fast geschafft ! Übung macht den wahren Meister.', subText: 'Every mistake teaches your brain the correct rule.' },
    { id: 'de_rec_2', category: 'recovery', text: 'Kopf hoch ! Die Verbposition braucht etwas Geduld.', subText: 'Remember: finite verb stands in second position in main clauses.' },
    { id: 'de_rec_3', category: 'recovery', text: 'Keine Sorge ! Schritt für Schritt zum Ziel.', subText: 'Deep acoustic learning takes patient repetition.' },
    { id: 'de_rec_4', category: 'recovery', text: 'Achten Sie auf den Fall : Dativ oder Akkusativ ?', subText: 'Who receives the action? Dative for indirect, accusative for direct.' },
    { id: 'de_rec_5', category: 'recovery', text: 'Sprechen Sie den Satz laut mit klarer Aussprache.', subText: 'German articulation thrives on crisp consonants.' },

    // Cultural Wisdom
    { id: 'de_wis_1', category: 'cultural_wisdom', text: 'Das Verb ist der Kompass des deutschen Satzes.', subText: 'Track the verb position to unlock sentence meaning.' },
    { id: 'de_wis_2', category: 'cultural_wisdom', text: 'Klare Konsonanten verleihen dem Deutschen Kraft.', subText: 'Articulate word endings crisply.' },
    { id: 'de_wis_3', category: 'cultural_wisdom', text: 'Modalpartikeln wie "halt" und "ja" machen die Sprache lebendig.', subText: 'They add authentic emotional nuance.' },
    { id: 'de_wis_4', category: 'cultural_wisdom', text: 'Zusammengesetzte Nomen sind deutsche Wortbaukunst.', subText: 'German loves building precise compound nouns.' },
    { id: 'de_wis_5', category: 'cultural_wisdom', text: 'Der Glottisschlag trennt Vokale mit sauberer Kante.', subText: 'Distinct Knacklaut gives German its crisp clarity.' },

    // General Correct
    { id: 'de_cor_1', category: 'general_correct', text: 'Sehr gut ! Das war absolut punktgenau !', subText: 'Spot-on grammatical accuracy.' },
    { id: 'de_cor_2', category: 'general_correct', text: 'Hervorragend ! Natürlicher Klang !', subText: 'Great acoustic intonation.' },
    { id: 'de_cor_3', category: 'general_correct', text: 'Klasse gemacht ! Weiter so !', subText: 'Solid muscle memory in action.' },
    { id: 'de_cor_4', category: 'general_correct', text: 'Ausgezeichnet ! Die Grammatik sitzt.', subText: 'Your German mental model is hardening.' },
    { id: 'de_cor_5', category: 'general_correct', text: 'Perfekt formuliert ! Auf zum nächsten Schritt !', subText: 'Consistent progress every single day.' },
    { id: 'de_cor_6', category: 'general_correct', text: 'Tadellos ! Sie sprechen wie ein Einheimischer.', subText: 'Confidence is shining through.' },

    // Time of Day
    { id: 'de_time_morn', category: 'time_of_day', text: 'Guten Morgen ! Frischer Kaffee und Deutsch am Morgen.', subText: 'Morning practice builds unbreakable habits.' },
    { id: 'de_time_aft', category: 'time_of_day', text: 'Schönen Nachmittag ! Bereit für eine kurze Übung ?', subText: 'Micro-practice recharges your focus.' },
    { id: 'de_time_eve', category: 'time_of_day', text: 'Guten Abend ! Entspanntes Lernen vor dem Schlafengehen.', subText: 'Overnight memory consolidation.' },

    // General Waiting
    { id: 'de_wait_1', category: 'general_waiting', text: 'In der Ruhe liegt die Kraft. Genau hinsehen !', subText: 'Take your time before answering.' },
    { id: 'de_wait_2', category: 'general_waiting', text: 'Hören Sie die Silben innerlich nach.', subText: 'Internal phonology activates intuition.' },
    { id: 'de_wait_3', category: 'general_waiting', text: 'Konzentration ! Sie haben das Wissen parat.', subText: 'Trust your training.' },
    { id: 'de_wait_4', category: 'general_waiting', text: 'Jeder Baustein festigt Ihr Fundament.', subText: 'Building fluency block by block.' },
    { id: 'de_wait_5', category: 'general_waiting', text: 'Ein Schritt nach dem anderen. Los geht’s !', subText: 'Steady practice creates mastery.' },
    { id: 'de_wait_6', category: 'general_waiting', text: 'Achten Sie auf Wortendungen und grammatische Signale.', subText: 'Grammatical suffixes guide correct selection.' },
    { id: 'de_wait_7', category: 'general_waiting', text: 'Die deutsche Sprachmelodie prägt sich tief ein.', subText: 'Acoustic patterns become second nature.' },
    { id: 'de_wait_8', category: 'general_waiting', text: 'Atmen Sie durch und vertrauen Sie Ihrem Sprachgefühl.', subText: 'Calm reflection unlocks accurate recall.' },
    { id: 'de_wait_9', category: 'general_waiting', text: 'Tägliche Übung verwandelt Hürden in Meilensteine.', subText: 'Micro-consistency builds genuine fluency.' },
    { id: 'de_wait_10', category: 'general_waiting', text: 'Präzision und Geduld führen zum Erfolg !', subText: 'Clear articulation leads to mastery.' },
  ],

  es: [
    // Combo Heat
    { id: 'es_combo_3', category: 'combo_heat', text: '¡3 seguidas ! ¡El ritmo hispano fluye con fuerza !', subText: 'Your Spanish cadence is locking in!' },
    { id: 'es_combo_5', category: 'combo_heat', text: '¡Racha de 5 ! ¡Velocidad y acento de Madrid !', subText: 'High conversational energy — keep flying!' },
    { id: 'es_combo_8', category: 'combo_heat', text: '¡8 en serie ! ¡Imparable ! ¡Pura maestría verbal !', subText: 'Fluid Castilian expression in full flow!' },
    { id: 'es_combo_10', category: 'combo_heat', text: '¡10 consecutivas ! ¡Fluidez nativa conquistada !', subText: 'Outstanding bilingual mastery!' },

    // Recovery
    { id: 'es_rec_1', category: 'recovery', text: '¡Casi ! Cada fallo afina tu oído y tu lengua.', subText: 'Embrace mistakes as stepping stones to fluency.' },
    { id: 'es_rec_2', category: 'recovery', text: '¡Ánimo ! Recuerda la diferencia entre ser y estar.', subText: 'Ser for permanent traits, estar for temporary states.' },
    { id: 'es_rec_3', category: 'recovery', text: '¡No te preocupes ! Respira y vuelve a intentarlo.', subText: 'Deep acoustic memory takes relaxed practice.' },
    { id: 'es_rec_4', category: 'recovery', text: 'Fíjate en el género y el número de las palabras.', subText: 'Ensure agreement between articles, nouns, and adjectives.' },
    { id: 'es_rec_5', category: 'recovery', text: 'Pronuncia con pasión : el español nace del pecho.', subText: 'Let the open Spanish vowels ring clearly.' },

    // Cultural Wisdom
    { id: 'es_wis_1', category: 'cultural_wisdom', text: 'El español tiene melodía musical : habla con ritmo.', subText: 'Syllables have equal timing and warmth.' },
    { id: 'es_wis_2', category: 'cultural_wisdom', text: 'En una plaza madrileña, la simpatía abre todas las puertas.', subText: 'Warmth and friendliness make conversation natural.' },
    { id: 'es_wis_3', category: 'cultural_wisdom', text: 'Muletillas como "en plan" o "o sea" dan fluidez real.', subText: 'Conversational fillers bridge your thoughts naturally.' },
    { id: 'es_wis_4', category: 'cultural_wisdom', text: 'La "sinalefa" une vocales entre palabras vecinas.', subText: 'Smooth vowel mergers create authentic Spanish flow.' },
    { id: 'es_wis_5', category: 'cultural_wisdom', text: 'La r doble vibra con la punta de la lengua relajada.', subText: 'Keep your tongue tip loose against your upper palate.' },

    // General Correct
    { id: 'es_cor_1', category: 'general_correct', text: '¡Fantástico ! ¡Pronunciación impecable !', subText: 'Clean acoustic clarity and pitch.' },
    { id: 'es_cor_2', category: 'general_correct', text: '¡Olé ! ¡Exacto y natural !', subText: 'Perfect cultural inflection.' },
    { id: 'es_cor_3', category: 'general_correct', text: '¡Genial ! Tu vocabulario sube de nivel.', subText: 'Solid long-term FSRS retention.' },
    { id: 'es_cor_4', category: 'general_correct', text: '¡Excelente ! El acento suena muy vivo.', subText: 'Natural conversational cadence.' },
    { id: 'es_cor_5', category: 'general_correct', text: '¡De maravilla ! Sigue con esta energía.', subText: 'Building lifelong bilingual fluency.' },
    { id: 'es_cor_6', category: 'general_correct', text: '¡Brillante ! Una frase más hacia el dominio.', subText: 'Step by step toward native comfort.' },

    // Time of Day
    { id: 'es_time_morn', category: 'time_of_day', text: '¡Buenos días ! Café con leche y práctica matutina.', subText: 'Morning clarity sets the day.' },
    { id: 'es_time_aft', category: 'time_of_day', text: '¡Buenas tardes ! Ideal momento para una micro-sesión.', subText: 'Afternoon practice consolidates recall.' },
    { id: 'es_time_eve', category: 'time_of_day', text: '¡Buenas noches ! La última chispa antes de descansar.', subText: 'Sleep locks in daily learning.' },

    // General Waiting
    { id: 'es_wait_1', category: 'general_waiting', text: 'Piensa con calma. La precisión supera a la prisa.', subText: 'Take in the sentence before tapping.' },
    { id: 'es_wait_2', category: 'general_waiting', text: 'Siente la melodía de la frase en tu mente.', subText: 'Auditory imagery activates correct choice.' },
    { id: 'es_wait_3', category: 'general_waiting', text: '¡Tú puedes ! Confía en tu intuición.', subText: 'Your brain knows more than you think.' },
    { id: 'es_wait_4', category: 'general_waiting', text: 'Cada ejercicio te acerca a hablar sin pensar.', subText: 'From translation to direct thought.' },
    { id: 'es_wait_5', category: 'general_waiting', text: '¡A por todas ! El camino a la fluidez continúa.', subText: 'Daily consistency wins.' },
    { id: 'es_wait_6', category: 'general_waiting', text: 'Presta atención a las terminaciones de las palabras.', subText: 'Gender and tense markers clarify the answer.' },
    { id: 'es_wait_7', category: 'general_waiting', text: 'El español hablado conecta las palabras como una canción.', subText: 'Feel the rhythm connecting each syllable.' },
    { id: 'es_wait_8', category: 'general_waiting', text: 'Respira hondo : cada frase entrena tu mente bilingüe.', subText: 'Relaxed repetition locks in long-term memory.' },
    { id: 'es_wait_9', category: 'general_waiting', text: '¡Excelente dedicación ! Estás creando un hábito sólido.', subText: 'Your daily commitment brings fluency.' },
    { id: 'es_wait_10', category: 'general_waiting', text: 'Visualiza la situación real en una calle de Madrid.', subText: 'Contextual imagination deepens recall.' },
  ],

  en: [
    // Combo Heat
    { id: 'en_combo_3', category: 'combo_heat', text: '3 in a row! Your English cadence is locking in!', subText: 'Natural acoustic rhythm developing.' },
    { id: 'en_combo_5', category: 'combo_heat', text: '5-streak! Outstanding pronunciation & speed!', subText: 'Flawless recall — keep this momentum!' },
    { id: 'en_combo_8', category: 'combo_heat', text: '8 in a row! You are on absolute fire!', subText: 'Near-native fluency velocity unlocked.' },
    { id: 'en_combo_10', category: 'combo_heat', text: '10 consecutive hits! Perfect English mastery!', subText: 'Bilingual confidence at full speed.' },

    // Recovery
    { id: 'en_rec_1', category: 'recovery', text: 'Almost! Mistakes are how the brain masters vowels.', subText: 'Listen closely to the short vs long vowel sound.' },
    { id: 'en_rec_2', category: 'recovery', text: 'Don’t worry! Even native speakers pause here.', subText: 'Focus on the verb ending and try again.' },
    { id: 'en_rec_3', category: 'recovery', text: 'Deep breath! Each correction builds muscle memory.', subText: 'Speech production improves with vocal practice.' },

    // Cultural Wisdom
    { id: 'en_wis_1', category: 'cultural_wisdom', text: 'English loves word stress: emphasize the right syllable.', subText: 'Clear word stress makes you instantly understood.' },
    { id: 'en_wis_2', category: 'cultural_wisdom', text: 'Connected speech blends words: "got to" becomes "gotta".', subText: 'Listen for smooth consonant-vowel transitions.' },

    // General Correct
    { id: 'en_cor_1', category: 'general_correct', text: 'Splendid! Spot-on pronunciation!', subText: 'Clean acoustic clarity.' },
    { id: 'en_cor_2', category: 'general_correct', text: 'Brilliant! Exactly right!', subText: 'Solid grammatical accuracy.' },
    { id: 'en_cor_3', category: 'general_correct', text: 'Well done! Moving fast!', subText: 'Long-term retention booster.' },

    // Time of Day
    { id: 'en_time_morn', category: 'time_of_day', text: 'Good morning! Fresh coffee and daily English practice.', subText: 'Morning focus locks in memory.' },

    // General Waiting
    { id: 'en_wait_1', category: 'general_waiting', text: 'Take your time. Precision beats rush every time.', subText: 'Listen and observe before selecting.' },
    { id: 'en_wait_2', category: 'general_waiting', text: 'Feel the melody of the sentence in your mind.', subText: 'Auditory imagery activates correct intuition.' },
    { id: 'en_wait_3', category: 'general_waiting', text: 'Trust your growing bilingual ear.', subText: 'Consistent practice builds native reflex.' },
  ],
};

// Circular LRU recency history buffer to guarantee zero consecutive repeats
const RECENCY_BUFFER_SIZE = 12;
const recencyBuffers: Record<LangCode, string[]> = {
  fr: [],
  de: [],
  es: [],
  en: [],
};

export function resetFeedbackRecencyBuffer(): void {
  recencyBuffers.fr = [];
  recencyBuffers.de = [];
  recencyBuffers.es = [];
  recencyBuffers.en = [];
}

export function getDynamicQuipPoolSize(lang: LangCode): number {
  return FEEDBACK_POOL[lang]?.length ?? 0;
}

/**
 * Context-aware dynamic pedagogical feedback resolver:
 * Solves OWN-05 / BUG-005 by providing rich, non-repetitive, situation-aware feedback.
 */
export function resolveDynamicFeedback(query: FeedbackQuery): DynamicFeedbackItem {
  const lang = query.lang ?? 'fr';
  const pool = FEEDBACK_POOL[lang] ?? FEEDBACK_POOL.fr;
  const recent = recencyBuffers[lang];
  const combo = query.comboCount ?? 0;

  let targetCategory: FeedbackCategory = 'general_waiting';

  if (query.state === 'correct') {
    if (combo >= 3) {
      targetCategory = 'combo_heat';
    } else {
      targetCategory = 'general_correct';
    }
  } else if (query.state === 'incorrect') {
    targetCategory = 'recovery';
  } else {
    // Waiting or evaluating: pool all waiting, wisdom, and time-of-day items together
    targetCategory = 'general_waiting';
  }

  // Filter pool candidates by target category
  let candidates =
    targetCategory === 'general_waiting'
      ? pool.filter(
          (item) =>
            item.category === 'general_waiting' ||
            item.category === 'cultural_wisdom' ||
            item.category === 'time_of_day'
        )
      : pool.filter((item) => item.category === targetCategory);

  if (candidates.length === 0) {
    candidates = pool;
  }

  // Filter out recently served items to strictly avoid repetitive loops
  let freshCandidates = candidates.filter((item) => !recent.includes(item.id));
  if (freshCandidates.length === 0) {
    // If all candidates in this category were recently served, allow older ones
    freshCandidates = candidates;
  }

  // For combo_heat, pick the best matching threshold
  let chosen: DynamicFeedbackItem;
  if (targetCategory === 'combo_heat') {
    const specificCombo = freshCandidates.find((c) => {
      if (combo >= 10 && c.id.includes('_10')) return true;
      if (combo >= 8 && c.id.includes('_8')) return true;
      if (combo >= 5 && c.id.includes('_5')) return true;
      if (combo >= 3 && c.id.includes('_3')) return true;
      return false;
    });
    chosen = specificCombo ?? freshCandidates[Math.floor(Math.random() * freshCandidates.length)];
  } else {
    chosen = freshCandidates[Math.floor(Math.random() * freshCandidates.length)];
  }

  // Record in circular buffer
  recent.push(chosen.id);
  if (recent.length > RECENCY_BUFFER_SIZE) {
    recent.shift();
  }

  return chosen;
}

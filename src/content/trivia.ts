import { LangCode } from '../types';

export interface CulturalTriviaItem {
  id: string;
  lang: LangCode;
  category: 'etiquette' | 'history' | 'language_quirk' | 'food_culture';
  title: string;
  summary: string;
  deepDive: string;
  practicalTip: string;
}

export const CULTURAL_TRIVIA: Record<LangCode, CulturalTriviaItem[]> = {
  fr: [
    {
      id: 'fr-bread-superstition',
      lang: 'fr',
      category: 'food_culture',
      title: 'Never Place Bread Upside Down',
      summary: 'Placing a baguette face-down on a dining table is considered a bad omen.',
      deepDive:
        'In medieval Paris, the public executioner was an outcast whom nobody wanted to touch. Bakers would set aside his bread upside down so ordinary townsfolk would not purchase it. Today, turning bread upright is an instinctual sign of respect.',
      practicalTip: 'Always check that your baguette or bread slice rests crust-down on the board.',
    },
    {
      id: 'fr-sacred-bonjour',
      lang: 'fr',
      category: 'etiquette',
      title: 'The Sacred "Bonjour" Rule',
      summary: 'Saying "Bonjour" before asking for anything is the bedrock of French politeness.',
      deepDive:
        'In anglophone cultures, getting straight to the point is seen as efficient. In France, walking up to a boulanger or concierge and asking a question without saying "Bonjour" first is seen as dehumanizing. It acknowledges human presence before transaction.',
      practicalTip: 'Pause, smile, and say "Bonjour madame/monsieur" before asking for coffee or directions.',
    },
    {
      id: 'fr-cheese-geometry',
      lang: 'fr',
      category: 'food_culture',
      title: 'The Geometry of Cutting Cheese',
      summary: 'Never cut the point ("the nose") off a wedge of Brie or Camembert.',
      deepDive:
        'Cheese matures from the rind inwards, meaning the tip holds the creamiest, most flavorful portion. Cutting off the nose leaves the next person with only rind. Traditional French table manners dictate cutting along the wedge length so everyone gets equal center and rind.',
      practicalTip: 'Slice wedges radially from the center outward, never slice horizontally across the tip.',
    },
    {
      id: 'fr-eye-contact-toast',
      lang: 'fr',
      category: 'etiquette',
      title: 'Direct Eye Contact During "Santé!"',
      summary: 'Looking away while clinking glasses brings legendary bad luck.',
      deepDive:
        'When toasting with wine or beer, everyone clinks individually and must look each other dead in the eyes. Crossing arms over someone else’s clink is strictly forbidden.',
      practicalTip: 'Clink one person at a time, look directly into their eyes, and say "Santé !"',
    },
  ],
  de: [
    {
      id: 'de-table-knocking',
      lang: 'de',
      category: 'etiquette',
      title: 'Tischklopfen (Table Knocking)',
      summary: 'Knocking twice on the wooden table replaces clapping in lectures and Stammtisch tables.',
      deepDive:
        'In German universities and traditional beer hall tables (Stammtisch), people wrap their knuckles and knock on the oak table to applaud a professor or greet friends. Medieval folklore held that oak was the sacred tree of Thor, immune to evil spirits, so touching it proved pure intentions.',
      practicalTip: 'At a Stammtisch or seminar, knock your knuckles on the table to greet or applaud the speaker.',
    },
    {
      id: 'de-ruhezeit-quiet-hours',
      lang: 'de',
      category: 'etiquette',
      title: 'Ruhezeit (Sacred Sunday Quiet)',
      summary: 'Sundays are legally protected for peace, rest, and family tranquility.',
      deepDive:
        'In Germany, Sunday is legally designated as a day of mental and physical restoration. Mowing lawns, drilling walls, vacuuming with open windows, or dropping glass into recycling bins on Sunday or after 22:00 on weekdays can result in neighborly notices or police fines.',
      practicalTip: 'Keep heavy household tasks to Saturday, and enjoy Sunday for walks (Spaziergang) and Kaffee & Kuchen.',
    },
    {
      id: 'de-directness-respect',
      lang: 'de',
      category: 'language_quirk',
      title: 'Directness as the Ultimate Respect',
      summary: 'Constructive criticism in Germany is not hostility; it is proof of taking you seriously.',
      deepDive:
        'German conversational culture values clarity (Sachlichkeit) over indirect politeness. If a colleague points out a flaw in your reasoning, it is not a personal attack; sugar-coating is seen as wasting time and insulting your intelligence.',
      practicalTip: 'Do not take direct corrections personally; acknowledge the point with "Verstehe, danke für den Hinweis."',
    },
    {
      id: 'de-early-birthday-wishes',
      lang: 'de',
      category: 'etiquette',
      title: 'Never Congratulate Before the Actual Birthday',
      summary: 'Congratulating a German early is considered terrible luck.',
      deepDive:
        'Wishing someone a happy birthday even an hour before midnight (Vorfeiern) is deeply avoided. German folk wisdom says you must not tempt fate before reaching the milestone. Instead, friends wait until midnight (reinfeiern) to toast.',
      practicalTip: 'Wait until the clock strikes 00:00 on the day to say "Alles Gute zum Geburtstag!"',
    },
  ],
  es: [
    {
      id: 'es-sobremesa',
      lang: 'es',
      category: 'food_culture',
      title: 'The Art of La Sobremesa',
      summary: 'Leaving immediately after finishing food is virtually unheard of in Spain.',
      deepDive:
        'Sobremesa (literally "over the table") refers to the lingering social period after a meal that can last for hours. Families and friends sip café, digestifs, and talk about philosophy, politics, and life while the plates remain cleared. Eating is merely the opening act; the sobremesa is the main event.',
      practicalTip: 'Never rush for the check immediately after swallowing your last bite; savor the conversation.',
    },
    {
      id: 'es-two-kisses',
      lang: 'es',
      category: 'etiquette',
      title: 'Dos Besos (Right Cheek First)',
      summary: 'Social introductions in Spain begin with two cheek kisses, always right then left.',
      deepDive:
        'When introduced to a new acquaintance in a social context, handshakes are generally reserved for formal business meetings. Social introductions involve two gentle cheek brushes (often touching cheeks and kissing the air). Starting on the left cheek leads to accidental collisions!',
      practicalTip: 'Lean to your left so your right cheek touches theirs first, then smoothly switch to the left.',
    },
    {
      id: 'es-tapas-hopping',
      lang: 'es',
      category: 'food_culture',
      title: 'Tapear: The Art of Bar Hopping',
      summary: 'True tapas culture means moving from bar to bar, not ordering an entire dinner in one place.',
      deepDive:
        'In Spain, you do not sit down for a three-hour meal at one tapas bar. You go "de tapeo": you visit one bar for their signature tortilla or croquetas, have a caña (small draft beer) or vino, and then stroll to the next bar for their gambas al ajillo.',
      practicalTip: 'Order one tapa and one drink per bar, then follow the crowd to the next spot.',
    },
    {
      id: 'es-que-aproveche',
      lang: 'es',
      category: 'language_quirk',
      title: 'The Warmth of "¡Que aproveche!"',
      summary: 'Strangers walking past your table will warmly wish you a good meal.',
      deepDive:
        'In Spain, if someone walks past your table in a restaurant or tavern while you are eating, it is customary for them to smile and say "¡Que aproveche!" (Enjoy your meal!). It is an open, community-oriented warmth showing mutual belonging.',
      practicalTip: 'Reply with a smile and a warm "¡Gracias, igualmente!"',
    },
  ],
  en: [
    {
      id: 'en-queuing-etiquette',
      lang: 'en',
      category: 'etiquette',
      title: 'The Unbreakable Queueing Rule',
      summary: 'Forming an orderly line is considered fundamental social etiquette in English-speaking culture.',
      deepDive:
        'In Britain and across the Commonwealth, jumping a queue is seen as deeply antisocial. Even if there is no physical barrier, people form a mental queue and wait their turn patiently at bus stops, ticket counters, and café registers.',
      practicalTip: 'Always look for the back of the line and ask "Are you in the queue?" if uncertain.',
    },
    {
      id: 'en-polite-apologies',
      lang: 'en',
      category: 'language_quirk',
      title: 'The Universal "Sorry"',
      summary: 'English speakers use "sorry" to mean excuse me, pardon, or to acknowledge presence.',
      deepDive:
        'In English social convention, saying "Sorry!" does not always mean accepting legal blame. It is a universal social softener used when accidentally brushing past someone or asking someone to repeat what they said.',
      practicalTip: 'Use a gentle "Sorry, could you repeat that?" whenever you need clarification.',
    },
  ],
};

/**
 * Returns a deterministic trivia fact based on language and index.
 */
export function getCulturalTrivia(lang: LangCode, index = 0): CulturalTriviaItem {
  const list = CULTURAL_TRIVIA[lang] ?? CULTURAL_TRIVIA.fr;
  return list[Math.abs(index) % list.length];
}

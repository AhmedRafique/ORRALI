import { CompanionPose } from './companionIllustrations';

export interface MascotInfo {
  id: string;
  name: string;
  role: string;
  avatar: string;
  languageId: string;
  personality: string;
  description: string;
  accessory: string;
}

export const CURATED_MASCOTS: MascotInfo[] = [
  {
    id: 'pierre',
    name: 'Pierre',
    role: 'Bistro Host & Barista',
    avatar: '👨‍🍳',
    languageId: 'fr',
    personality: 'Warm, hospitable, French dining etiquette & culinary flair',
    description: 'A charming Parisian host who appreciates polite phrasing and cultural curiosity.',
    accessory: 'Chef Apron & Espresso Cup 🥐',
  },
  {
    id: 'claire',
    name: 'Claire',
    role: 'SNCF Station Master',
    avatar: '👩‍✈️',
    languageId: 'fr',
    personality: 'Punctual, articulate, helpful with travel logistics',
    description: 'An efficient transport conductor in Lyon who values precise directions and schedules.',
    accessory: 'Station Master Whistle ⏱️',
  },
  {
    id: 'antoine',
    name: 'Antoine',
    role: 'Tech Lead & Director',
    avatar: '👨‍💼',
    languageId: 'fr',
    personality: 'Pragmatic, diplomatic, appreciative of logical connectors',
    description: 'An executive collaborator in Sophia Antipolis who values structured arguments and clarity.',
    accessory: 'Executive Tablet 📊',
  },
  {
    id: 'julia',
    name: 'Julia',
    role: 'Munich Cultural Guide',
    avatar: '👩‍💼',
    languageId: 'de',
    personality: 'Engaging, thorough, encouraging with noun genders and cases',
    description: 'An enthusiastic Bavarian local who loves introducing newcomers to city history and traditions.',
    accessory: 'Museum Badge 🥨',
  },
  {
    id: 'hans',
    name: 'Hans',
    role: 'DB Train Conductor',
    avatar: '👨‍✈️',
    languageId: 'de',
    personality: 'Precise, calm, attentive to ticket categories and connections',
    description: 'A dedicated high-speed ICE conductor who knows every platform from Frankfurt to Berlin.',
    accessory: 'Conductor Cap & Hole Puncher 🎫',
  },
  {
    id: 'mateo',
    name: 'Mateo',
    role: 'Mercado Artisan',
    avatar: '👨‍🌾',
    languageId: 'es',
    personality: 'Vibrant, welcoming, passionate about local produce and markets',
    description: 'A master merchant at Mercado de San Miguel who teaches practical conversational banter.',
    accessory: 'Artisan Apron & Spice Sack ☕',
  },
  {
    id: 'sofia',
    name: 'Sofia',
    role: 'Madrid Museum Curator',
    avatar: '👩‍🎨',
    languageId: 'es',
    personality: 'Articulate, expressive, passionate about Golden Age art',
    description: 'An art historian at the Prado who guides learners through expressive phrasing and heritage.',
    accessory: 'Exhibition Catalog & Magnifier 🎨',
  },
  {
    id: 'adam',
    name: 'Adam',
    role: 'London Barista & Musician',
    avatar: '👨‍🎤',
    languageId: 'en',
    personality: 'Friendly, laid-back, creative, supportive with idioms',
    description: 'A Soho coffee roaster and indie musician who loves explaining natural British expressions.',
    accessory: 'Acoustic Guitar & Notebook 🎸',
  },
  {
    id: 'nora',
    name: 'Nora',
    role: 'Cambridge Researcher',
    avatar: '👩‍🔬',
    languageId: 'en',
    personality: 'Curious, patient, methodical, loves etymology',
    description: 'A botanical researcher in Cambridge who helps learners master academic and clear English.',
    accessory: 'Botanical Loupe & Journal 🔍',
  },
];

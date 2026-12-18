# Curriculum Engine

**Trace**: code `src/content/index.ts`, `src/types.ts` · REQ-001

The Curriculum Engine manages the European Triad language courses (French, German, Spanish) spanning Level 0 Foundations to Level 6 C2 Native Mastery. It enforces strict containment hierarchies, prerequisite progression rules, and age-band cognitive item caps.

## Hierarchy & Containment

The curriculum hierarchy follows a five-level containment tree:
```
Course (Target Language Pack: FR, DE, ES)
  └── Level (Level 0 Foundations to Level 6 C2 Mastery)
        └── Unit (Theme, >= 3 Can-Do Objectives, Culture Note)
              └── Lesson (7-Phase Pedagogical Sequence)
                    └── Activity (Exercise Drill or Story)
                          └── Item (Target Phrase, Gloss, Phonetics, Audio)
```

Every lesson follows the seven-phase pedagogical sequence:
1. **Warm-up Review**: Retrieval of prior concepts (due cards).
2. **Introduce**: Multimodal presentation of target words/rules.
3. **Guided Practice**: Scaffolded drills with hint ladders.
4. **Free Practice**: Independent exercise variants.
5. **Produce**: Active production (speaking or typing).
6. **Check**: Diagnostic comprehension verification.
7. **Celebrate**: XP reward, combo multipliers, and mascot animation.

## Cognitive Item Caps per Age Band

To prevent cognitive overload, new items per lesson are strictly capped:
- **Little (Ages 4–6)**: <= 4 new items per lesson (spoken audio & visuals only).
- **Kids (Ages 7–11)**: <= 6 new items per lesson.
- **Teens (Ages 12–17)**: <= 8 new items per lesson.
- **Adults (Ages 18+)**: <= 10 new items per lesson.

## Interface Contract

### Key Types (`src/types.ts`)
```typescript
export interface Course {
  id: string;
  title: string;
  targetLang: 'fr' | 'de' | 'es';
  flag: string;
  lessons: Lesson[];
}

export interface Lesson {
  id: string;
  title: string;
  cefrLevel: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  items: Item[];
  story?: DialogStory;
}

export interface Item {
  id: string;
  target: string;
  en: string;
  ar: string;
  phonetics?: string;
  audioUrl?: string;
  alternatives?: string[];
}
```

### Exposed APIs
- `getCourses()`: Returns array of active language courses (`Course[]`).
- `getLessonById(lessonId: string)`: Retrieves lesson record with full item list.
- `validatePrerequisites(profileId: string, lessonId: string)`: Checks if preceding unit requirements are satisfied.

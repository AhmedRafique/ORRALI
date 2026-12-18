# Grammar, Verbs & 12-Tense Timeline Engine

**Trace**: code `src/tenses.ts`, `src/verbs.ts` · REQ-005, REQ-006

The Grammar & Tense subsystem manages formal grammatical progression, irregular verb conjugation tables, pedagogical morphological error classification, and interactive 12-tense dynamic timeline coordinate mapping.

## 12-Tense Dynamic Timeline Engine

The tense engine models all 12 standard English tenses along with French and Spanish temporal aspects relative to the present reference moment (`T = 0`):
- **Aspects**: Simple (Point), Continuous (Duration), Perfect (Preceding Effect), Perfect Continuous (Unbroken Span).
- **Interactive Visualizer**: Calculates normalized X-axis coordinates, marker widths, and directional event arrows for rendering dynamic timeline components.
- **Formulas**: Stores affirmative, negative, interrogative, and short-answer structural templates.

## Morphological Error Categorization

When analyzing free-text submissions, the morphological analyzer tags and classifies grammatical errors into at least eight distinct categories:
1. `agreement`: Subject-verb or noun-adjective number/gender discord.
2. `tense`: Incorrect temporal marker or aspect selection.
3. `word_order`: Syntactic sequence violation (e.g., German V2 rule or French object pronoun placement).
4. `article`: Omitted, incorrect, or redundant definite/indefinite article.
5. `preposition`: Inappropriate spatial or temporal preposition usage.
6. `pronoun`: Case or person error in subject, direct, or indirect pronouns.
7. `spelling`: Orthographic slip or missing diacritic.
8. `missing_word`: Omission of auxiliary or required syntactic particle.

## Interface Contract

### Key Types (`src/tenses.ts`, `src/verbs.ts`)
```typescript
export interface TenseDefinition {
  id: string;
  name: string;
  aspect: 'simple' | 'continuous' | 'perfect' | 'perfect_continuous';
  timeFrame: 'past' | 'present' | 'future';
  timelineStartCoord: number;
  timelineEndCoord: number;
  formula: { affirmative: string; negative: string; question: string };
  signalWords: string[];
}

export interface VerbConjugationMatrix {
  infinitive: string;
  lang: 'fr' | 'de' | 'es';
  isRegular: boolean;
  forms: Record<string, Record<string, string>>; // tense -> person -> conjugated form
}
```

### Exposed APIs
- `getTenseCatalog(): TenseDefinition[]`: Returns all 12 tenses with formula metadata and signal words.
- `conjugateVerb(infinitive: string, tense: string, person: string, lang: string): string`: Computes exact conjugated verb form from verified inflection tables.
- `analyzeMorphologicalError(input: string, target: string, lang: string): MorphologicalErrorRecord`: Classifies submitted mistake and extracts pedagogical correction rule.

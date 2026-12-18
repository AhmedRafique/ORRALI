# Reading Comprehension & Writing Composition Labs

**Trace**: code `src/cafeLibrary.ts`, `src/writing/catalog.ts`, `src/writing/engine.ts` · REQ-009, REQ-010

The Reading & Writing Labs deliver progressive literacy training through graded bilingual readers with synchronized audio-text highlighting, and structured composition evaluation based on an 8-point linguistic rubric.

## Graded Bilingual Reading (Cafe Library)

- **Vocabulary Gating**: Passages for Levels 1–3 contain at least 95% previously encountered or glossed vocabulary.
- **Synchronized Read-Aloud**: Audio playback tracks word-level visual highlights within ±100ms.
- **Tap-to-Gloss Popovers**: Word inspection presents dictionary cards without pausing passage playback.
- **Comprehension Gates**: Every story concludes with at least three comprehension checks across multiple question formats.

## Progressive Composition Path & Evaluation Rubric

The writing curriculum advances from copy-writing and dictation to paragraph composition:
- **8-Point Compositional Rubric**: Evaluates task fulfillment, vocabulary variety, grammatical accuracy, and discourse cohesion.
- **Spelling Rule Attribution**: Corrective feedback pairs misspelled tokens with the governing orthographic rule.
- **Typing Duration Invariance**: Composition scoring is strictly based on linguistic accuracy; input duration has zero score impact.

## Interface Contract

### Key Types (`src/cafeLibrary.ts`, `src/writing/engine.ts`)
```typescript
export interface ReadingPassage {
  id: string;
  title: string;
  level: string;
  paragraphs: { text: string; audioUrl: string; timestamps: [number, number][] }[];
  comprehensionQuestions: { prompt: string; options: string[]; correctIdx: number }[];
}

export interface WritingEvaluationResult {
  score: number; // 0 - 100
  rubricScores: {
    taskFulfillment: number;
    vocabularyRange: number;
    grammaticalAccuracy: number;
    cohesion: number;
  };
  orthographicErrors: { token: string; suggestion: string; ruleId: string }[];
}
```

### Exposed APIs
- `getReadingPassages(level: string, lang: string): ReadingPassage[]`: Returns graded reading texts for the specified CEFR tier.
- `evaluateWritingComposition(promptId: string, submission: string, lang: string): WritingEvaluationResult`: Evaluates free-text writing against rubrics and rule catalogs.

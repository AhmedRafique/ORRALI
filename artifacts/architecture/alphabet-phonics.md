# Alphabet Phonics & Letter Tracing Lab

**Trace**: code `src/alphabet.ts` · REQ-003

The Alphabet Phonics & Letter Tracing Lab provides the foundational Level 0 curriculum for alphabetic literacy. It teaches phonemic letter sounds, uppercase and lowercase glyphs, animated stroke formation orders, and native-language minimal-pair auditory contrast discrimination drills.

## Pedagogical Sequence (5-Step Sensory Cycle)

Every letter introduction follows a strict multi-sensory progression:
1. **Hear**: Native human acoustic sound reproduction of the phoneme.
2. **Observe**: Animated stroke formation path rendered via vector coordinates.
3. **Trace**: Interactive touch stroke tracing enforcing directionality and order.
4. **Vocalize**: Child-calibrated speech input capturing phoneme production.
5. **Identify**: Recognition in illustrative picture vocabulary items.

## Handwriting Geometry & Stroke Guidance

- **Ghost Visual Guide**: Renders starting control points, directional arrows, and bounding guidelines.
- **Tolerance & Gentle Correction**: Out-of-order or reverse strokes trigger corrective replay animations without aborting the exercise or deducting learner XP.
- **Minimal Pair Matrix**: Identifies confusable auditory contrasts for native Arabic speakers (e.g., /p/ vs /b/, /v/ vs /f/) and enqueues high-frequency discrimination pairs.

## Interface Contract

### Key Types (`src/alphabet.ts`)
```typescript
export interface LetterRecord {
  id: string;
  char: string;
  phoneme: string;
  name: string;
  strokePaths: string[];
  exampleWords: { word: string; translation: string; icon: string; audioUrl: string }[];
}

export interface MinimalPair {
  id: string;
  soundA: string;
  soundB: string;
  wordA: string;
  wordB: string;
  audioA: string;
  audioB: string;
}
```

### Exposed APIs (`src/alphabet.ts`)
- `getAlphabetCatalog(lang: string): LetterRecord[]`: Retrieves complete alphabet records with stroke vectors for the target language.
- `getMinimalPairsForNativeLang(targetLang: string, nativeLang: string): MinimalPair[]`: Returns curated phonemic contrast drills targeting native language interference.
- `validateStrokeTrace(letterId: string, drawnPoints: Point[]): boolean`: Validates user finger stroke order against reference vector geometry.

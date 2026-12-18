# Speech Recognition & Pronunciation Lab

**Trace**: code `src/alphabet.ts`, `src/shadowStudio.ts`, `src/speakNaturally.ts` · REQ-007, REQ-031

The Speech Recognition & Pronunciation Lab evaluates learner oral production at phoneme granularity, performs shadow recording buffer comparisons, and applies specialized early childhood acoustic calibration parameters.

## Early Childhood Acoustic Calibration

Standard adult automatic speech recognition models fail on early learners due to vocal tract physiology. The engine dynamically tunes acoustic evaluation thresholds based on profile age band:
- **Fundamental Pitch Compensation (F0)**: Accounts for higher fundamental frequencies (250–400 Hz) typical of children aged 4–11.
- **Syllable Segmentation & Pause Tolerance**: Expands inter-syllable pause thresholds up to 800ms without triggering premature recording cutoff.
- **Lenient Phonemic Boundaries**: Rewards communicative effort and correct syllable stress in Level 0 and Level 1 drills.

## Non-Speaking Parity Guarantee

When microphone access is withheld, denied, or degraded by environmental noise (> 65 dB ambient):
- The engine seamlessly substitutes equivalent listening and tap-based exercise items.
- Learner experience points (XP), streak progression, and mastery ratings are preserved with zero penalty.

## Interface Contract

### Key Types (`src/types.ts`, `src/speakNaturally.ts`)
```typescript
export interface PronunciationEvaluation {
  overallScore: number; // 0 - 100
  isPassing: boolean;   // >= 70
  isExcellent: boolean; // >= 85
  wpmCadence: number;
  phonemeBreakdown: {
    phoneme: string;
    score: number;
    isCorrect: boolean;
    mouthPositionGuide?: string;
  }[];
}
```

### Exposed APIs
- `evaluatePronunciation(audioBuffer: ArrayBuffer, targetPhrase: string, lang: string, ageBand: string): Promise<PronunciationEvaluation>`: Evaluates speech against phonemic target.
- `captureShadowRecording(streamId: string): Promise<string>`: Captures dual-track learner audio buffer alongside native reference voice for waveform comparison.
- `getMouthAnatomyAnimation(phoneme: string): string`: Resolves viseme mouth illustration vector asset for targeted remedial drills.

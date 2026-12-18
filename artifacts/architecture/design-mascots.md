# Visual Design System & Mascot Companions

**Trace**: code `src/theme.ts` · REQ-014, REQ-015

The Design System & Mascot subsystem defines application visual styling tokens, accessible typography, color palettes for light and midnight dark themes, and articulated companion mascot animations with phonetic viseme mouth synchronization.

## Design Tokens & Cognitive Geometry

- **8pt Grid System**: All margins, paddings, and component sizes conform to 8pt increments (`8px`, `16px`, `24px`, `32px`, `48px`).
- **Touch Target Baselines**: Minimum bounding box >= 48x48dp for Teens and Adults; >= 64x64dp for Little and Kids.
- **Cognitive Density Constraints**: At most 5 interactive controls per screen for Little/Kids; at most 8 for Teens/Adults.
- **Contrast Ratios**: Verified relative luminance >= 4.5:1 for standard text and >= 3.0:1 for large display headers and controls.

## Articulated Cultural Mascot Companions

- **Mascot Roster**: Six original character personas with cultural backstories and native voice accents.
- **12 Emotional Expressions**: `idle`, `talk`, `happy`, `sad`, `thinking`, `cheer`, `surprised`, `encourage`, `point`, `wave`, `sleep`, `dance`.
- **Phonetic Viseme Synchronization**: Animated mouth shapes match acoustic speech phonemes within ±80ms.
- **Anti-Repetition Buffer**: Feedback advice pools contain >= 200 distinct pedagogical lines per persona without repetition within 20 events. Zero guilt or punitive shaming gestures.

## Interface Contract

### Key Types (`src/theme.ts`, `src/companion/types.ts`)
```typescript
export interface ThemeTokens {
  colors: {
    primary: string;
    background: string;
    surface: string;
    success: string;
    error: string;
    textPrimary: string;
    textSecondary: string;
  };
  spacing: { xs: 4; sm: 8; md: 16; lg: 24; xl: 32; xxl: 48 };
  typography: { body: number; heading: number; kidInstruction: number };
}

export type MascotEmotion =
  | 'idle' | 'talk' | 'happy' | 'sad' | 'thinking' | 'cheer'
  | 'surprised' | 'encourage' | 'point' | 'wave' | 'sleep' | 'dance';
```

### Exposed APIs
- `getTheme(mode: 'light' | 'dark'): ThemeTokens`: Returns active color palette and spacing metrics.
- `getMascotExpression(characterId: string, emotion: MascotEmotion): SvgAsset`: Resolves vector path definition for character emotion state.

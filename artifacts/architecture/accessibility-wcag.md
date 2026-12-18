# Accessibility Engine & Multi-Sensory Accommodation

**Trace**: code `src/accessibility.ts`, `src/sensory.ts` · REQ-018, REQ-030

The Accessibility & Multi-Sensory Accommodation subsystem guarantees WCAG 2.2 Level AA conformance across iOS and Android, provides mathematical relative luminance contrast validation, non-color triple status indicators, screen reader semantic properties, dyslexia typography scaling, and deaf/hard-of-hearing visual transcripts.

## WCAG 2.2 Level AA Mathematical Validation

The engine implements standard WCAG relative luminance formulas:
$$L = 0.2126 \cdot R + 0.7152 \cdot G + 0.0722 \cdot B$$
$$	ext{Contrast Ratio} = \frac{L_1 + 0.05}{L_2 + 0.05}$$
- **Standard Body Text**: Must meet or exceed `WCAG_CONTRAST_NORMAL_MIN = 4.5:1`.
- **Large Text & Interactive Controls**: Must meet or exceed `WCAG_CONTRAST_LARGE_MIN = 3.0:1`.

## Multi-Sensory Accommodations

- **Non-Color Triple Indication**: Every success, error, or selection state is simultaneously communicated via: (1) distinct shape/icon, (2) explicit text label, and (3) acoustic earcon sound.
- **Dyslexia Typography Mode**: Enforces letter spacing of >= 1.2pt, line height of >= 1.65x font size, semi-bold weights, and optional visual line-focus guide.
- **Deaf & Hard-of-Hearing (HOH) Mode**: Automatically injects synchronized text transcripts and visual sound wave ripples for listening drills.
- **Screen Reader Support**: Exposes semantic `accessible`, `accessibilityLabel`, `accessibilityRole`, and `accessibilityHint` props for TalkBack and VoiceOver.

## Interface Contract

### Key Types (`src/accessibility.ts`, `src/sensory.ts`)
```typescript
export interface StatusBadgeTriple {
  icon: 'checkmark' | 'close' | 'alert';
  label: string;
  color: string;
  earcon: EarconType;
}

export interface SensorySettings {
  dyslexiaFontEnabled: boolean;
  highContrastMode: boolean;
  deafHohTranscripts: boolean;
  hapticsEnabled: boolean;
}
```

### Exposed APIs
- `validateWcagContrast(fgHex: string, bgHex: string, isLarge?: boolean): boolean`: Returns true if contrast ratio meets WCAG 2.2 AA.
- `getAccessibleStatusIndicator(status: 'correct' | 'incorrect' | 'neutral'): StatusBadgeTriple`: Generates triple verification bundle.
- `buildScreenReaderProps(label: string, role: string, hint?: string): AccessibilityProps`: Returns platform accessibility props.

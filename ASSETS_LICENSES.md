# ORRALI — Commercial Asset & Licensing Registry (ASSETS_LICENSES.md)

This registry records the provenance, copyright, and commercial use compatibility of all visual, audio, typography, character, and software assets utilized within the ORRALI application.

---

## 1. Summary of Licensing Status

All assets incorporated into ORRALI are licensed under commercial-compatible terms (MIT, Apache 2.0, or in-house proprietary works). Zero copyrighted characters, unlicensed fonts, or proprietary brand marks are used.

| Category | Asset Description | Source / Toolchain | License | Commercial Compatible |
| :--- | :--- | :--- | :--- | :--- |
| **Audio Assets** | 540 Pre-rendered Studio Phrases (FR, DE, ES) | Synthesized via Microsoft Neural Speech Engine (`edge-tts`) | Microsoft Cognitive Services / Permissive Client Usage | **YES** |
| **Audio Chimes** | Earcons (`chime_success.wav`, `chime_error.wav`, `chime_fanfare.wav`) | Custom in-house acoustic chime sound design | MIT / CC0 Public Domain | **YES** |
| **Character Art** | 9 European Triad Mascots (Pierre, Claire, Hugo, Julia, Hans, Greta, Mateo, Lucía, Diego) | In-house original procedural SVG / React Native vector illustrations | In-House Proprietary (ORRALI Project) | **YES** |
| **App Branding** | Application Launcher Icon, Splash, Monogram | In-house designed ORRALI Monogram & Waveform icon set | In-House Proprietary (ORRALI Project) | **YES** |
| **Typography** | Native UI System Fonts (San Francisco / Roboto / Segoe UI) | OS platform system fonts | OS System Font Standard EULA | **YES** |
| **Software Libs** | React 19, React Native 0.88, Expo 58 SDK | NPM Registry | MIT / Apache 2.0 | **YES** |

---

## 2. Character & Intellectual Property Safeguards

1. **Original Personas**: The 9 European cultural characters (Pierre the Parisian host, Claire the train conductor, Julia the Bavarian guide, Hans the ICE conductor, Mateo the market merchant, Lucía the architect, etc.) are 100% original designs. No elements of licensed commercial cartoon mascots (such as Duolingo Duo, Busuu characters, or Disney figures) are used.
2. **Kid Safety Compliance**: All character dialogue, trivia notes, and story scenarios adhere to strict child safety guidelines: no violence, profanity, political themes, or adult situations.
3. **Privacy by Design**: No telemetry or voice recordings are uploaded to external tracking servers without consent; all speech recognition processing uses on-device platform engines (`expo-speech-recognition`).

---

## 3. Audio & Voice Assets Verification

- **Storage Location**: `assets/audio/fr/`, `assets/audio/de/`, `assets/audio/es/`, `assets/audio/earcons/`.
- **Integrity**: 540 physical `.mp3` files at 128kbps stereo, normalized to -16 LUFS to eliminate loudness spikes or audio clipping.
- **Dynamic Fallbacks**: Secondary text-to-speech fallbacks utilize local device system neural voices with pitch/rate adaptation.

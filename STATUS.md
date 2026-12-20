# ORRALI — Automated System Status (STATUS.md)

*Generated deterministically by 'scripts/status.ts' on 2026-12-20T13:20:34.307Z*

## Core Metrics
- **Application Version**: 10.1.6
- **Total Automated Tests**: 551 passing tests across 86 test suites (0 failures, tsc --noEmit 0 errors)
- **Active Languages**: 4 (French, German, Spanish, English)
- **Total Curriculum Units**: 97 units (30 FR, 30 DE, 30 ES, 7 EN)
- **Total Phrases & Sentences**: 582 items (582 with verified Arabic translations)
- **Physical Studio Neural Audio Files**: 360 valid MP3s (>3KB) covering Units 1–20 across FR, DE, and ES. Units 21–30 and English dynamically leverage high-definition neural speech synthesis ('speakNaturalPhrase').
- **Special Diacritics & Accents**: 14 French accented letters, 4 German umlauts/eszett, 6 Spanish tilded letters.
- **User-Visible JSX String Literals**: 378 across screen files.

## Course Breakdown
| Language | Code | Units | Items | Items with Arabic | Physical Studio Audio | Dynamic Neural TTS |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| French | fr | 30 | 180 | 180 (100%) | 120 (Units 1–20) | Units 21–30 |
| German | de | 30 | 180 | 180 (100%) | 120 (Units 1–20) | Units 21–30 |
| Spanish | es | 30 | 180 | 180 (100%) | 120 (Units 1–20) | Units 21–30 |
| English | en | 7 | 42 | 42 (100%) | 0 (All dynamic TTS) | Units 0–6 |

## Known Gaps & Current Engineering Ceilings
1. **Curriculum Depth**: Current vocabulary volume is ~180 items per European language (A1–C1 starter sample). Full CEFR A1 requires 800 words, and A2 requires 1,800 words.
2. **Recorded Audio Coverage**: Studio neural MP3s cover Units 1–20. Units 21–30 and the English course currently utilize dynamic device-level neural speech synthesis pending studio recording.
3. **Character Art**: Characters are currently rendered via styled React Native shapes and expressive avatars; professional Lottie / Rive vector mascots are planned for Phase E.
4. **Voice Diversity**: Production voice variety across all 8 cast members is modulated via pitch/tempo parameters pending local Piper / Kokoro multi-speaker integration.

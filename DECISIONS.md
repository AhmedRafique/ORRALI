# ORRALI Phase A2 Engineering Decisions Log

Each line documents an engineering decision, rationale, and scope boundary.

- 2026-12-20: R1 — Guard Level 0 XP awarding in App.tsx by checking `progress.completed[key]` first to ensure idempotent completion (+15 XP awarded once per lesson key).
- 2026-12-20: R2 — Unify Level 0 lesson keys in `src/screens/level0/constants.ts` across `HomeScreen.tsx` and `AlphabetModal.tsx` (`l0_alphabet`, `l0_numbers`, `l0_tens`) and require an 80% passing score on dynamic 8-question quizzes before enabling completion.
- 2026-12-20: R3 — Provide dedicated generator script `scripts/generate_letter_audio.py` for letter names, letter sounds, and numbers, plus separated UI playback in `AlphabetModal.tsx` via `AudioCoordinator`.
- 2026-12-20: R4 — Translate all 540 curriculum items across French, German, and Spanish into clear Modern Standard Arabic (`ar`) with `getMeaning` helper, and enforce via `scripts/audit_content.ts`.
- 2026-12-20: R5 — Implement `useRtl(instructionLang)` layout helper providing bidirectional styles and mirrored glyphs for Arabic mode.
- 2026-12-20: R6 — Migrate hard-coded strings on touched screens into `src/i18n.ts` and add `scripts/audit_i18n.ts` regression baseline.
- 2026-12-20: R7 — Add full accented letters (é, è, ê, ç) to French and umlauts (ä, ö, ü, ß) to German in `src/alphabetData.ts` and integrate them into lesson quizzes.
- 2026-12-20: R8 — Implement interactive SVG finger-tracing canvas using `react-native-svg` with single-line skeleton stroke paths and point-distance tolerance checking.
- 2026-12-20: R9 — Generate `STATUS.md` via `scripts/status.ts` reporting real verified counts, and sync `scripts/items.json` across all 582 course items.
- 2026-12-20: R10 — Strengthen `scripts/audit_audio.py` with `ffprobe` duration bounds (0.2s - 15s) and verify rejection of corrupt audio files.

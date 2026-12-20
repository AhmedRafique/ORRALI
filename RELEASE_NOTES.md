# ORRALI 10.1.5 (v10.1.5-gold-release) — Repo Audit Remediation Release (F-01 through F-19)

## Summary
ORRALI 10.1.5 directly implements the remediation plan from the 2026-12-20 repo review, resolving all confirmed blockers and critical defects (F-01 through F-19). This release establishes proper English TTS (`en-US`), purges 180 corrupted 1024-byte audio files, adds full 8-person character cast support with English personas, enables contextual Arabic lesson meanings, isolates letter and sound playback, filters numbers strictly to the course language, and enforces an automated CI audio integrity audit.

## Key Fixes & Deliverables
- **F-01 Resolved (English TTS Voice Profile):** Fixed `resolveNeuralVoiceProfile` to properly map `en` ➔ `en-US` with character-specific pitch/rate modulation, eliminating Spanish voice leaks in English lessons.
- **F-02 Resolved (180 Corrupt Audio Files Purged):** Deleted all 1024-byte placeholder dummy files from `assets/audio/`. Units 1–20 feature 360 genuine studio neural MP3s (>3KB), while Units 21–30 and English gracefully fall back to high-definition neural speech synthesis (`speakNaturalPhrase`).
- **F-03 Resolved (English STT Language Recognition):** Mapped `en-US` speech recognition accurately in `LessonScreen.tsx`, preventing English spoken exercises from defaulting to French.
- **F-04 Resolved (English Character Roster):** Added `adam`, `nora`, `mona`, and all 8 cast members (`lina`, `yaz`, `sami`, `hana`, `zaki`) with full avatar configs and character styles to `src/personas/roster.ts` and `src/personas/IllustratedCharacter.tsx`.
- **F-05 Resolved (Arabic Lesson Explanations):** Wired `instructionLang` into `LessonScreen.tsx` to display contextual Arabic translations for all intro phrases, speaking drills, and sentence scramble panels.
- **F-06 Resolved (Real Level 0 Lesson Modes):** Nodes 0.1, 0.2, and 0.3 on `HomeScreen.tsx` now open dedicated lesson tabs (`alphabet`, `numbers`, `tens`), track distinct completion status, award +15 XP, and display green `✓ DONE` checkmarks.
- **F-08 Resolved (Numbers Screen Language Filtering):** Filtered numbers strictly to `course.code`, eliminating English number card pollution in French, German, and Spanish lessons, and corrected duplicate React keys.
- **F-09 Resolved (Independent Letter Audio Playback):** Tapping letter cards plays only the letter name; tapping the IPA badge plays only the sound; tapping example words plays only the word — zero auto-chaining.
- **F-11 Resolved (English Phonics Consistency):** Standardized English phonics words (A: Apple/Ant/Axe, E: Egg/Elephant/Exit, I: Igloo/Ink/Iguana, O: Orange/Octopus/Ox) and corrected misplaced emojis.
- **F-16 & F-17 Resolved:** Removed ungrammatical `S'il tu plait` from French alternatives, and corrected Arabic translation of "two blocks" to `شارعين`.
- **F-18 & CI Audio Gate:** Built and verified `scripts/audit_audio.py` enforcing that all physical MP3 assets are non-empty and >3KB.
- **In-App Version Sync (10.1.5):** Updated across `package.json`, `app.json`, and `ProfileScreen.tsx`.
- **Verified 100% Quality Gate:** 86 test suites, 551 unit and integration tests passing with 0 failures and 0 TypeScript compilation errors.

---

# ORRALI 10.1.4 (v10.1.4-gold-release) — Dynamic App Localization, Age & Knowledge Onboarding, and Widget Tag Boundary Containment

## Summary
ORRALI 10.1.4 introduces live dynamic application localization (seamless Arabic and English UI rendering), a one-time initial onboarding survey capturing age and prior language knowledge with automatic curriculum mode adaptation, and containment of widget tags and badges to strictly prevent horizontal screen overflow.

## What's New
- **Dynamic App UI Localization (`src/i18n.ts`, `App.tsx`, `HomeScreen.tsx`):** Selecting Arabic as the instruction language immediately localizes the entire app interface — bottom navigation tab bar (تعلّم، تدرّب، تقدّم، الحساب), screen headers, hero CTA buttons, daily goal kicker, and lesson cards now display native Arabic typography.
- **One-Time Age & Prior Knowledge Onboarding Survey (`src/screens/InitialSurveyModal.tsx`):** Prompts first-time learners once for their age group (Child 6–12, Teen 13–17, Adult 18+) and starting language knowledge (Complete Beginner Level 0, Elementary A1–A2, Intermediate B1+). Automatically configures Kid Mode vs Adult Pro Mode and places intermediate learners directly into the adaptive placement test.
- **Widget Tag & Badge Boundary Containment:** Constrained all badges and pills across `HomeScreen.tsx` and `PracticeScreen.tsx` (`heroBadge`, `sparkBadge`, `leaguePill`, `badgePill`) with `maxWidth`, `flexShrink: 1`, and `numberOfLines={1}`, eliminating all horizontal tag overflow.
- **In-App Version Sync (10.1.4):** Updated across `package.json`, `app.json`, and `ProfileScreen.tsx`.
- **Verified 100% Quality Gate:** 86 test suites, 551 unit and integration tests passing with 0 failures and 0 TypeScript compilation errors.

---

# ORRALI 10.1.3 (v10.1.3-gold-release) — Deterministic GitHub Actions CI & Native Splash Cleanup

## Summary
ORRALI 10.1.3 completely eliminates all prototype grey monogram drawables from Android native launcher assets, configures clean solid color drawables for AAPT2 packaging, disables corrupt CI Gradle caching, and guarantees automated GitHub Release artifact delivery.

## What's New
- **Complete Elimination of Prototype Monogram Logo:** Replaced legacy `splashscreen_logo.png` and `ic_launcher_background.xml` with solid warm ivory XML color drawables (`#FAF8FC`). Android app launch is instantaneous with zero grey lines, zero monogram shapes, and zero visual stutter.
- **Deterministic GitHub Actions CI:** Bypassed corrupted runner Gradle cache (`cache-disabled: true`), resolved AAPT2 resource resolution, and configured automated APK and AAB release publishing for `v10.1.3`.
- **In-App Version Sync (10.1.3):** Updated across `package.json`, `app.json`, and `ProfileScreen.tsx`.
- **Verified 100% Quality Gate:** 86 test suites, 551 unit and integration tests passing with 0 failures and 0 TypeScript compilation errors.

---

# ORRALI 10.1.2 (v10.1.2-gold-release) — The Clean Native Launch & GitHub Actions CI Release

## Summary
ORRALI 10.1.2 permanently eliminates the prototype grey monogram splash screen, enforces a clean solid warm ivory native launch background across all Android density targets, resolves the GitHub Actions Gradle build pipeline, and establishes clean in-app version reporting (10.1.2).

## What's New
- **Complete Elimination of Prototype Splash Monogram:** Deleted all legacy `splashscreen_logo.png` raster files. Replaced native Android window background with clean solid warm ivory (`@color/splashscreen_background` #FAF8FC) across `Theme.App.SplashScreen`. The app now launches instantaneously without grey monogram lines or visual delay.
- **GitHub Actions CI Pipeline Fix:** Streamlined Android Gradle build steps with verified `setup-gradle@v3`, clean ProGuard rules, and automated GitHub Release publication with APK and AAB bundle attachments.
- **In-App Version Sync (10.1.2):** Standardized app version across `package.json`, `app.json`, and `ProfileScreen.tsx`.
- **Verified Green Quality Gate:** 86 test suites, 551 unit and integration tests passing with 0 failures and 0 TypeScript compilation errors.

---

# ORRALI 10.1.0 (v1.3.0-gold-release) — The SWE.1 Production Gold & Living Baseline Release

## Summary
The landmark 10.1.0 release establishes the official SWE.1 Software Requirements Specification baseline (`ORR-SRS-001`), completing all 31 atomic requirements across 19 living architecture units, 86 test suites, and 551 passing tests. It introduces the Level 0 Alphabet & Phonics Kindergarten Studio, CEFR C2 Native Mastery capstone diploma, centralized single-stream AudioCoordinator with zero audio bleed, 100% oral drill word translation coverage, direct app entry, and redesigned symmetrical vector character art.

## What's New
- **Complete SWE.1 Living Baseline (`artifacts/`):** Full spec-driven synchronization seeding 31 atomic software requirements across 8 specification units and 19 architectural component units, verified by independent code review (`review.md`) and quality qualification (`audit.md`).
- **Level 0 Phonics & Alphabet Foundation Hub (`src/alphabet.ts`, `src/screens/AlphabetModal.tsx`):** Interactive kindergarten phonics studio featuring full A–Z letter names, IPA sounds, 3 picture example words (English & Arabic), finger stroke order guidance, minimal acoustic sound pairs, and numbers 0–100 with audio.
- **CEFR C2 Native Mastery & Cultural Living Diploma (`src/milestones.ts`):** Complete progression ladder from Level 0 Kindergarten Phonics through Level 6 C2 Native Living Fluency, with expanded high-frequency conversational verbs across French, German, and Spanish.
- **Single-Stream AudioCoordinator (`src/audio.ts`):** Centralized mutex preemption ensuring atomic audio isolation across studio phrases, earcon chimes, and neural speech synthesis, eliminating multi-engine audio bleed.
- **100% Tap-to-Inspect Lexical Anatomy (`src/anatomy.ts`):** Comprehensive 1,900+ term bilingual dictionary and contextual lemmatizer eliminating all untranslated fallbacks and providing instant English translations in all lesson and speaking drills.
- **Redesigned Symmetrical Character Illustrations (`src/personas/IllustratedCharacter.tsx`):** High-resolution vector mascot portraits with natural eye-blink physics, breathing loops, and animated mouth speech sync for Pierre, Claire, Julia, Hans, Mateo, and Lucía.
- **Direct App Entry & Modern Branding:** Removed initial blocking onboarding modals and raw spinners; the app opens directly to the clean, spacious Home screen with high-contrast acoustic soundwave 'O' launcher branding.
- **Full Test Suite & Static Analysis:** 86 test suites, 551 tests 100% green with zero failures, and 0 TypeScript compilation errors.

---

# ORRALI 9.0.0 — The Master Fluency Certification Release

## Summary
The master 9.0.0 release achieves complete ecosystem maturity, culminating in multi-pillar CEFR simulation diplomas, high-pressure conversational retort duels, deep syntactic dependency tree visualization, minimal pairs phoneme clinics, and an exhaustive 3-round adversarial audit verifying 100% bug-free operation across 444 passing tests.

## What's New
- **Master Fluency Certification Ecosystem (Phase 9.0):** Official multi-pillar CEFR simulation diplomas (A1–C1) evaluating Acoustic Speed Listening, Syntax Tree Governance, Written Composition/Morphology, and Retort Cadence, sealed with cryptographic verification hashes and honors tiers (Honors, Gold, Silver).
- **Rapid Retort Conversational Duel & Pressure Drills (Phase 8.11):** 10-second countdown comebacks simulating native social curveballs (late arrivals, bill disputes, transit cancellations) with automated discourse filler recognition (*du coup, en fait, halt, na ja, a ver, o sea*) awarding Fluency Velocity bonuses.
- **Visual Grammar Dependency Tree & Syntax Radar (Phase 8.10):** Cognitive sentence parsing decomposing complex European Triad phrases into Subject, Predicate, COD/IO, and Subordinate clauses, featuring case governance highlights (German two-way prepositions, French preceding COD agreement, Spanish subjunctive triggers).
- **Minimal Pairs & Phoneme Diagnostic Clinic (Phase 8.9):** High-definition auditory discrimination sprints targeting language-specific phonetic pitfalls (French nasal vowels and rounded /y/ vs /u/, German umlauts and Ich/Ach-Laut, Spanish tap vs trill /ɾ/ vs /r/) with actionable mouth mechanics feedback.
- **3-Round Adversarial Full-Project Audit:** 100% clean verification across all 540 curriculum items, 90 grammar capsules, physical audio/earcon parity, morphology engines, state lifecycle, and SQLite/checkpoint persistence with 444 passing tests across 221 suites.

---

# ORRALI 8.0.0 — The Living Immersion

## Summary
The landmark 8.0.0 milestone converges visual, emotional, and comprehensive language education into an alive personal ecosystem.

## What's New
- **CEFR C1 Advanced Fluency Tier:** Sarcasm, cultural irony, philosophical debate, and literary analysis across French, German, and Spanish with the official C1 Milestone Exam and Gold Diploma (+75 XP).
- **Interactive 2D World Map:** Spatial memory UI replacing linear lesson lists with pan-and-zoom city districts (The Café, Train Station, City Center, Cultural Quarter, Tech Campus, University) with real-world 4-phase day/night lighting cycles.
- **Visual Personas & Dynamic Emotion Engine:** 9 European Triad characters with glowing chromatic mood rings and performance-driven facial reactions (happy on success, impressed on streaks, encouraging on grammar slips, confused on gibberish).
- **Generative Emotional TTS:** Mood-aware prosody synthesis modulating speech rate and pitch for surprised curveballs, warm greetings, and authoritative announcements with bulletproof offline device TTS fallback.
- **Video Immersion Lounge:** Native cultural video clips with interactive tap-to-pause bilingual subtitles, instant tap-to-save phrasebook integration, and global community cooperative goals.
- **Exhaustive Curriculum Completeness:** Modular data architecture (`src/content/`) with zero grammatical or lexical gaps across A1, A2, B1, B2, and C1.

---

# ORRALI 7.5.0 — Video Immersion Lounge & Cooperative Goals
- Contextual native video clips across culinary, cultural, and transit themes.
- Interactive bilingual subtitles with word-by-word inspector and auto-pause.
- Cooperative global community goals (e.g. collective 10,000 Parisian coffees ordered).

---

# ORRALI 7.4.0 — Generative Emotional TTS
- Dynamic prosody shaping for European Triad character personas.
- Mood-aware inflections (`surprised_curveball`, `warm_greeting`, `encouraging_correction`, `authoritative`, `celebratory`).
- Offline-first device TTS fallback.

---

# ORRALI 7.3.0 — Interactive 2D World Map
- Spatial memory navigation across 6 European Triad city districts.
- 4-phase real-world day/night lighting cycles (Dawn, Day, Twilight, Midnight OLED).

---

# ORRALI 7.2.0 — Visual Personas & Dynamic Emotion Engine
- 2D animated character portraits with glowing chromatic mood rings.
- European Triad character roster with progressive relationship tiers.

---

# ORRALI 7.1.0 — CEFR Exhaustive Completeness
- Modular content data layer restructuring into `src/content/`.
- Symmetrical European Triad Unit 21 expansion across French, German, and Spanish.

---

# ORRALI 7.0.0 — Beyond the Familiar

## Summary
The 7.0.0 ecosystem release establishes a relational repository layer and advances the app's architecture for reliable data access and synchronization.

## What's New
- **Relational Repository Layer:** Added a repository abstraction over the app's persistence model, with focused tests.
- **Learning Ecosystem:** Builds on the 6.4.0–6.9.0 learning intelligence, real-life missions, writing, listening, coaching, learning-world, and offline-pack releases.

---

# ORRALI 6.9.0 — Supporting Ecosystem & Offline Packs
- Daily Briefing, Smart Review Queue, and Survival Mode.
- False Friends Trainer and downloadable offline pack management.

---

# ORRALI 6.8.0 — Learning World & Living Characters
- Illustrated 2D world exploration.
- Recurring character personas and narrative continuity across missions.

---

# ORRALI 6.7.0 — Personal AI Coach & Smart Phrasebook
- Contextual conversational memory and a multi-mode personal tutor.
- Saved phrases across activities and Grammar Radar.

---

# ORRALI 6.6.0 — Speak Naturally & Listening World
- Visual pronunciation skill maps for French, German, and Spanish.
- Acoustic cadence and intonation metrics with a progressive audio library.

---

# ORRALI 6.5.0 — Writing Lab & Pedagogical Correction Engine
- Interactive writing challenges with an eight-point correction debrief.
- Deterministic grammar scanners for French, German, and Spanish.

---

# ORRALI 6.4.0 — Learning Intelligence Foundation
- Standardized learning events and a learner knowledge model that separates mastery from confidence.
- Explainable recommendations and dynamically generated Quick, Balanced, and Deep sessions.
- Real-life mission framework with communicative intent validation and multi-metric scoring.

---

# ORRALI 6.3.0 — Core Reliability Edition (Full System Audit & Correctness Certified)

## Summary
Milestone 6.3.0 is ORRALI's landmark reliability release, resolving all architectural and pedagogical findings from independent static audits and adversarial stress tests. It rebuilds the CEFR placement engine around authentic curriculum metadata, implements full intent validation across all conversational roleplay scenarios and turns, resolves dual-storage race conditions with timestamp reconciliation, and integrates real historical attempt data from SQLite into the Mistake Clinic.

## What's New in 6.3.0
- **Authentic CEFR Placement Mapping (`src/placement.ts` & `src/screens/PlacementTestModal.tsx`):**
  - Rebuilt question pools and lesson unlocks around authentic `lesson.level` metadata rather than fixed index offsets.
  - Dynamically unlocks 10 units for A2 and 12 units for B1 in French and German, and 8 units for A2 and 12 units for B1 in Spanish.
  - Requires explicit passing evidence across all prerequisite tiers and B2 questions before awarding B2 certification.
- **Complete Roleplay Intent Validation (`src/companion/roleplay.ts` & `src/screens/RoleplayModal.tsx`):**
  - Implemented strict semantic keyword and communicative objective validation for every turn across all 5 scenarios (Paris Café, Paris Hotel, Munich Station, Munich Bakery, Madrid Tapas).
  - Fixed Spanish completion message bug that previously identified all non-French conversations as German.
- **Dual-Storage Timestamp Reconciliation (`src/store.ts`):**
  - Added internal `_savedAt` timestamps to serialized progress payloads.
  - `loadProgress()` reads both SQLite and AsyncStorage, compares timestamps, loads the newer record, and heals the lagging store automatically.
- **SQLite Historical Attempt Tracking for Mistake Clinic (`src/db.ts` & `src/screens/MistakeClinicModal.tsx`):**
  - Added `getItemAttemptStatsFromDb()` querying real lifetime pass/fail counts from the relational `exercise_attempts` table.
- **Speech Recognition Settlement Window (`src/screens/ShadowStudioModal.tsx`):**
  - Added a 350ms settlement window and `latestTranscriptRef` to eliminate timing race conditions on recognition stop.
- **Honest Local Checkpoint Labeling (`src/screens/ProfileScreen.tsx`):**
  - Clarified UI to accurately represent local SQLite WAL checkpoints with AsyncStorage mirroring.
- **TDD Quality Score:**
  - **208 automated unit tests passing** (`npm test`) across all 88 test suites with **0 TypeScript errors** (`tsc --noEmit`).

---

# ORRALI 6.2.0 — Adaptive CEFR Placement Test Edition
- Dynamic multi-tier placement test allowing experienced learners to test out of elementary units.
- Auto-completes prerequisite chapters, sets mature SM-2 intervals (21 days), and awards retroactive Gold Diplomas and XP bounties.

---

# ORRALI 6.1.0 — Café Library Reading Lounge Edition
- Continuous multi-paragraph cultural stories in Paris, Munich, and Madrid.
- Tap-to-inspect anatomy popovers with chromatic gender badges and neural audiobook read-aloud.
- Cultural comprehension certification quiz awarding +20 XP.

---

# ORRALI 6.0.0 — Shadowing Studio Mimicry Engine Edition
- Side-by-side native listening, microphone recording, acoustic cadence matching, and instant feedback pills.
- Clean native microphone and speech recognition lifecycle management.

---

# ORRALI 5.9.0 — The Verb Gym Edition
- Slot-machine rapid conjugation drills across present and past tenses for French, German, and Spanish.
- Form input evaluation ignoring case, whitespace, and punctuation.

---

# ORRALI 5.8.0 — 3-Minute Express Review Edition
- 90-second swipe-based fast-track review to quickly clear 5 urgently due cards and save daily streaks.
- Contextual Home screen widget appearing dynamically when reviews are due.

---

# ORRALI 5.7.0 — Radio Lab Audio Dictation Edition
- Native connected speech dictation, cloze target blank generation, and distractor bank assembly.
- Acoustic liaison (/z/, /t/), German contraction, and Spanish sinalefa analysis.

---

# ORRALI 5.6.0 — Visual Chromatic Gender Immersion Edition
- Subconscious color-coding: Cobalt Blue ♂ (Masc), Rose Crimson ♀ (Fem), Sage Emerald ⚲ (Neut) across Word Tiles, Anatomy Pills, and Lexicon.
- Elided French noun gender resolution (l'addition, l'eau, l'hôtel).

---

# ORRALI 5.5.0 — Hands-Free Commuter Audio Edition
- Pimsleur-style English prompt -> thinking pause -> normal speed (1.0x) -> slow phonetic repeat (0.72x) audio loop.
- One-handed walking player UI with large touch controls.

---

# ORRALI 5.4.0 — Production Hardened Edition
- Fixed cloud sync checksums, roleplay intent checking, sequence-aware pronunciation alignment, clinic workout preservation, Spanish tutor knowledge, theme persistence, and audio resource cleanup.

---

# ORRALI 5.3.0 — The All-Stars Master Edition
- Dual-speed audio (Normal 🔊 & Turtle 🐢), CEFR Milestone Exams & Diplomas, Sentence Anatomy, Daily Word of the Day.

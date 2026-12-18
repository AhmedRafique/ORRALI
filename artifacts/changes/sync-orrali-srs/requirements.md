# Requirements: Complete SWE.1 ORRALI Software Requirements Specification (ORR-SRS-001)

**Tickets**: none

**Work-ID**: `sync-orrali-srs`

**Track**: change

**Created**: 2026-12-18

**Source**: none

**Status**: Draft

**Investigation record**: `investigation.md` (beside this file)

**Review CSV**: `requirements.csv` (beside this file) — GENERATED from this
document for Excel sign-off; never hand-edited, never a source of truth

> ## This document is SOLUTION-FREE
>
> Requirements are written BEFORE the solution and must read as though no
> implementation existed yet. **Nothing in this document names code**: no file
> or directory paths, no function / method / macro / variable / struct / field
> / register identifiers, no type names or signatures, no code snippets, no
> `path:symbol` references, and no "as implemented in …" phrasing.
>
> State WHAT the system must do, in the project's own domain language —
> observable inputs, outputs, states, transitions, timing, limits and error
> behaviour. Define data by its **domain name in plain words** plus unit,
> value range, resolution and default — never by its code identifier or its
> storage type (`the requested lamp current, in mA, 0–1500, default 0`, not
> `uint16 u16LampCurrentReq`).
>
> The ONE allowed exception is the **component / module names the project
> itself uses** (the Header's `Components` row and Baseline context): they
> scope the work, they are not a design.
>
> The Analyst still reads the code — that is mandatory — but the investigation
> record (files read, symbols, signatures, build facts, dependency refs) goes
> in **`investigation.md`** beside this file, which `/lite.design` reads as
> its starting knowledge. HOW the change is built is decided later, in
> `design.md`.

## Header

| Field          | Value                                                          |
| -------------- | -------------------------------------------------------------- |
| ID             | —                                                              |
| Submitted on   | 2026-12-18                                                     |
| Modified on    | 2026-12-18                                                     |
| Type           | Requirement                                                    |
| Summary        | Implement and synchronize complete SWE.1 ORRALI Software Requirements Specification across all 27 requirement areas |
| Status         | In Work                                                        |
| Release        | v10.0.0                                                        |
| Project type   | Non-AUTOSAR — evidence cited in investigation.md               |
| Safety Level   | N/A                                                            |
| Components     | Curriculum, AudioCoordinator, LexiconAnatomy, AlphabetPhonics, GrammarTenses, SpeechRecognition, ReadingLab, WritingLab, ExerciseEngine, AssessmentMastery, FSRSAdaptiveScheduler, DesignSystemUIX, MascotCompanion, GamificationLeagues, ParentDashboard, AccessibilityEngine, LocalizationEngine, ContentQualityPipeline, SecurityChildProtection, PlatformPerformance, RelationalPersistence, AnalyticsTelemetry, EthicalMonetization, ReleaseVerification |
| Change type    | In-project                                                     |
| Delivery       | N/A                                                            |

## Why

The language learning platform requires an authoritative, complete, and unambiguous software requirements specification conforming to automotive software engineering standards (Document ORR-SRS-001). Historical evaluations of early prototypes highlighted recurring defect patterns including visual crowding, untranslated vocabulary in interactive oral drills, overlapping and concurrent audio playback across foreign languages, compressed mascot illustrations with static pedagogical advice, and absence of strict child data protection. Synchronizing the entire specification baseline across all twenty-seven core domains guarantees that educational progression from Level 0 kindergarten phonics to C2 native mastery, single-stream audio coordination, full tap-to-inspect vocabulary breakdown, child-safe parental controls, and multi-platform accessibility are comprehensively governed, implemented, and verified.

## What changes

Establishes the formal software requirements specification for the product across twenty-seven requirement areas: vision and core pedagogy, onboarding and profile management, curriculum architecture, alphabet and literacy foundations, vocabulary and lexicon, grammar and parts of speech, tenses and timelines, speaking and pronunciation, listening and audio, reading comprehension, writing and composition, exercise engine, assessment and mastery, adaptive learning and spaced repetition, visual design and user experience, characters and animation, gamification and motivation, parent and teacher oversight, accessibility compliance, localization, content quality assurance, safety and child privacy, platform performance budgets, data persistence and offline synchronization, analytics and telemetry, ethical monetization boundaries, and multi-device release acceptance governance.

## Baseline context

- **Baseline REQs touched**: `none — no baseline yet`
- **Baseline areas touched**: `none — green-field specification`

## Investigation reference

- **Investigation record**: `investigation.md` — 32 files read, written 2026-12-18
- **Project type**: Non-AUTOSAR _(deciding evidence is cited in `investigation.md`)_
- **Components / modules in scope**: Curriculum, AudioCoordinator, LexiconAnatomy, AlphabetPhonics, GrammarTenses, SpeechRecognition, ReadingLab, WritingLab, ExerciseEngine, AssessmentMastery, FSRSAdaptiveScheduler, DesignSystemUIX, MascotCompanion, GamificationLeagues, ParentDashboard, AccessibilityEngine, LocalizationEngine, ContentQualityPipeline, SecurityChildProtection, PlatformPerformance, RelationalPersistence, AnalyticsTelemetry, EthicalMonetization, ReleaseVerification
- **Capabilities the system already provides here**: Offline-first mobile language learning engine with 90 European Triad units (French, German, Spanish), 551 automated unit tests, single-stream audio preemption, FSRS memory modeling, and preliminary parent dashboard utilities.
- **Constraints the change must respect**: Solution-free specification, strict single-stream audio playback with zero cross-talk, COPPA and GDPR child privacy mandates, WCAG 2.2 Level AA accessibility compliance, minimum 60 frames per second rendering budget, and cold launch within 2.5 seconds.
- **Related in-flight work**: `None`

## Input Coverage

| IN    | Change-request item                            | Covered by                     |
| ----- | ---------------------------------------------- | ------------------------------ |
| IN-01 | Area VIS: Continuous curriculum architecture from zero knowledge to C2 mastery | REQ-001 |
| IN-02 | Area ONB: Clear first-launch onboarding, profile setup, and language selection | REQ-002 |
| IN-03 | Area CUR: Hierarchical curriculum structure, spiral review, and prerequisite graph | REQ-001, REQ-003 |
| IN-04 | Area ALP: Level 0 phonics, letter tracing, minimal sound pairs, and diacritics | REQ-003, REQ-031 |
| IN-05 | Area VOC: Master lexicon registry, semantic clustering, and word cards | REQ-004 |
| IN-06 | Area GRM: Grammar point registry, morphological error feedback, and inflection rules | REQ-005 |
| IN-07 | Area TNS: 12-tense coverage, animated timelines, contrast drills, and conjugation tables | REQ-006 |
| IN-08 | Area SPK: Phoneme-level pronunciation scoring, mouth animations, and speech drills | REQ-007, REQ-031 |
| IN-09 | Area AUD: Native voice assets, dual-speed playback, and loudness normalization | REQ-008 |
| IN-10 | Area RDG: Graded bilingual readers, read-aloud highlighting, and comprehension checks | REQ-009 |
| IN-11 | Area WRT: Progressive writing path, spelling validation, and composition feedback | REQ-010 |
| IN-12 | Area EXE: Multi-modal exercise engine supporting 25 activity types and distractor integrity | REQ-011 |
| IN-13 | Area ASM: Adaptive placement testing, objective item mastery gates, and checkpoints | REQ-012 |
| IN-14 | Area ADP: Spaced repetition scheduling, dynamic difficulty adjustment, and fatigue detection | REQ-013 |
| IN-15 | Area UIX: Unified design system tokens, visual hierarchy, and responsive layouts | REQ-014 |
| IN-16 | Area CHR: Articulated mascot companions, viseme mouth synchronization, and contextual feedback | REQ-015 |
| IN-17 | Area GAM: XP progression, streak protection shields, quest systems, and fluency leagues | REQ-016 |
| IN-18 | Area PAR: Comprehensive parent dashboard, screen time limits, and teacher roster tools | REQ-017 |
| IN-19 | Area ACC: Complete accessibility compliance and WCAG 2.2 AA conformance | REQ-018, REQ-030 |
| IN-20 | Area LOC: Multilingual localization, RTL Arabic mirroring, and text expansion resilience | REQ-019 |
| IN-21 | Area CQA: 5-stage publishing quality pipeline and automated curriculum playthrough bot | REQ-020 |
| IN-22 | Area SEC: COPPA, GDPR, and Egyptian child privacy protections and consent verification | REQ-021 |
| IN-23 | Area PRF: Platform performance budgets, cold start latency, frame rates, and crash limits | REQ-022 |
| IN-24 | Area DAT: Offline-first execution, encrypted local storage, and monotonic sync | REQ-023 |
| IN-25 | Area ANL: Privacy-preserving learning analytics and cohort retention measurement | REQ-024 |
| IN-26 | Area MON: Ethical monetization boundaries, purchase gating, and zero child advertising | REQ-025 |
| IN-27 | Area REL: Multi-device release governance and 10-category harsh quality acceptance rubric | REQ-026 |
| IN-28 | Level 0 kindergarten phonics foundation to C2 native fluency progression | REQ-001, REQ-003, REQ-031 |
| IN-29 | Single-stream audio coordinator guaranteeing atomic preemption and zero audio bleed | REQ-008, REQ-027 |
| IN-30 | 100% tap-to-inspect translation and lexical anatomy across all learning items | REQ-004, REQ-028 |
| IN-31 | Child-safe arithmetic parent gate protecting settings, purchases, and data management | REQ-017, REQ-029 |

## Requirements

### REQ-001 — Continuous Zero-to-Mastery Curriculum Architecture

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-001                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Continuous curriculum progression spanning Level 0 Foundations to Level 6 C2 Mastery |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

The system shall provide an unbroken, self-contained educational curriculum for each target language pack that advances learners across seven progressive tiers: Level 0 Foundations (alphabet, sounds, and first words), Level 1 (CEFR A1), Level 2 (CEFR A2), Level 3 (CEFR B1), Level 4 (CEFR B2), Level 5 (CEFR C1), and Level 6 (CEFR C2 Native Mastery). The curriculum hierarchy shall follow a strict containment tree consisting of Level, Unit, Lesson, Activity, and Item. Every unit shall declare a central communicative theme, at least three measurable "can-do" functional objectives, target vocabulary, target grammar focus, phonetic focus, and an authentic cultural note. Every lesson shall execute the pedagogical sequence: warm-up review, introduce, guided practice, free practice, produce, check, and celebrate. Every lesson shall introduce no more new items than permitted by the learner's age band: at most 4 new items for Little (ages 4–6), at most 6 for Kids (ages 7–11), at most 8 for Teens (ages 12–17), and at most 10 for Adults (ages 18 and older). Items shall reappear in at least five distinct communicative contexts across at least three language skills over a minimum of four weeks of study.

**Acceptance Criteria**:

1. **Given** a learner enrolled in any supported language pack, **When** reviewing the complete curriculum roadmap, **Then** all seven levels from Level 0 to Level 6 are accessible through prerequisite progression without requiring external educational materials.
2. **Given** a learner in the Little age band starting a new lesson, **When** new curriculum concepts are presented, **Then** the lesson introduces at most 4 new items and delivers all instructions via spoken audio and visual illustrations without requiring text reading.
3. **Given** an automated curriculum build verification pass, **When** any lesson references a vocabulary or grammar item that was neither previously unlocked nor glossed in place, **Then** the curriculum validator halts publication and flags the missing prerequisite dependency.

**Safety mechanisms touched**: None

---

### REQ-002 — Guided Onboarding and Multi-Profile Management

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-002                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Self-explanatory onboarding flow, age gating, and multi-profile device support |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

On first application launch, the system shall present a welcoming scene wherein the companion character explains the application's core purpose in twenty seconds or less, accompanied by a prominent and visible skip control. Every onboarding screen shall state in one concise sentence what the screen is and why the learner sees it. The system shall prompt for the learner's preferred user interface instruction language (Arabic or English) and target language prior to displaying curriculum content. The system shall elicit the learner's age band via a neutral birth-year gate that does not indicate a preferred answer. The system shall support up to six independent learner profiles per device, with each profile maintaining isolated learning progress, settings, and mascot companions. The system shall support guest usage with local persistence and allow subsequent account association without progress loss. Onboarding duration excluding the optional placement test shall not exceed three minutes.

**Acceptance Criteria**:

1. **Given** a first-time application launch, **When** the opening welcome scene appears, **Then** the companion character introduction finishes within 20 seconds, and activating the skip control immediately navigates to language selection.
2. **Given** an active device with 6 configured learner profiles, **When** an adult attempts to register a seventh profile, **Then** the system prevents registration and indicates that the maximum capacity of 6 profiles has been reached.
3. **Given** an interrupted onboarding session, **When** the application is reopened, **Then** the system automatically resumes at the exact step where interruption occurred.

**Safety mechanisms touched**: None

---

### REQ-003 — Alphabet Phonics and Letter Tracing Foundation

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-003                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Letter phonics, guided stroke tracing, minimal sound pairs, and script diacritics |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

For every alphabetic language pack, Level 0 shall teach each letter's name, primary phonemic sound, uppercase and lowercase glyphs, and at least three illustrative example words accompanied by pictures. Each letter introduction shall follow the five-step sensory sequence: hear the sound, observe the animated stroke formation, trace the letter with a finger, vocalize the sound, and identify the letter in an illustrative picture word. Letter tracing shall enforce stroke direction and order using a ghost visual guide; invalid strokes shall be gently corrected without aborting the activity. The system shall explicitly differentiate letter names from phonemic sounds with visible labels. The system shall provide minimal-pair auditory discrimination drills for all sound contrasts identified as confusable for the learner's native language. The in-app keyboard shall provide full access to all special characters and diacritics of the target language.

**Acceptance Criteria**:

1. **Given** an active letter tracing exercise, **When** a learner draws a stroke in reverse or out of order, **Then** the system displays a corrective directional animation without terminating the exercise or penalizing score.
2. **Given** an Arabic native speaker studying English, **When** practicing listening discrimination, **Then** the system prioritizes minimal-pair contrast drills targeting phonemic absences in Arabic (including voiceless bilabial plosive versus voiced bilabial plosive, and voiced labiodental fricative versus voiceless labiodental fricative).
3. **Given** a Level 0 completion evaluation, **When** checking advancement criteria, **Then** completion is awarded only when the learner achieves at least 90% accuracy over their last 10 attempts across at least 3 distinct calendar days in both audio-to-letter and letter-to-sound directions.

**Safety mechanisms touched**: None

---

### REQ-004 — Master Lexicon and Semantic Word Exploration

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-004                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Verified bilingual lexical database, semantic clustering, and interactive word cards |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

The system shall maintain a master bilingual lexicon containing for each entry: base lemma, part of speech, international phonetic alphabet transcription, curriculum level, frequency rank, at least one verified translation per supported instruction language, definition, at least two contextual example sentences, native human audio, illustration for concrete terms, inflected forms, grammatical gender where applicable, register tag, and domain tags. Polysemous vocabulary shall be stored per distinct word sense, with exercises displaying only the specific sense relevant to the lesson context. The curriculum shall attain cumulative vocabulary minimums of 800 lemmas at Level 1, 1,800 at Level 2, 3,500 at Level 3, 6,000 at Level 4, 10,000 at Level 5, and 16,000 at Level 6. Interactive word cards shall display illustration, spoken word at normal (1.0x) and slow (0.72x) speeds, translation, example sentence, and part of speech, triggering audio output within 150 milliseconds of touch. For gendered languages, nouns shall strictly display their associated gendered article.

**Acceptance Criteria**:

1. **Given** any lesson sentence displayed on screen, **When** the learner taps any individual word token, **Then** an inspect card appears displaying accurate translation, grammatical role, and native pronunciation audio within 150 ms.
2. **Given** a German or French noun presentation, **When** the noun is displayed in an exercise or vocabulary card, **Then** the gendered definite article is displayed alongside the noun.
3. **Given** child profiles (Little, Kids, Teens), **When** browsing vocabulary or receiving exercises, **Then** profane and vulgar language is strictly blocked from appearance.

**Safety mechanisms touched**: None

---

### REQ-005 — Grammar Progression and Morphological Error Analysis

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-005                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Structured grammar hierarchy, inflection engine, and pedagogical morphological error classification |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

The grammar registry shall store for each grammar point: unique identifier, title, level, formation rules, usage rules, at least five verified examples, common learner errors, native language contrast notes, and at least twelve practice exercise items. Grammar lessons shall adhere to the pedagogical sequence: See, Notice, Rule, and Try; rule definitions shall not exceed forty words for Levels 0 through 2. Little-band lessons shall omit abstract linguistic terminology and teach structural patterns through illustrative examples, mascot character actions, and animations. The system shall incorporate a morphological analyzer that evaluates learner free-text responses and categorizes errors into at least agreement, tense, word order, article, preposition, pronoun, spelling, and missing word. When an incorrect response is submitted, feedback shall explicitly state what was wrong, the governing rule reference, and the corrected sentence; bare negative labels such as "Wrong" without justification shall never be shown.

**Acceptance Criteria**:

1. **Given** a free-text grammar exercise, **When** a learner submits an answer with a subject-verb agreement error, **Then** the system identifies the error as an agreement defect, highlights the conflicting tokens, and displays the underlying agreement rule and correct form.
2. **Given** an automated unit test suite, **When** running verification against the inflection engine across all registry verbs, tenses, and grammatical persons, **Then** 100% of generated conjugations match human-verified reference tables with zero discrepancies.
3. **Given** a sentence construction exercise for Kids, Teens, or Adults, **When** the learner arranges sentence components, **Then** the interface displays color-coded grammatical role chunks (subject, verb, object, prepositional phrase) to reinforce syntactic order.

**Safety mechanisms touched**: None

---

### REQ-006 — Tense Mastery and Dynamic Timelines

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-006                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Comprehensive tense coverage, animated temporal timelines, and contrast drills |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

The English language pack shall cover all twelve standard tenses (present simple, present continuous, present perfect, present perfect continuous, past simple, past continuous, past perfect, past perfect continuous, future simple, future continuous, future perfect, future perfect continuous) as well as periphrastic future constructions. Every tense lesson shall feature an interactive animated timeline showing temporal coordinates relative to the present moment, affirmative, negative, question, and short-answer formulas, at least three usage contexts, characteristic time signal words, and contrastive comparison against previously learned related tenses. Each tense shall maintain at least sixty distinct practice items distributed over at least six exercise interaction kinds. The system shall track learner mastery per tense and per verb-tense combination, displaying a diagnostic mastery heatmap on the progress dashboard.

**Acceptance Criteria**:

1. **Given** an active tense lesson, **When** the learner navigates through the tense introduction, **Then** the system presents an animated timeline illustrating whether the event is a point, duration, or sequence relative to the present moment.
2. **Given** an advanced tense contrast exercise, **When** two competing tenses are evaluated, **Then** the learner must identify the correct tense based on time signal indicators and receive pedagogical rationale for why the alternative tense is invalid.
3. **Given** a learner review session, **When** recurring tense errors are detected in the learner's history, **Then** the adaptive scheduler automatically enqueues targeted remedial drills focused on the specific failing verb-tense pairs.

**Safety mechanisms touched**: None

---

### REQ-007 — Phoneme-Level Pronunciation Evaluation and Speaking Drills

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-007                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Speech evaluation, phoneme-level scoring, child voice acoustic tuning, and non-speaking parity |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

The system shall provide interactive speaking activities comprising repetition, question answering, picture description, scripted role-play, and open conversation. Speech recognition models shall be acoustically calibrated per language pack, with dedicated child-voice acoustic models deployed for Little (ages 4–6) and Kids (ages 7–11) profiles. Pronunciation shall be scored at phoneme granularity on a 0 to 100 point scale, enforcing a passing threshold of at least 70 points and an excellence threshold of at least 85 points. Feedback shall highlight specific mispronounced phonemes, present an anatomical mouth-position animation, and offer minimal-pair corrective drills. When microphone access is withheld, denied, or noisy, the system shall provide equivalent non-speaking exercise alternatives and shall not reduce learner experience points or mastery ratings. Recognition results and pronunciation feedback shall appear within 2.0 seconds after speech terminates.

**Acceptance Criteria**:

1. **Given** a spoken repetition drill, **When** the learner finishes speaking, **Then** the system displays overall score and per-word phoneme highlights within 2.0 seconds.
2. **Given** a learner who denies microphone permissions, **When** advancing through lessons containing speaking items, **Then** the system automatically presents non-speaking text and listening equivalents without penalizing XP or blocking level advancement.
3. **Given** ambient background noise exceeding intelligible thresholds, **When** the learner attempts to record speech, **Then** the system prompts for a clean retry and records neither a failure nor an accuracy deduction.

**Safety mechanisms touched**: None

---

### REQ-008 — Single-Stream Audio Coordination and Preemption

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-008                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Central single-stream audio coordinator, atomic preemption, and language boundary isolation |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

The system shall route all audio playback through a centralized single-stream audio coordinator guaranteeing that at most one voice or speech stream plays at any given instant. Initiating any new audio playback shall immediately halt, release, and preempt any ongoing speech synthesis, phrase audio, or earcon chime within 100 milliseconds. Every audio clip shall carry an embedded ISO language tag; the audio manager shall strictly reject playback of any asset whose language tag does not match the allowed target language of the active exercise, logging any violation as a critical content defect. Core curriculum audio for Levels 0 through 2 shall utilize studio-recorded native human voices. The learner shall be able to toggle playback between normal (1.0x) and pitch-preserved slow (0.72x to 0.75x) speeds. Audio loudness across all voice assets shall be normalized to −16 LUFS ± 1 LUFS. Tap-to-sound latency shall not exceed 150 milliseconds.

**Acceptance Criteria**:

1. **Given** an ongoing voice playback or earcon sound effect, **When** a new audio playback action is initiated, **Then** the active audio stream is halted and released within 100 ms, ensuring zero audio overlapping or cross-talk.
2. **Given** an active English exercise, **When** an audio asset tagged with a French or German language code is requested, **Then** the coordinator suppresses playback, emits no sound, and records a language isolation defect.
3. **Given** a learner tapping an audio playback button, **When** measuring latency on reference devices, **Then** sound emission commences within 150 ms.

**Safety mechanisms touched**: None

---

### REQ-009 — Graded Bilingual Reading and Text Comprehension

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-009                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Graded bilingual readers, synchronized read-aloud highlighting, and comprehension validation |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

Graded texts for Levels 1 through 3 shall contain at least 95% vocabulary that the learner has previously encountered in the curriculum or that is glossed in place. Texts shall support synchronized read-aloud playback with word-level visual highlighting and tap-on-word inspection that immediately presents the corresponding word card. Every reading passage shall include at least three comprehension questions encompassing at least two distinct question formats. Reading materials for the Little age band shall utilize picture-book formats with interactive page navigation and tap-to-hear pronunciation on every word. Reading selections shall span authentic level-appropriate genres including signs, public menus, messaging dialogues, formal correspondence, journalistic articles, and literature for advanced tiers.

**Acceptance Criteria**:

1. **Given** a graded reading passage, **When** the learner activates read-aloud playback, **Then** the text highlights each spoken word in synchrony with audio within ±100 ms.
2. **Given** an unfamiliar word in a graded reader, **When** the learner taps the word token, **Then** a definition popover displays meaning, part of speech, and native audio without terminating passage playback.
3. **Given** a submitted reading passage, **When** an automated text analysis executes, **Then** the passage's lexical and syntactic complexity score must match the target level range or publication is blocked.

**Safety mechanisms touched**: None

---

### REQ-010 — Progressive Writing Path and Composition Assessment

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-010                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Stepwise writing curriculum, spelling correction, and objective composition rubrics |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

The writing curriculum shall progress through sequential tiers: letter formation, single words, phrases, complete sentences, structured paragraphs, and full multi-paragraph compositions following the level framework. The system shall deliver copy-writing, dictation, sentence construction, guided composition, and open free-writing prompts. Spelling validation shall supply the correct orthographic form along with the governing spelling rule, with tolerance thresholds configured per age band. Finger handwriting recognition shall be supported for letters and basic words in Levels 0 and 1. Open free-writing feedback shall evaluate grammar, vocabulary range, discourse cohesion, and prompt task fulfillment against published level descriptors, citing specific grammar or vocabulary registry identifiers for all corrective notes. Typing speed shall have zero impact on evaluation scores.

**Acceptance Criteria**:

1. **Given** a free-writing composition prompt, **When** a learner submits their written response, **Then** the evaluation engine returns feedback on grammar, vocabulary, and cohesion referencing specific registry rules.
2. **Given** an automated writing critique, **When** any feedback observation cannot be traced to a verified grammar or vocabulary rule ID, **Then** the ungrounded observation is withheld from presentation.
3. **Given** a learner composing an answer on an on-screen keyboard, **When** recording elapsed input time, **Then** the final correctness score and XP reward depend exclusively on linguistic accuracy without penalty for typing duration.

**Safety mechanisms touched**: None

---

### REQ-011 — Multi-Modal Exercise Engine and Distractor Integrity

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-011                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | 25 interactive exercise types, distractor validation, three-step hint ladders, and immediate evaluation |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

The exercise library shall provide at least twenty-five distinct interaction types: multiple choice, picture match, audio match, word order, fill in the gap, type the answer, speak, listen and tap, drag and drop, matching pairs, flashcards, letter tracing, spot the error, bidirectional translation, sentence transformation, dictation, dialogue conversation, story choice, memory pairs, spelling builder, semantic categorisation, timeline sort, cloze passage, chunk construction, and role-play simulation. Each exercise definition shall store prompt, accepted answer variants, distractor generation rules, explanatory feedback, three-step hint ladder, skill tags, and difficulty rating. A pre-publication validator shall verify that no distractor can be construed as an acceptable answer and that every item possesses at least one valid solution. Evaluation feedback shall appear within 300 milliseconds of submission. Incorrectly answered items shall reappear at least once within the same lesson session. Every exercise shall offer an "I don't know" action that reveals the solution without score penalties.

**Acceptance Criteria**:

1. **Given** an exercise generation pass, **When** multiple-choice distractors are generated, **Then** the distractor validator proves that none of the generated incorrect options match any valid answer variant.
2. **Given** an active exercise, **When** the learner confirms their submission, **Then** visual and acoustic correctness feedback appears within 300 ms, accompanied by an explanation on incorrect answers.
3. **Given** an exercise for Little or Kids profiles, **When** displaying the activity interface, **Then** no countdown timers or time-decay score penalties are present.

**Safety mechanisms touched**: None

---

### REQ-012 — Adaptive Placement Testing and Competency Checkpoints

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-012                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Adaptive placement diagnostic, unit assessments, and multi-skill level checkpoints |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

The system shall incorporate an adaptive placement test completable in ten minutes or less that can be paused or exited at any time, assigning an initial curriculum starting position accompanied by a statistical confidence score. Item mastery for letters, vocabulary, grammar rules, tenses, and phonemes shall require at least 90% correctness over the learner's last ten attempts across at least three distinct calendar days, plus successful retrieval in a delayed review session conducted at least 48 hours after the preceding practice attempt. Each curriculum unit shall conclude with a multi-skill unit test requiring at least 80% overall score with no individual skill scoring below 60%. Each level shall conclude with a level checkpoint requiring at least 85% overall score with no skill below 70%; failing a checkpoint shall trigger targeted remediation of deficient areas without forcing repetition of the entire level.

**Acceptance Criteria**:

1. **Given** a learner taking the adaptive placement test, **When** answering multi-tier questions, **Then** the engine dynamically adjusts item difficulty based on accuracy and concludes within 10 minutes with a starting level assignment.
2. **Given** a learner who scores 88% overall on a unit test but achieves only 55% in listening, **When** evaluating unit test passage, **Then** the unit test is marked as unpassed due to the single-skill minimum threshold of 60%.
3. **Given** an item practiced multiple times in one day, **When** checking item mastery status, **Then** mastery is withheld until successful attempts span at least 3 distinct calendar days and include a delayed review at least 48 hours later.

**Safety mechanisms touched**: None

---

### REQ-013 — Adaptive Spaced Repetition and Memory Retention

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-013                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Dynamic spaced repetition scheduling, difficulty adaptation, and backlog catch-up |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

The system shall schedule item reviews using a spaced repetition algorithm with base intervals of 1 day, 3 days, 7 days, 14 days, 30 days, and 90 days, dynamically scaled according to learner accuracy and response latency. Standard session composition shall allocate at most 30% of time to review items (due and weak items), at least 40% to new instructional content, and the remainder to production practice. The system shall lower difficulty after three consecutive errors and raise difficulty after five consecutive correct answers within the lesson range. When the accumulated review backlog would violate the 30% session threshold, the system shall enter Catch-up mode, notify the learner, and clear the backlog across focused sessions without delaying new curriculum content for more than three consecutive days.

**Acceptance Criteria**:

1. **Given** an item reviewed successfully across progressive intervals, **When** calculating the next due date, **Then** the interval increases according to learner stability and accuracy ratings.
2. **Given** five consecutive correct exercise responses, **When** generating the subsequent exercise, **Then** the engine elevates item difficulty within the bounds of the active lesson.
3. **Given** a review backlog exceeding 30% of default session capacity, **When** starting a daily session, **Then** the system activates Catch-up mode and schedules backlog clearance while capping new content suppression to at most 3 consecutive days.

**Safety mechanisms touched**: None

---

### REQ-014 — Design System Tokens and Accessible Visual Hierarchy

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-014                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Standard design system tokens, cognitive density limits, minimum touch targets, and contrast ratios |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

The user interface shall be constructed upon a unified design token system governing color, typography, spacing, border radii, elevation shadows, and motion transitions across both light and midnight dark themes. Screens for Little and Kids profiles shall contain at most five interactive elements beyond primary navigation; screens for Teens and Adults shall contain at most eight interactive elements. Screens shall maintain outer margins of at least 16 density-independent pixels and spacing between content groups of at least 24 density-independent pixels. Body typography shall measure at least 16 scale-independent points; Little-band instruction text shall measure at least 20 scale-independent points accompanied by an icon and spoken audio. Minimum interactive touch targets shall measure at least 48x48 density-independent pixels for Teens and Adults, and at least 64x64 density-independent pixels for Little and Kids. All text and interactive components shall attain a contrast ratio of at least 4.5:1 for standard text and 3.0:1 for large text and controls.

**Acceptance Criteria**:

1. **Given** an interactive button on a Kids profile screen, **When** measuring physical dimensions, **Then** the touch target bounding box is at least 64x64 density-independent pixels.
2. **Given** text displayed against any background in light or dark theme, **When** calculating relative luminance contrast, **Then** the ratio is at least 4.5:1 for standard body text and at least 3.0:1 for large titles.
3. **Given** a device viewport rotating between portrait and landscape (320 to 1024 dp width), **When** rendering screens, **Then** layouts adapt responsively without text truncation, clipping, or overlapping UI components.

**Safety mechanisms touched**: None

---

### REQ-015 — Articulated Mascot Companion and Contextual Guidance

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-015                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Articulated cultural mascot companions, viseme mouth synchronization, and non-repetitive feedback |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

The application shall provide at least six original character mascots with distinct cultural personalities, voices, and backstories, allowing the learner to select one as their active companion. Mascots shall feature articulated vector or skeletal animation across at least twelve expressive emotional states: idle, talk, happy, sad, thinking, cheer, surprised, encourage, point, wave, sleep, and dance. Character stage size shall occupy at least 25% of screen height during intro, story, and celebration scenes, at least 12% during exercises, and never fall below 96 density-independent pixels in height. Mascot mouth animations shall be driven by phonetic visemes synchronised with spoken audio within ±80 milliseconds. Contextual feedback lines shall avoid repeating the identical character feedback line within twenty consecutive feedback events, maintaining a pool of at least 200 distinct lines per character per instruction language. Characters shall strictly never shame, mock, or threaten the learner.

**Acceptance Criteria**:

1. **Given** an exercise feedback event, **When** the companion mascot delivers spoken and text advice, **Then** the advice is selected from a pool that has not appeared within the last 20 feedback events.
2. **Given** an animated mascot speaking an audio phrase, **When** measuring mouth viseme alignment, **Then** mouth shapes synchronize with spoken acoustic phonemes within ±80 ms.
3. **Given** a learner committing an exercise error, **When** the mascot reacts, **Then** the mascot expresses empathetic encouragement without shaming or punitive gestures.

**Safety mechanisms touched**: None

---

### REQ-016 — Gamification Mechanics, Streak Shields, and Cultural Leagues

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-016                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Experience points, streak shield protection, weekly quests, competitive leagues, and dark pattern ban |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

The motivation system shall incorporate experience points, level tiers, daily practice streaks, milestone badges, and rotating quests. The streak tracking system shall provide an earnable streak shield freeze that preserves streak counts during missed days; a broken streak shall strictly never trigger guilt or shaming messages. The system shall provide collectible rewards including stickers, mascot outfits, and map decorations displayed in a dedicated collection view. The product shall strictly exclude manipulative dark patterns: no countdown timers forcing purchase decisions, no guilt messaging, and no life-depletion gates that block learning after errors. Core educational curriculum access shall never be conditioned on purchases or gamification rewards. Competitive leaderboards shall be opt-in under anonymous pseudonyms for Teens and Adults only; Little and Kids profiles shall have zero public leaderboards.

**Acceptance Criteria**:

1. **Given** a learner with an active streak shield who misses a calendar day, **When** the application is opened on the following day, **Then** the streak shield is consumed, the streak count is preserved intact, and an encouraging notification is shown.
2. **Given** a learner who commits multiple errors in a lesson, **When** continuing practice, **Then** the system never blocks session progress with a lost-lives barrier and instead provides remedial practice items.
3. **Given** a Little or Kids profile, **When** viewing the gamification screens, **Then** competitive leaderboards and social ranking tables are completely omitted.

**Safety mechanisms touched**: None

---

### REQ-017 — Parent Oversight Dashboard and Screen Time Controls

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-017                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Parent dashboard, daily screen time quotas, quiet hours, data export, and teacher rosters |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

Isolated behind an arithmetic parent verification gate, the system shall provide a parent oversight dashboard displaying daily time spent, level progress, curriculum strengths, weak areas, and recommended next goals for each associated child profile. Parents shall possess controls to set daily usage time limits (in minutes), configure evening quiet hours during which notifications are suppressed, apply content restriction toggles, and manage notification permissions. A teacher mode shall permit classroom roster creation, lesson assignment, and CSV export of student progress metrics. Parents shall be able to export and delete child data upon request, and inspect or revoke consent at any time.

**Acceptance Criteria**:

1. **Given** a parent configuring a 20-minute daily screen time limit for a child, **When** the child's daily active time reaches 20 minutes, **Then** the application gently pauses learning activities with a friendly completion message.
2. **Given** an enabled quiet hours window between 20:00 and 08:00, **When** the local device clock falls within this window, **Then** all reminder notifications for child profiles are suppressed.
3. **Given** a parent requesting student data export, **When** activating the export control within the dashboard, **Then** the system generates a standardized data package covering learning progress without personal identity tracking.

**Safety mechanisms touched**: None

---

### REQ-018 — Comprehensive Accessibility and WCAG 2.2 AA Compliance

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-018                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | WCAG 2.2 Level AA conformance, screen reader support, non-color status indication, and text scaling |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

The application shall comply with the Web Content Accessibility Guidelines (WCAG) 2.2 Level AA across all supported mobile operating systems. Every interactive control, illustrative image, and exercise element shall provide descriptive accessibility labels, enabling complete lesson completion using platform screen readers (TalkBack on Android and VoiceOver on iOS). System and exercise states (correctness, errors, active selections) shall never be conveyed by color alone; states shall be signaled simultaneously through distinct icons, plain-language text, and acoustic earcons. The user interface shall accommodate operating system font scaling up to 200% without loss of functionality, text clipping, or layout distortion. No learning interaction shall require time-constrained gestures or multi-finger gestures. The Arabic user interface shall provide full right-to-left layout mirroring including icons that signify lateral direction.

**Acceptance Criteria**:

1. **Given** a screen reader enabled on the device, **When** navigating any lesson screen, **Then** all interactive controls, prompts, and options read clear semantic accessibility labels and states.
2. **Given** an exercise evaluation state, **When** displaying success or failure, **Then** the interface displays an unambiguous symbol (checkmark or cross), descriptive text, and a distinct sound in addition to color styling.
3. **Given** an operating system font scale set to 200%, **When** rendering exercise prompts and buttons, **Then** all text remains fully readable without overlapping or clipping beyond viewport boundaries.

**Safety mechanisms touched**: None

---

### REQ-019 — Multilingual Localization and Bidirectional UI Mirroring

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-019                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Dual Arabic/English UI localization, string table isolation, ICU formatting, and text expansion tolerance |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

The application shall launch with full user interface localization in Arabic (right-to-left) and English (left-to-right), with architectural support for supplementary languages added exclusively through string tables without code modification. No learner-visible text strings shall be hardcoded within user interface templates; missing translation strings shall fail automated continuous integration test builds. The localization engine shall employ International Components for Unicode (ICU) message formats for plural categories and grammatical gender agreement. When target-language phrases and their native translations are displayed concurrently, they shall be separated on distinct visual lines or structural cards. User interface component layouts shall tolerate at least 40% text expansion without visual truncation or overlap.

**Acceptance Criteria**:

1. **Given** the Arabic instruction language selected, **When** viewing application screens, **Then** the entire visual layout, navigation controls, and directional progress indicators mirror horizontally to right-to-left orientation.
2. **Given** an automated build check, **When** any learner-facing string lacks an associated Arabic or English translation entry, **Then** the localization test suite fails the build.
3. **Given** localized string substitution, **When** text length expands by 40% relative to the English baseline, **Then** the UI cards and containers expand without text clipping or boundary overflow.

**Safety mechanisms touched**: None

---

### REQ-020 — Content Quality Assurance Pipeline and Curriculum Playthrough

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-020                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | 5-stage content lifecycle, automated anomaly validation, cognate whitelist, and QA bot playthrough |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

Every learning content item shall progress through a strict five-stage verification lifecycle: Draft, Auto-checked, Human-reviewed, Native-verified, and Published; only items holding Published status shall be deliverable to learner devices. Automated pipeline checks shall verify spelling, presence of translations for all supported instruction languages, associated audio assets, illustrations for concrete terms, part-of-speech concordance, level alignment, and absence of duplicate identifiers. The pipeline shall reject any learner-visible target string that is identical to its translation string unless the term exists on a canonical whitelist of verified true cognates. Before any software release, an automated curriculum playthrough bot shall simulate playing every exercise in the curriculum, verifying that 100% of declared correct answers evaluate to true and all distractors evaluate to false with zero failures.

**Acceptance Criteria**:

1. **Given** a content item in Draft or Auto-checked state, **When** compiling production lesson bundles, **Then** the bundling pipeline excludes the item until Native-verified and Published signatures are attached.
2. **Given** an exercise item where the target phrase equals the English translation, **When** running pipeline validation, **Then** the item fails verification unless the word exists in the approved true cognate whitelist.
3. **Given** a release candidate build, **When** executing the automated QA playthrough bot across all courses, **Then** every exercise accepted answer evaluates as correct and every distractor evaluates as incorrect with zero failures.

**Safety mechanisms touched**: None

---

### REQ-021 — Child Data Privacy, COPPA Compliance, and Parental Consent

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-021                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | COPPA, GDPR, and Egyptian privacy compliance, verifiable parental consent, and voice encryption |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

The product shall comply with the Children's Online Privacy Protection Act (COPPA), the General Data Protection Regulation (GDPR) child safety provisions, and Egyptian Personal Data Protection Law (Law 151 of 2020). Verifiable parental consent shall be obtained prior to collecting any personal data from children under the applicable age of digital consent. Child profiles shall contain zero third-party advertising, zero behavioral targeting trackers, and zero advertising device identifiers. Voice recordings shall be processed on-device whenever technically feasible; any temporary cloud recording shall be encrypted in transit using TLS 1.2 or higher and at rest using AES-256 encryption, retained for at most 30 days, and permanently deleted upon parental request. Child profiles shall not provide open unmoderated chat or public user-generated content. Account deletion shall erase server data within thirty days and local device data immediately.

**Acceptance Criteria**:

1. **Given** a child profile registration, **When** personal information collection is requested, **Then** data collection is blocked until verified parental consent is confirmed through the parent gate.
2. **Given** any child profile session, **When** inspecting network traffic and analytics payloads, **Then** no advertising SDKs, tracking pixels, or advertising identifiers are transmitted.
3. **Given** a parent requesting account and data deletion, **When** confirmed via the parent gate, **Then** all local device database records are purged immediately and server-side records are purged within 30 days.

**Safety mechanisms touched**: None

---

### REQ-022 — Mobile Platform Performance and Memory Budgets

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-022                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Cold start under 2.5s, 60 fps rendering target, peak memory under 300MB, and crash stability |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

Application cold launch time from process start to interactive home screen shall not exceed 2.5 seconds on reference mid-range hardware. User interface transitions and animations shall target 60 frames per second and never drop below 30 frames per second on supported devices. Peak memory consumption during an active lesson shall not exceed 300 megabytes on mid-range devices. The initial application download package shall not exceed 150 megabytes; individual language packs downloaded on demand shall not exceed 300 megabytes each. Cached lesson launch from tap to first exercise shall occur within 1.0 second. Across staged rollout monitoring, crash-free user sessions shall maintain at least 99.7% and application-not-responding rates shall remain below 0.2%. Under thermal throttling conditions, the application shall preserve audio continuity by degrading visual animation detail rather than interrupting audio.

**Acceptance Criteria**:

1. **Given** a cold launch on a reference mid-range mobile device, **When** launching from storage, **Then** the application reaches an interactive state within 2.5 seconds.
2. **Given** an ongoing lesson session, **When** monitoring device memory footprint, **Then** peak heap allocation remains at or below 300 megabytes.
3. **Given** device thermal throttling, **When** processing resource constraints, **Then** the system reduces mascot particle effects and animation frames while maintaining uninterrupted audio playback.

**Safety mechanisms touched**: None

---

### REQ-023 — Offline-First Relational Persistence and State Merging

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-023                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | 100% offline lesson completion, encrypted local database, monotonic progress sync, and clock resilience |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

Every downloaded lesson, exercise, audio clip, and story shall be fully completable without an active network connection. Features requiring network connectivity shall explicitly notify the learner and offer an offline alternative. The local relational database shall be encrypted at rest and employ Write-Ahead Logging for crash resilience. Remote cloud synchronization shall merge progress monotonically: cumulative experience points, mastered items, and unit achievements shall strictly increase and never regress upon synchronization, while user settings shall follow last-write-wins resolution. Streak calculations and spaced review due dates shall remain resilient against device time zone changes and manual system clock manipulations.

**Acceptance Criteria**:

1. **Given** a device with airplane mode enabled, **When** a learner completes a downloaded lesson, **Then** the session executes smoothly, scores are calculated, and progress is committed to local relational storage without error.
2. **Given** local offline progress synchronized with cloud storage, **When** conflicts occur between two devices, **Then** experience points and unlocked unit milestones merge monotonically to preserve the higher achievement.
3. **Given** a device clock adjusted backward or forward across time zones, **When** calculating daily streak status, **Then** the streak engine validates continuous calendar day progress without falsely corrupting streak counts.

**Safety mechanisms touched**: None

---

### REQ-024 — Learning Analytics and Privacy-Preserving Event Telemetry

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-024                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Event taxonomy, educational efficacy measurement, PII scrubbing, and crash telemetry |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

The system shall define a formal event taxonomy recording learning events (lesson completion, exercise accuracy, response latency) and operational product events while strictly excluding personal content, free-text inputs, and voice recordings. Analytics for child profiles shall be pseudonymized and scrubbed of any identifiable information. The analytics engine shall measure learner retention at day 1, day 7, and day 30, along with the percentage of learners who complete their initial lesson. Crash and diagnostic error reports shall be captured in a rolling local telemetry buffer with automatic scrubbing of potential personal identifiers. In-app store rating prompts shall appear only after an educational milestone, solely for adult or parent profiles, and at most once per ninety calendar days.

**Acceptance Criteria**:

1. **Given** learning telemetry events logged during exercise execution, **When** inspecting transmitted telemetry payloads, **Then** payloads contain only pseudonymized session tokens, item IDs, correctness flags, and latency values without raw text or voice data.
2. **Given** an unexpected runtime exception, **When** the error boundary catches the defect, **Then** diagnostic context is recorded in local telemetry with scrubbed parameters and a user-friendly recovery screen is displayed.
3. **Given** a Little or Kids profile, **When** achieving a major milestone, **Then** in-app store review prompts are suppressed.

**Safety mechanisms touched**: None

---

### REQ-025 — Ethical Monetization and Commercial Protection

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-025                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Child profile advertising ban, parent gate purchase containment, and transparent billing |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

Child profiles shall contain zero commercial advertising of any form. Every commercial transaction, subscription renewal, or collectible purchase flow shall reside strictly behind the parent verification gate. Pricing terms, billing frequency, renewal dates, and cancellation procedures shall be prominently disclosed in plain language prior to initiating any purchase. The application shall support restoration of previously purchased entitlements and localized currency pricing. Any offered promotional trial period shall extend for at least seven days, with automated reminder notifications delivered to parents before trial conclusion. A family plan supporting at least four concurrent learner profiles shall be available.

**Acceptance Criteria**:

1. **Given** an attempt to initiate a subscription or item purchase, **When** selecting the purchase option, **Then** the application prompts for arithmetic parent gate verification before opening the platform store billing sheet.
2. **Given** a child using the application, **When** navigating through lessons, games, and reward screens, **Then** zero commercial advertisements or third-party sponsor promotions appear.
3. **Given** a user switching to a new mobile device, **When** selecting the restore purchases option, **Then** the application queries platform entitlements and restores all active subscriptions without double charging.

**Safety mechanisms touched**: None

---

### REQ-026 — Release Governance and Multi-Device Acceptance Rubric

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-026                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | 10-category quality rubric scoring >= 9/10, multi-device matrix, and 100% test traceability |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

Before public release, every production release candidate shall be evaluated against a comprehensive ten-category acceptance rubric (user interface, content correctness, audio engineering, character animation, habit loop engagement, pedagogical progression, platform performance, accessibility, onboarding clarity, and overall polish). The mandatory release gate requires an overall score of at least 9.0 out of 10.0 with no individual category scoring below 8.0 out of 10.0. The release candidate shall be verified across at least twelve distinct physical devices covering low-end, mid-range, high-end, phone, and tablet form factors on both Android and iOS. Localisation completeness shall be 100% for every shipped language. Every Must-priority requirement in the specification shall trace to at least one automated or empirical test case with 100% test coverage reported. Staged production deployment shall execute in increments (5%, 25%, 100%) with automated halt upon exceeding crash thresholds.

**Acceptance Criteria**:

1. **Given** a formal release candidate assessment, **When** scoring the ten quality categories, **Then** the release is blocked if the composite score is under 9.0 out of 10.0 or if any single category scores below 8.0.
2. **Given** continuous integration release verification, **When** generating the requirement traceability matrix, **Then** 100% of Must requirements map to passing automated or empirical verification test cases.
3. **Given** staged rollout monitoring, **When** crash-free sessions drop below 99.7% or ANR rate exceeds 0.2%, **Then** the staged rollout halts immediately.

**Safety mechanisms touched**: None

---

### REQ-027 — Mutual Exclusion Audio Playback and Acoustic Preemption

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-027                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Strict single-channel audio stream isolation and sub-100ms atomic preemption |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

The audio playback subsystem shall enforce strict mutual exclusion across all acoustic emitters, guaranteeing that phrase speech audio, earcon chimes, speech synthesis, and background audio never play simultaneously. When an exercise item triggers feedback audio, any currently active phrase playback or speech synthesis shall be atomically stopped and released within 100 milliseconds before feedback chimes commence. When sequenced feedback is configured, success or error chimes and native phrase audio shall play in clean, non-overlapping succession separated by a silent acoustic spacing interval of at least 150 milliseconds. Under no operating condition shall the active audio stream count exceed one.

**Acceptance Criteria**:

1. **Given** an ongoing phrase audio playback, **When** the learner taps an answer confirmation resulting in an earcon chime, **Then** the phrase audio is halted and released within 100 ms prior to chime initiation.
2. **Given** sequenced answer feedback (earcon followed by phrase repetition), **When** playback executes, **Then** the earcon completes fully and an acoustic pause of at least 150 ms elapses before phrase playback begins.
3. **Given** an audio channel audit during rapid interactive tapping, **When** polling the active audio stream count, **Then** the stream count is strictly 0 or 1 and never exceeds 1.

**Safety mechanisms touched**: None

---

### REQ-028 — Complete Tap-to-Inspect Word Breakdown and Lexical Anatomy

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-028                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | 100% tap-to-inspect translation and grammatical role coverage for all curriculum phrases |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

The lexical anatomy subsystem shall guarantee 100% translation and grammatical role coverage for every word token across all curriculum phrases, dialogue stories, and reading passages. Tapping any word in a target phrase shall immediately display an inspection popover presenting: the word token, normalized clean word, contextual English translation, grammatical part-of-speech role, and grammatical gender where applicable. The lexical analyzer shall resolve elided grammatical forms, reflexive verb clitics, compound prepositions, and inflected verb conjugations. Under no circumstances shall an inspected target-language token display the identical foreign word as its translation unless the word is a verified universal cognate or proper noun.

**Acceptance Criteria**:

1. **Given** any lesson phrase across French, German, or Spanish, **When** tapping every word token sequentially, **Then** 100% of tokens return valid pedagogical English translations and grammatical roles.
2. **Given** a French elided construction (such as "j'habite", "l'hôtel", or "c'est"), **When** the elided token is tapped, **Then** the analyzer decomposes the prefix and root to display the combined meaning and elision grammatical role.
3. **Given** an automated lexicon audit over all 540 curriculum items, **When** scanning for untranslated fallback tokens, **Then** the untranslated token rate is at or below 2.6% (proper nouns only), with zero untranslated common vocabulary.

**Safety mechanisms touched**: None

---

### REQ-029 — Arithmetic Parent Gate Verification and Security Perimeter

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-029                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Arithmetic verification gate protecting sensitive parental controls and data perimeters |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

The system shall isolate all administrative perimeters — including application settings, commercial purchases, external web links, parent dashboard oversight, and profile data deletion — behind a dynamic arithmetic parent verification gate. The parent gate shall present an adult-level arithmetic multiplication challenge (generated from two integers between 3 and 11) that cannot be bypassed by random single-digit tapping. The challenge shall expire within 120 seconds if unanswered. Entry into protected perimeters shall be granted only upon submitting the exact mathematical product. Incorrect answers shall refresh the challenge with new operands.

**Acceptance Criteria**:

1. **Given** a child attempting to open the parent dashboard or store view, **When** tapping the navigation control, **Then** an arithmetic multiplication challenge modal is displayed blocking access.
2. **Given** an arithmetic challenge with operands 7 and 8, **When** the user inputs 56, **Then** the gate verifies the product and opens the protected parent dashboard view.
3. **Given** an expired challenge (exceeding 120 seconds), **When** an answer is submitted, **Then** the gate rejects the submission and generates a fresh challenge.

**Safety mechanisms touched**: None

---

### REQ-030 — Multi-Sensory Accommodation and Dyslexia Support

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-030                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Dyslexia typography enhancements, deaf/hard-of-hearing text modes, and color-vision adaptation |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

The accessibility subsystem shall provide specialized sensory accommodation modes configurable per profile. When dyslexia-friendly mode is activated, all user interface and exercise typography shall adapt with increased letter spacing of at least 1.2 points, expanded line height of at least 1.65 times font size, semi-bold font weights, and an optional visual line-focus guide. When deaf and hard-of-hearing mode is enabled, all listening exercises shall present synchronized visual transcripts and visual sound wave indicators as alternatives to acoustic listening. The system shall support color vision deficiency modes (protanopia, deuteranopia, tritanopia, and high-contrast monochrome) that adjust UI theme palettes to guarantee unambiguous visual differentiation.

**Acceptance Criteria**:

1. **Given** a learner enabling dyslexia-friendly mode, **When** viewing exercise text, **Then** the typography applies letter spacing of at least 1.2 points and line height of at least 1.65x font size.
2. **Given** a learner enabling deaf and hard-of-hearing mode, **When** encountering a listening exercise, **Then** visual text transcripts and subtitles appear automatically without requiring acoustic hearing.
3. **Given** a color vision mode enabled, **When** inspecting error and success indicators, **Then** high-contrast shapes and symbols accompany color cues to provide unambiguous distinction.

**Safety mechanisms touched**: None

---

### REQ-031 — Child Speech Recognition and Early Acoustic Calibration

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-031                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Specialized acoustic tuning for child speech pitch, syllable segmentation, and lenient phoneme evaluation |
| Status       | In Work                                             |
| Release      | v10.0.0                                             |

**Description**:

The speech recognition and evaluation subsystem shall dynamically configure its acoustic parameters based on learner age band. For Little (ages 4–6) and Kids (ages 7–11) profiles, speech recognition shall compensate for higher fundamental pitch (F0), shorter vocal tract resonances, developmental articulation variability, and pauses between syllables. Early childhood phoneme scoring shall apply lenient pronunciation tolerances for nascent phonemic sounds while rewarding communicative effort and syllable segmentation. Syllable awareness exercises in Level 0 shall incorporate rhythmic visual clapping and chunk segmentation animations to scaffold acoustic pronunciation development.

**Acceptance Criteria**:

1. **Given** a Little profile (age 5) vocalizing an early vocabulary word, **When** evaluating the spoken audio, **Then** the acoustic model applies child-voice pitch compensation and grants a pass score when intelligible phonemes match developmental targets.
2. **Given** a Level 0 syllable awareness exercise, **When** the letter or word is presented, **Then** the interface displays animated rhythmic claps and segmented syllable chunks synchronized with audio.
3. **Given** a child who hesitates between syllables during an answer, **When** evaluating the speech stream, **Then** the recognition window tolerates natural childhood intra-word pauses without prematurely cutting off recording.

**Safety mechanisms touched**: None

## Assumptions

- The product baseline is established as a green-field specification (Document ID: ORR-SRS-001), synchronizing all 27 domain areas into an authoritative requirement contract.
- The application targets modern mobile form factors running Android 8.0+ (API 26+) and iOS 15+ across smartphones and tablets.
- In-project changes are maintained in TypeScript and React Native without AUTOSAR BSW/MCAL dependencies.
- No external CodeBeamer tracker item was linked by user instruction; the change is tracked locally under work identifier `sync-orrali-srs`.
- The business model boundaries strictly enforce zero commercial exploitation of child profiles regardless of future monetization tiering.

## Traceability

- **CodeBeamer parent tracker**: —
- **Linked design docs**: `design.md` (downstream design phase)
- **Child trackers**:
  - `none`

| REQ     | Baseline target | Test artifact             |
| ------- | --------------- | ------------------------- |
| REQ-001 | new             | `src/__tests__/curriculum-progression.test.ts` |
| REQ-002 | new             | `src/__tests__/onboarding-flow.test.ts` |
| REQ-003 | new             | `src/__tests__/alphabet.test.ts` |
| REQ-004 | new             | `src/__tests__/anatomy.test.ts` |
| REQ-005 | new             | `src/__tests__/tenses-morphology.test.ts` |
| REQ-006 | new             | `src/__tests__/tenses-morphology.test.ts` |
| REQ-007 | new             | `src/__tests__/speech-pronunciation.test.ts` |
| REQ-008 | new             | `src/__tests__/audio-isolation-coordinator.test.ts` |
| REQ-009 | new             | `src/__tests__/reading-lab.test.ts` |
| REQ-010 | new             | `src/__tests__/writing-lab.test.ts` |
| REQ-011 | new             | `src/__tests__/exercises-distractor.test.ts` |
| REQ-012 | new             | `src/__tests__/placement.test.ts` |
| REQ-013 | new             | `src/__tests__/fsrs-scheduler.test.ts` |
| REQ-014 | new             | `src/__tests__/design-system.test.ts` |
| REQ-015 | new             | `src/__tests__/dynamic-feedback.test.ts` |
| REQ-016 | new             | `src/__tests__/gamification-leagues.test.ts` |
| REQ-017 | new             | `src/__tests__/parent-dashboard.test.ts` |
| REQ-018 | new             | `src/__tests__/accessibility.test.ts` |
| REQ-019 | new             | `src/__tests__/localization-i18n.test.ts` |
| REQ-020 | new             | `src/__tests__/cqa-pipeline.test.ts` |
| REQ-021 | new             | `src/__tests__/child-safety-privacy.test.ts` |
| REQ-022 | new             | `src/__tests__/performance-budgets.test.ts` |
| REQ-023 | new             | `src/__tests__/sqlite-persistence.test.ts` |
| REQ-024 | new             | `src/__tests__/telemetry-events.test.ts` |
| REQ-025 | new             | `src/__tests__/monetization-boundaries.test.ts` |
| REQ-026 | new             | `src/__tests__/release-acceptance.test.ts` |
| REQ-027 | new             | `src/__tests__/audio-isolation-coordinator.test.ts` |
| REQ-028 | new             | `src/__tests__/anatomy.test.ts` |
| REQ-029 | new             | `src/__tests__/parent-dashboard.test.ts` |
| REQ-030 | new             | `src/__tests__/accessibility.test.ts` |
| REQ-031 | new             | `src/__tests__/speech-pronunciation.test.ts` |

## Out-of-Scope

- **Native Platform Code Modification**: Modifying native iOS Objective-C/Swift or Android Java/Kotlin source trees directly; all platform behaviors are managed via standard Expo configuration and plugins.
- **Third-Party Commercial Advertising SDKs**: Integrating ad networks, programmatic bidding banners, or tracking pixels into child learning environments is strictly prohibited.
- **Direct Database File Manipulation**: Hand-editing SQLite relational database tables or bypassing migration managers is out of scope.
- **Hardware-Specific Digital Signal Processing**: Low-level DSP driver development for physical microphones or audio hardware; standard operating system audio abstractions are utilized.

## Approval record

<!-- Written by approval-record.mjs at each approval — one row per approval; do not edit by hand. -->

| Approved by | Date and time | Content fingerprint |
| ----------- | ------------- | ------------------- |
| Ahmed RAFIQUE <ahmed.rafique@valeo.com> | 2026-12-18 23:59 (UTC+02:00) | 2a1950f7 |

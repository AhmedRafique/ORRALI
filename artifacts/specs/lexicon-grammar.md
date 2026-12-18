# Lexicon, Grammar & Speech Mechanics

### REQ-004 — Master Lexicon and Semantic Word Exploration

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-004                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Verified bilingual lexical database, semantic clustering, and interactive word cards |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

The system shall maintain a master bilingual lexicon containing for each entry: base lemma, part of speech, international phonetic alphabet transcription, curriculum level, frequency rank, at least one verified translation per supported instruction language, definition, at least two contextual example sentences, native human audio, illustration for concrete terms, inflected forms, grammatical gender where applicable, register tag, and domain tags. Polysemous vocabulary shall be stored per distinct word sense, with exercises displaying only the specific sense relevant to the lesson context. The curriculum shall attain cumulative vocabulary minimums of 800 lemmas at Level 1, 1,800 at Level 2, 3,500 at Level 3, 6,000 at Level 4, 10,000 at Level 5, and 16,000 at Level 6. Interactive word cards shall display illustration, spoken word at normal (1.0x) and slow (0.72x) speeds, translation, example sentence, and part of speech, triggering audio output within 150 milliseconds of touch. For gendered languages, nouns shall strictly display their associated gendered article.

**Acceptance Criteria**:

1. **Given** any lesson sentence displayed on screen, **When** the learner taps any individual word token, **Then** an inspect card appears displaying accurate translation, grammatical role, and native pronunciation audio within 150 ms.
2. **Given** a German or French noun presentation, **When** the noun is displayed in an exercise or vocabulary card, **Then** the gendered definite article is displayed alongside the noun.
3. **Given** child profiles (Little, Kids, Teens), **When** browsing vocabulary or receiving exercises, **Then** profane and vulgar language is strictly blocked from appearance.

**Safety mechanisms touched**: None

**Trace**: code `src/anatomy.ts`, `src/anatomy/lexiconData.ts` · arch §lexicon-anatomy

---

### REQ-005 — Grammar Progression and Morphological Error Analysis

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-005                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Structured grammar hierarchy, inflection engine, and pedagogical morphological error classification |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

The grammar registry shall store for each grammar point: unique identifier, title, level, formation rules, usage rules, at least five verified examples, common learner errors, native language contrast notes, and at least twelve practice exercise items. Grammar lessons shall adhere to the pedagogical sequence: See, Notice, Rule, and Try; rule definitions shall not exceed forty words for Levels 0 through 2. Little-band lessons shall omit abstract linguistic terminology and teach structural patterns through illustrative examples, mascot character actions, and animations. The system shall incorporate a morphological analyzer that evaluates learner free-text responses and categorizes errors into at least agreement, tense, word order, article, preposition, pronoun, spelling, and missing word. When an incorrect response is submitted, feedback shall explicitly state what was wrong, the governing rule reference, and the corrected sentence; bare negative labels such as "Wrong" without justification shall never be shown.

**Acceptance Criteria**:

1. **Given** a free-text grammar exercise, **When** a learner submits an answer with a subject-verb agreement error, **Then** the system identifies the error as an agreement defect, highlights the conflicting tokens, and displays the underlying agreement rule and correct form.
2. **Given** an automated unit test suite, **When** running verification against the inflection engine across all registry verbs, tenses, and grammatical persons, **Then** 100% of generated conjugations match human-verified reference tables with zero discrepancies.
3. **Given** a sentence construction exercise for Kids, Teens, or Adults, **When** the learner arranges sentence components, **Then** the interface displays color-coded grammatical role chunks (subject, verb, object, prepositional phrase) to reinforce syntactic order.

**Safety mechanisms touched**: None

**Trace**: code `src/tenses.ts`, `src/verbs.ts` · arch §grammar-tenses

---

### REQ-006 — Tense Mastery and Dynamic Timelines

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-006                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Comprehensive tense coverage, animated temporal timelines, and contrast drills |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

The English language pack shall cover all twelve standard tenses (present simple, present continuous, present perfect, present perfect continuous, past simple, past continuous, past perfect, past perfect continuous, future simple, future continuous, future perfect, future perfect continuous) as well as periphrastic future constructions. Every tense lesson shall feature an interactive animated timeline showing temporal coordinates relative to the present moment, affirmative, negative, question, and short-answer formulas, at least three usage contexts, characteristic time signal words, and contrastive comparison against previously learned related tenses. Each tense shall maintain at least sixty distinct practice items distributed over at least six exercise interaction kinds. The system shall track learner mastery per tense and per verb-tense combination, displaying a diagnostic mastery heatmap on the progress dashboard.

**Acceptance Criteria**:

1. **Given** an active tense lesson, **When** the learner navigates through the tense introduction, **Then** the system presents an animated timeline illustrating whether the event is a point, duration, or sequence relative to the present moment.
2. **Given** an advanced tense contrast exercise, **When** two competing tenses are evaluated, **Then** the learner must identify the correct tense based on time signal indicators and receive pedagogical rationale for why the alternative tense is invalid.
3. **Given** a learner review session, **When** recurring tense errors are detected in the learner's history, **Then** the adaptive scheduler automatically enqueues targeted remedial drills focused on the specific failing verb-tense pairs.

**Safety mechanisms touched**: None

**Trace**: code `src/tenses.ts` · arch §grammar-tenses

---

### REQ-007 — Phoneme-Level Pronunciation Evaluation and Speaking Drills

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-007                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Speech evaluation, phoneme-level scoring, child voice acoustic tuning, and non-speaking parity |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

The system shall provide interactive speaking activities comprising repetition, question answering, picture description, scripted role-play, and open conversation. Speech recognition models shall be acoustically calibrated per language pack, with dedicated child-voice acoustic models deployed for Little (ages 4–6) and Kids (ages 7–11) profiles. Pronunciation shall be scored at phoneme granularity on a 0 to 100 point scale, enforcing a passing threshold of at least 70 points and an excellence threshold of at least 85 points. Feedback shall highlight specific mispronounced phonemes, present an anatomical mouth-position animation, and offer minimal-pair corrective drills. When microphone access is withheld, denied, or noisy, the system shall provide equivalent non-speaking exercise alternatives and shall not reduce learner experience points or mastery ratings. Recognition results and pronunciation feedback shall appear within 2.0 seconds after speech terminates.

**Acceptance Criteria**:

1. **Given** a spoken repetition drill, **When** the learner finishes speaking, **Then** the system displays overall score and per-word phoneme highlights within 2.0 seconds.
2. **Given** a learner who denies microphone permissions, **When** advancing through lessons containing speaking items, **Then** the system automatically presents non-speaking text and listening equivalents without penalizing XP or blocking level advancement.
3. **Given** ambient background noise exceeding intelligible thresholds, **When** the learner attempts to record speech, **Then** the system prompts for a clean retry and records neither a failure nor an accuracy deduction.

**Safety mechanisms touched**: None

**Trace**: code `src/shadowStudio.ts`, `src/speakNaturally.ts` · arch §speech-recognition

---

### REQ-028 — Complete Tap-to-Inspect Word Breakdown and Lexical Anatomy

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-028                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | 100% tap-to-inspect translation and grammatical role coverage for all curriculum phrases |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

The lexical anatomy subsystem shall guarantee 100% translation and grammatical role coverage for every word token across all curriculum phrases, dialogue stories, and reading passages. Tapping any word in a target phrase shall immediately display an inspection popover presenting: the word token, normalized clean word, contextual English translation, grammatical part-of-speech role, and grammatical gender where applicable. The lexical analyzer shall resolve elided grammatical forms, reflexive verb clitics, compound prepositions, and inflected verb conjugations. Under no circumstances shall an inspected target-language token display the identical foreign word as its translation unless the word is a verified universal cognate or proper noun.

**Acceptance Criteria**:

1. **Given** any lesson phrase across French, German, or Spanish, **When** tapping every word token sequentially, **Then** 100% of tokens return valid pedagogical English translations and grammatical roles.
2. **Given** a French elided construction (such as "j'habite", "l'hôtel", or "c'est"), **When** the elided token is tapped, **Then** the analyzer decomposes the prefix and root to display the combined meaning and elision grammatical role.
3. **Given** an automated lexicon audit over all 540 curriculum items, **When** scanning for untranslated fallback tokens, **Then** the untranslated token rate is at or below 2.6% (proper nouns only), with zero untranslated common vocabulary.

**Safety mechanisms touched**: None

**Trace**: code `src/anatomy.ts`, `src/anatomy/lexiconData.ts` · arch §lexicon-anatomy

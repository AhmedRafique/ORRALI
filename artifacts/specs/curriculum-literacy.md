# Curriculum & Literacy Foundations

### REQ-001 — Continuous Zero-to-Mastery Curriculum Architecture

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-001                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Continuous curriculum progression spanning Level 0 Foundations to Level 6 C2 Mastery |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

The system shall provide an unbroken, self-contained educational curriculum for each target language pack that advances learners across seven progressive tiers: Level 0 Foundations (alphabet, sounds, and first words), Level 1 (CEFR A1), Level 2 (CEFR A2), Level 3 (CEFR B1), Level 4 (CEFR B2), Level 5 (CEFR C1), and Level 6 (CEFR C2 Native Mastery). The curriculum hierarchy shall follow a strict containment tree consisting of Level, Unit, Lesson, Activity, and Item. Every unit shall declare a central communicative theme, at least three measurable "can-do" functional objectives, target vocabulary, target grammar focus, phonetic focus, and an authentic cultural note. Every lesson shall execute the pedagogical sequence: warm-up review, introduce, guided practice, free practice, produce, check, and celebrate. Every lesson shall introduce no more new items than permitted by the learner's age band: at most 4 new items for Little (ages 4–6), at most 6 for Kids (ages 7–11), at most 8 for Teens (ages 12–17), and at most 10 for Adults (ages 18 and older). Items shall reappear in at least five distinct communicative contexts across at least three language skills over a minimum of four weeks of study.

**Acceptance Criteria**:

1. **Given** a learner enrolled in any supported language pack, **When** reviewing the complete curriculum roadmap, **Then** all seven levels from Level 0 to Level 6 are accessible through prerequisite progression without requiring external educational materials.
2. **Given** a learner in the Little age band starting a new lesson, **When** new curriculum concepts are presented, **Then** the lesson introduces at most 4 new items and delivers all instructions via spoken audio and visual illustrations without requiring text reading.
3. **Given** an automated curriculum build verification pass, **When** any lesson references a vocabulary or grammar item that was neither previously unlocked nor glossed in place, **Then** the curriculum validator halts publication and flags the missing prerequisite dependency.

**Safety mechanisms touched**: None

**Trace**: code `src/content/index.ts`, `src/types.ts` · arch §curriculum

---

### REQ-003 — Alphabet Phonics and Letter Tracing Foundation

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-003                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Letter phonics, guided stroke tracing, minimal sound pairs, and script diacritics |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

For every alphabetic language pack, Level 0 shall teach each letter's name, primary phonemic sound, uppercase and lowercase glyphs, and at least three illustrative example words accompanied by pictures. Each letter introduction shall follow the five-step sensory sequence: hear the sound, observe the animated stroke formation, trace the letter with a finger, vocalize the sound, and identify the letter in an illustrative picture word. Letter tracing shall enforce stroke direction and order using a ghost visual guide; invalid strokes shall be gently corrected without aborting the activity. The system shall explicitly differentiate letter names from phonemic sounds with visible labels. The system shall provide minimal-pair auditory discrimination drills for all sound contrasts identified as confusable for the learner's native language. The in-app keyboard shall provide full access to all special characters and diacritics of the target language.

**Acceptance Criteria**:

1. **Given** an active letter tracing exercise, **When** a learner draws a stroke in reverse or out of order, **Then** the system displays a corrective directional animation without terminating the exercise or penalizing score.
2. **Given** an Arabic native speaker studying English, **When** practicing listening discrimination, **Then** the system prioritizes minimal-pair contrast drills targeting phonemic absences in Arabic (including voiceless bilabial plosive versus voiced bilabial plosive, and voiced labiodental fricative versus voiceless labiodental fricative).
3. **Given** a Level 0 completion evaluation, **When** checking advancement criteria, **Then** completion is awarded only when the learner achieves at least 90% accuracy over their last 10 attempts across at least 3 distinct calendar days in both audio-to-letter and letter-to-sound directions.

**Safety mechanisms touched**: None

**Trace**: code `src/alphabet.ts` · arch §alphabet-phonics

---

### REQ-009 — Graded Bilingual Reading and Text Comprehension

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-009                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Graded bilingual readers, synchronized read-aloud highlighting, and comprehension validation |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

Graded texts for Levels 1 through 3 shall contain at least 95% vocabulary that the learner has previously encountered in the curriculum or that is glossed in place. Texts shall support synchronized read-aloud playback with word-level visual highlighting and tap-on-word inspection that immediately presents the corresponding word card. Every reading passage shall include at least three comprehension questions encompassing at least two distinct question formats. Reading materials for the Little age band shall utilize picture-book formats with interactive page navigation and tap-to-hear pronunciation on every word. Reading selections shall span authentic level-appropriate genres including signs, public menus, messaging dialogues, formal correspondence, journalistic articles, and literature for advanced tiers.

**Acceptance Criteria**:

1. **Given** a graded reading passage, **When** the learner activates read-aloud playback, **Then** the text highlights each spoken word in synchrony with audio within ±100 ms.
2. **Given** an unfamiliar word in a graded reader, **When** the learner taps the word token, **Then** a definition popover displays meaning, part of speech, and native audio without terminating passage playback.
3. **Given** a submitted reading passage, **When** an automated text analysis executes, **Then** the passage's lexical and syntactic complexity score must match the target level range or publication is blocked.

**Safety mechanisms touched**: None

**Trace**: code `src/cafeLibrary.ts` · arch §reading-writing-labs

---

### REQ-010 — Progressive Writing Path and Composition Assessment

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-010                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Stepwise writing curriculum, spelling correction, and objective composition rubrics |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

The writing curriculum shall progress through sequential tiers: letter formation, single words, phrases, complete sentences, structured paragraphs, and full multi-paragraph compositions following the level framework. The system shall deliver copy-writing, dictation, sentence construction, guided composition, and open free-writing prompts. Spelling validation shall supply the correct orthographic form along with the governing spelling rule, with tolerance thresholds configured per age band. Finger handwriting recognition shall be supported for letters and basic words in Levels 0 and 1. Open free-writing feedback shall evaluate grammar, vocabulary range, discourse cohesion, and prompt task fulfillment against published level descriptors, citing specific grammar or vocabulary registry identifiers for all corrective notes. Typing speed shall have zero impact on evaluation scores.

**Acceptance Criteria**:

1. **Given** a free-writing composition prompt, **When** a learner submits their written response, **Then** the evaluation engine returns feedback on grammar, vocabulary, and cohesion referencing specific registry rules.
2. **Given** an automated writing critique, **When** any feedback observation cannot be traced to a verified grammar or vocabulary rule ID, **Then** the ungrounded observation is withheld from presentation.
3. **Given** a learner composing an answer on an on-screen keyboard, **When** recording elapsed input time, **Then** the final correctness score and XP reward depend exclusively on linguistic accuracy without penalty for typing duration.

**Safety mechanisms touched**: None

**Trace**: code `src/writing/catalog.ts`, `src/writing/engine.ts` · arch §reading-writing-labs

---

### REQ-031 — Child Speech Recognition and Early Acoustic Calibration

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-031                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Specialized acoustic tuning for child speech pitch, syllable segmentation, and lenient phoneme evaluation |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

The speech recognition and evaluation subsystem shall dynamically configure its acoustic parameters based on learner age band. For Little (ages 4–6) and Kids (ages 7–11) profiles, speech recognition shall compensate for higher fundamental pitch (F0), shorter vocal tract resonances, developmental articulation variability, and pauses between syllables. Early childhood phoneme scoring shall apply lenient pronunciation tolerances for nascent phonemic sounds while rewarding communicative effort and syllable segmentation. Syllable awareness exercises in Level 0 shall incorporate rhythmic visual clapping and chunk segmentation animations to scaffold acoustic pronunciation development.

**Acceptance Criteria**:

1. **Given** a Little profile (age 5) vocalizing an early vocabulary word, **When** evaluating the spoken audio, **Then** the acoustic model applies child-voice pitch compensation and grants a pass score when intelligible phonemes match developmental targets.
2. **Given** a Level 0 syllable awareness exercise, **When** the letter or word is presented, **Then** the interface displays animated rhythmic claps and segmented syllable chunks synchronized with audio.
3. **Given** a child who hesitates between syllables during an answer, **When** evaluating the speech stream, **Then** the recognition window tolerates natural childhood intra-word pauses without prematurely cutting off recording.

**Safety mechanisms touched**: None

**Trace**: code `src/alphabet.ts`, `src/speakNaturally.ts` · arch §speech-recognition

# ORRALI — Beginner Vertical-Slice Curriculum Specification

**Document ID:** ORRALI-CURR-SPEC-002 (Revises ORRALI-CURR-SPEC-001)  
**Baseline Target:** `0.0.1` (Proposed — Active application configuration remains `10.1.6`, Android `versionCode: 33`)  
**Date:** 2026-12-20  
**Status:** Proposed — Awaiting Product Owner Approval

---

## 1. Curriculum Integrity & Principles

This specification governs the authoring, validation, and delivery of ORRALI's **Beginner Vertical Slice** (Pre-A1 to foundational A1).

### Core Architectural Rules
1. **Decouple Item Counts from CEFR Mastery:** A course with 100 or 180 items cannot claim A2, B1, B2, C1, or C2 proficiency. CEFR alignment must represent demonstrable communicative outcomes, not arbitrary unit numbers.
2. **Outcome-Driven Design (Can-Do Statements):** Every unit is defined by observable communicative competencies (e.g. *Can introduce self*, *Can order food*, *Can ask for the bill*).
3. **Explicit Dialect Selection:** Dialects are explicit product decisions, not incidental translation artifacts.
4. **Target vs. Instruction Separation:** Target language content is kept strictly distinct from instruction translations.
5. **No Bulk Auto-Translation:** Every phrase and gloss must be reviewed by qualified native speakers or language educators.
6. **Curriculum Workload Balance:** Learners are **not** subjected to 4 redundant drills (listening, speaking, reading, writing) for every item. Skills are mapped across unit-level communicative objectives.

---

## 2. Dialect & Linguistic Standards

| Language | Target Dialect Standard | Phonological & Orthographic Authority | Rationale |
| :--- | :--- | :--- | :--- |
| **French** (`fr`) | Standard Metropolitan French (Île-de-France) | API (IPA), Bescherelle, Le Robert | Standard international benchmark for introductory pedagogy; clear liaison and nasal vowel conventions. |
| **German** (`de`) | Standard High German (*Bundesdeutsches Hochdeutsch*) | Duden, Goethe-Institut A1 Reference | Cleanest model for capitalization, grammatical gender (*Der/Die/Das*), and V2 word order. |
| **Spanish** (`es`) | Standard European Spanish (Castilian basis, international neutral) | RAE (*Real Academia Española*), Instituto Cervantes | Standard grammatical foundation for direct/indirect object pronouns, *ser/estar*, and phonemic orthography. |
| **English** (`en`) | General International English (Standard American / RP hybrid) | Cambridge English A1 Movers / CEFR A1 | Accessible worldwide; clear short/long vowel phonics for ESL/EFL learners. |
| **Arabic** (`ar`) | Modern Standard Arabic (*الفصحى المبسطة*) | Academy of the Arabic Language (Cairo) | Universally understood across the Middle East and North Africa; grammatically standardized. |

---

## 3. Language-Specific Grammatical & Phonological Invariants

### 3.1 French Invariants
- **Phonology:** Explicit liaison markers (e.g. *vous_avez*); nasal vowels (`an`, `on`, `in`); elision (`j'ai`, `c'est`).
- **Morphology & Syntax:** Grammatical gender agreement (`un`/`une`, `le`/`la`); negation sandwich (`ne ... pas`); present tense of core auxiliaries (*être*, *avoir*, *aller*, *faire*).

### 3.2 German Invariants
- **Phonology:** Glottal stops (*Knacklaut*); umlauts (`ä`, `ö`, `ü`); consonant clusters (`sch`, `sp`, `st`); diphthongs (`ei`, `ie`, `eu`).
- **Morphology & Syntax:** Strict noun capitalization; three genders (`der`, `die`, `das`); V2 word order in main clauses; accusative direct object inflection (`den`, `einen`).

### 3.3 Spanish Invariants
- **Phonology:** Inverted punctuation (`¿`, `¡`); trilled and tapped `r`/`rr`; palatal `ñ`; transparent phonemic vowels (a, e, i, o, u).
- **Morphology & Syntax:** Two genders (`el`/`la`, `un`/`una`); subject pronoun omission (*pro-drop*); fundamental *ser* (identity/essence) vs. *estar* (state/location) distinction; present tense of *ser*, *estar*, *tener*, *querer*.

### 3.4 English Invariants
- **Phonology:** Letter sound decoding; short vs. long vowel contrasts; voiced vs. unvoiced `th`; consonant blends.
- **Morphology & Syntax:** Subject-verb agreement with auxiliary *be* (*am/is/are*); singular/plural noun inflection (*-s/-es*); simple present questions using auxiliary *do/does*.

---

## 4. 100-Item Beginner Slice Structure (10 Units x 10 Items)

Each target language implements the following 10 structured thematic units:

| Unit # | Unit Key | Communicative Can-Do Outcome | Core Grammatical Focus | Vocabulary Domain | Primary Skill Focus |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **01** | `u01_greetings` | Can greet people, say goodbye, and use basic politeness expressions at different times of day. | Formal vs. informal register (*Tu/Vous*, *Du/Sie*, *Tú/Usted*). | Greetings, partings, thanks, apologies. | Listening & Speaking |
| **02** | `u02_identity` | Can state name, nationality, origin, and ask others who they are. | Subject pronouns; present tense of "to be" (*être, sein, ser, be*). | Countries, languages, professions, names. | Reading & Speaking |
| **03** | `u03_numbers` | Can count from 0 to 20, ask for quantities, and state phone numbers or age. | Numeral nouns, plural agreement, age idioms (*avoir/tener* years). | Digits 0–20, age, phone numbers, quantities. | Listening & Reading |
| **04** | `u04_cafe_ordering` | Can order a drink or snack, state preferences, and ask for the bill politely. | Definite vs. indefinite articles; polite conditional requests (*je voudrais, ich möchte, quisiera*). | Coffee, tea, water, bread, bill, prices. | Listening & Speaking |
| **05** | `u05_needs_wants` | Can express immediate needs, hunger, thirst, and basic desires. | Modal verbs & auxiliaries (*avoir faim, Durst haben, tener hambre, need/want*). | Physical states, essential needs, requests. | Reading & Writing |
| **06** | `u06_family_people` | Can describe immediate family members and people using simple adjectives. | Possessive adjectives (*mon/ma, mein/meine, mi/mis*); adjective agreement. | Father, mother, sibling, friend, big, small. | Reading & Writing |
| **07** | `u07_places_navigation`| Can ask where a place is and understand basic directional responses (left, right, straight). | Prepositions of place; basic interrogatives (*où, wo, dónde, where*). | Station, hotel, bathroom, street, left, right. | Listening & Reading |
| **08** | `u08_time_schedule` | Can tell the time, name days of the week, and schedule simple appointments. | Temporal prepositions; numbers 20–60; clock time syntax. | Days, hours, morning, evening, today, tomorrow. | Reading & Writing |
| **09** | `u09_daily_routine` | Can state common daily activities and simple likes/dislikes. | High-frequency present tense verbs; simple sentence negation. | Eat, drink, work, sleep, like, dislike. | Reading & Writing |
| **10** | `u10_emergencies` | Can ask for help, report pain or illness, and communicate in urgent situations. | Imperative mood; key emergency vocabulary. | Doctor, hospital, police, help, pain, lost. | Listening & Speaking |

---

## 5. Workload Balance & 4-Skill Evidence Distribution

To avoid fatigue and mechanical repetition, learners are **not** forced through 4 redundant exercises for every single item.

### The Unit-Level Progression
Within each 10-item unit:
1. **Introductory Modeling (Items 1–2):** Presented with audio, IPA, and tap-to-inspect sentence anatomy (Primary: *Listening & Receptive Reading*).
2. **Receptive Discrimination (Items 3–5):** Tested via multiple-choice meaning match and aural word identification (Primary: *Listening Comprehension & Reading*).
3. **Productive Syntactic Construction (Items 6–8):** Tested via scramble word-tile assembly and keyboard diacritic spelling (Primary: *Productive Writing & Orthography*).
4. **Spoken Conversational Production (Items 9–10):** Prompted to orally produce the phrase with automated speech recognition feedback (Primary: *Oral Intelligibility & Pronunciation*).

### Item-Level Learning Objectives (ILO)
Each item defines an ILO that specifies which skill evidence satisfies its mastery milestones:
- *Formulaic chunks (Greetings, Emergency cries):* Requires oral production + auditory recognition.
- *Lexical nouns (Beverages, Places, Family):* Requires visual reading + productive orthographic writing.
- *Structural verbs (To be, To have, To want):* Requires syntactic sentence assembly.

---

## 6. Curricular Item Data Contract (TypeScript Schema)

Every item in the 100-item beginner slice must conform to the following strongly typed schema:

```typescript
export type PrimaryModality =
  | 'listening_recognition'
  | 'receptive_reading'
  | 'productive_writing'
  | 'oral_production';

export interface BeginnerCurricularItem {
  /** Globally unique stable identifier, e.g. 'fr-b1-u01-01' */
  id: string;
  /** ISO 639-1 target language code */
  language: 'fr' | 'de' | 'es' | 'en';
  /** Unit identifier */
  unitId: string;
  /** Target language phrase/sentence (clean punctuation, normalized whitespace) */
  target: string;
  /** Standardized phonetic transcription or IPA */
  phonetic: string;
  /** High-quality English instruction translation */
  en: string;
  /** High-quality Modern Standard Arabic translation with tashkeel on ambiguous vowels */
  ar: string;
  /** Primary target modality for lesson introduction and initial testing */
  primaryModality: PrimaryModality;
  /** Grammatical category or communicative chunk type */
  category: 'greeting' | 'noun_phrase' | 'verb_phrase' | 'question' | 'clause';
  /** Grammatical gender where applicable */
  gender?: 'masculine' | 'feminine' | 'neuter' | 'invariant';
  /** Skills supported and verified for this item */
  skills: {
    listening: boolean;
    speaking: boolean;
    reading: boolean;
    writing: boolean;
  };
  /** Prerequisite item IDs that should precede this item in the progression */
  prerequisiteIds: string[];
  /** Distractor tokens designed specifically for multiple choice and scramble drills */
  distractorBank: string[];
  /** Grammatical and cultural notes displayed in sentence anatomy popover */
  pedagogicalNotes?: {
    en: string;
    ar: string;
  };
}
```

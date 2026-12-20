# ORRALI — Beginner Vertical-Slice Curriculum Specification

**Document ID:** ORRALI-CURR-SPEC-001  
**Baseline Target:** `0.0.1`  
**Date:** 2026-12-20  
**Status:** Approved Master Curriculum Framework

---

## 1. Curriculum Integrity & Principles

This specification governs the authoring, validation, and delivery of ORRALI's **Beginner Vertical Slice** (Pre-A1 to foundational A1).

### Core Architectural Rules
1. **Decouple Item Counts from CEFR Mastery:** A course with 100 or 180 items cannot claim A2, B1, B2, C1, or C2 proficiency. CEFR alignment must represent demonstrable communicative outcomes, not arbitrary unit numbers.
2. **Outcome-Driven Design (Can-Do Statements):** Every unit is defined by observable communicative competencies (e.g. *Can introduce self*, *Can order food*, *Can ask for the bill*).
3. **Explicit Dialect Selection:** Dialects are explicit product decisions, not incidental translation artifacts.
4. **Target vs. Instruction Separation:** Target language content is kept strictly distinct from instruction translations.
5. **No Bulk Auto-Translation:** Every phrase and gloss must be reviewed by qualified native speakers or language educators.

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

| Unit # | Unit Key | Communicative Can-Do Outcome | Core Grammatical Focus | Vocabulary Domain |
| :---: | :--- | :--- | :--- | :--- |
| **01** | `u01_greetings` | Can greet people, say goodbye, and use basic politeness expressions at different times of day. | Formal vs. informal register (*Tu/Vous*, *Du/Sie*, *Tú/Usted*). | Greetings, partings, thanks, apologies. |
| **02** | `u02_identity` | Can state name, nationality, origin, and ask others who they are. | Subject pronouns; present tense of "to be" (*être, sein, ser, be*). | Countries, languages, professions, names. |
| **03** | `u03_numbers` | Can count from 0 to 20, ask for quantities, and state phone numbers or age. | Numeral nouns, plural agreement, age idioms (*avoir/tener* years). | Digits 0–20, age, phone numbers, quantities. |
| **04** | `u04_cafe_ordering` | Can order a drink or snack, state preferences, and ask for the bill politely. | Definite vs. indefinite articles; polite conditional requests (*je voudrais, ich möchte, quisiera*). | Coffee, tea, water, bread, bill, prices. |
| **05** | `u05_needs_wants` | Can express immediate needs, hunger, thirst, and basic desires. | Modal verbs & auxiliaries (*avoir faim, Durst haben, tener hambre, need/want*). | Physical states, essential needs, requests. |
| **06** | `u06_family_people` | Can describe immediate family members and people using simple adjectives. | Possessive adjectives (*mon/ma, mein/meine, mi/mis*); adjective agreement. | Father, mother, sibling, friend, big, small. |
| **07** | `u07_places_navigation`| Can ask where a place is and understand basic directional responses (left, right, straight). | Prepositions of place; basic interrogatives (*où, wo, dónde, where*). | Station, hotel, bathroom, street, left, right. |
| **08** | `u08_time_schedule` | Can tell the time, name days of the week, and schedule simple appointments. | Temporal prepositions; numbers 20–60; clock time syntax. | Days, hours, morning, evening, today, tomorrow. |
| **09** | `u09_daily_routine` | Can state common daily activities and simple likes/dislikes. | High-frequency present tense verbs; simple sentence negation. | Eat, drink, work, sleep, like, dislike. |
| **10** | `u10_emergencies` | Can ask for help, report pain or illness, and communicate in urgent situations. | Imperative mood; key emergency vocabulary. | Doctor, hospital, police, help, pain, lost. |

---

## 5. Curricular Item Data Contract (TypeScript Schema)

Every item in the 100-item beginner slice must conform to the following strongly typed schema:

```typescript
export interface BeginnerCurricularItem {
  /** Globally unique stable identifier, e.g. 'fr-b1-u01-01' */
  id: string;
  /** ISO 639-1 target language code */
  language: 'fr' | 'de' | 'es' | 'en';
  /** Unit identifier */
  unitId: string;
  /** Target language phrase/sentence (clean punctuation, normalized whitespace) */
  target: string;
  /** International Phonetic Alphabet or standardized phonetic transcription */
  phonetic: string;
  /** High-quality English instruction translation */
  en: string;
  /** High-quality Modern Standard Arabic translation (vocalized where ambiguous) */
  ar: string;
  /** Grammatical category or communicative chunk type */
  category: 'greeting' | 'noun_phrase' | 'verb_phrase' | 'question' | 'clause';
  /** Grammatical gender where applicable */
  gender?: 'masculine' | 'feminine' | 'neuter' | 'invariant';
  /** 4-skill practice support flags */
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

---

## 6. Distractor Bank Pedagogical Integrity

Distractors must **never** be picked randomly from unrelated course items. Distractors must be:
1. **Plausible:** Share grammatical category (noun with noun, verb with verb).
2. **Instructive:** Target common learner confusions (e.g. false friends, gender traps, opposite adjectives).
3. **Punctuation Clean:** Match capitalisation context (sentence-initial tokens capitalized; internal tokens lowercase).

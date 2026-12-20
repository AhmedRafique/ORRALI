# ORRALI Phase 0 — Language-by-Language Content & Curriculum Audit

**Document ID:** ORRALI-AUDIT-CONTENT-002 (Revises ORRALI-AUDIT-CONTENT-001)  
**Target Baseline:** `0.0.1` (Proposed — Active application configuration remains `10.1.6`, Android `versionCode: 33`)  
**Audit Date:** 2026-12-20  
**Status:** Proposed — Awaiting Product Owner Approval  
**Scope:** Verified Source Data across French, German, Spanish, and English Courses; Modern Standard Arabic and English Instruction Layers; and Level 0 Phonics/Letters/Numbers.

---

## 1. Executive Summary & Core Content Reality

ORRALI's repository contains **4 active language courses** comprising **97 units** and **582 items** (sentences and phrases), with an additional Level 0 alphabet and numbers registry.

| Course | Language Code | Units / Lessons | Total Items | Items / Unit | Audio Files (MP3) | Dynamic TTS Units | Claimed CEFR Levels | Realistic Pedagogical Scope |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **French** | `fr` | 30 | 180 | 6 | 120 (Units 1–20) | Units 21–30 | A1, A2, B1, B2, C1 | Survival Beginner / Pre-A1–A1 Phrasebook |
| **German** | `de` | 30 | 180 | 6 | 120 (Units 1–20) | Units 21–30 | A1, A2, B1, B2, C1 | Survival Beginner / Pre-A1–A1 Phrasebook |
| **Spanish** | `es` | 30 | 180 | 6 | 120 (Units 1–20) | Units 21–30 | A1, A2, B1, B2, C1 | Survival Beginner / Pre-A1–A1 Phrasebook |
| **English** | `en` | 7 | 42 | 6 | 0 | Units 0–6 (100% TTS) | L0, A1 Intro | Absolute Beginner Phonics & Greetings |
| **Total** | — | **97** | **582** | **6** | **360** | **43 units** | — | **Foundational Starter Corpus** |

### Key Content Findings
1. **Severe Vocabulary Deficit vs. Claimed CEFR Levels (Critical):**
   - French, German, and Spanish each claim to span from A1 to C1 (with an accredited "C2 Native Fluency Diploma" in `MasterCertificationModal.tsx`).
   - In linguistic reality, each European language contains exactly **180 items** (sentences/phrases) spanning approximately **350–420 unique lexical lemmas**.
   - Standard CEFR benchmarks require ~800–1,000 words for A1, ~1,800 for A2, ~3,500 for B1, ~5,000 for B2, and 8,000+ for C1.
   - Claiming C1 or C2 mastery from 180 fixed phrases is pedagogically and ethically untenable.
2. **Massive Arabic Translation Placeholder Contamination (Blocker):**
   - Automated scripts (`scripts/audit_content.ts`) reported 100% Arabic translation coverage (582/582).
   - Independent inspection of `src/content/arabicTranslations.ts` reveals that **457 out of 540 European triad items (84.6%)** are not translated into Arabic at all. Instead, they contain English strings wrapped in placeholders:  
     `'المعنى: <English phrase> // NEEDS_NATIVE_REVIEW'`
   - The test and audit passed solely because the validation regex only checked for non-empty strings and the absence of `[ARABIC PENDING]`.
3. **English Course Asymmetry & Exclusion (High):**
   - The English course contains only 7 units (42 items) compared to 30 units (180 items) for French, German, and Spanish.
   - The English course has zero bundled audio files (relies 100% on device TTS).
   - `enCourse` is excluded from the primary `courses` array in `src/content/index.ts`, causing it to be hidden or omitted from `ProgressScreen.tsx`, `ProfileScreen.tsx`, and achievement badges.
4. **Uniform 6-Item Unit Structure:**
   - Every single unit across all languages contains exactly 6 items. While structurally tidy for code iteration, natural language pedagogical units cannot be artificially constrained to 6 phrases regardless of grammatical complexity.

---

## 2. French Course (`fr`) Audit

- **Course Identifier:** `code: 'fr'`, `name: 'Français'`, `speechLang: 'fr'`
- **Structure:** 30 units (numbered `fr-1` to `fr-30`), 180 total items (`fr-1-1` to `fr-30-6`).
- **Grammar Capsules:** 30 attached grammar capsules (`gc-fr-1` to `gc-fr-30`).

### Curriculum Progression
- **Units 1–10 (Labeled "A1"):** Greetings, Numbers, Introductions, Café & Ordering, Directions, Time & Schedule, Shopping, Hotel & Travel, Emergencies & Health, Daily Life.
- **Units 11–15 (Labeled "A2"):** Passé Composé with Avoir, Futur Proche (Aller + Infinitif), Opinion & Discussion, Social Etiquette, Telephone & Digital.
- **Units 16–20 (Labeled "B1"):** Subjunctive Expressions, Hypotheses (Si + Imparfait), Professional Meetings, Modern Culture, Environmental Debate.
- **Units 21–25 (Labeled "B2"):** Nuanced Negotiation, Media Critique, Technical Discourse, Literary Metaphors, Complex Subordinate Clauses.
- **Units 26–30 (Labeled "C1"):** Verlan & Street Slang, Natural Conversational Fillers, Witty Comebacks & Banter, Fast Spoken Reductions, Idiomatic Eloquence.

### Linguistic Evaluation & Deficits
- **Phonetics & Pronunciation:** Items include simulated phonetic transcriptions (e.g. `bohn-zhoor` for *Bonjour*). These are informal English approximations rather than standard International Phonetic Alphabet (IPA).
- **Grammar Scaffolding:** Grammar capsules provide clear high-level rules (e.g. *Tu vs. Vous*, *Avoir vs. Être* in passé composé), but with only 6 practice sentences per unit, learners cannot achieve grammatical automaticity.
- **Vocabulary Coverage:** Approximately 380 unique words. Complete absence of core semantic domains including household objects, weather nuances, body parts (beyond headache/stomachache), clothing, and family relations.
- **Arabic Translation State:** Only 28 items have genuine Arabic translations. 152 items (84.4%) contain the placeholder `'المعنى: ... // NEEDS_NATIVE_REVIEW'`.

---

## 3. German Course (`de`) Audit

- **Course Identifier:** `code: 'de'`, `name: 'Deutsch'`, `speechLang: 'de'`
- **Structure:** 30 units (`de-1` to `de-30`), 180 total items (`de-1-1` to `de-30-6`).
- **Grammar Capsules:** 30 attached capsules (`gc-de-1` to `gc-de-30`).

### Curriculum Progression
- **Units 1–10 (Labeled "A1"):** Greetings (*Du vs. Sie*), Numbers & Ordering (*Einen Kaffee bitte*), Personal Introductions, Bakery & Food, Berlin Hauptbahnhof Directions, Daily Routine, Shopping & Sizes, Hotel Check-in, Pharmacy & Symptoms, Weekend Plans.
- **Units 11–15 (Labeled "A2"):** Perfekt Tense (*Haben vs. Sein*), Subordinate Word Order (*Weil / Dass* verb kick), Modal Verbs, Polite Requests (*Könnten Sie*), Travel Emergencies.
- **Units 16–20 (Labeled "B1"):** Konjunktiv II (*Wäre / Hätte / Würde*), Passiv (*Wird gemacht*), Job Interviews, Current Events, Bureaucracy (*Anmeldung*).
- **Units 21–25 (Labeled "B2"):** Advanced Case Governance, Relative Clauses with Prepositions, Business Negotiations, Academic Register, Complex Compound Nouns.
- **Units 26–30 (Labeled "C1"):** Spoken Contractions (*'ne*, *'nen*), Modal Particles (*Halt*, *Ja*, *Mal*, *Eben*), Berliner Schnauze & Slang, Quick Retorts, Idiomatic Nuance.

### Linguistic Evaluation & Deficits
- **Case System Coverage:** German requires 4 cases (Nominative, Accusative, Dative, Genitive). The course introduces Accusative in Unit 2 (*Einen Kaffee*) and touches Dative in Unit 5, but provides zero systematic declension tables or adjective ending drills.
- **Noun Gender:** German grammatical gender (*Der, Die, Das*) is crucial for noun declension. The app color-codes tokens, but fails to drill compound gender inheritance or plural formation patterns (*-er*, *-en*, *-e*, umlaut).
- **Separable Verbs:** Introduced only tangentially (*anrufen*, *aufstehen*) without explicit slot-drilling for prefix detachment in main clauses vs. re-attachment in subordinate clauses.
- **Arabic Translation State:** 26 items with genuine Arabic; 154 items (85.6%) are `'المعنى: ... // NEEDS_NATIVE_REVIEW'` placeholders.

---

## 4. Spanish Course (`es`) Audit

- **Course Identifier:** `code: 'es'`, `name: 'Español'`, `speechLang: 'es'`
- **Structure:** 30 units (`es-1` to `es-30`), 180 total items (`es-1-1` to `es-30-6`).
- **Grammar Capsules:** 30 attached capsules (`gc-es-1` to `gc-es-30`).

### Curriculum Progression
- **Units 1–10 (Labeled "A1"):** Greetings (*Tú vs. Usted*), Numbers & Tapas, Introductions & Origins, Restaurant & Ordering, Street Navigation, Time & Daily Life, Market & Prices, Hotel & Amenities, Health & Pharmacy, Leisure & Weather.
- **Units 11–15 (Labeled "A2"):** Pretérito Indefinido vs. Imperfecto, Direct/Indirect Object Pronouns, Future (*Ir a + infinitivo*), Comparisons (*Más que*), Giving Advice (*Deberías*).
- **Units 16–20 (Labeled "B1"):** Subjunctive Present (*Espero que vengas*), Conditional Clauses (*Si tuviera dinero*), Workplace Communications, Social Debates, Cultural Traditions.
- **Units 21–25 (Labeled "B2"):** Subjunctive Imperfect (*Ojalá supiera*), Por vs. Para Mastery, Formal Business Correspondence, Literary Expressions, Complex Discourse Markers.
- **Units 26–30 (Labeled "C1"):** Madrileño Slang & Castilian Colloquialisms, Discourse Muletillas (*En plan*, *O sea*), Street Survival & Pub Banter, Fast Native Reductions, Expressive Idioms.

### Linguistic Evaluation & Deficits
- **Ser vs. Estar:** Introduced in Unit 3, but insufficient contrast drills exist to internalize permanent vs. temporary/locative distinctions.
- **Pronoun Placement:** Enclitic pronouns with infinitives/gerunds (*dámelo*, *haciéndolo*) vs. proclitic positioning (*me lo das*) are inadequately drilled.
- **Dialectal Variation:** Content is strictly Castilian (peninsular Spanish), using expressions common in Madrid. Mexican, Colombian, and Latin American variations are unrepresented.
- **Arabic Translation State:** 29 items with genuine Arabic; 151 items (83.9%) are `'المعنى: ... // NEEDS_NATIVE_REVIEW'` placeholders.

---

## 5. English Course (`en`) Audit

- **Course Identifier:** `code: 'en'`, `name: 'English'`, `speechLang: 'en-US'`
- **Structure:** 7 units (`en-0` to `en-6`), 42 total items (`en-0-1` to `en-6-6`).
- **Grammar Capsules:** 7 attached capsules (`en-cap-0` to `en-cap-6`).

### Curriculum Progression
- **Unit 0 (`en-0`):** Sounds, Letters & Phonics (*A is for Apple, B is for Ball*).
- **Unit 1 (`en-1`):** Hello & Greetings (*Good morning, Nice to meet you*).
- **Unit 2 (`en-2`):** Numbers & Quantities (1 to 10, *How many?*).
- **Unit 3 (`en-3`):** Essential Phrases & Politeness (*Please, Thank you, Excuse me*).
- **Unit 4 (`en-4`):** Identity & Origins (*My name is..., I am from...*).
- **Unit 5 (`en-5`):** Needs & Requests (*I need water, Where is...?*).
- **Unit 6 (`en-6`):** Time, Day & Simple Routine (*Today is..., What time?*).

### Linguistic Evaluation & Deficits
- **Scale:** At only 42 items, the English course is an incomplete prototype stub compared to the other 3 languages.
- **Audio Assets:** 0 physical MP3 audio files exist for English. Every English phrase falls back dynamically to device TTS synthesis.
- **Architecture Disconnect:** `enCourse` is not included in the default `courses` export (`src/content/index.ts`), causing it to disappear from the Journey tab (`ProgressScreen.tsx`) and the Profile screen.
- **Arabic Translation State:** All 42 items possess legitimate Arabic translations (100% genuine Arabic coverage in English course).

---

## 6. Level 0 Phonics, Letters & Numbers Audit

Level 0 is implemented across `src/alphabet.ts`, `src/alphabetData.ts`, `src/alphabetSpecialLetters.ts`, and `src/screens/AlphabetModal.tsx`.

### Orthographic Coverage
- **English Alphabet:** 26 letters (A–Z), letter names, short/long phonetic descriptions, and 3 example words per letter.
- **French Alphabet:** 26 Latin letters + **14 accented letters** (`à`, `â`, `ç`, `é`, `è`, `ê`, `ë`, `î`, `ï`, `ô`, `ù`, `û`, `ü`, `œ`).
- **German Alphabet:** 26 Latin letters + **4 special characters** (`ä`, `ö`, `ü`, `ß`).
- **Spanish Alphabet:** 26 Latin letters + **6 tilded/accented letters** (`á`, `é`, `í`, `ñ`, `ó`, `ú`).

### Numbers Registry
- Numbers 0 to 20: Full word forms, numeral digits, and pronunciation guides for FR, DE, ES, and EN.
- Tens and Scales: 30, 40, 50, 60, 70, 80, 90, 100, 1,000 with irregular formation notes (e.g. French vigesimal *soixante-dix*, *quatre-vingts*).

### Evaluation of Level 0 Quizzes
- `quizEngine.ts` dynamically generates 8-question multiple-choice quizzes for Alphabet, Numbers, and Tens.
- The 80% passing threshold (7/8 correct) is verified and enforced.
- **Limitation:** Quiz results are stored only as a boolean completion flag in `progress.completed['l0_alphabet']`. Individual letter/number items are not added to the spaced retrieval card deck (`progress.cards`), preventing long-term review scheduling.

---

## 7. Curriculum Quality Assurance (CQA) Summary

| Linguistic Metric | Current Reality | Phase 0 Target | Production Target (Post-1.0) |
| :--- | :---: | :---: | :---: |
| Active Target Languages | 4 (FR, DE, ES, EN) | 4 | 4 |
| Total Items / Sentences | 582 | 582 (frozen baseline) | 3,200+ (800 / language) |
| Verified Arabic Translations | **125** (21.5%) | 125 | 100% verified |
| Arabic Placeholders | **457** (78.5%) | Documented | 0 |
| Audio Coverage (Physical MP3) | **360** (61.8%) | 360 | 100% studio recorded |
| Spaced Retrieval Enrollment | Manual / Lesson End | Audit verified | Automatic on introduction |
| Level Labels | Inflated A1–C1 | Re-labeled Starter Foundation | CEFR Empirical Mapping |

---

## 8. Recommendations for Phase 1 Content Work

1. **Do not generate bulk replacement content during Phase 0.**
2. Freeze the 582 items as the historical foundation baseline.
3. In Phase 1, create a clean, narrow **Beginner Vertical Slice** (Pre-A1 to foundational A1) containing:
   - 100 thoroughly vetted lexical items and communicative phrases per language.
   - 100% human-verified Arabic and English translations with no placeholders.
   - Explicit skill tags (listening, speaking, reading, writing).
   - Clear learning objectives and prerequisite links.
4. Relabel all courses honestly in the UI to remove premature C1 and C2 claims.

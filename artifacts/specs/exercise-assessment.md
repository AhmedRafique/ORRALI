# Interactive Exercises, Placement & Spaced Repetition

### REQ-011 — Multi-Modal Exercise Engine and Distractor Integrity

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-011                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | 25 interactive exercise types, distractor validation, three-step hint ladders, and immediate evaluation |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

The exercise library shall provide at least twenty-five distinct interaction types: multiple choice, picture match, audio match, word order, fill in the gap, type the answer, speak, listen and tap, drag and drop, matching pairs, flashcards, letter tracing, spot the error, bidirectional translation, sentence transformation, dictation, dialogue conversation, story choice, memory pairs, spelling builder, semantic categorisation, timeline sort, cloze passage, chunk construction, and role-play simulation. Each exercise definition shall store prompt, accepted answer variants, distractor generation rules, explanatory feedback, three-step hint ladder, skill tags, and difficulty rating. A pre-publication validator shall verify that no distractor can be construed as an acceptable answer and that every item possesses at least one valid solution. Evaluation feedback shall appear within 300 milliseconds of submission. Incorrectly answered items shall reappear at least once within the same lesson session. Every exercise shall offer an "I don't know" action that reveals the solution without score penalties.

**Acceptance Criteria**:

1. **Given** an exercise generation pass, **When** multiple-choice distractors are generated, **Then** the distractor validator proves that none of the generated incorrect options match any valid answer variant.
2. **Given** an active exercise, **When** the learner confirms their submission, **Then** visual and acoustic correctness feedback appears within 300 ms, accompanied by an explanation on incorrect answers.
3. **Given** an exercise for Little or Kids profiles, **When** displaying the activity interface, **Then** no countdown timers or time-decay score penalties are present.

**Safety mechanisms touched**: None

**Trace**: code `src/exercises.ts`, `src/textMatch.ts` · arch §exercise-engine

---

### REQ-012 — Adaptive Placement Testing and Competency Checkpoints

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-012                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Adaptive placement diagnostic, unit assessments, and multi-skill level checkpoints |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

The system shall incorporate an adaptive placement test completable in ten minutes or less that can be paused or exited at any time, assigning an initial curriculum starting position accompanied by a statistical confidence score. Item mastery for letters, vocabulary, grammar rules, tenses, and phonemes shall require at least 90% correctness over the learner's last ten attempts across at least three distinct calendar days, plus successful retrieval in a delayed review session conducted at least 48 hours after the preceding practice attempt. Each curriculum unit shall conclude with a multi-skill unit test requiring at least 80% overall score with no individual skill scoring below 60%. Each level shall conclude with a level checkpoint requiring at least 85% overall score with no skill below 70%; failing a checkpoint shall trigger targeted remediation of deficient areas without forcing repetition of the entire level.

**Acceptance Criteria**:

1. **Given** a learner taking the adaptive placement test, **When** answering multi-tier questions, **Then** the engine dynamically adjusts item difficulty based on accuracy and concludes within 10 minutes with a starting level assignment.
2. **Given** a learner who scores 88% overall on a unit test but achieves only 55% in listening, **When** evaluating unit test passage, **Then** the unit test is marked as unpassed due to the single-skill minimum threshold of 60%.
3. **Given** an item practiced multiple times in one day, **When** checking item mastery status, **Then** mastery is withheld until successful attempts span at least 3 distinct calendar days and include a delayed review at least 48 hours later.

**Safety mechanisms touched**: None

**Trace**: code `src/milestones.ts`, `src/placement.ts` · arch §assessment-fsrs

---

### REQ-013 — Adaptive Spaced Repetition and Memory Retention

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-013                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Dynamic spaced repetition scheduling, difficulty adaptation, and backlog catch-up |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

The system shall schedule item reviews using a spaced repetition algorithm with base intervals of 1 day, 3 days, 7 days, 14 days, 30 days, and 90 days, dynamically scaled according to learner accuracy and response latency. Standard session composition shall allocate at most 30% of time to review items (due and weak items), at least 40% to new instructional content, and the remainder to production practice. The system shall lower difficulty after three consecutive errors and raise difficulty after five consecutive correct answers within the lesson range. When the accumulated review backlog would violate the 30% session threshold, the system shall enter Catch-up mode, notify the learner, and clear the backlog across focused sessions without delaying new curriculum content for more than three consecutive days.

**Acceptance Criteria**:

1. **Given** an item reviewed successfully across progressive intervals, **When** calculating the next due date, **Then** the interval increases according to learner stability and accuracy ratings.
2. **Given** five consecutive correct exercise responses, **When** generating the subsequent exercise, **Then** the engine elevates item difficulty within the bounds of the active lesson.
3. **Given** a review backlog exceeding 30% of default session capacity, **When** starting a daily session, **Then** the system activates Catch-up mode and schedules backlog clearance while capping new content suppression to at most 3 consecutive days.

**Safety mechanisms touched**: None

**Trace**: code `src/fsrs.ts`, `src/learnerModel.ts` · arch §assessment-fsrs

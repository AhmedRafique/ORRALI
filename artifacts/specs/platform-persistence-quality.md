# Platform Performance, Persistence, Telemetry & Quality Assurance

### REQ-020 — Content Quality Assurance Pipeline and Curriculum Playthrough

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-020                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | 5-stage content lifecycle, automated anomaly validation, cognate whitelist, and QA bot playthrough |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

Every learning content item shall progress through a strict five-stage verification lifecycle: Draft, Auto-checked, Human-reviewed, Native-verified, and Published; only items holding Published status shall be deliverable to learner devices. Automated pipeline checks shall verify spelling, presence of translations for all supported instruction languages, associated audio assets, illustrations for concrete terms, part-of-speech concordance, level alignment, and absence of duplicate identifiers. The pipeline shall reject any learner-visible target string that is identical to its translation string unless the term exists on a canonical whitelist of verified true cognates. Before any software release, an automated curriculum playthrough bot shall simulate playing every exercise in the curriculum, verifying that 100% of declared correct answers evaluate to true and all distractors evaluate to false with zero failures.

**Acceptance Criteria**:

1. **Given** a content item in Draft or Auto-checked state, **When** compiling production lesson bundles, **Then** the bundling pipeline excludes the item until Native-verified and Published signatures are attached.
2. **Given** an exercise item where the target phrase equals the English translation, **When** running pipeline validation, **Then** the item fails verification unless the word exists in the approved true cognate whitelist.
3. **Given** a release candidate build, **When** executing the automated QA playthrough bot across all courses, **Then** every exercise accepted answer evaluates as correct and every distractor evaluates as incorrect with zero failures.

**Safety mechanisms touched**: None

**Trace**: code `scripts/audit_content.ts`, `src/cqa.ts` · arch §cqa-pipeline

---

### REQ-022 — Mobile Platform Performance and Memory Budgets

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-022                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Cold start under 2.5s, 60 fps rendering target, peak memory under 300MB, and crash stability |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

Application cold launch time from process start to interactive home screen shall not exceed 2.5 seconds on reference mid-range hardware. User interface transitions and animations shall target 60 frames per second and never drop below 30 frames per second on supported devices. Peak memory consumption during an active lesson shall not exceed 300 megabytes on mid-range devices. The initial application download package shall not exceed 150 megabytes; individual language packs downloaded on demand shall not exceed 300 megabytes each. Cached lesson launch from tap to first exercise shall occur within 1.0 second. Across staged rollout monitoring, crash-free user sessions shall maintain at least 99.7% and application-not-responding rates shall remain below 0.2%. Under thermal throttling conditions, the application shall preserve audio continuity by degrading visual animation detail rather than interrupting audio.

**Acceptance Criteria**:

1. **Given** a cold launch on a reference mid-range mobile device, **When** launching from storage, **Then** the application reaches an interactive state within 2.5 seconds.
2. **Given** an ongoing lesson session, **When** monitoring device memory footprint, **Then** peak heap allocation remains at or below 300 megabytes.
3. **Given** device thermal throttling, **When** processing resource constraints, **Then** the system reduces mascot particle effects and animation frames while maintaining uninterrupted audio playback.

**Safety mechanisms touched**: None

**Trace**: code `src/audio.ts`, `src/theme.ts` · arch §telemetry-performance

---

### REQ-023 — Offline-First Relational Persistence and State Merging

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-023                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | 100% offline lesson completion, encrypted local database, monotonic progress sync, and clock resilience |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

Every downloaded lesson, exercise, audio clip, and story shall be fully completable without an active network connection. Features requiring network connectivity shall explicitly notify the learner and offer an offline alternative. The local relational database shall be encrypted at rest and employ Write-Ahead Logging for crash resilience. Remote cloud synchronization shall merge progress monotonically: cumulative experience points, mastered items, and unit achievements shall strictly increase and never regress upon synchronization, while user settings shall follow last-write-wins resolution. Streak calculations and spaced review due dates shall remain resilient against device time zone changes and manual system clock manipulations.

**Acceptance Criteria**:

1. **Given** a device with airplane mode enabled, **When** a learner completes a downloaded lesson, **Then** the session executes smoothly, scores are calculated, and progress is committed to local relational storage without error.
2. **Given** local offline progress synchronized with cloud storage, **When** conflicts occur between two devices, **Then** experience points and unlocked unit milestones merge monotonically to preserve the higher achievement.
3. **Given** a device clock adjusted backward or forward across time zones, **When** calculating daily streak status, **Then** the streak engine validates continuous calendar day progress without falsely corrupting streak counts.

**Safety mechanisms touched**: None

**Trace**: code `src/cloudSync.ts`, `src/db.ts`, `src/store.ts` · arch §persistence-offline

---

### REQ-024 — Learning Analytics and Privacy-Preserving Event Telemetry

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-024                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Event taxonomy, educational efficacy measurement, PII scrubbing, and crash telemetry |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

The system shall define a formal event taxonomy recording learning events (lesson completion, exercise accuracy, response latency) and operational product events while strictly excluding personal content, free-text inputs, and voice recordings. Analytics for child profiles shall be pseudonymized and scrubbed of any identifiable information. The analytics engine shall measure learner retention at day 1, day 7, and day 30, along with the percentage of learners who complete their initial lesson. Crash and diagnostic error reports shall be captured in a rolling local telemetry buffer with automatic scrubbing of potential personal identifiers. In-app store rating prompts shall appear only after an educational milestone, solely for adult or parent profiles, and at most once per ninety calendar days.

**Acceptance Criteria**:

1. **Given** learning telemetry events logged during exercise execution, **When** inspecting transmitted telemetry payloads, **Then** payloads contain only pseudonymized session tokens, item IDs, correctness flags, and latency values without raw text or voice data.
2. **Given** an unexpected runtime exception, **When** the error boundary catches the defect, **Then** diagnostic context is recorded in local telemetry with scrubbed parameters and a user-friendly recovery screen is displayed.
3. **Given** a Little or Kids profile, **When** achieving a major milestone, **Then** in-app store review prompts are suppressed.

**Safety mechanisms touched**: None

**Trace**: code `src/events.ts`, `src/telemetry.ts` · arch §telemetry-performance

---

### REQ-026 — Release Governance and Multi-Device Acceptance Rubric

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-026                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | 10-category quality rubric scoring >= 9/10, multi-device matrix, and 100% test traceability |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

Before public release, every production release candidate shall be evaluated against a comprehensive ten-category acceptance rubric (user interface, content correctness, audio engineering, character animation, habit loop engagement, pedagogical progression, platform performance, accessibility, onboarding clarity, and overall polish). The mandatory release gate requires an overall score of at least 9.0 out of 10.0 with no individual category scoring below 8.0 out of 10.0. The release candidate shall be verified across at least twelve distinct physical devices covering low-end, mid-range, high-end, phone, and tablet form factors on both Android and iOS. Localisation completeness shall be 100% for every shipped language. Every Must-priority requirement in the specification shall trace to at least one automated or empirical test case with 100% test coverage reported. Staged production deployment shall execute in increments (5%, 25%, 100%) with automated halt upon exceeding crash thresholds.

**Acceptance Criteria**:

1. **Given** a formal release candidate assessment, **When** scoring the ten quality categories, **Then** the release is blocked if the composite score is under 9.0 out of 10.0 or if any single category scores below 8.0.
2. **Given** continuous integration release verification, **When** generating the requirement traceability matrix, **Then** 100% of Must requirements map to passing automated or empirical verification test cases.
3. **Given** staged rollout monitoring, **When** crash-free sessions drop below 99.7% or ANR rate exceeds 0.2%, **Then** the staged rollout halts immediately.

**Safety mechanisms touched**: None

**Trace**: code `src/cqa.ts` · arch §cqa-pipeline

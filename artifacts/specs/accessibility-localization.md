# Comprehensive Accessibility, Inclusion & Localization

### REQ-018 — Comprehensive Accessibility and WCAG 2.2 AA Compliance

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-018                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | WCAG 2.2 Level AA conformance, screen reader support, non-color status indication, and text scaling |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

The application shall comply with the Web Content Accessibility Guidelines (WCAG) 2.2 Level AA across all supported mobile operating systems. Every interactive control, illustrative image, and exercise element shall provide descriptive accessibility labels, enabling complete lesson completion using platform screen readers (TalkBack on Android and VoiceOver on iOS). System and exercise states (correctness, errors, active selections) shall never be conveyed by color alone; states shall be signaled simultaneously through distinct icons, plain-language text, and acoustic earcons. The user interface shall accommodate operating system font scaling up to 200% without loss of functionality, text clipping, or layout distortion. No learning interaction shall require time-constrained gestures or multi-finger gestures. The Arabic user interface shall provide full right-to-left layout mirroring including icons that signify lateral direction.

**Acceptance Criteria**:

1. **Given** a screen reader enabled on the device, **When** navigating any lesson screen, **Then** all interactive controls, prompts, and options read clear semantic accessibility labels and states.
2. **Given** an exercise evaluation state, **When** displaying success or failure, **Then** the interface displays an unambiguous symbol (checkmark or cross), descriptive text, and a distinct sound in addition to color styling.
3. **Given** an operating system font scale set to 200%, **When** rendering exercise prompts and buttons, **Then** all text remains fully readable without overlapping or clipping beyond viewport boundaries.

**Safety mechanisms touched**: None

**Trace**: code `src/accessibility.ts` · arch §accessibility-wcag

---

### REQ-019 — Multilingual Localization and Bidirectional UI Mirroring

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-019                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Dual Arabic/English UI localization, string table isolation, ICU formatting, and text expansion tolerance |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

The application shall launch with full user interface localization in Arabic (right-to-left) and English (left-to-right), with architectural support for supplementary languages added exclusively through string tables without code modification. No learner-visible text strings shall be hardcoded within user interface templates; missing translation strings shall fail automated continuous integration test builds. The localization engine shall employ International Components for Unicode (ICU) message formats for plural categories and grammatical gender agreement. When target-language phrases and their native translations are displayed concurrently, they shall be separated on distinct visual lines or structural cards. User interface component layouts shall tolerate at least 40% text expansion without visual truncation or overlap.

**Acceptance Criteria**:

1. **Given** the Arabic instruction language selected, **When** viewing application screens, **Then** the entire visual layout, navigation controls, and directional progress indicators mirror horizontally to right-to-left orientation.
2. **Given** an automated build check, **When** any learner-facing string lacks an associated Arabic or English translation entry, **Then** the localization test suite fails the build.
3. **Given** localized string substitution, **When** text length expands by 40% relative to the English baseline, **Then** the UI cards and containers expand without text clipping or boundary overflow.

**Safety mechanisms touched**: None

**Trace**: code `src/i18n.ts` · arch §localization-i18n

---

### REQ-030 — Multi-Sensory Accommodation and Dyslexia Support

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-030                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Dyslexia typography enhancements, deaf/hard-of-hearing text modes, and color-vision adaptation |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

The accessibility subsystem shall provide specialized sensory accommodation modes configurable per profile. When dyslexia-friendly mode is activated, all user interface and exercise typography shall adapt with increased letter spacing of at least 1.2 points, expanded line height of at least 1.65 times font size, semi-bold font weights, and an optional visual line-focus guide. When deaf and hard-of-hearing mode is enabled, all listening exercises shall present synchronized visual transcripts and visual sound wave indicators as alternatives to acoustic listening. The system shall support color vision deficiency modes (protanopia, deuteranopia, tritanopia, and high-contrast monochrome) that adjust UI theme palettes to guarantee unambiguous visual differentiation.

**Acceptance Criteria**:

1. **Given** a learner enabling dyslexia-friendly mode, **When** viewing exercise text, **Then** the typography applies letter spacing of at least 1.2 points and line height of at least 1.65x font size.
2. **Given** a learner enabling deaf and hard-of-hearing mode, **When** encountering a listening exercise, **Then** visual text transcripts and subtitles appear automatically without requiring acoustic hearing.
3. **Given** a color vision mode enabled, **When** inspecting error and success indicators, **Then** high-contrast shapes and symbols accompany color cues to provide unambiguous distinction.

**Safety mechanisms touched**: None

**Trace**: code `src/accessibility.ts`, `src/sensory.ts` · arch §accessibility-wcag

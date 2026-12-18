# Parent Oversight, Arithmetic Security & Child Privacy

### REQ-002 — Guided Onboarding and Multi-Profile Management

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-002                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Self-explanatory onboarding flow, age gating, and multi-profile device support |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

On first application launch, the system shall present a welcoming scene wherein the companion character explains the application's core purpose in twenty seconds or less, accompanied by a prominent and visible skip control. Every onboarding screen shall state in one concise sentence what the screen is and why the learner sees it. The system shall prompt for the learner's preferred user interface instruction language (Arabic or English) and target language prior to displaying curriculum content. The system shall elicit the learner's age band via a neutral birth-year gate that does not indicate a preferred answer. The system shall support up to six independent learner profiles per device, with each profile maintaining isolated learning progress, settings, and mascot companions. The system shall support guest usage with local persistence and allow subsequent account association without progress loss. Onboarding duration excluding the optional placement test shall not exceed three minutes.

**Acceptance Criteria**:

1. **Given** a first-time application launch, **When** the opening welcome scene appears, **Then** the companion character introduction finishes within 20 seconds, and activating the skip control immediately navigates to language selection.
2. **Given** an active device with 6 configured learner profiles, **When** an adult attempts to register a seventh profile, **Then** the system prevents registration and indicates that the maximum capacity of 6 profiles has been reached.
3. **Given** an interrupted onboarding session, **When** the application is reopened, **Then** the system automatically resumes at the exact step where interruption occurred.

**Safety mechanisms touched**: None

**Trace**: code `src/parentDashboard.ts`, `src/types.ts` · arch §parent-oversight

---

### REQ-017 — Parent Oversight Dashboard and Screen Time Controls

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-017                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Parent dashboard, daily screen time quotas, quiet hours, data export, and teacher rosters |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

Isolated behind an arithmetic parent verification gate, the system shall provide a parent oversight dashboard displaying daily time spent, level progress, curriculum strengths, weak areas, and recommended next goals for each associated child profile. Parents shall possess controls to set daily usage time limits (in minutes), configure evening quiet hours during which notifications are suppressed, apply content restriction toggles, and manage notification permissions. A teacher mode shall permit classroom roster creation, lesson assignment, and CSV export of student progress metrics. Parents shall be able to export and delete child data upon request, and inspect or revoke consent at any time.

**Acceptance Criteria**:

1. **Given** a parent configuring a 20-minute daily screen time limit for a child, **When** the child's daily active time reaches 20 minutes, **Then** the application gently pauses learning activities with a friendly completion message.
2. **Given** an enabled quiet hours window between 20:00 and 08:00, **When** the local device clock falls within this window, **Then** all reminder notifications for child profiles are suppressed.
3. **Given** a parent requesting student data export, **When** activating the export control within the dashboard, **Then** the system generates a standardized data package covering learning progress without personal identity tracking.

**Safety mechanisms touched**: None

**Trace**: code `src/parentDashboard.ts` · arch §parent-oversight

---

### REQ-021 — Child Data Privacy, COPPA Compliance, and Parental Consent

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-021                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | COPPA, GDPR, and Egyptian privacy compliance, verifiable parental consent, and voice encryption |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

The product shall comply with the Children's Online Privacy Protection Act (COPPA), the General Data Protection Regulation (GDPR) child safety provisions, and Egyptian Personal Data Protection Law (Law 151 of 2020). Verifiable parental consent shall be obtained prior to collecting any personal data from children under the applicable age of digital consent. Child profiles shall contain zero third-party advertising, zero behavioral targeting trackers, and zero advertising device identifiers. Voice recordings shall be processed on-device whenever technically feasible; any temporary cloud recording shall be encrypted in transit using TLS 1.2 or higher and at rest using AES-256 encryption, retained for at most 30 days, and permanently deleted upon parental request. Child profiles shall not provide open unmoderated chat or public user-generated content. Account deletion shall erase server data within thirty days and local device data immediately.

**Acceptance Criteria**:

1. **Given** a child profile registration, **When** personal information collection is requested, **Then** data collection is blocked until verified parental consent is confirmed through the parent gate.
2. **Given** any child profile session, **When** inspecting network traffic and analytics payloads, **Then** no advertising SDKs, tracking pixels, or advertising identifiers are transmitted.
3. **Given** a parent requesting account and data deletion, **When** confirmed via the parent gate, **Then** all local device database records are purged immediately and server-side records are purged within 30 days.

**Safety mechanisms touched**: None

**Trace**: code `src/events.ts`, `src/parentDashboard.ts` · arch §security-privacy

---

### REQ-025 — Ethical Monetization and Commercial Protection

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-025                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Child profile advertising ban, parent gate purchase containment, and transparent billing |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

Child profiles shall contain zero commercial advertising of any form. Every commercial transaction, subscription renewal, or collectible purchase flow shall reside strictly behind the parent verification gate. Pricing terms, billing frequency, renewal dates, and cancellation procedures shall be prominently disclosed in plain language prior to initiating any purchase. The application shall support restoration of previously purchased entitlements and localized currency pricing. Any offered promotional trial period shall extend for at least seven days, with automated reminder notifications delivered to parents before trial conclusion. A family plan supporting at least four concurrent learner profiles shall be available.

**Acceptance Criteria**:

1. **Given** an attempt to initiate a subscription or item purchase, **When** selecting the purchase option, **Then** the application prompts for arithmetic parent gate verification before opening the platform store billing sheet.
2. **Given** a child using the application, **When** navigating through lessons, games, and reward screens, **Then** zero commercial advertisements or third-party sponsor promotions appear.
3. **Given** a user switching to a new mobile device, **When** selecting the restore purchases option, **Then** the application queries platform entitlements and restores all active subscriptions without double charging.

**Safety mechanisms touched**: None

**Trace**: code `src/parentDashboard.ts` · arch §security-privacy

---

### REQ-029 — Arithmetic Parent Gate Verification and Security Perimeter

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-029                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Arithmetic verification gate protecting sensitive parental controls and data perimeters |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

The system shall isolate all administrative perimeters — including application settings, commercial purchases, external web links, parent dashboard oversight, and profile data deletion — behind a dynamic arithmetic parent verification gate. The parent gate shall present an adult-level arithmetic multiplication challenge (generated from two integers between 3 and 11) that cannot be bypassed by random single-digit tapping. The challenge shall expire within 120 seconds if unanswered. Entry into protected perimeters shall be granted only upon submitting the exact mathematical product. Incorrect answers shall refresh the challenge with new operands.

**Acceptance Criteria**:

1. **Given** a child attempting to open the parent dashboard or store view, **When** tapping the navigation control, **Then** an arithmetic multiplication challenge modal is displayed blocking access.
2. **Given** an arithmetic challenge with operands 7 and 8, **When** the user inputs 56, **Then** the gate verifies the product and opens the protected parent dashboard view.
3. **Given** an expired challenge (exceeding 120 seconds), **When** an answer is submitted, **Then** the gate rejects the submission and generates a fresh challenge.

**Safety mechanisms touched**: None

**Trace**: code `src/parentDashboard.ts` · arch §parent-oversight

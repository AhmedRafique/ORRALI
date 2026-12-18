# Visual Design System, Animated Mascots & Gamification Leagues

### REQ-014 — Design System Tokens and Accessible Visual Hierarchy

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-014                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Standard design system tokens, cognitive density limits, minimum touch targets, and contrast ratios |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

The user interface shall be constructed upon a unified design token system governing color, typography, spacing, border radii, elevation shadows, and motion transitions across both light and midnight dark themes. Screens for Little and Kids profiles shall contain at most five interactive elements beyond primary navigation; screens for Teens and Adults shall contain at most eight interactive elements. Screens shall maintain outer margins of at least 16 density-independent pixels and spacing between content groups of at least 24 density-independent pixels. Body typography shall measure at least 16 scale-independent points; Little-band instruction text shall measure at least 20 scale-independent points accompanied by an icon and spoken audio. Minimum interactive touch targets shall measure at least 48x48 density-independent pixels for Teens and Adults, and at least 64x64 density-independent pixels for Little and Kids. All text and interactive components shall attain a contrast ratio of at least 4.5:1 for standard text and 3.0:1 for large text and controls.

**Acceptance Criteria**:

1. **Given** an interactive button on a Kids profile screen, **When** measuring physical dimensions, **Then** the touch target bounding box is at least 64x64 density-independent pixels.
2. **Given** text displayed against any background in light or dark theme, **When** calculating relative luminance contrast, **Then** the ratio is at least 4.5:1 for standard body text and at least 3.0:1 for large titles.
3. **Given** a device viewport rotating between portrait and landscape (320 to 1024 dp width), **When** rendering screens, **Then** layouts adapt responsively without text truncation, clipping, or overlapping UI components.

**Safety mechanisms touched**: None

**Trace**: code `src/theme.ts` · arch §design-mascots

---

### REQ-015 — Articulated Mascot Companion and Contextual Guidance

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-015                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Articulated cultural mascot companions, viseme mouth synchronization, and non-repetitive feedback |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

The application shall provide at least six original character mascots with distinct cultural personalities, voices, and backstories, allowing the learner to select one as their active companion. Mascots shall feature articulated vector or skeletal animation across at least twelve expressive emotional states: idle, talk, happy, sad, thinking, cheer, surprised, encourage, point, wave, sleep, and dance. Character stage size shall occupy at least 25% of screen height during intro, story, and celebration scenes, at least 12% during exercises, and never fall below 96 density-independent pixels in height. Mascot mouth animations shall be driven by phonetic visemes synchronised with spoken audio within ±80 milliseconds. Contextual feedback lines shall avoid repeating the identical character feedback line within twenty consecutive feedback events, maintaining a pool of at least 200 distinct lines per character per instruction language. Characters shall strictly never shame, mock, or threaten the learner.

**Acceptance Criteria**:

1. **Given** an exercise feedback event, **When** the companion mascot delivers spoken and text advice, **Then** the advice is selected from a pool that has not appeared within the last 20 feedback events.
2. **Given** an animated mascot speaking an audio phrase, **When** measuring mouth viseme alignment, **Then** mouth shapes synchronize with spoken acoustic phonemes within ±80 ms.
3. **Given** a learner committing an exercise error, **When** the mascot reacts, **Then** the mascot expresses empathetic encouragement without shaming or punitive gestures.

**Safety mechanisms touched**: None

**Trace**: code `src/theme.ts` · arch §design-mascots

---

### REQ-016 — Gamification Mechanics, Streak Shields, and Cultural Leagues

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-016                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Experience points, streak shield protection, weekly quests, competitive leagues, and dark pattern ban |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

The motivation system shall incorporate experience points, level tiers, daily practice streaks, milestone badges, and rotating quests. The streak tracking system shall provide an earnable streak shield freeze that preserves streak counts during missed days; a broken streak shall strictly never trigger guilt or shaming messages. The system shall provide collectible rewards including stickers, mascot outfits, and map decorations displayed in a dedicated collection view. The product shall strictly exclude manipulative dark patterns: no countdown timers forcing purchase decisions, no guilt messaging, and no life-depletion gates that block learning after errors. Core educational curriculum access shall never be conditioned on purchases or gamification rewards. Competitive leaderboards shall be opt-in under anonymous pseudonyms for Teens and Adults only; Little and Kids profiles shall have zero public leaderboards.

**Acceptance Criteria**:

1. **Given** a learner with an active streak shield who misses a calendar day, **When** the application is opened on the following day, **Then** the streak shield is consumed, the streak count is preserved intact, and an encouraging notification is shown.
2. **Given** a learner who commits multiple errors in a lesson, **When** continuing practice, **Then** the system never blocks session progress with a lost-lives barrier and instead provides remedial practice items.
3. **Given** a Little or Kids profile, **When** viewing the gamification screens, **Then** competitive leaderboards and social ranking tables are completely omitted.

**Safety mechanisms touched**: None

**Trace**: code `src/badges.ts`, `src/leagues.ts`, `src/quests.ts`, `src/streak.ts` · arch §gamification-leagues

# Single-Stream Audio Coordination & Acoustic Preemption

### REQ-008 — Single-Stream Audio Coordination and Preemption

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-008                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Central single-stream audio coordinator, atomic preemption, and language boundary isolation |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

The system shall route all audio playback through a centralized single-stream audio coordinator guaranteeing that at most one voice or speech stream plays at any given instant. Initiating any new audio playback shall immediately halt, release, and preempt any ongoing speech synthesis, phrase audio, or earcon chime within 100 milliseconds. Every audio clip shall carry an embedded ISO language tag; the audio manager shall strictly reject playback of any asset whose language tag does not match the allowed target language of the active exercise, logging any violation as a critical content defect. Core curriculum audio for Levels 0 through 2 shall utilize studio-recorded native human voices. The learner shall be able to toggle playback between normal (1.0x) and pitch-preserved slow (0.72x to 0.75x) speeds. Audio loudness across all voice assets shall be normalized to −16 LUFS ± 1 LUFS. Tap-to-sound latency shall not exceed 150 milliseconds.

**Acceptance Criteria**:

1. **Given** an ongoing voice playback or earcon sound effect, **When** a new audio playback action is initiated, **Then** the active audio stream is halted and released within 100 ms, ensuring zero audio overlapping or cross-talk.
2. **Given** an active English exercise, **When** an audio asset tagged with a French or German language code is requested, **Then** the coordinator suppresses playback, emits no sound, and records a language isolation defect.
3. **Given** a learner tapping an audio playback button, **When** measuring latency on reference devices, **Then** sound emission commences within 150 ms.

**Safety mechanisms touched**: None

**Trace**: code `src/audio.ts`, `src/audioMap.ts`, `src/audioSpeed.ts` · arch §audio-coordinator

---

### REQ-027 — Mutual Exclusion Audio Playback and Acoustic Preemption

| Field        | Value                                               |
| ------------ | --------------------------------------------------- |
| ID           | REQ-027                                             |
| Submitted on | 2026-12-18                                         |
| Modified on  | 2026-12-18                                         |
| Type         | Requirement                                         |
| Summary      | Strict single-channel audio stream isolation and sub-100ms atomic preemption |
| Status       | Approved                                            |
| Release      | v10.0.0                                             |

**Description**:

The audio playback subsystem shall enforce strict mutual exclusion across all acoustic emitters, guaranteeing that phrase speech audio, earcon chimes, speech synthesis, and background audio never play simultaneously. When an exercise item triggers feedback audio, any currently active phrase playback or speech synthesis shall be atomically stopped and released within 100 milliseconds before feedback chimes commence. When sequenced feedback is configured, success or error chimes and native phrase audio shall play in clean, non-overlapping succession separated by a silent acoustic spacing interval of at least 150 milliseconds. Under no operating condition shall the active audio stream count exceed one.

**Acceptance Criteria**:

1. **Given** an ongoing phrase audio playback, **When** the learner taps an answer confirmation resulting in an earcon chime, **Then** the phrase audio is halted and released within 100 ms prior to chime initiation.
2. **Given** sequenced answer feedback (earcon followed by phrase repetition), **When** playback executes, **Then** the earcon completes fully and an acoustic pause of at least 150 ms elapses before phrase playback begins.
3. **Given** an audio channel audit during rapid interactive tapping, **When** polling the active audio stream count, **Then** the stream count is strictly 0 or 1 and never exceeds 1.

**Safety mechanisms touched**: None

**Trace**: code `src/audio.ts`, `src/earcons.ts` · arch §audio-coordinator

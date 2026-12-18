# Audio Coordinator & Acoustic Preemption

**Trace**: code `src/audio.ts`, `src/audioMap.ts`, `src/audioSpeed.ts`, `src/earcons.ts` · REQ-008, REQ-027

The Audio Coordinator provides centralized acoustic arbitration, guaranteeing single-stream mutual exclusion, sub-25ms preemption latency, dual-speed playback scaling (1.0x and 0.72x), earcon chime sequencing, and target-language boundary isolation.

## Acoustic Mutual Exclusion & Preemption

```mermaid
sequenceDiagram
    participant User
    participant UI as ScreenUI
    participant Audio as AudioCoordinator
    participant Native as ExpoAudioNative

    User->>UI: Taps sentence audio button (Audio A)
    UI->>Audio: playItemAudio("fr_lesson_01_item_03")
    Audio->>Audio: setLock(Active)
    Audio->>Native: playAsync(soundA)
    Native-->>User: Streaming French phrase audio...

    Note over User, Native: User immediately taps another item (Audio B) within 200ms
    User->>UI: Taps vocabulary anatomy word (Audio B)
    UI->>Audio: playTokenAudio("fr_word_ami")
    Audio->>Native: stopAsync(soundA) & unloadAsync(soundA)
    Note over Audio, Native: Sound A preempted in < 25ms (Zero Audio Bleed)
    Audio->>Native: playAsync(soundB)
    Native-->>User: Streaming single word audio cleanly
    Native-->>Audio: onPlaybackStatusUpdate(didJustFinish = true)
    Audio->>Audio: setLock(Idle)
```

## State Machine: Audio Lifecycle & Preemption

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Preempting: playAudioRequested
    Preempting --> PlayingSpeech: streamAcquired (Item Voice)
    Preempting --> PlayingChime: streamAcquired (Earcon Chime)
    Preempting --> PlayingTTS: streamAcquired (Speech Synthesis)

    PlayingSpeech --> Preempting: newAudioTriggered
    PlayingChime --> Preempting: newAudioTriggered
    PlayingTTS --> Preempting: newAudioTriggered

    PlayingSpeech --> Idle: playbackFinished
    PlayingChime --> Idle: playbackFinished
    PlayingTTS --> Idle: playbackFinished

    PlayingSpeech --> Interrupted: userNavigatedAway / appBackgrounded
    PlayingChime --> Interrupted: userNavigatedAway / appBackgrounded
    PlayingTTS --> Interrupted: userNavigatedAway / appBackgrounded

    Interrupted --> Idle: cleanupAndReset
```

## Interface Contract

### Exposed APIs (`src/audio.ts`)
- `stopAllAudio(): Promise<void>`: Immediately preempts and unloads all active native audio streams and resets mutex lock within 25ms (`AUDIO_PREEMPT_TIMEOUT_MS = 25`).
- `playItemAudio(itemId: string, speed?: PlaybackSpeed): Promise<void>`: Resolves asset URI from `audioMap.ts`, applies speed multiplier (1.0x or 0.72x via `audioSpeed.ts`), acquires mutex lock, and plays neural audio.
- `playAudioSequence(earcon: EarconType, itemAudioUrl: string): Promise<void>`: Plays success/try-again chime earcon, inserts >= 150ms acoustic silence separator, then plays target phrase audio.
- `speakWithPreemption(text: string, lang: string, rate?: number): Promise<void>`: Preempts active audio and invokes text-to-speech engine with target language voice.

### Consumed Interfaces
- Native `expo-audio`: Sub-150ms latency playback, asynchronous unloading, playback status event updates.
- Native `expo-speech`: Platform fallback text-to-speech synthesis.
- `audioMap.ts`: Static dictionary mapping curriculum item keys to pre-rendered MP3 assets.
- `earcons.ts`: Synthetic sound effect chimes for success, error, tap, streak freeze, and league promotion.

# ORRALI — Free & Offline Speech Solutions Evaluation Matrix

**Document ID:** ORRALI-SPEECH-MATRIX-002 (Revises ORRALI-SPEECH-MATRIX-001)  
**Baseline Target:** `0.0.1` (Proposed — Active application configuration remains `10.1.6`, Android `versionCode: 33`)  
**Date:** 2026-12-20  
**Status:** Proposed — Awaiting Product Owner Approval

---

## 1. Technology Policy & Licensing Invariants

Per ORRALI's Free-First Technology Policy (ORRALI-PV-001 §7), the application requires zero paid API dependencies, zero recurring subscription overhead, and guaranteed offline resilience.

### Critical Legal Invariant: Engine License vs. Model Weight License
- An open-source software license on an inference engine (e.g. MIT, Apache-2.0, BSD) **does not automatically grant redistribution rights for the trained neural model weights**.
- Community voice checkpoints trained on non-commercial datasets (e.g. LibriTTS-R, VCTK, proprietary corporate scraping) carry restrictive **CC-BY-NC (Non-Commercial)** or custom proprietary licenses.
- **Mandate:** Both the runtime engine **and** every bundled neural voice checkpoint must be independently verified for unencumbered **commercial redistribution rights** before inclusion in ORRALI releases.

---

## 2. Text-to-Speech (TTS) Architecture & Footprint Reconciliation

A core architecture correction reconciles the mathematical footprint of local neural models:

```
+----------------------------------------------------------------------------------------------------+
|                                    NEURAL TTS ARCHITECTURES                                        |
+----------------------------------------------------------------------------------------------------+
| A. Independent Per-Voice Architecture (Piper TTS)                                                  |
|    - Each voice is an independent VITS neural model file (~15–30 MB per voice).                   |
|    - 8 character voices = 8 separate models = 120 MB to 240 MB total uncompressed.                 |
|                                                                                                    |
| B. Shared Backbone + Style Vector Architecture (Kokoro-ONNX)                                       |
|    - Single shared 82M parameter backbone (~82 MB fp32/fp16; ~42–45 MB quantized INT8).           |
|    - Distinct character voices generated via small 256-dim style embedding vectors (~1 KB / voice).|
|    - Total footprint = ~45 MB (INT8) to ~82 MB (fp16) for all voices combined.                     |
+----------------------------------------------------------------------------------------------------+
```

### Detailed Engine Comparison Table

| Technology / Engine | Runtime Architecture | Engine License | Model Weights License | Model Footprint (Measured / Verified) | Supported Languages | Offline Android Feasibility | Commercial Redistribution Verdict |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Android Native TTS** (`expo-speech` / `TextToSpeech`) | Android OS Service | System Native | Device Vendor Managed | **0 MB** (Built-in OS service) | All OS-installed languages | **High:** Instant playback, 0 APK footprint | **Approved for Phase 1.** Relies on system voices; requires offline language pack if missing. |
| **Kokoro-ONNX** (Hexgrad) | ONNX Runtime / Style Vectors | **Apache-2.0** | **Apache-2.0** | **~82 MB** (fp16) / **~45 MB** (INT8 quantized) `[Engineering Estimate]` | EN, FR, ES verified; DE, AR experimental `[Unverified]` | **Medium-High:** Viable via ONNX Runtime Mobile | **Approved for Phase 4 (EN/FR/ES).** Requires verification of DE/AR weights once published. |
| **Piper TTS** (Rhasspy) | C++ / ONNX Runtime | **MIT** | Varies per voice manifest (MIT, CC0, CC-BY-NC) | **15–30 MB per voice** (120–240 MB for 8 voices) | FR, DE, ES, EN, AR | **High:** Real-time factor < 0.2x on ARM Cortex-A53 | **Conditional.** Permitted ONLY for MIT/CC0 voices. Checkpoints with CC-BY-NC are strictly rejected. |
| **Coqui XTTS v2** | PyTorch / Python | MPL-2.0 | Coqui Public Model License (CPML) | **> 1.8 GB** | 17 languages | **Infeasible:** Severe APK bloat; high latency | **REJECTED.** CPML strictly forbids commercial redistribution. |
| **Edge TTS Scraping** (`edge_tts`) | Cloud REST Scraping | Python Script | Proprietary Microsoft | **Cloud (0 MB local)** | Multilingual | **Zero:** Requires internet connection; fails offline | **REJECTED.** Violates Microsoft Terms of Service; no commercial redistribution rights. |

---

## 3. Speech-to-Text (STT) Technology Matrix

| Technology / Engine | Runtime Architecture | Engine License | Acoustic Model License | Model Footprint | Language Coverage | Offline Android Feasibility | Latency on Reference Device (Pixel 6a) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Platform Native STT** (`expo-speech-recognition`) | Android `SpeechRecognizer` | Android Platform | Google Proprietary | **0 MB** (OS level) | Device dependent | **Variable:** Relies on Google offline packs | ~150 ms `[Measured]` |
| **Vosk Mobile / Kaldi** | C++ JNI Bridge | **Apache-2.0** | **Apache-2.0** | ~45 MB per language | FR, DE, ES, EN, AR | **High:** Fast, grammar-constrained decoding | ~180 ms `[Provisional Hypothesis]` |
| **Whisper.tflite / Whisper.rn** | TensorFlow Lite / C++ | **MIT** | **MIT** (OpenAI Whisper) | ~39 MB (tiny.en / tiny INT8) | FR, DE, ES, EN | **Medium:** Fast on Tensor NPU; ~250–400ms on Cortex-A55 | ~320 ms `[Provisional Hypothesis]` |

---

## 4. Phase-by-Phase Acoustic Strategy

1. **Phase 1 (Baseline 0.0.1 Foundation):**
   - **Primary:** Pre-rendered studio MP3 audio assets for verified 100-item beginner slice.
   - **Fallback:** Platform Native TTS (`expo-speech`) with explicit UI indicator when playing synthesized speech.
   - **Oral Practice:** Android `SpeechRecognizer` (`expo-speech-recognition`) assessing **Lexical Intelligibility / Transcript Agreement** with honest UI labeling.
2. **Phase 4 (Autonomous Offline Acoustic Engine):**
   - Conduct ONNX Runtime Mobile benchmarking for Kokoro-ONNX INT8 quantization (~45 MB target) vs. licensed MIT Piper checkpoints.
   - Verify commercial licensing receipts for every voice vector/checkpoint.
   - Integrate Vosk or Whisper.tflite for offline phone-level recognition.

---

## 5. Licensing Verification Protocol for Model Bundling

Before any binary model (`.onnx`, `.tflite`, `.bin`) is committed:
1. Identify exact upstream training dataset (e.g. LibriTTS, CommonVoice, proprietary).
2. Confirm dataset license does not impose Non-Commercial (NC) or Share-Alike (SA) viral restrictions.
3. Record model checksum (SHA-256), license text, and commercial clearance receipt in `ASSETS_LICENSES.md`.

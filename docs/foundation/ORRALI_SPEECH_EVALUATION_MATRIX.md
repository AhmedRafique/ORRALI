# ORRALI — Free & Offline Speech Solutions Evaluation Matrix

**Document ID:** ORRALI-SPEECH-MATRIX-001  
**Baseline Target:** `0.0.1`  
**Date:** 2026-12-20  
**Status:** Approved Master Technology Evaluation

---

## 1. Technology Policy & Licensing Invariants

Per ORRALI's Free-First Technology Policy (ORRALI-PV-001 §7), the application requires zero paid API dependencies, zero recurring subscription overhead, and guaranteed offline resilience.

### Critical Legal Invariant: Engine License vs. Model Weight License
- An open-source software license on an inference engine (e.g. MIT, Apache-2.0, BSD) **does not automatically grant redistribution rights for the trained neural model weights**.
- Many community voice checkpoints are trained on non-commercial datasets (e.g. LibriTTS-R, VCTK, proprietary corporate scraping) and carry restrictive **CC-BY-NC (Non-Commercial)** or custom proprietary licenses.
- **Mandate:** Both the runtime engine **and** the bundled neural voice models must be independently verified for unencumbered **commercial redistribution rights** before bundling into ORRALI.

---

## 2. Text-to-Speech (TTS) Technology Matrix

| Technology / Engine | Runtime Architecture | Engine License | Model Weights License | Model Footprint | Supported Languages | Offline Android Feasibility | Commercial Redistribution Verdict |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Piper TTS** (Rhasspy) | C++ / ONNX Runtime | **MIT** | Varies per voice (MIT, Public Domain, CC0, CC-BY-NC) | ~15–30 MB per voice | FR, DE, ES, EN, AR | **High:** Real-time factor < 0.2x on low-end ARM Cortex-A53 | **Permitted for MIT-licensed models only.** Must audit each `.onnx` voice manifest individually. |
| **Kokoro-ONNX** (Hexgrad) | ONNX Runtime / PyTorch | **Apache-2.0** | **Apache-2.0** | ~82 MB (Single 82M model) | EN, FR, ES (DE/AR in dev) | **Medium-High:** Runs via ONNX Runtime Mobile; high naturalness | **Approved.** Apache-2.0 on both engine and published weights. |
| **Coqui XTTS v2** | Python / PyTorch | MPL-2.0 | Coqui Public Model License (CPML) | > 1.8 GB | 17 languages | **Infeasible:** Exceeds mobile APK limits; high latency | **REJECTED.** CPML strictly forbids commercial redistribution. |
| **Android Native TTS** (`expo-speech` / `TextToSpeech`) | Android OS Service | System Native | Device Vendor Managed | **0 MB** (Built-in) | All system installed | **High:** Built-in OS engine; zero APK size impact | **Approved.** Relies on Google/Samsung system voices; requires offline pack if device lacks it. |
| **Edge TTS Scraping** (`edge_tts`) | Cloud REST Scraping | Python Script | Proprietary Microsoft | Cloud (0 MB local) | Multilingual | **Zero:** Requires active internet connection; fails offline | **REJECTED.** Violates Microsoft Terms of Service; no redistribution rights. |

---

## 3. Speech-to-Text (STT) Technology Matrix

| Technology / Engine | Runtime Architecture | Engine License | Acoustic Model License | Model Footprint | Language Coverage | Offline Android Feasibility | Latency on Reference Device (Pixel 6a) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Whisper.tflite / Whisper.rn** | TensorFlow Lite / C++ | **MIT** | **MIT** (OpenAI Whisper) | ~39 MB (tiny.en / tiny INT8) | FR, DE, ES, EN | **Medium:** Fast on Tensor NPU; ~250–400ms on Cortex-A55 | ~320 ms |
| **Vosk Mobile / Kaldi** | C++ JNI Bridge | **Apache-2.0** | **Apache-2.0** | ~45 MB per language | FR, DE, ES, EN, AR | **High:** Highly optimized for mobile; grammar-constrained decoding | ~180 ms |
| **Platform Native STT** (`expo-speech-recognition`) | Android `SpeechRecognizer` | Android Platform | Google Proprietary | **0 MB** (OS level) | Device dependent | **Variable:** Requires offline Google Speech Pack downloaded by user | ~150 ms |

---

## 4. Phase-by-Phase Acoustic Architecture Strategy

```
+----------------------------------------------------------------------------------------------------+
| Phase 1: Baseline 0.0.1 Solution                                                                  |
| - Primary: Pre-rendered studio MP3 assets for verified 100-item beginner slice.                    |
| - Fallback: Platform Native TTS (expo-speech) with explicit offline availability notice in UI.     |
| - STT: Native Android SpeechRecognizer (expo-speech-recognition) with Levenshtein scoring.        |
+----------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+----------------------------------------------------------------------------------------------------+
| Phase 4: Autonomous Free-First Acoustic Engine                                                     |
| - Primary TTS: Kokoro-ONNX / Piper TTS with verified MIT/Apache-2.0 voice weights.                 |
| - Multi-Speaker Personas: 8 distinct acoustically characterized models (< 60 MB compressed total).  |
| - Primary STT: Vosk/Whisper.tflite local mobile model for 100% offline pronunciation grading.      |
+----------------------------------------------------------------------------------------------------+
```

---

## 5. Licensing Verification Checklist for Model Adoption

Before committing any `.onnx`, `.tflite`, or `.mp3` model file to the repository:
1. **Source Provenance:** Document model origin URL, training dataset citation, and commit hash in `ASSETS_LICENSES.md`.
2. **License Grant:** Verify license explicitly grants right to:
   - Copy, modify, merge, publish, distribute, sublicense, and sell.
   - Run inference offline without telemetry reporting.
3. **No Non-Commercial Encampment:** Ensure training dataset did not impose viral non-commercial (NC) restrictions onto model weights.

# ORRALI — Free & Offline Speech Technology Final Review

**Document ID:** ORRALI-SPEECH-TECH-REVIEW-001  
**Baseline Target:** `0.0.1` (Proposed — Active application configuration remains `10.1.6`, Android `versionCode: 33`)  
**Date:** 2026-12-20  
**Status:** Proposed — Awaiting Product Owner Approval

---

## 1. Engine License vs. Model Weight License Principles

This document sets the canonical benchmark protocol and licensing matrix for all speech solutions in ORRALI.

**No technology is marked "Approved."** Technologies are strictly evaluated as Candidates, Conditional Candidates, Rejected, or Unverified. Phase 1 must not be blocked on speculative Phase 4 engines.

- **Engine License:** Governs the inference code (e.g. C++ ONNX Runtime, Whisper.cpp).
- **Model Weights License:** Governs the neural parameters.
- **Redistribution Right:** An open-source engine does not grant commercial redistribution rights for non-commercial (NC) or proprietary trained weights.

---

## 2. Text-to-Speech (TTS) Candidate Review

| Technology / Engine | Runtime Architecture | Engine License | Model Weights License | Model Footprint | Language Coverage | Offline Android Feasibility | Commercial Redistribution Verification | Status |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Android Native TTS** (`expo-speech`) | OS Service | System Native | Device Vendor Managed | **0 MB** (Built-in) | Device dependent | **High:** Instant playback. | Requires offline packs to be downloaded by user. | **Candidate (Phase 1)** |
| **Kokoro-ONNX** (Hexgrad) | ONNX Runtime / Style Vectors | **Apache-2.0** | **Apache-2.0** | ~82 MB (fp16) / ~45 MB (INT8) `[Estimated]` | EN, FR, ES `[Verified]` <br> DE, AR `[In Development]` | **Medium-High:** `[Unverified on low-end hardware]` | Apache-2.0 permits commercial redistribution. | **Conditional Candidate (Phase 4)** |
| **Piper TTS** (Rhasspy) | C++ / ONNX Runtime | **MIT** | Varies per voice (MIT, CC0, CC-BY-NC) | 15–30 MB per voice `[Measured]` | FR, DE, ES, EN, AR | **High:** Fast on Cortex-A53 `[Provisional]` | **Conditional:** Only MIT/CC0 voices permitted. | **Conditional Candidate (Phase 4)** |
| **Coqui XTTS v2** | PyTorch / Python | MPL-2.0 | CPML | > 1.8 GB `[Measured]` | 17 languages | **Infeasible:** APK bloat. | **Rejected:** CPML forbids commercial use. | **Rejected** |
| **Edge TTS Scraping** | Cloud REST | Python Script | Proprietary Microsoft | Cloud (0 MB local) | Multilingual | **Zero:** Fails offline. | **Rejected:** Violates ToS. | **Rejected** |

---

## 3. Speech-to-Text (STT) Candidate Review

| Technology / Engine | Runtime Architecture | Engine License | Acoustic Model License | Model Footprint | Language Coverage | Offline Android Feasibility | Latency (Pixel 6a) | Commercial Redistribution Verification | Status |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Android Native STT** (`expo-speech-recognition`) | OS Service | Android Platform | Google Proprietary | **0 MB** (Built-in) | Device dependent | **Variable:** Relies on Google offline packs. | ~150 ms `[Measured]` | No redistribution required. | **Candidate (Phase 1)** |
| **Vosk Mobile / Kaldi** | C++ JNI Bridge | **Apache-2.0** | **Apache-2.0** | ~45 MB / lang `[Measured]` | FR, DE, ES, EN, AR | **High:** Fast decoding. | ~180 ms `[Vendor Claim]` | Apache-2.0 permits redistribution. | **Conditional Candidate (Phase 4)** |
| **Whisper.tflite** | TensorFlow Lite | **MIT** | **MIT** | ~39 MB `[Measured]` | FR, DE, ES, EN | **Medium:** Fast on Tensor NPU `[Provisional]` | ~320 ms `[Vendor Claim]` | MIT permits redistribution. | **Conditional Candidate (Phase 4)** |

---

## 4. Reproducible Benchmark Protocol (For Phase 4 Candidates)

Any neural model moving from "Conditional Candidate" to "Approved" must pass this reproducible benchmark:

### Benchmark Hardware
- **Low-End Reference:** Samsung Galaxy A13 (or similar Cortex-A55, 3GB RAM, Android 12).
- **Mid-Range Reference:** Google Pixel 6a (Tensor, 6GB RAM, Android 13+).

### Required Measurements
- **Model Version & Quantization:** Exact hash and format (e.g. ONNX INT8).
- **Cold-Start Latency:** Time from memory load to first audio byte.
- **Warm Inference Latency:** Time to synthesize 10 words.
- **Real-Time Factor (RTF):** Synthesis time / audio duration. Must be < 1.0.
- **Peak RAM:** Memory footprint during inference. Must not trigger OOM on 3GB devices.
- **Model Storage Footprint:** Uncompressed disk size on device.
- **Offline Behavior:** 100% functionality with Airplane Mode enabled.
- **Recognition Quality (STT):** Word Error Rate (WER) against a 50-utterance beginner dataset.

*Values in this document currently marked `[Estimated]`, `[Unverified]`, or `[Vendor Claim]` must be replaced with `[Measured]` and linked to a benchmark receipt before implementation.*

---

## 5. Phase 1 Speech Policy & Offline Fallback

Phase 1 relies on the guaranteed, unencumbered **Candidate** solutions:
1. **Studio MP3s** for primary listening.
2. **Android Native TTS** (`expo-speech`) for dynamic fallback.
3. **Android Native STT** (`expo-speech-recognition`) for spoken input.

**Offline Fallback for Android Native Speech Services:**
If the device lacks the required native TTS/STT language packs and is operating entirely offline, the application must gracefully degrade by:
1. Disabling spoken production exercises with an explicit UI notice: `"Voice recognition requires an offline language pack or an internet connection."`
2. Falling back to orthographic text-based equivalents for listening/comprehension drills.
3. Providing clear UI instructions on how the user can download the required language pack via their Android Text-to-Speech system settings.

**Crucial Phase 1 Constraint:**
The application must honestly communicate that STT evaluates *lexical intelligibility*, not native accent. Transcript agreement is never represented as phonetic pronunciation accuracy. No engine is permitted to advance to "Approved" status without explicit, documented license manifests linking the neural weights directly to commercial redistribution clearance.

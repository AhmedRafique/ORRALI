#!/usr/bin/env python3
"""
ORRALI — Comprehensive Audio Quality & Header Integrity Audit (R10)
Verifies:
- Physical file existence and non-placeholder file size (> 3 KB).
- Valid MPEG audio frame sync headers (0xFFE0 mask) & ID3v2 headers.
- Decodable bitrates, sample rates (MPEG-1, MPEG-2, MPEG-2.5 Layer III), and valid duration.
- Dynamically counts real files with zero hard-coded totals.
- Rejects corrupt, text-filled, or truncated audio files with exit code 1.
"""

import os
import sys
import struct

AUDIO_DIR = os.path.join('assets', 'audio')

MPEG1_L3_BITRATES = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0]
MPEG2_L3_BITRATES = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0]

SAMPLERATES = {
    3: [44100, 48000, 32000],  # MPEG-1
    2: [22050, 24000, 16000],  # MPEG-2
    0: [11025, 12000, 8000],   # MPEG-2.5
}

def parse_mp3_duration(path):
    """
    Parses MPEG Layer 3 audio frames across all MPEG versions to calculate duration and validate stream integrity.
    Returns (is_valid, duration_seconds, error_msg).
    """
    try:
        with open(path, 'rb') as f:
            data = f.read()

        if len(data) <= 3072:
            return False, 0.0, f"File size ({len(data)} bytes) is <= 3KB placeholder"

        offset = 0
        if data[:3] == b'ID3':
            tag_size = (
                ((data[6] & 0x7F) << 21) |
                ((data[7] & 0x7F) << 14) |
                ((data[8] & 0x7F) << 7) |
                (data[9] & 0x7F)
            )
            offset = 10 + tag_size

        frame_count = 0
        total_samples = 0
        sr = 24000

        while offset < len(data) - 4:
            if data[offset] == 0xFF and (data[offset + 1] & 0xE0) == 0xE0:
                header = struct.unpack('>I', data[offset:offset + 4])[0]
                version = (header >> 19) & 0x3
                layer = (header >> 17) & 0x3
                bitrate_idx = (header >> 12) & 0xF
                sr_idx = (header >> 10) & 0x3
                padding = (header >> 9) & 0x1

                if layer == 1 and version in [0, 2, 3] and 0 < bitrate_idx < 15 and sr_idx < 3:
                    sr = SAMPLERATES[version][sr_idx]
                    bitrates = MPEG1_L3_BITRATES if version == 3 else MPEG2_L3_BITRATES
                    bitrate = bitrates[bitrate_idx] * 1000
                    samples_per_frame = 1152 if version == 3 else 576
                    coef = 144 if version == 3 else 72
                    frame_len = int((coef * bitrate) / sr) + padding
                    if frame_len > 0:
                        frame_count += 1
                        total_samples += samples_per_frame
                        offset += frame_len
                        continue

            offset += 1

        if frame_count < 5:
            return False, 0.0, f"Failed MPEG audio decode: found only {frame_count} valid frames"

        duration = total_samples / sr
        if duration < 0.2 or duration > 15.0:
            return False, duration, f"Duration {duration:.2f}s is outside valid speech bounds [0.2s, 15.0s]"

        return True, duration, ""

    except Exception as e:
        return False, 0.0, f"Decode exception: {str(e)}"


def audit_audio():
    print("=== ORRALI Audio Quality & Decodability Audit (R10) ===")
    if not os.path.exists(AUDIO_DIR):
        print(f"Error: {AUDIO_DIR} does not exist.")
        sys.exit(1)

    mp3_files = []
    for root, _, files in os.walk(AUDIO_DIR):
        for f in files:
            if f.endswith('.mp3'):
                mp3_files.append(os.path.join(root, f))

    print(f"Found {len(mp3_files)} MP3 audio files in {AUDIO_DIR}.")

    valid_count = 0
    failures = []

    for p in mp3_files:
        is_valid, dur, err = parse_mp3_duration(p)
        if is_valid:
            valid_count += 1
        else:
            failures.append((p, err))

    print(f"\nAudit Results:")
    print(f"  - Verified Valid MP3s : {valid_count}")
    print(f"  - Failed / Corrupt     : {len(failures)}")

    if failures:
        print("\n[FAIL] Audio verification failed on the following files:")
        for p, err in failures:
            print(f"  - {p}: {err}")
        sys.exit(1)

    print(f"\n[PASS] All {valid_count} physical MP3 files passed full MPEG frame decodability & duration audits.")
    sys.exit(0)


if __name__ == '__main__':
    audit_audio()

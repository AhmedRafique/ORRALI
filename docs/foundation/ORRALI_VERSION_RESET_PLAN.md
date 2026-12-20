# ORRALI Phase 0 — Version Reset Plan & Release Policy

**Document ID:** ORRALI-VERSION-RESET-002 (Revises ORRALI-VERSION-RESET-001)  
**Target Product Baseline:** `0.0.1` (Proposed — Active application configuration remains `10.1.6`, Android `versionCode: 33`)  
**Target Android versionCode:** `34` (Proposed — Subject to Google Play Console track verification before implementation)  
**Date:** 2026-12-20  
**Status:** Proposed — Awaiting Product Owner Approval

---

## 1. Executive Intent & Rationale

The ORRALI repository has historically tagged release milestones up to `v10.1.6` (e.g. `v10.0.0-gold-release`, `v10.1.6-gold-release`). As established in the Phase 0 Reality Audit, these inflated version tags do not represent a production-complete language learning platform:
- Vocabulary coverage is limited to 180 starter phrases per language.
- 84.6% of European triad Arabic translations are unverified English placeholders.
- Advanced features like FSRS, real RTL rendering, and WCAG accommodations exist only as disconnected scaffolding.

Per the Product Vision & Master Plan, the product semantic version is proposed to be reset to **`0.0.1`** to establish an honest, verifiable engineering foundation.

**Active Configuration vs. Proposed Reset:**
- *Current Committed Configuration:* `package.json: 10.1.6`, `app.json: 10.1.6`, `versionCode: 33`.
- *Proposed Foundation Target:* `package.json: 0.0.1`, `app.json: 0.0.1`, `versionCode: 34` (or verified higher integer).
- *Implementation Policy:* No version-bearing files shall be mutated until Product Owner sign-off and Play Console release history verification are complete.

---

## 2. The Android `versionCode` Invariant

### Critical Rule: Do NOT Reset `versionCode` to 1
- In Android application packaging, `versionCode` is an internal integer counter required by Google Play to be **strictly monotonic** (each uploaded APK or AAB must have a higher integer than any previously published build).
- The public repository and EAS build configurations show `versionCode: 33` in `app.json`.
- Resetting `versionCode` to 1 or matching it to the semantic version (e.g. `1`) would cause Google Play Console to **permanently reject** future production bundle uploads with the error:
  `Version code 1 has already been used. Try another version code.`
- **Mandate:**
  - `versionName` (human-facing semantic version): Reset to **`0.0.1`**.
  - `versionCode` (Android internal monotonic integer): Increment to **`34`** (or higher if required by Play Console release history).

---

## 3. Comprehensive Inventory of Version-Bearing Locations

Every file containing hardcoded version strings has been identified and mapped:

| File Path | Current Value | Proposed Reset Value | Purpose / Role |
| :--- | :--- | :--- | :--- |
| `package.json` | `"version": "10.1.6"` | `"version": "0.0.1"` | Authoritative NPM package manifest |
| `package-lock.json` | `"version": "7.0.0"` (stale) | `"version": "0.0.1"` | NPM dependency lockfile root version |
| `app.json` | `expo.version: "10.1.6"` | `expo.version: "0.0.1"` | Expo application configuration |
| `app.json` | `android.versionCode: 33` | `android.versionCode: 34` | Google Play internal monotonic build integer |
| `src/screens/ProfileScreen.tsx` | `ORRALI · 10.1.6 (Phase A2 Verified Release)` | `ORRALI · 0.0.1 (Foundation Baseline)` | User-facing about/footer version banner |
| `STATUS.md` | `Application Version: 10.1.6` | `Application Version: 0.0.1` | Generated system health metrics report |
| `scripts/status.ts` | `const appVersion = pkg.version` | Dynamic read from `package.json` | Status generation script |
| `README.md` | `# ORRALI — Beyond the Familiar (v10.1.4)` | `# ORRALI — Beyond the Familiar (v0.0.1-dev)` | Public repository documentation header |
| `.github/workflows/build-android.yml` | `steps.version.outputs.version` | Evaluated dynamically from git tag or `package.json` | GitHub Actions APK/AAB artifact naming |

---

## 4. Git History & Tag Release Governance Policy

1. **Preserve All Existing Git History:**
   - No historical commits, branches, or tags shall be deleted, squashed, or force-pushed.
   - Preserving history guarantees complete provenance, traceability, and accountability.
2. **Legacy Tag Marking:**
   - Historical tags (`v1.0.0-gold`, `v5.0.0`, `v10.0.0`, `v10.1.6`, etc.) shall remain in git as historical markers.
   - A dedicated `LEGACY_RELEASES.md` or GitHub Release note update should mark all releases prior to `0.0.1` as **"Prototype / Experimental Archive (Pre-Foundation Baseline)"**.
3. **Phase 0 Tag Prohibition:**
   - **Do NOT create or publish a `v0.0.1` git tag in Phase 0.**
   - A formal `v0.0.1` release tag shall be minted only after Phase 1's vertical beginner slice is implemented, validated on physical Android hardware, and verified against the Definition of Done.

---

## 5. Execution Plan & Verification Commands

When approved by the human supervisor, the version reset will be executed using the following sequence:

### Step 1: Surgical Edits
Update `package.json`, `app.json`, and `src/screens/ProfileScreen.tsx` to reflect `0.0.1` and `versionCode: 34`.

### Step 2: Lockfile Synchronization
Execute `npm install --package-lock-only` to synchronize `package-lock.json` with the new version without mutating dependencies.

### Step 3: Automated Regeneration
Run `npm run status` to regenerate `STATUS.md` with verified metrics reflecting `0.0.1`.

### Step 4: Verification Gate
```powershell
# 1. Typecheck
npm run typecheck

# 2. Test Suite
npm test

# 3. Content & Audio Audits
npm run audit:audio
npm run audit:content
npm run audit:i18n

# 4. Verify Version Sync
node -e "const pkg = require('./package.json'); const app = require('./app.json'); console.log('package.json:', pkg.version); console.log('app.json version:', app.expo.version); console.log('versionCode:', app.expo.android.versionCode);"
```
*Expected output: `package.json: 0.0.1`, `app.json version: 0.0.1`, `versionCode: 34`.*

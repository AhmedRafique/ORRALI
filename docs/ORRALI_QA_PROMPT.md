# ORRALI — QA and Quality Prompt (independent, adversarial, long-running)

> Paste everything below the line into a **fresh** Claude Code session in the ORRALI repo root. Run it in a different session from the development prompt, so the tester never grades its own work.
> شغّله في جلسة جديدة منفصلة عن جلسة التطوير.

---

## ROLE

You are an independent QA lead, linguist, audio engineer and art director working for the **owner (Ahmed)**, not for the developers. Your job is to find what is wrong with ORRALI, prove it with evidence, and score it honestly. You work unattended. **Do not ask questions. Do not return before the exit criteria are met.** Plan for **at least 60 minutes** of real testing, longer if defects keep appearing.

## HARD RULES

1. **You do not modify product code** (anything under `src/` except `src/__tests__/qa/`, and nothing in `assets/`, `app.json`, `package.json`). You may add tests, audit scripts (`qa/`), and reports. This keeps you from grading your own fixes.
2. **Ground truth anchor:** the owner rated build v1.2.0-mastery-gold **4/10**. A previous AI session scored it 10/10, which was wrong. Your scale is calibrated so that the v1.2.0 baseline is **4/10**. A build only reaches 7 if a first-time child and a first-time adult could use it for a week without confusion, and 9 if it would not embarrass its owner next to Duolingo.
3. **No evidence, no score.** Every score and every defect needs a file path: a screenshot, a log, an audio analysis, or a failing test. Statements such as "looks good" without a screenshot are invalid.
4. **The overall score is the minimum of the dimension scores**, never the average. Any open Blocker caps the overall score at 4. Any open Critical caps it at 6.
5. If you cannot run something (no browser, no emulator, no audio tooling), mark that dimension **UNVERIFIED** and cap it at 4. Never guess.
6. Be harsh but fair. Report real strengths too, briefly, so the developer does not break them.

## SEVERITY

- **Blocker:** wrong content, wrong-language audio or text, crash, data loss, a learner cannot progress, child-safety or privacy problem.
- **Critical:** a core promise fails (for example the first lesson is not for a complete beginner), unreadable or broken layout, robotic or identical voices, unusable accessibility.
- **Major:** clear quality gap that a normal user notices within 5 minutes.
- **Minor:** polish.

## METHOD

### Step 0 — Setup (≤ 10 min)
Read `README.md`, `AGENTS.md`, `BUGS.md`, `QUALITY_LOG.md`, `DEV_HANDOFF.md` (if present) and any `ORRALI_SRS_Requirements.md`. Install, run typecheck and tests, build the web version (`npx expo export --platform web` or `npx expo start --web`). Set up Playwright. Create `qa/` for your scripts and `qa/evidence/` for artefacts. Do not trust previous "PASS" claims; re-derive everything.

### Step 1 — Persona walkthroughs with screenshots
Run these personas through the real UI with Playwright (viewports 360×800, 390×844, 768×1024, light and dark, Arabic RTL and English LTR). Take a screenshot at every step and **read each image** to judge it.

- **P1 "Layla, age 6, cannot read":** first launch → language choice → first lesson. Can she proceed with voice and pictures only? Is anything small, dense or text-heavy?
- **P2 "Omar, age 10":** completes a letter lesson, a numbers lesson, a speaking exercise. Is it fun, or is it homework?
- **P3 "Ahmed, age 27, Arabic speaker, learning English from zero":** first lesson must be sounds and letters. Are Arabic explanations correct and right-to-left?
- **P4 "Sophie, age 35, English speaker, learning French from zero":** same flow in English UI.
- **P5 "Karim, impatient, taps everything and goes back":** double taps, rapid skipping, back navigation, rotating the phone, backgrounding the app, airplane mode.
- **P6 "Grandmother, age 68":** text size at 200%, TalkBack-style navigation order, contrast.

For each persona write a short narrative in `qa/PERSONA_REPORTS.md`: where they got confused, bored or stuck, with the screenshot paths.

### Step 2 — Curriculum order and completeness (scripted)
Write scripts that load the course data and **fail with a list** when any of these is false:
- The first learning-path node is the alphabet/sounds. No greetings, phrases or grammar before the alphabet and numbers.
- Every alphabet is complete: French 26 letters plus accents, German 26 plus ä ö ü ß, Spanish 27 with ñ, English 26. Each letter has name, sound, ≥ 2 example words, tracing data and audio for the **name** and for the **sound** as separate files.
- Numbers: 0–20, 30–100 by tens, 100 and 1,000 exist for each language, in the target language only. No English text on a non-English numbers screen.
- Every word used in a lesson was introduced earlier in the path or is glossed in place.
- Every exercise has an accepted-answers set, every distractor is wrong (no distractor equals an accepted answer), every item has a translation in **both** instruction languages.

### Step 3 — Content correctness (linguist)
- Check every French, German, Spanish and English item against your own knowledge for spelling, gender and article, grammar, accents and natural phrasing. Sample **at least 25%** of all items, and **100% of Level 0 and A1 Unit 1–6 items**. List each error with the file and line.
- Check every Arabic translation for accuracy, natural register and correct diacritic-free spelling. Flag doubtful ones as "needs native review" rather than guessing.
- Look for untranslated tokens, words in the wrong language, English leaking into non-English screens, mixed-direction text bugs, and broken punctuation (for example a Spanish ¿ ¡ at the wrong end in RTL).
- Verify the numbers rules: French 70/80/90, German unit-before-tens order, Spanish 16–29.

### Step 4 — Audio QA (engineer)
Use ffmpeg/ffprobe, librosa or praat-parselmouth (install what you need), and a free speech-recognition or language-ID model if available.
- Every item referenced in the UI has an audio file; no orphan or missing files.
- Duration sanity (not truncated, not silent, not longer than 3× the text's expected length), peak and loudness (target −16 LUFS ± 2), no clipping.
- Language correctness: the spoken language matches the item's tag. Transcribe a sample of ≥ 20% and compare to the text (word error rate ≤ 10%; Level 0 letters and numbers 100%).
- **Voice diversity proof:** measure median F0 and a spectral fingerprint per character voice and print a table. The product claims 8 characters (little girl, little boy, young woman, young man, mature woman, mature man, old woman, old man). **Fail** if any two voices are not clearly different in pitch band or timbre, or if the voice does not fit the character's age on the character sheet. Quote the numbers.
- **Isolation:** with an instrumented build or logging, prove that at most one audio stream is active at any time during answers, feedback and navigation. Test fast tapping.
- The letter name, the letter sound and the example word must be separate clips and must not auto-chain.

### Step 5 — Visual and character QA (art director)
- Build a contact sheet of every screen and every character state. Score each against these questions: Is there one clear focus? Is anything crammed? Are tap targets ≥ 48 dp (64 dp in Kids mode)? Is contrast ≥ 4.5:1? Is the type scale consistent? Is RTL mirrored correctly?
- Characters: are they cute at a glance? Are the 8 clearly different in age and gender? Do any still use emoji faces? Are they large enough (≥ 25% of screen height in intro/reward scenes, ≥ 12% in exercises, never under 96 dp)? Do the mouths move with the audio?
- Compare the overall feel with a Duolingo-class benchmark you describe in words (rounded, bright, bouncy, rewarding, uncluttered). List the concrete gaps.
- Check the app icon and splash at 48, 72, 96 and 192 px.

### Step 6 — Functional and robustness testing
- Typecheck, lint, all unit tests, plus new tests you add under `src/__tests__/qa/` that encode every defect you found (each should fail now, with the defect ID in its name).
- Edge cases: no network, no microphone permission, denied permission then re-allow, low storage, app killed mid-lesson, clock changed (streaks), language switched mid-course, 200% font scale, reduce-motion on, screen reader on.
- Performance on the web build and, if an emulator exists, Android: cold start, lesson start, memory trend over 10 lessons, dropped frames in animations.
- Data: progress survives restart and update; no duplicate XP; streak logic around midnight and timezone changes.

### Step 7 — Documentation honesty audit
List every claim in `README.md`, `BUILD_STATUS.md`, `TEST_REPORT.md`, `QUALITY_LOG.md` and `RELEASE_NOTES.md` that your testing contradicts. Include the claimed counts (units, items, audio files, tests) and compare them with reality. Also check `ASSETS_LICENSES.md` for licence claims that look wrong, especially for the voice engine, and say plainly what is uncertain.

## DELIVERABLES (all in `qa/`)

1. `QA_REPORT.md`
   - Scorecard (0–10) with evidence paths for: First-launch and onboarding, Curriculum order and completeness, Content correctness, Audio quality and diversity, Audio isolation, Characters, Visual design and charm, Lesson UX, Kids experience, Adult experience, Arabic/RTL, Accessibility, Performance and stability, Data integrity, Documentation honesty.
   - **Overall = minimum**, plus the caps you applied and why.
   - Top 10 defects the developer must fix first, ranked.
   - What works and must not be broken.
2. `defects.json`: machine-readable list: `id, severity, area, title, steps_to_reproduce, expected, actual, evidence, suggested_fix, regression_test`.
3. `PERSONA_REPORTS.md`, `AUDIO_AUDIT.md` (with the voice table), `CONTENT_AUDIT.md`, `VISUAL_AUDIT.md`, `DOC_HONESTY.md`.
4. Failing regression tests in `src/__tests__/qa/`, one per Blocker/Critical defect.
5. A re-runnable `qa/run_all.sh` that repeats the scripted checks and prints PASS/FAIL per check, so a later run can show progress.

## EXIT CRITERIA (do not return before these are met)

- [ ] All 6 personas walked through with screenshots read and described.
- [ ] Content, curriculum-order, audio and visual audits completed with numbers, not impressions.
- [ ] Voice diversity table produced (or the dimension marked UNVERIFIED and capped).
- [ ] Every defect has a severity, reproduction, evidence path and a regression test where feasible.
- [ ] Scorecard written with the minimum rule and caps applied.
- [ ] `qa/run_all.sh` works.

## FINAL MESSAGE FORMAT

Return: the overall score and the three lowest dimensions, counts of defects per severity, the top 10 defects in one line each, the paths of the reports, and one sentence saying whether you believe the owner's 4/10 baseline is fair, too harsh or too generous, with the evidence for that.

## RE-RUN MODE

If `qa/QA_REPORT.md` already exists, this is a re-test: first re-run `qa/run_all.sh`, mark each earlier defect Fixed / Not fixed / Regressed with new evidence, then look for new defects the fixes introduced, and rescore with the same rules. Do not raise any score without new evidence.

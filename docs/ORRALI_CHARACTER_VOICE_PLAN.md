# ORRALI — Characters and Voices Plan (free tools only)

الخطة دي بتخلي الـAI يطلّع أحسن نتيجة ممكنة بأدوات مجانية، وبتفرّق بين اللي هيتحقق فعلاً واللي محتاج تدخّل منك.

This plan is the source of truth for Phase 2 (voices) and Phase 3 (characters) of `ORRALI_DEV_PROMPT.md`.

## 0. Principles

1. **Character first, voice second.** A one-page character sheet (age, gender, personality, job in the app) is written first. The voice is then chosen to fit the sheet. The look and the voice are never designed separately.
2. **Eight people, one cast for all languages.** The same 8 characters teach French, German, Spanish and English, each speaking the language they teach with a native-sounding voice. Cultural flavour (beret, scarf, hat) is a swappable accessory, not a new character.
3. **Prove it by measurement and by ear.** Every claim ("these voices are different", "this character is cute") needs a number or a blind test, not an opinion from the agent that made it.
4. **Be honest about the free ceiling.** Free tools can reach "pleasant and clearly varied". They will not match studio-recorded actors or hand-drawn artwork. This is documented, not hidden.

## 1. The cast

| ID | Name | Age / type | Teaches | Personality | Visual cues |
|---|---|---|---|---|---|
| lina | Lina | Girl, 6 | Letters and sounds, songs | Curious, giggly, asks "why?" | Two puffs or pigtails, gap-tooth smile, big round eyes, oversized backpack |
| yaz | Yaz | Boy, 7 | Numbers, counting games, mini-games | Energetic, competitive, silly | Messy hair, cap, freckles, sneakers |
| nora | Nora | Young woman, 23 | Daily life, travel phrases | Warm, upbeat, encouraging | Ponytail or curls, headphones round neck, denim jacket |
| sami | Sami | Young man, 25 | Slang, humour, street talk | Playful, relaxed, jokes | Short wavy hair, light stubble, hoodie |
| mona | Mona | Woman, 42 | Grammar and tenses | Patient, clear, reassuring teacher | Shoulder-length hair, glasses, cardigan, tablet |
| adam | Adam | Man, 46 | Roleplay: shop, work, hotel | Calm, professional, dry humour | Short hair with a little grey, beard, shirt and sleeves rolled |
| hana | Hana | Old woman, 72 | Stories, culture, proverbs | Gentle, storyteller, kind | Grey hair in a bun, round glasses, shawl, soft smile lines |
| zaki | Zaki | Old man, 74 | Slow listening, wisdom, history | Slow, wise, twinkly | White moustache, flat cap or bald with white fringe, cardigan, cane |

**Brand mascot:** "Orri", a simple round non-speaking creature used for the app icon, splash, loading and empty states (4 poses). It makes the brand recognisable even when no human character is on screen.

Names are short, easy in all four languages, and not tied to one country. They can be changed; the IDs stay.

## 2. Character art (code-generated, free)

### 2.1 Technique
Parametric SVG with `react-native-svg`, animated with Reanimated. One `CharacterKit` component takes a spec (head shape, skin, hair style and colour, eyes, brows, mouth set, accessories, age cues) and a state. All 8 characters are data, not 8 separate drawings. This makes iteration fast and guarantees one consistent style.

### 2.2 Style bible (write `docs/style-bible.md` first, then lock it)
- Big round heads, head height about 45–55% of the figure, short soft bodies.
- Large eyes, each about 20–24% of face width, with a white highlight dot, small simple nose, cheek blush.
- One outline weight (or none), flat colours with a single soft shadow tone, no gradients on faces, no emoji.
- One palette: 6 core hues plus skin and hair ranges. Hex values listed in the bible.
- Age cues are shape-based, not just colour: children have larger heads and eyes and rounder cheeks; elders have smile lines, glasses, grey hair and slightly lower posture.
- Diverse skin tones and hair, with no stereotypes.

### 2.3 States (each character, each loops smoothly)
idle (breathing and blinking), talk (mouth visemes driven by audio), happy, encouraging (for mistakes, never sad or shaming), thinking, cheer, wave, sleep. Plus tap reactions (at least 8 across the cast).

### 2.4 Process the AI must follow
1. Build **Lina only**. Render a contact sheet (all states, 3 sizes). Look at it. Revise at least 3 times. Lock the style bible.
2. Derive the other 7 by parameters. Render the full-cast contact sheet. Critique it like an art director: Are all 8 instantly distinguishable at 64 px? Do the ages read at a glance? Are they cute, not creepy or flat?
3. Fix the weakest two characters again and re-render.
4. Test in-app at the real sizes: at least 25% of screen height in intro/reward scenes, at least 12% in exercises, never under 96 dp.
5. **Cute test checklist** (all must pass): eyes read as friendly at 64 px; mouth shapes distinct; hands and accessories simple and clean; no overlapping or clipped shapes in any state; looks good on both light and dark backgrounds.

### 2.5 Limits (be honest with the owner)
Code-generated vector characters can look clean, friendly and consistent, but they will usually look "designed by a developer" next to professionally illustrated mascots. If you later want true Duolingo-level charm, the best upgrade is a human illustrator drawing the style bible's 8 characters, which then replace the kit with Rive or Lottie files. The app's character interface should be written so that this swap needs no other code changes.

## 3. Voices (free tools only)

### 3.1 Engines to consider, in order
1. **`edge-tts`** (already in the repo): large free pool of neural voices in all 4 languages, easy to script, supports rate and pitch. **Licensing risk:** it is an unofficial client of Microsoft's online service. That is fine for a prototype and listening tests, but for a published commercial app the agent must state the risk in `ASSETS_LICENSES.md` and `DEV_HANDOFF.md` instead of calling it "permissive".
2. **Piper** (local, open-source, many voices per language). Check the licence in each voice's model card before using it.
3. **Kokoro-82M** (local, open weights, many voices). Check which languages it covers (German may be missing) and verify the licence at install.
4. **Avoid** engines whose licence forbids commercial use (for example some XTTS models).

The agent verifies availability and licences at install time and records exact voice names, versions and licences. It must not assume any voice exists before listing it.

### 3.2 Casting sheet (targets, to be calibrated by measurement)

| Character | Target median pitch (F0) | Tempo | Timbre notes |
|---|---|---|---|
| Lina (girl, 6) | 260–340 Hz | normal to fast | bright, light, slightly breathy |
| Yaz (boy, 7) | 230–310 Hz | fast | bright, a little rough, energetic |
| Nora (woman, 23) | 190–250 Hz | normal | clear, smiling tone |
| Sami (man, 25) | 110–145 Hz | normal | relaxed, casual |
| Mona (woman, 42) | 170–210 Hz | slightly slow, very clear | warm, steady |
| Adam (man, 46) | 95–125 Hz | slightly slow | calm, deep |
| Hana (woman, 72) | 160–200 Hz | slow (about 0.85×) | softer, slight roughness and tremble |
| Zaki (man, 74) | 105–150 Hz | slow (about 0.85×) | rough, slightly raspy, more pitch variation |

These bands are starting points. The audit measures the real values and the table in `AUDIO_AUDIT.md` shows them. If two characters overlap in pitch, they must differ clearly in tempo and timbre.

### 3.3 How to get children and elders from a free pool
Free neural pools have few child voices and almost no elderly voices. The agent builds them like this and documents the recipe per voice in `voices.json`:
- Start from the closest base voice (young female for a girl, young male for a boy, mature male or female for elders).
- Apply DSP with ffmpeg (rubberband or sox): raise pitch and formants for children (about +3 to +5 semitones for a girl, +2 to +4 for a boy), slow the tempo and add a very light tremolo or roughness for elders.
- Keep changes moderate. Over-processed voices sound like chipmunks or robots. Always listen to every recipe on 5 sample sentences before approving.
- Where a native child voice exists (for example in some French or English voices), prefer it over DSP.

**Expect:** children and elders will sound "believable but synthetic", especially in German and Spanish. That is the honest ceiling of free tools. The audition clips let the owner judge this quickly.

### 3.4 Audio rules
- One voice per character per language, never changed between lessons.
- Letters, numbers and words are spoken clearly and slowly by the character who teaches them. Slow version at 0.72× with pitch preserved.
- Letter name, letter sound and example word are **separate clips**. Never chained automatically.
- Normalise loudness to −16 LUFS (± 2). Light fade in and out to avoid clicks.
- Use SSML rate and pitch only in small amounts. No exaggerated emotion.
- Greeting, praise and encouragement lines are recorded in each character's voice, with at least 200 unique lines per character per instruction language, none repeated within 20 events.

### 3.5 Proving the voices are different (automatic)
`scripts/audit_audio.py` computes median F0, F0 range, speaking rate and a spectral fingerprint for each character and language, then prints a table. **Fail** if any pair of characters is not clearly separated. It also checks language identity and loudness for every clip.

## 4. Human gate (10 minutes of the owner's time)

The agent produces `voice_auditions/` with 3 short clips per character per language and a contact sheet of the characters.

1. **Blind age and gender test:** listen to 8 clips with the pictures hidden. Write down the age, gender and personality you hear. At least 7 of 8 should match the character sheet.
2. **Match test:** look at each character and listen to its voice. Does it feel like the same person? Mark each pair as Good, Okay or Wrong. Any Wrong voice is re-cast.
3. **Cute test:** mark each character as Love, Fine or Redo.

The result goes into `DECISIONS.md`, and the next dev session fixes the Wrong and Redo items.

## 5. Decisions still open for the owner

- Keep the name list, or choose your own?
- Do you want the characters to wear language-specific accessories (beret, alpine hat, flamenco flower) when teaching French, German or Spanish?
- Before a public release: replace `edge-tts` with a clearly licensed voice source or with recorded actors?
- Later upgrade: hire an illustrator for the 8 characters and Orri?

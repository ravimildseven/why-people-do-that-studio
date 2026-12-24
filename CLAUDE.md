# Why People Do That studio: instructions for AI coding sessions

YouTube channel **Why People Do That** (owner: Ravikiran). Short animated plays about everyday behaviour,
each with **one verified psychology fact**. Read `README.md`, `CHARACTER-GUIDE.md`, `docs/HANDOFF.md` (history and
decisions) and the episode's `episodes/<id>/SCRIPT.md` before changing anything. Fresh cloud session: run
`npm install` and `npm run tts:setup` once.

## Format
- **Shorts (main format):** 9:16, 1080×1920, 30 fps, about 20–40 s. A play that *shows* the behaviour.
  Characters speak short lines (TTS) and a caption bar shows each line with one word highlighted.
  A **big hook headline card stays at the top for the whole video**: the channel's best-performing Shorts all
  had one. One fact card per Short.
- **Long-form:** narrated, beats timed to the voice-over. Not built yet.
- **Shorts safe area:** nothing important below y = 1490 (the bottom ~430 px is YouTube's caption/title UI).
  Keep faces out of the right ~150 px.

## Facts
- Every fact on screen needs a verified, citable source (peer-reviewed where possible). Put the check in the
  episode's SCRIPT.md. If a popular explanation isn't well supported, make it a character's line, never a fact card.
- No invented background text: blank signs, blank book spines, image-only frames. The clock chip, captions,
  hook card and fact card are the only text, and all of it is composited in code.

## Cast and look
- Cast: **Mika** (lead, mustard hoodie, bun with a pencil), **Dev** (flatmate, teal shirt, curls),
  **Aaji** (grandmother, plum cardigan, grey bun, glasses). All share one rig: ink `#1c1f1c`, outline 6.
- New characters: add a `Look` in `src/cast.ts` and follow `CHARACTER-GUIDE.md` (one main colour each, brows
  always visible, readable as a silhouette).
- Sets are code-built in `src/sets/`, with layout derived from width/height so 9:16 and 16:9 both work.
  Low-saturation night palette with warm lamp and cool moon light.
- Original IP only: no real people, brands, logos or other shows' characters.

## Voice
- Free TTS: Kokoro via `tools/tts/` (`npm run tts:setup` once). Mika's voice is `af_heart` unless the owner
  picks another. Keep one fixed voice per character.
- vidIQ's voiceover tool also works but costs credits (28 per 1000 characters). Ask before spending them.

## How to work here
- **Look at what you make.** Render stills at key frames and inspect them before rendering video. Check for props
  touching heads, hands touching furniture, text in the safe area, and hidden brows.
- After rendering, check the file with `ffprobe` (size, fps, duration, audio) and normalise loudness to about -14 LUFS.
- `npx tsc --noEmit` must pass. `out/` is not committed.

## Status (keep current)
- **Done:** character rig + cast of 3, bedroom set, overlays, free TTS pipeline, Short S01 "Exhausted… but
  still awake?" (bedtime procrastination) in v1 (single shot), v2 (`S01v2-Bedtime`, fast-cut) v3 (`S01v3-Bedtime`, puppet play) and **v4 (`S01v4-Kinetic`, current format)**.
- **S02 "Why you forget names in 3 seconds"** (`S02-Names`, 36 s): next-in-line effect (Brenner 1973) → fix: say the
  name out loud (production effect, MacLeod et al. 2010). Shared kinetic blocks live in `src/kinetic/Kit.tsx`.
- **Acting clips (Nov 28):** 21 AI-animated clips of the cast in `public/clips/` (see `library/CLIPS.md`), made with
  SJinn from our own rig renders. Use them via `src/kinetic/Clips.tsx` (`ClipFigure`, `ClipBadge`) instead of static
  Mika heads/badges. **Rotate:** check `used_in` in `library/clips.json`, no clip within ~3 Shorts, a fresh hook clip
  per Short, record each use. S01 and S02 now use them (owner is replacing the scheduled uploads with these renders).
- **New clips are made in-house first (owner, Nov 28):** 1) extend the code rig (default), 2) open-source
  image-to-video (Wan 2.2) on a GPU, 3) paid credits last. Plan and first step in `library/CLIPS.md`.
- **Parable series (test, Nov 29):** P01 "The Half-Jar Lady" (`P01-HalfJar`, 66.5 s) built to a dissect blueprint of a
  reference Short (structure only): narrated stubborn-hero parable, principle never named on screen (fact + sources go in
  the post text), 1–2-word captions, no headline card. Code in `src/parable/`. dissect check 86/100 (after the
  UI-safe reframe). Check every second against the right-hand UI line (x 930) before shipping.
- **P02 "The Shower Bucket"** (`P02-ShowerBucket`, 65.3 s, Dec 7, target Dec 11): parable test #2 (is it the format?).
  Aaji's bucket catches the cold water while the shower warms. Sourced rate on screen: 9 L/min = one bucket (NSW
  Government Water); yearly "≈ 5,000 L" is labelled our maths. Brief's Jasco figures not used (unverifiable,
  inconsistent). 1 s static thumbnail hold, rig-only acting, sets in `src/parable/Bath.tsx`. No music yet ('The
  Trapezist' file not in repo; the P01 Pizzicato bed drew a claim, never reuse it).
- **P03 "The Rice Left Out"** (`P03-RiceLeftOut`, 64.8 s, Dec 10, target Dec 11): parable #3 (P01 and P02 both hit
  1.4K). Dev's overnight rice vs Aaji's spread-thin-and-fridge habit. Cards: bacteria double in as little as 20 min
  (USDA FSIS), reheating won't destroy the B. cereus vomiting toxin (FDA, FSANZ), 2 hours into the fridge (USDA FSIS).
  Brief's 6–12 h symptom window not used. Props in `src/parable/Rice.tsx`; shared parable pieces now in
  `src/parable/ParableKit.tsx`. Series sign-off: "…right. Again."
- **S03 "Why you forget why you walked into the room"** (`S03-Doorway`, 40.4 s, Dec 1): doorway effect as a lab finding
  (Radvansky & Copeland 2006) with the trap (walking back doesn't help) and the caveat (McFadyen et al. 2021 didn't
  always find it); fix: say it out loud (production effect). No numbers on screen (12%→19% unverified).
  **All acting is the in-house code rig** via `src/kinetic/RigActor.tsx`: use it by default for new Shorts.
- **S04 "Why yawns are contagious"** (`S04-Yawns`, 43.3 s, Dec 1): Provine 1986 (55% vs 21%) → why it spreads
  (a broadly tuned yawn detector, Provine 2005) → one idea: group alertness (Gallup 2022) → fix: breathe through your
  nose / cool your forehead (Gallup & Gallup 2007, small study, no numbers on screen) → caveat → "did you just yawn?"
  loop. Rig now has a `yawn` gesture (`RigActor`), `stretch` / `point` poses, `lookAt` and `glassesDrop`.
- **S05 "Why some people apologize for everything"** (`S05-Apology`, 34.5 s, owner's episode #3, airs Dec 7): offense
  threshold (Schumann & Ross 2010); fix = the threshold test (practical step, labelled not from the study). First
  Short built to the owner's 7-beat brief: 1 s static thumbnail hold, headline docked at the top throughout, facts on
  cards only. **Dev's voice is Kokoro `am_michael`** (keep it fixed).
- **Mastering:** use two-pass `loudnorm` (linear) then `alimiter`; single-pass overshoots the true peak (see P01 SCRIPT).
- **Open (owner):** review S01/S02 with clips; review S03, S04, S05, P02, P03, P04, P06 and P08 (+ the Trapezist file). Tell us what computer they have (for route 2).
- **Format (owner-approved, Nov 26): POV + kinetic type with Mika as the face.** Big animated words (Inter Display,
  `src/kinetic/Design.tsx`) carry the story; graphics show the numbers; Mika appears only as close-ups and reaction
  badges (head only). One female narrator (Kokoro `af_heart`), music bed from `tools/music/bed.py`. The puppet-play
  format (v1–v3) was rejected: stiff, slideshow-like.
- **Story rule (owner, Nov 26):** every Short states a problem, explains why (fact card), and gives a fix the viewer can
  use (fix card, also sourced). The hook is the most striking moment, shown first, with the headline on screen from frame 0.
- **Pacing rule (from dissect, Nov 26):** cut every ~2–5 s, calm 5 s opening, at least one cutaway insert, a twist
  in the last seconds, loop back to the opening. Keep the channel's content: everyday behaviour + one verified fact.
- **P04 "The White Roof"** (`P04-WhiteRoof`, ~63 s, Dec 12): parable #4 and the **first with 3D sets** (owner approved
  after the GeniusPlot comparison). Topic ours: whitewashing a flat roof. On screen, pinned to the roofs: 66 °C+ (dark roof,
  US DOE), 28 °C+ cooler (DOE), 1–3 °C cooler inside (US EPA, homes without AC). Ice-cube split-screen demonstration,
  cross-section bedrooms, crane closer. 3D street in `src/three/Street.tsx`, helpers in `src/three/kit.tsx`.
- **3D look test (Dec 12)** (`T3D-KitchenTest`, 6 s, `src/three/KitchenTest3D.tsx`): after the owner compared our parables
  with a GeniusPlot reference (low-poly 3D world + 2D characters, demonstrations, numbers drawn onto objects). Low-poly
  kitchen in three.js via `@remotion/three`, toon shading + inverted-hull ink outlines, sunset → night light, lamp, steam,
  dust; Aaji stays the SVG rig, sandwiched between a BACK and a FRONT 3D layer that share one camera (each layer draws
  the other's meshes as invisible shadow casters); a "2 h" ring pinned to the tray by projecting a 3D point. Render with
  `--gl=swangle --concurrency=1 --timeout=180000` (software WebGL; concurrency 2+ is slower and times out). Speed ≈ 2.7 s
  per frame at 1024 shadow map, no MSAA: a fully 3D 65 s Short is ~1.5–2 h. Owner approved 3D for P04 (Dec 12). **P04 measured 4.9 s/frame (≈2.6 h)**, past the 2 h background-task limit: render 3D Shorts in chunks (`--frames=a-b --muted`, each < 2 h), render the sound once with `--codec=wav --props='{"audioOnly":true}'` (P04 has the switch; 91 s), then join and master. Remotion's mp4s are full range (yuvj420p, bt470bg): keep that tagging when joining.
- **P05 "The Oil Aaji Throws Away"** (`P05-ReusedOil`, 61.9 s, Dec 14, slot Dec 18): parable #5 (reused frying oil), first on the
  Sculta-modelled kitchen (`public/kitchen-test/kitchen.glb`, loaded by `src/three/GlbModel.tsx` with per-part overrides for
  oil colour/level, jar and kadai moves). Cards (exact owner wording): aldehydes rise with every reuse (Moumtaz et al., Sci Rep
  2019), reuse max 3 times, ideally once (FSSAI RUCO guidance). Hook variants A (both behind the counter; jars in a FRONT
  3D layer) and B (`P05-ReusedOil-HookB`, jars + hands). Owner picked hook A (Dec 14); **rendered and mastered** (1856 f,
  -14.2 LUFS, TP -2.6). Three `--frames` chunks run **in parallel** (one process each) render ~3× faster than one (≈45 f/min
  combined, ~45 min total). Brief file and The Trapezist not in the repo (no music yet). `tools/frames.mjs` renders several
  frames from one bundle.
- **P06 "She Peels Her Dryer After Every Load"** (`P06-DryerLint`, 60.4 s, Dec 21, slot Dec 21): parable #6 (dryer lint). Opens
  **mid-action** (peel half done, Dev mid-shrug) with the characters speaking first. Laundry corner in `src/three/Laundry.tsx` (kit
  solids, `cut` shows the inside); lint sheet/screen/fluff in `src/parable/Lint.tsx`. New: `reach()` solves an arm so a hand
  lands on a screen point, `Grip` draws the fist over a prop. **Aaji's voice: `tools/tts/aaji.py`** (Kokoro `bf_emma` pitched to
  0.93; keep it fixed). CPSC card figures confirmed only through secondary pages (cpsc.gov is blocked here). No music yet. **Rendered and
  mastered** (1813 f, -14.3 LUFS, TP -2.4); four parallel `--frames` chunks took ~44 min.
- **P08 "He Threw a Gift Card in a Drawer"** (`P08-GiftCards`, 61.0 s, Dec 24): parable #7 (unused gift cards), P06 format. Poster:
  Aaji catches Dev's wrist, the card already falling. Hall, wall of drawers and cafe in `src/three/Drawer.tsx`; cards, phone, wallet,
  calendar and countdown clock in `src/parable/GiftCard.tsx` (`Card3` pins a flat card into the 3D room). New rig expression `stern`.
  Figures read as search extracts only: $244 is per person, $27B is Bankrate's projection, the 5-year rule exempts promotional
  cards. No music yet. **Rendered and mastered** (1831 f, -14.3 LUFS, TP -2.4). Four chunks took ~25 min from **one prebuilt
  bundle** (`npx remotion bundle`, then render from that folder; bundling in parallel can clash on the webpack cache).
- **Open (code):** music bed; more sets (kitchen, doorway/hallway, office); side view and walk cycle; long-form template.

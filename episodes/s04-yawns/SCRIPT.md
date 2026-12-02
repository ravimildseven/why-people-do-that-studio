# Short S04: "Why yawns are contagious"

**Format:** POV + kinetic type with Mika as the face (see CLAUDE.md). 9:16, 43.3 s, female narrator (Kokoro `af_heart`).
**Story:** hook → problem → fact (why: the study) → why it spreads → why we have it (a hypothesis) → fix (sourced) →
evidence → caveat → twist that loops to the opening. **Composition:** `S04-Yawns` (1299 frames).
**Acting: in-house only** (`src/kinetic/RigActor.tsx`), with a new `yawn` gesture. No generated clips.
Owner asked for this rebuild on Dec 1, 2026, after the puppet-play version (branch `claude/s02-contagious-yawns`) was
overtaken by the kinetic format. Owner's notes on the old cut: too short at 22 s and no "why" beat.

## Hook headline (on screen from frame 0)
WHY YAWNS / ARE / **CONTAGIOUS**

## Narration (Kokoro `af_heart`, speed 1.05)
| ID | Scene | Line |
|---|---|---|
| N1 | Hook | "One person yawns… and suddenly the whole room is yawning." |
| N2 | Problem | "You weren't even tired. So why did you catch it?" |
| N3 | Study → result (2 cuts) | "In a classic study, people watched a five-minute video of yawns. More than half yawned too." |
| N4 | Why (2 cuts) | "Your brain seems to have a yawn detector, and it isn't picky. Covering the mouth doesn't stop it." |
| N5 | Why | "Even reading about yawns can set one off." |
| N6 | Why have it (2 cuts) | "Why have it at all? One idea: a yawn tells the group to stay alert, so everyone syncs up." |
| N7 | Fix | "Want to stop one? Breathe through your nose. Or cool your forehead." |
| N8 | Evidence | "In a lab test, nose breathers and people with a cold pack on their forehead caught far fewer yawns." |
| N9 | Caveat | "One catch: it was a small study, and why it works is still debated." |
| N10 | Twist | "So… did you just yawn?" |

```
tools/tts/venv/bin/python tools/tts/say.py public/vo/s04 af_heart 1.05 "N1=..." ... "N10=..."
```

## On screen (as built, 13 cuts)
| Scene | Visual |
|---|---|
| Hook | Rig Dev, full figure: stretches and yawns huge; Mika and Aaji badges pop in and catch it (Aaji's glasses slide down) |
| Problem | NOT TIRED. CAUGHT IT ANYWAY. · Mika badge yawns, then is shocked |
| Study | 5 MINUTES OF YAWNS · Dev yawning on a screen, over and over, progress bar |
| Result (cutaway) | MORE THAN HALF · bars 55% (watched yawns) vs 21% (watched smiles) · source |
| Detector | A YAWN DETECTOR · radar rings around a yawning Dev |
| Covered | MOUTH COVERED? STILL SPREADS · a blank bar hides Dev's mouth; Aaji still yawns · source |
| Reading | JUST READING · a phone with blank lines; Mika reads and yawns · source |
| Why have it | WHY HAVE IT AT ALL? |
| Group | STAY ALERT · Dev, Mika, Aaji yawn in a ripple, then perk up together · source (hypothesis) |
| Fix | NOSE BREATHING OR A COOL HEAD · Mika, air flowing in at the nose, then a cold pack on her forehead |
| Evidence | FAR FEWER YAWNS · two pairs of bars (mouth vs nose, warm vs cold pack), no numbers, "illustration" · source |
| Caveat | SMALL STUDY. STILL DEBATED. · Aaji side-eye · "the brain-cooling idea behind it is a hypothesis" |
| Twist | DID YOU JUST YAWN? · Mika points at the viewer, then stretches and yawns (loops to Dev's opening stretch) |

## Fact checks (Dec 1, 2026)
- **55% vs 21%:** Provine (1986), *Ethology* 72:109–122: a 5-minute video of 30 yawns; 55% of viewers yawned,
  vs 21% for a video of smiles. Figures as restated by Provine himself in "Yawning", *American Scientist* 93 (2005).
  The 55% was also checked on Nov 25 against Provine (1989), *Bulletin of the Psychonomic Society* 27(2).
- **Mouth not needed:** Provine (2005), *American Scientist*: "Yawning faces that had been edited to mask the mouth
  were just as effective in producing yawns as the intact face." (read in the article PDF)
- **Reading:** Provine (2005): 30% of people reading an article about yawning for 5 minutes yawned, vs 11% reading
  about hiccups. The film says only "even reading about yawns can set one off".
- **"A yawn detector":** Provine (2005) says the mechanism "probably involves some sort of neurological detector for
  yawns" that "must be broadly tuned". Narration says "seems to have", so it isn't stated as settled.
- **Why have it (group alertness):** Gallup (2022), review in *Animal Behaviour*: contagious yawning is "likely a means
  for maintaining group alertness" (via phys.org's summary; primary text not read). Shown as "one idea" and labelled
  a hypothesis.
- **Fix:** Gallup & Gallup (2007), "Yawning as a brain cooling mechanism: Nasal breathing and forehead cooling diminish
  the incidence of contagious yawning", *Evolutionary Psychology* 5(1). Search summaries give: no contagious yawns
  with nasal breathing (vs ~48% otherwise); cold pack 9% vs 41% with a warm or room-temperature pack. **Primary text not
  read** (the DOI page refused this session), so the film shows no numbers, bars are labelled "illustration", and the
  caveat says it was a small study.
- **Caveat:** the brain-cooling account is contested; Massen & Gallup (2017) say the mechanisms of contagion are poorly
  understood. Don't claim yawning shows empathy (debated; see Massen & Gallup 2017).

## Build notes (Dec 1, 2026)
- Composition `S04-Yawns` (`src/shorts/S04Yawns.tsx`), 13 cuts (every ~2–5 s), cutaway bar chart, twist + loop.
- Rig: `Person` gains `yawn`, `lookAt`, `glassesDrop`, poses `stretch` / `point`, hand `point` (ported from the old
  yawn branch); `RigActor` gains a `yawn` gesture and passes `lookAt` / `glassesDrop`.
- Music bed `public/music/s04-bed.wav` (`tools/music/bed.py`, 44 s), at 0.16 like S03. SFX: `sfx/yawn.wav`
  (`tools/sfx/make-yawn.sh`), swish on cuts, pop on key words, ding on the 55%.
- Checked at 1 fps against the right-hand UI line (x 930) and the caption band (y 1490).
- Master: two-pass loudnorm (linear) + alimiter → −14.0 LUFS, peak −1.4 dBFS, 48 kHz AAC, yuv420p.

## Post text (draft)
Ever catch a yawn when you weren't even tired? In a classic study, 55% of people who watched a five-minute video of
yawns yawned too, vs 21% for a video of smiles (Provine, 1986). Even faces with the mouth hidden, or just reading about
yawns, can set one off (Provine, 2005). One idea is that it keeps a group alert together (Gallup, 2022). To stop one,
try breathing through your nose or cooling your forehead: in one small lab study both cut contagious yawning (Gallup &
Gallup, 2007), though the brain-cooling explanation is still debated.

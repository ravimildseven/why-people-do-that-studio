# Short S05 (owner's episode #3): "Why some people apologize for everything"

**Airs:** Mon Dec 7, 2026, 8:00 PM CT. **Composition:** `S05-Apology` (1035 frames, 34.5 s). Repo id is S05 (S03 = doorway, S04 = yawns, built in
another session); the owner's brief numbers this one #3.
**Format:** 7 beats, POV + kinetic type, all acting with the in-house rig (`src/kinetic/RigActor.tsx`). The big hook
headline stays docked at the top for the whole video. Facts live on cards; the narrator never explains them.
**Thumbnail:** frames 0–29 are one static frame (Mika saying "Sorry!" to a chair, headline, stakes chip). Measured:
mean pixel change 0.016 across the hold. The music bed plays under it so the first second isn't silent.

## Voices (Kokoro, speed 1.05)
- Narrator and Mika: `af_heart` (as always). **Dev: `am_michael`** (first time Dev speaks; keep it fixed from now on).

| ID | Who | Line | Frame |
|---|---|---|---|
| M1 | Mika | "Oh! Sorry!" (to the chair) | 32 |
| N1 | Narrator | "Do you say sorry… for everything?" | 66 |
| M2 | Mika | "Oh, sorry!" (Dev bumped into her) | 152 |
| D1 | Dev | "Wait. I bumped into you!" | 182 |
| N2 | Narrator | "Even when nothing went wrong." | 262 |
| N3 | Narrator | "Psychologists have studied this." | 324 |
| N4 | Narrator | "It's not that you're too nice. Watch the line." | 426 |
| N5 | Narrator | "Before you say sorry, run one test." | 590 |
| M3 | Mika (thinking) | "Did I actually do something wrong?" | 668 |
| M4 | Mika | "Whoa, you okay?" | 728 |
| N6 | Narrator | "More sorrys. Same rate." | 790 |
| D2 | Dev | "Oops, sorry!" | 922 |
| M5 | Mika | "You're fine!" | 954 |

## Beats (as built)
| # | Frames | Beat | On screen |
|---|---|---|---|
| 1 | 0–131 | Hook | Headline WHY SOME PEOPLE / APOLOGIZE FOR / EVERYTHING · stakes chip "Sorry count today: 9" · Mika apologizes to a chair (it wobbles) |
| 2 | 132–317 | Show it | Dev bumps into Mika; *she* says sorry; Dev: "I bumped into you!" (count 10) · cut: Mika texts "Sorry for the late reply!" after 2 min (count 11) · NOTHING WENT WRONG |
| 3 | 318–419 | Name it | PSYCHOLOGISTS CALL IT · YOUR OFFENSE THRESHOLD · "The point where something starts to count as 'I did something wrong.'" · Schumann & Ross, 2010 · Psychological Science |
| 4 | 420–584 | Why | SAME EVENTS. LOWER LINE. · the same four events in two columns; Mika's line sits low (all four cross it, turn coral), Aaji's sits high (only "spilled tea on someone" crosses) · labelled an illustration |
| 5 | 585–769 | Fix (shown) | THE FIX · THE THRESHOLD TEST · "A practical step · not tested in the study" · Dev bumps into Mika again; she starts "Sor—", the scene **pauses** (dims, PAUSE), thought bubble "Did I actually do something wrong, or am I just feeling it?", NOPE., then "Whoa, you okay?" |
| 6 | 770–904 | Evidence | WHAT THE STUDY FOUND · MORE SORRYS, SAME RATE. · two charts, bars to scale: apologies offered 217 vs 158; offenses apologized for 81% vs 81% · "(illustration)" · source line |
| 7 | 905–1034 | Warm closer | SORRY WHEN IT COUNTS. · Dev bumps into Mika and *he* says "Oops, sorry!" (he did do it); Mika: "You're fine!" · one-frame cream flash at the end for the loop |

Gender is on the evidence chart only, because the study's groups were women and men. The threshold illustration uses
Mika and **Aaji** (not Dev), so the episode is about the threshold, not "women apologize more".

## Deviations from the standing format (and why)
- Evidence header is **"WHAT THE STUDY FOUND"**, not "DOES IT WORK?": the fix wasn't tested, so "does it work?" over
  the study's numbers would imply it was.
- The evidence chart shows the study's real numbers (bars drawn to scale) and is still labelled "(illustration)".

## Fact check (Dec 5, 2026)
- **Anchor:** Schumann, K., & Ross, M. (2010). Why women apologize more than men: Gender differences in thresholds for
  perceiving offensive behavior. *Psychological Science*, 21(11), 1649–1655. Study 1: 12-day online diary, 33 women and
  33 men (University of Waterloo students), reporting each offense they committed or experienced and whether an
  apology was offered.
- **Numbers used:** apologies offered 217 (women) vs 158 (men); offenses committed 267 vs 196; proportion of offenses
  apologized for 81.3% vs 80.6% (shown as 81% vs 81%). Matched across independent summaries of the paper and
  internally consistent (217/267 = 81.3%, 158/196 = 80.6%). The primary PDF could not be opened from this session.
  Not to be confused with 142 vs 111 (apologies *received* as victims), which another summary reports.
- **Mechanism on the card:** men had a higher threshold for what counts as offensive; once something was seen as
  offensive, women and men were equally likely to apologize (Study 2: men rated the same offenses as less severe).
- **Fix:** the threshold test is a practical step, **not from the study**, and the card says so.
- **Caveat:** small undergraduate diary sample; about gender differences in thresholds. The episode uses only the
  threshold mechanism.

## Post text (draft)
Why do some people say sorry for everything? It's not that they're "too nice". In a diary study, the people who
apologized more also counted more things as offenses — and once something counted, the rate of apologizing was the
same (about 81% for both groups). The difference is the threshold: where "that was rude" begins.
Try the threshold test before you say sorry: did I actually do something wrong, or am I just feeling it? (A
practical step, not tested in the study.)
Source: Schumann & Ross (2010), Psychological Science 21(11), 1649–1655.

## Build notes and checks
- Checked every second against the right-hand UI line (x 930) and the caption band (y 1490); full-res frames for the
  hook, chart, fix and closer.
- **Flaw found and fixed:** Dev slid in from off-screen in all three bumps, so his face crossed the right-hand UI zone
  for ~0.4 s each time. Now he lunges in from x 790 with a 6-frame fade: always inside the safe area.
- Also fixed in review: the docked headline was unreadable on the warm closer (now on a dark card); text overlaps on
  the name-it card; "went wrong" wrapping past x 930; Mika's waving hand touching Dev's face; a silent first second.
- Audio: every voice cue measured in the master (−14.7 to −17.6 dB RMS) about 10 dB above the bed (−25.7 dB).
  Master: two-pass loudnorm (linear) + limiter → −14.5 LUFS, true peak −2.0 dBTP, AAC 48 kHz stereo.

# Short S03: "Why you forget why you walked into the room"

**Format:** POV + kinetic type with Mika as the face (see CLAUDE.md). 9:16, ~40 s, female narrator (Kokoro `af_heart`).
**Story:** problem → why (fact) → trap → fix (sourced) → caveat → payoff. **Composition:** `S03-Doorway` (40.4 s).
**Acting: in-house only.** Every character is the code rig animated in code (`src/kinetic/RigActor.tsx`); no
generated clips. **No numbers on screen** (owner, Dec 1): the 12% → 19% figure could not be verified.
Owner asked for this topic on Dec 1, 2026, with the caveat on screen (it was dropped on Nov 26 because the evidence is
mixed; the caveat line is what makes it honest).

## Hook headline (on screen from frame 0)
WHY YOU FORGET / WHY YOU WALKED / **INTO THE ROOM**

## Narration (Kokoro `af_heart`, speed 1.05)
| ID | Scene | Line |
|---|---|---|
| N1 | Hook | "You walk into the kitchen… and forget why. Sound familiar?" |
| N2 | Problem | "You knew it a second ago. Then you walked through a door." |
| N3 | Why + cutaway | "In lab studies, people forgot more right after walking through a doorway than after walking the same distance inside one room." |
| N4 | Why (explained) | "Researchers think a doorway starts a new scene, so your brain files the last one away." |
| N5 | Trap | "And here's the trap. Walking back doesn't bring it back." |
| N6 | Fix | "The fix? Say it out loud as you walk. Scissors. Scissors." |
| N7 | Evidence | "Words you say out loud stick better than words you only read silently." |
| N8 | Caveat (2 cuts) | "One catch: a 2021 replication didn't always find the doorway effect. So it's a lab finding, not a law." |
| N9 | Payoff | "But saying it out loud costs nothing. Scissors!" |

## On screen (as built, 11 cuts)
| Scene | Visual |
|---|---|
| Hook | Rig Mika, full figure: looks up at a thought bubble (scissors), hand to chin, gasps as it turns to "?", shrugs |
| Problem | YOU KNEW IT. THEN: A DOOR. · POV walk through a lit doorway; the thought bubble is left behind |
| Why | THE DOORWAY EFFECT · spoken line · source Radvansky & Copeland 2006 · cutaway: same walk, one room vs through a door, "Forgot more: through a door" (illustration, no numbers) |
| Why (explained) | NEW ROOM, NEW SCENE · the scissors card slides into a file drawer · rig Dev badge thinks, then nods |
| Trap | WALK BACK? STILL GONE. · arrow back through the door, "?" stays · rig Aaji badge shakes her head |
| Fix | SAY IT OUT LOUD · bubble "Scissors. Scissors." with sound waves · rig Mika badge lip-syncs it |
| Evidence | Two bars: "read silently" vs "said out loud" (taller), no numbers · PRODUCTION EFFECT · source |
| Caveat | NOT EVERY TIME · source McFadyen et al. 2021 · then A LAB FINDING, NOT A LAW. |
| Payoff | SAY IT AS YOU GO. · rig Mika waves and says "Scissors!" |

## Fact checks (Dec 1, 2026): status
- **Doorway effect, direction (shift > no shift errors):** Radvansky & Copeland (2006), *Memory & Cognition* 34(5),
  1150–1156, virtual environment; more errors after a room shift than after the same walk within a room. Direction
  confirmed via secondary summaries; **exact means not yet read from the paper.**
- **"12% → 19%":** **UNCONFIRMED, dropped** (owner, Dec 1). Web searches found no source giving these figures; the
  papers could not be downloaded from this session. The film says only "people forgot more" and shows no numbers.
- **Trap (walking back doesn't restore it):** Radvansky, Krawietz & Tamplin (2011), *QJEP* 64(8): returning to the
  original room did not improve memory over the new room (as summarised by BPS Research Digest). Primary text not
  yet read.
- **Caveat:** McFadyen, Nolan, Pinocy, Buteri & Baumann (2021), *BMC Psychology* 9:41, four experiments (VR, video,
  real-life): "no significant effect of doorways on forgetting" overall; an effect appeared only under extra working-
  memory load (Exp. 2). Hence "lab finding, not a law".
- **Fix (production effect):** MacLeod et al. (2010), *JEP:LMC* 36, 671–685, plus meta-analyses (Fawcett 2013; Bodner,
  Taikh & Fawcett 2014). The card claims only "said out loud > read silently"; saying it aloud has not been tested
  against doorways specifically.

## Build notes (Dec 1, 2026)
- Composition `S03-Doorway` (`src/shorts/S03Doorway.tsx`), 1212 frames (40.4 s), 11 cuts (every ~2–5 s).
- **In-house acting:** `src/kinetic/RigActor.tsx` (`RigFigure`, `RigBadge`): keyframed poses that ease between arm
  positions, expression switches, offset blinks, breathing, nod / head-shake / tilt / bounce / wave gestures and
  lip-sync from the narration envelope. First Short with no generated clips (route 1 of `library/CLIPS.md`).
- Checked every second against the right-hand UI line (x 930) and the caption band (y 1490).
- Master: two-pass loudnorm (linear) → −14.2 LUFS, true peak −2.4 dBTP. Music bed `public/music/s03-bed.wav`.

## Post text (draft)
Ever walk into a room and forget why? In lab studies, people forgot more right after walking through a doorway than
after walking the same distance in one room (Radvansky & Copeland, 2006), and going back to the first room didn't
help (Radvansky, Krawietz & Tamplin, 2011). It's a lab finding, not a law: a 2021 replication didn't always find it
(McFadyen et al., BMC Psychology). The easy fix: say it out loud as you walk. Words said aloud are remembered better
than words read silently (the production effect, MacLeod et al., 2010).

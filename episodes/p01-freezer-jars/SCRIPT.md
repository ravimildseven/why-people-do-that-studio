# P01: "The Half-Jar Lady" (parable series, test)

**Series:** "Stubborn-hero physics parable" (second format, a test next to the kinetic Shorts). Structure built to
the dissect blueprint of a reference Short (structure only; nothing of its look, characters, world or music).
**Behaviour:** why people leave space at the top of jars before freezing. **Principle (never named in the film):**
water expands as it freezes. **Length:** ~65 s, 9:16, 30 fps, narration-led (~220 words), 1–2-word captions.
**Cast:** Aaji (stubborn hero), Mika (boss), Dev (rival). **Composition:** `P01-HalfJar`.

## Narration (Kokoro `af_heart`, one narrator; she also voices the shouted line)
| ID | Beat | Line |
|---|---|---|
| N01 | Hook | "She left two centimetres empty at the top of every single jar." |
| N02 | Stakes | "You see, two kitchens are racing to freeze a whole village's mango harvest before the heatwave rots it." |
| N03 | Stakes | "And whoever fits the most into the cold store gets the festival order." |
| N04 | Conflict | "Aaji is the oldest cook on the street." |
| N05 | Conflict | "And when Mika sees an empty gap in every jar, her face goes red." |
| N06 | Conflict | "You're wasting my freezer!" |
| N07 | Conflict | "But Aaji won't fill a single one." |
| N08 | Rival wins | "Dev's kitchen fills their jars right to the brim, perfectly full, and fits ten more on every shelf." |
| N09 | Rival wins | "Their shelves look packed and proud, while Aaji's jars look half empty." |
| N10 | Rival wins | "The whole street starts calling her the half-jar lady," |
| N11 | Rival wins | "and every order goes to Dev." |
| N12 | Turn | "Then the cold store drops below zero, and something weird happens." |
| N13 | Turn | "Aaji's gaps start shrinking." |
| N14 | Turn (signature macro) | "At ten o'clock, you can fit a finger in them." |
| N15 | Turn (signature macro) | "By midnight, barely a coin." |
| N16 | Vindication | "And Mika is thrilled." |
| N17 | Vindication | "See? Even your jars know you were wrong." |
| N18 | Payoff | "Meanwhile, in Dev's perfect jars," |
| N19 | Payoff | "the mango has started creaking in the cold, pushing against the lids like it wants to get out." |
| N20 | Payoff | "At the coldest hour of the night," |
| N21 | Payoff | "the ice finally runs out of room." |
| N22 | Payoff | "Lid against ice, and one by one, Dev's perfect jars crack wide open, right as the festival buyer opens the door." |

Hard stop after N22. No call to action in the film; it goes in the post text.

## Signature move (adapted)
One locked-off macro of Aaji's jar inside the cold store: the pulp shown in false colour (warm orange → icy
white-blue) as it freezes from the outside in, the frozen part visibly swelling up into the empty headspace while a
wall clock / freezer display ticks from 10:00 to 12:00 and −2 °C to −18 °C. The gap closes from ~2 cm to a sliver.

## Fact check (Nov 29, 2026) — for the post description, since the film never names the principle
- **Water expands when it freezes:** ice is about 9% less dense than liquid water, so the same mass takes ~9% more
  room (USGS Water Science School, "Water density").
- **Why people leave headspace:** food expands during freezing; jars filled too full can break. Food-preservation
  guidance says to leave headspace (e.g. ½–1 inch in jars) when freezing (National Center for Home Food
  Preservation, "Containers for freezing"; Penn State Extension, "Why allow headspace…"; Clemson HGIC).
- "Two centimetres" ≈ ¾ inch: within that guidance. The film's story world, kitchens and contest are invented.

## Post text (draft)
Why do people leave space at the top of jars before freezing? Water expands by about 9% when it turns to ice
(USGS). Fill a jar to the brim and the ice has nowhere to go but the glass. Leave ½–1 inch (about 2 cm) of
headspace (National Center for Home Food Preservation).

## Build notes (Nov 29, 2026)
- Composition `P01-HalfJar` (`src/parable/P01HalfJar.tsx`): 28 shots, one per phrase, camera always moving except the
  locked signature macro; 1–2-word captions at y 68.5%. Sets in `src/parable/Sets.tsx`, jar in `src/parable/Jar.tsx`.
- Built in our 2D code style (no Blender in the cloud). Reference cuts matched at f114, f335, f827.
- **dissect check vs the reference: 89/100** (cuts 0.99, motion 0.79, pace 0.95, loudness 1.00, format 1.00,
  brightness curve 0.64: our "rival wins" stretch is brighter than the reference's).
- Master: two-pass loudnorm (linear) → −14.2 LUFS, true peak −2.1 dBTP.
- **Fix (Nov 30, owner review):** Dev was half out of frame (face in the Shorts right-hand UI) for the whole
  "rival wins" beat (~22–26 s). Reframed: Dev and the jar moved together, camera pulled back. A full-film check at
  1 fps against the x = 930 UI line also caught Aaji crossing it in the hook and at "won't fill a single one";
  both reframed. The Dev shot keeps a strong pan-and-push (zoom 1.0 → 1.35) so motion stays high. dissect
  check after the fix: 86/100. Rule for future parables: check every second against the right-hand UI line
  before shipping.
- **v3 (Nov 30): two hint lines** so a first-time viewer knows why the jars crack (narration, shots, camera and
  audio unchanged). "Why leave the gap?" during N01 (0.7–3.6 s) and "Ice needs 9% more room" during the locked macro,
  N14–N15 (41.8–45.5 s). `HintLine` in `src/parable/Caption.tsx`: Baloo 800, 58 px, white with an ink outline, top 290
  (under the chips, above the action), kept left of x 930, fades in and out with its beat. The 9% figure is the USGS
  fact above. Master unchanged: −14.2 LUFS, −2.1 dBTP. Checked frames at 3 s, 24 s (Dev fully in frame) and 44 s.

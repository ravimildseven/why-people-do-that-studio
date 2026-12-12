# P04: "The White Roof" (parable #4, first with 3D sets)

**Working title:** "She Painted a Roof Nobody Can See. Then the Heatwave Hit."
**Why:** the owner approved 3D for P04 after the GeniusPlot comparison (Dec 12): a 3D world with the 2D rig, one
demonstration (ice cubes), numbers drawn onto objects, a cross-section, and a colour arc. Topic chosen by us: a real
everyday behaviour (whitewashing a flat roof before summer) with a strong, well-sourced physical mechanism.
**Target:** to confirm with the owner (not scheduled by us).
**Composition:** `P04-WhiteRoof` (`src/parable/P04WhiteRoof.tsx`; 3D street in `src/three/Street.tsx`; 3D helpers in
`src/three/kit.tsx`), 9:16, 30 fps.
**Cast:** Aaji (stubborn hero), Dev (next-door neighbour with the new dark roof), two neighbours who laugh.
**Voices:** narrator Kokoro `af_heart` (1.05); Dev Kokoro `am_michael` (his fixed voice).

## Narration
| ID | Beat | Line |
|---|---|---|
| N01 | Hook | "Every March, Aaji paints her roof white. A roof nobody on the street can even see." |
| N02 | Stakes | "Same street. Same houses. Same blazing sun." |
| N03 | Rival | "And next door, Dev has just put a brand-new dark roof on his house." |
| N04 | Conflict (Dev) | "Aaji, nobody looks at roofs! Who are you painting it for?" |
| N05 | Conflict | "The whole street laughs." |
| N06 | Conflict | "Aaji just keeps painting." |
| N07 | Turn | "Then the heatwave arrives." |
| N08 | Same light | "Both roofs get exactly the same sunshine." |
| N09 | Demonstration | "Put an ice cube on each, and watch." |
| N10 | Mechanism | "The dark roof soaks up most of the sunlight and turns it into heat." |
| N11 | Mechanism | "The white roof bounces most of it straight back to the sky." |
| N12 | Number | "A dark roof in summer sun can pass sixty-six degrees." |
| N13 | Number | "A white one can stay more than twenty-eight degrees cooler." |
| N14 | Cross-section | "And that heat doesn't stay on the roof." |
| N15 | Cross-section | "It soaks down, through the ceiling, into the room below." |
| N16 | Consequence | "Dev lies awake, melting under his fan." |
| N17 | Number | "Next door, Aaji's rooms stay a few degrees cooler." |
| N18 | Consequence | "And she sleeps like a baby." |
| N19 | Payoff | "Next morning, there's a knock on her door." |
| N20 | Payoff (Dev) | "Aaji... any white paint left?" |
| N21 | Closer | "By June, half the street has white roofs." |
| N22 | Sign-off | "Aaji doesn't say a word. Stubborn, and right. Again." |

## On screen
- Frame 0–29: static thumbnail hold. Title "Why paint a roof nobody sees?" until N02.
- Hint line during N10–N11: "Dark soaks it up. White bounces it back."
- Numbers pinned to the roofs in 3D (not floating cards): "66 °C+" on Dev's roof (N12), "28 °C+ cooler" on Aaji's
  roof (N13), each with a small source line. "1–3 °C cooler inside" pinned to Aaji's bedroom in the cross-section (N17).
- No other text. Captions 1–2 words.

## Fact check (Dec 12, 2026)
| Claim on screen / in narration | Source | Verdict |
|---|---|---|
| A dark roof in summer sun can reach 66 °C (150 °F) or more | US DOE Energy Saver, "Cool Roofs" (energy.gov/energysaver/cool-roofs): conventional roofs can reach 150 °F or more on a sunny summer afternoon. NIH ORF technical bulletin repeats it. EPA's cool-roofs compendium gives 150–185 °F (66–85 °C) | Supported. We say "can pass 66 degrees". |
| A white (reflective) roof can stay more than 28 °C (50 °F) cooler | US DOE Energy Saver, same page: a reflective roof can stay more than 50 °F cooler under the same conditions. Berkeley Lab Heat Island Group: a clean white roof reflecting 80% of sunlight stays about 31 °C (55 °F) cooler than a grey roof reflecting 20% | Supported. "More than 28 degrees" = DOE's "more than 50 °F". |
| Dark soaks up most sunlight; white bounces most back | Berkeley Lab (coolroofs.lbl.gov): white roof reflects ~80%, grey ~20% (so absorbs ~80%) | Supported ("most"). |
| The heat soaks down into the room below | US DOE: cool roofs reduce heat flow from the roof into the occupied space; EPA: less solar heat gain into the building | Supported (qualitative). |
| Rooms a few degrees cooler: 1–3 °C | US EPA, "Using Cool Roofs to Reduce Heat Islands" (epa.gov/heatislands): in non-air-conditioned homes, cool roofs can lower maximum indoor temperatures by 1.2–3.3 °C (2.2–5.9 °F) | Supported. Shown as "1–3 °C", narration says "a few degrees". |
| Ice cubes melt faster on the dark roof | Illustration of the same absorption physics (Berkeley Lab reflectance figures); no number attached | Illustration, no claim card. |

Not used: any outdoor air-temperature number for the heatwave (would be invented), "her house was 20 degrees cooler"
(indoor effect is 1–3 °C, not the roof-surface number), any claim about limewash specifically.
Caveat for the post: in cold climates a white roof can cost a little extra heating in winter (EPA, DOE).

## Post text (draft)
She painted a roof nobody can see. 🏠☀️ Then the heatwave hit.

A dark roof soaks up most of the sunlight and can pass 66 °C (150 °F) on a summer afternoon. A white roof bounces most of
it back and can stay more than 28 °C (50 °F) cooler (US Department of Energy). In homes without air conditioning, that
kept peak indoor temperatures about 1–3 °C lower (US EPA). Cold climate? A white roof can add a little winter heating.

Sources: energy.gov/energysaver/cool-roofs · epa.gov/heatislands/using-cool-roofs-reduce-heat-islands ·
coolroofs.lbl.gov

## Build notes (Dec 12, 2026)
- 24 shots, every one in the 3D street (`src/three/Street.tsx`, helpers in `src/three/kit.tsx`): flat-roofed two-storey
  houses with parapets, stair rooms, black water tanks, sunshades, clothesline, tulsi planter, neem tree, an opposite
  row and a back row, far blocks in fog. Toon shading + ink outlines whose thickness follows camera distance (~5 px).
- Cast stays the 2D rig, projected into each shot (feet point → screen, height from a 1.9 m segment). Parapets in front
  of a character are tagged FRONT and drawn in a second 3D layer over the rig.
- Light arc: March day → heatwave (pale sky, warm grade, heat shimmer) → night (cross-section bedrooms, lamp-lit) →
  morning → dusk closer.
- Demonstration: split screen (white roof on top, dark roof below), each with its own camera (`Cam.shiftY` slides the
  picture into its half). The dark-roof cube melts to a puddle while the white-roof one barely changes.
- Numbers pinned to objects by projecting 3D points (`Pin`): 66 °C+ on Dev's roof, 28 °C+ on Aaji's, 1–3 °C in her bedroom.
- Cross-section: the top floors of both houses open (front wall removed, darker cut slab), orange heat arrows come down
  through Dev's ceiling, one faint arrow in Aaji's; ceiling fans spin; the sleepers lie on their beds (rig rotated −86°).
- Closer: crane up over the street while the other roofs flip to white one by one (pops).
- Fixes from the check frames: camera inside a house (street shot), sun out of frame, tiny thumbnail cast, Dev past the
  x 930 line (thumbnail, N04), ice cubes lost at the frame edges (→ split screen), sleepers cut off and beds facing the
  camera, electric wire across every roof shot, neem tree blocking the bedroom, paint direction (now from Dev's side so
  the thumbnail shows white next to dark).
- Render: `--gl=swangle --concurrency=1 --timeout=180000`. Check stills in one bundle: `node tools/stills.mjs <comp> <scale> <outdir> <frames…>`.
- No music (Trapezist file still not in the repo).

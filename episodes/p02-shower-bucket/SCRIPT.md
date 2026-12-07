# P02: "The Shower Bucket" (parable test #2)

**Working title:** "She Keeps a Bucket in the Shower. The Water Proved Her Right."
**Why:** tests whether P01's *format* (stubborn hero proven right by one everyday fact) is what worked, not its topic.
**Target:** Fri Dec 11, 2026, 8:00 PM CT (to confirm at scheduling; not scheduled by us).
**Composition:** `P02-ShowerBucket` (`src/parable/P02ShowerBucket.tsx`, sets in `src/parable/Bath.tsx`), 1958 frames = 65.3 s,
9:16, 30 fps. **Cast:** Aaji (stubborn hero), Mika (pays the bill, straight man), Dev (rival who scoffs).
**Voices:** narrator Kokoro `af_heart` (1.05); Dev's one line Kokoro `am_michael` (his fixed voice).

## Narration
| ID | Beat | Line |
|---|---|---|
| N01 | Hook | "Every morning, Aaji puts a bucket in the shower before she turns it on." |
| N02 | Hook | "Not beside it. Right under it." |
| N03 | Stakes | "In this flat, Mika pays the water bill, and her rule is simple: not one drop wasted." |
| N04 | Conflict | "So when Dev trips over the bucket, he laughs." |
| N05 | Conflict (Dev) | "Aaji, who keeps a bucket in a shower?" |
| N06 | Conflict | "Aaji says nothing. She just puts it back." |
| N07 | Rival's way | "Dev showers his way. Turn it on, walk off, scroll his phone, and come back when it's hot." |
| N08 | Rival's way | "No bucket. No clutter. Even Mika likes the clear floor better." |
| N09 | Rival's way | "And Aaji's bucket becomes the joke of the flat." |
| N10 | Turn | "Then one morning, Mika hears Dev's shower running, and running, with nobody in it." |
| N11 | The wait (signature) | "Every hot shower starts cold." |
| N12 | The wait (signature) | "And while you wait, that cold water runs straight down the drain." |
| N13 | Reveal | "A standard shower pours about nine litres a minute." |
| N14 | Reveal | "Wait one minute, and a full bucket is gone." |
| N15 | Reveal | "Three people, every day. That's thousands of litres a year." |
| N16 | Fix, shown | "But not in Aaji's shower." |
| N17 | Fix, shown | "Her bucket catches the whole wait, and it goes to the plants, the mop, and the flush." |
| N18 | Fix, shown | "Never for drinking. Just never down the drain." |
| N19 | Payoff | "The next morning, there's a second bucket in the shower." |
| N20 | Payoff | "It's Dev's." |
| N21 | Warm closer | "Aaji doesn't say a word. She was right. Again." |

Hard stop after N21. No call to action in the film.

## On screen
- **0–1 s: static thumbnail hold.** Showerhead pouring into Aaji's red bucket, Aaji's knowing look, "Why the bucket?"
  (stays up through N01). This frame is the thumbnail: `out/p02/P02-thumbnail.png`, cover `out/p02/P02-cover.jpg`.
- First visual change at 1.0 s (cut to the wide bathroom; the bucket slides in at ~1.3 s).
- **Signature (locked, no camera move), N11–N12:** a cutaway of the building: solar heater on the roof, one long pipe
  down to the shower. The pipe is full of cold water (blue); the hot front (orange) creeps down while the cold water
  pours out of the showerhead and down the drain pipe. Chip COLD → HOT. Hint line "The wait goes down the drain".
- **Cards (facts only on cards):** "9 litres / every minute: a standard showerhead, one full bucket" (N13); a stopwatch
  0:00 → 1:00 while a bucket-shaped glass fills and drains (N14); "≈ 5,000 litres a year" over a wall of ~550 buckets,
  with the maths printed under it (N15); "PLANTS · MOP · FLUSH / NOT FOR DRINKING" with ticks and a crossed glass (N18).
- **The fix is shown:** the bucket fills during the wait until the steam arrives; then it waters the plants, wets the mop
  and flushes the toilet.

## Fact check (Dec 7, 2026)
**Verified (two or more official sources, via search results; the pages themselves are blocked by this environment's
network, so wording was read from search snippets):**
- **~9 litres a minute for a standard showerhead, "one full bucket per minute":** NSW Government, Water
  (DCCEEW), "Saving water in the bathroom" ("every minute in the shower with a standard showerhead uses around 9 litres
  of water"); NSW Government drought advice ("every minute in the shower uses the equivalent of 1 bucket of water");
  Water Corporation WA ("catching 9L for every minute"). 9 L/min is also the Plumbing Code of Australia's maximum
  for new showerheads (NSW Planning Portal, BASIX: 3-star WELS); older heads use more (Central Coast Council: 12–22 L/min), so
  9 L/min is the conservative figure.
- **The bucket is an official recommendation:** Hunter Water ("put a bucket in your shower to catch water while it
  warms up"), CHOICE (save the cold water "for the garden, pot plants, laundry soaking, washing your hands or even
  flushing the toilet"), NSW councils (Central Coast, Narromine).

**Not used: the brief's Jasco Plumbing figures (3–8 L per shower; 20–40 L a day; 7,000–14,000 L a year).**
- No Jasco Plumbing page with these figures could be found by search, and the site can't be opened from this session.
  It is also a plumbing firm's blog, not an official or peer-reviewed source.
- The brief's figures don't agree with each other. 3–8 L × 8 showers a day (four people, twice a day) is 24–64 L, not
  20–40 L. With one shower each a day (the brief's own framing) it is 12–32 L a day, or 4,400–11,700 L a year.
- Other estimates of the yearly total vary widely. A UK Waterwise / Water Research Centre model gives 847–2,124 L per
  household per year (all outlets). Other blogs give far higher figures. Not solid enough to put on screen.
- **What the film says instead:** the rate (9 L a minute, one bucket) is sourced. The yearly figure is **our maths,
  printed on the card**: 3 people × a 30-second wait × 9 L a minute × 365 days = 4,928 L, shown as "≈ 5,000 litres a year",
  with "Your pipes may differ". The narration says only "thousands of litres a year". The 30-second wait is an
  assumption; the real wait depends on how far the heater is from the shower.
- If the owner has the Jasco page and wants "3–8 litres a shower" back, change the N15 card text and re-render. The
  narration doesn't need to change.

**Honest framing kept:** "for plants, mopping, flushing, not drinking" is on screen and in N18; the annual figure states
its assumptions (3 people, every day) on the card.

## Post text (draft)
Why would anyone keep a bucket in the shower? Every hot shower starts cold: the water sitting in the pipes runs down
the drain while you wait for it to warm up. A standard showerhead pours about 9 litres a minute, a full bucket
(NSW Government, Water). Catch it and use it for plants, mopping or flushing (not drinking). Hunter Water and CHOICE
both recommend it. How long your wait is depends on how far your heater is from the shower: time yours.
(In the film: 3 people × a 30-second wait × 9 L/min × 365 days ≈ 5,000 litres a year, our own maths.)

## Build notes (Dec 7, 2026)
- 30 shots, one per phrase (a cut every ~2.2 s); the camera always moves except the locked signature cutaway.
- New: `src/parable/Bath.tsx` (bathroom, hallway, balcony, the pipe cutaway, bucket, falling water, steam, drain
  swirl, mug, mop, toilet, plants, tick/cross). Characters are the in-house rig (`RigFigure`), no generated clips.
- SFX: shower hiss made in code (`public/sfx/shower.wav`, filtered noise) under every shot with running water, plus
  click / clack / bonk / ding / pop from the library.
- **Music: none.** 'The Trapezist' (YouTube Audio Library) is not in the repo and the Audio Library needs a YouTube
  login. Drop the file in `public/music/` and set `MUSIC` in `P02ShowerBucket.tsx` (gain 0.12), then re-render.
  The P01 bed is not reused.
- Checked at 1 fps against x 930 and y 1490, then full-res frames for the hook, signature, both cards, the fix and the
  closer. **Flaw fixed before shipping:** in the thumbnail hold the hook line covered the showerhead, so the water
  fell from nowhere. Reframed so the showerhead, stream and bucket all read under the title.
- Master: two-pass loudnorm (linear) + alimiter → −14.1 LUFS, −2.1 dBTP true peak. File `out/p02/P02-ShowerBucket.mp4`.
- Instagram/Facebook: cover `out/p02/P02-cover.jpg`, playback offset 0 ms (the cover is frame 0).

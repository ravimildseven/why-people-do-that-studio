# Aaji's kitchen corner: set test for P05 (reused frying oil)

**Status: test only, waiting for the owner's verdict.** Nothing here is wired into P05. `src/Root.tsx`, the P05 brief and
the episode build are untouched. The test has its own Remotion entry point (`index.ts` → `Root.tsx` in this folder).

## Route
- **Geometry: Sculta** ([wrong-nebula/sculta](https://github.com/wrong-nebula/sculta), v0.4.7 via
  `npx -y sculta-3d@0.4.7`, run in the cloud container, never installed on the Mac, and not a dependency of this repo).
  `sculta/kitchen.sculta` is about 120 lines of Sculta-Pipe. All geometry is original and built from primitives: boxes,
  lathed profiles (`revolve`), `shell`, `cut`, `bevel`, `tube` and `torus`. No stock or library assets.
  The script evaluates in about 1.4 s and writes `public/kitchen-test/kitchen.glb` (76 named parts).
- **Look, light, camera and cast: our own pipeline** (three.js via `@remotion/three`, same kit as P04). `GlbModel.tsx`
  loads the .glb and restyles every part in the channel look: toon ramp plus ink inverted-hull outlines. It skips the
  outline on glass, sky and grout, and bakes Sculta's per-node transforms first, since Sculta re-uses meshes for
  identical shapes. Aaji and Dev are the locked SVG rigs, placed by projecting a 3D floor point, exactly as in P04.
- Sculta's own `--render` is a grey CAD preview (`sculta/kitchen-preview.png`). Use it for checking geometry only;
  the channel look comes from our renderer.
- Licence: Sculta is GPL-3.0. We use it as a tool and keep the .sculta scripts and .glb outputs. None of its code is
  copied into this repo.

## Files
| File | What |
|---|---|
| `sculta/kitchen.sculta` | the set: room, counter, stove, kadai with oil and ladle, the two jars, shelves, rail, window, props |
| `sculta/props.sculta` | first proof (jars + kadai) |
| `public/kitchen-test/kitchen.glb` | exported set (committed so the build works without Sculta) |
| `GlbModel.tsx` | reusable .glb loader + channel restyle (`hide`, `noOutline`, `outline` props) |
| `KitchenCorner.tsx` | views (`iso`, `front`, `side`, `overview`), transparent mode, cast placement two-shots |
| `render-stills.mjs` | renders all stills into `stills/` (one bundle) |
| `solve-two-shot.mjs` | finds a camera + spots where the jars stay clear between Aaji and Dev inside the safe area |

## Stills (`stills/`, 1080×1920)
- `Kitchen-Iso.png`: three-quarter view; `Kitchen-Front.png`: straight-on; `Kitchen-Side.png`: from the open side, window face-on.
- `Kitchen-Iso-Alpha.png` and `Kitchen-Overview-Alpha.png`: transparent background (RGBA); overview shows the whole diorama.
- `Kitchen-Iso-Cast.png` and `Kitchen-Front-Cast.png`: placement checks with the locked Aaji and Dev rigs. The jars stay
  clear between them, faces stay left of x 930, and feet stay above y 1490.
- `sculta-proof.png`: first proof that Sculta's .glb comes through in our toon + ink look.

## Rebuild
```bash
npx -y sculta-3d@0.4.7 eval --scene --out public/kitchen-test/kitchen.glb \
  --render episodes/p05-reused-oil/kitchen-test/sculta/kitchen-preview.png episodes/p05-reused-oil/kitchen-test/sculta/kitchen.sculta
node episodes/p05-reused-oil/kitchen-test/render-stills.mjs            # all stills, ~3.5 s each (software WebGL)
```

## Effort (Dec 14)
About 12 minutes from cloning Sculta to final stills, by the container clock. That covers learning the language, a
props proof, the loader and restyle, the full set, and two rounds of fixes: grout outlines, oil colour, window sky,
stool position and two-shot framing. Sculta evaluation ≈ 1.4 s; each still ≈ 3.5 s.

## How it would go into P05 (if it wins)
- **Most shots: composite stills.** Render one 3D plate per camera (≈ 3.5 s) and animate everything else in 2D on top:
  the cast, captions, the fact card pinned to the jars, steam, oil shimmer and a slow push-in. A 60 s Short would then
  render as fast as the 2D parables.
- **Hero moments: real camera moves.** For example, a push-in from the two-shot to the jars, or a dolly along the counter.
  These render as 3D frames (≈ 3.5–5 s per frame) in chunks under 2 h with the audio rendered separately, per the P04
  recipe. Three or four moves of about 4 s each come to about 30 min.
- Characters standing *behind* the counter would need the BACK/FRONT layer split from P04. `GlbModel` would need a
  small part filter for that (parts by name to the front layer). Not built yet.
- The same route fits the street and rooftop sets: model in Sculta, keep the P04 look.

## Known nits
- Wall top edges show a slightly dashed ink line (aliasing; we render without MSAA for speed).
- Hanging utensils are simple shapes; the kettle handle is plain.

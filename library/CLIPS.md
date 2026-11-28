# Acting-clip library

AI-animated body acting for the cast, used as "acting shots" between kinetic-type scenes. Every clip starts
from our own rig render (`src/library/ClipFrames.tsx`, composition `ClipFrames`) on the channel's navy
background, so characters stay on-model and the clips drop straight into the layout.

- Files: `public/clips/<id>.mp4`, 1080×1920, 30 fps, 5 s, no audio (fetched with `tools/clips/fetch.sh`).
- Source: SJinn, Seedance 2.5 Flash Frames (720p, upscaled), one Kling 4 Frames comparison. Made Nov 28, 2026.
- Manifest with task ids, prompts and review notes: `library/clips.json`.

| Mika | | Dev | | Aaji | |
|---|---|---|---|---|---|
| M01 yawn + stretch | M07 guilty shrug | D01 smug shrug | | A01 think + nod | |
| M02 dozing over phone | M08 "idea!" | D02 laugh | | A02 warm laugh | |
| M03 "oh no" realisation | M09 tired sigh (first 3–4 s) | D03 wave (hops) | | A03 wave | |
| M04 trying to remember | M10 phone into pocket | D04 think, nod | | A04 tsk-tsk finger wag | |
| M05 wave | M11 talking to camera | | | | |
| M06 laugh | M12 sceptical side-eye | | | | |

**Using a clip in a Short:** `<OffthreadVideo src={staticFile('clips/M03-realise.mp4')} />` in a scene, full
frame or cropped to the upper body; put the kinetic headline on top. Text stays out of the bottom 430 px.
Never add on-screen text from the clip itself (there is none) — all text is composited in code.

## Rotation (keep the channel from looking repetitive)
- Don't reuse a clip within ~3 Shorts, and give every Short its own **hook** clip.
- Use partial beats (one clip has several), different framing (full figure, badge, tight face crop) and the free
  rig expressions for quick reactions; save clips for real body acting.
- Never mirror a clip: Mika's pencil, fringe and earrings are one-sided.
- Record every use in `library/clips.json` → `used_in`. Unused so far: M01, M10, M12, all of Dev and Aaji.
- New topic-specific actions: generate more clips the same way (start frame from `ClipFrames`), ~1,100–1,650 SJinn
  credits each.

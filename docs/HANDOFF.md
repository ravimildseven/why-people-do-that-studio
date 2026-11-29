# Handoff: history and decisions (Nov 24–29, 2026)

Everything a new session needs that isn't obvious from the code. The rules themselves live in `CLAUDE.md`;
this file explains **why** and lists what lived outside the repo.

## Where this came from
- Built in one long Claude Code cloud session, **`session_01Xp5WtYTpfNuZKpAphDKoQy`** ("README walkthrough",
  started from the HasthiPeel repo). Its full transcript can be read with the `list_events` tool and that id.
- The owner (Ravikiran) also runs **HasthiPeel** (kids' channel, separate repo `ravimildseven/hasthipeel-studio`).
  Nothing from this channel belongs there and vice versa.
- Starting material: a "WPD 3D curated pack" (3D night-street walk proof with an older character "B", rulebook,
  camera plan). It was **set aside**: the owner chose a new cast and later a new format. Not in this repo.

## Decisions, in order (owner's words in quotes where it matters)
1. **New cast (Nov 24):** Mika (lead), then Dev and Aaji, one shared rig. Approved: "Looks good."
2. **Channel data the owner shared:** older Muse-made Shorts with human-looking characters and a **big headline
   card** got 200–284 views; newer round-head Shorts 29–42 (recency may explain part of it).
3. **TTS:** the owner wanted voices like Muse; vidIQ had no credits, so **Kokoro (free, Apache-2.0)**. Narrator and
   Mika = `af_heart`. Owner picked a **female** narrator.
4. **dissect** (third-party plugin, `0xpratzyy/dissect`, MIT): used on a reference Short by another creator
   ("Sleeping glitch", rico animations) for **structure only**. Findings → the pacing rule in CLAUDE.md.
   YouTube/TikTok links can't be downloaded from the cloud; the owner uploads files instead.
5. **S01 v1–v3 (puppet plays) rejected:** "not good enough"; a phone close-up thumb "looked odd"; asked for a
   better hook and **problem → why → fix** stories. → the story rule.
6. **New format approved (Nov 26):** "POV + kinetic type" with Mika as the face (owner worried about dropping
   characters; the blend kept her). → S01 v4, S02.
7. **Doorway effect dropped** as a topic: evidence contested (no fix; failed replication).
8. **SJinn credits (Nov 28):** expiring the same day; spent on **21 acting clips** (12 Mika, 4 Dev, 4 Aaji, +1
   Kling comparison). Seedance 2.5 Flash Frames ≈ 1,138 credits/clip, Kling 4 ≈ 1,650. SJinn balance after: 141,
   plan expired. One clip was refused (auto-audio copyright flag), refunded and redone.
9. **Clips in S01/S02 (Nov 28):** the owner **scheduled S01 v4 and S02 on YouTube** and is replacing those uploads
   with the clip versions rendered from `S01v4-Kinetic` and `S02-Names`.
10. **Future clips in-house first (Nov 28):** code rig → open-source Wan 2.2 on a GPU → paid credits last.
    Avoid repetition: rotation rule + `used_in` in `library/clips.json`.

## Not in the repo (and how to get it back)
| Thing | Where it was | How to get it again |
|---|---|---|
| Kokoro model + Python venv | old session scratchpad (symlinked from `tools/tts/`) | `npm run tts:setup` (~350 MB from GitHub releases) |
| Final MP4s sent to the owner | old scratchpad | re-render: `npm run render -- <Composition> out/x.mp4 --crf=18`, then the loudnorm step in README |
| Mika voice samples (af_heart / af_bella / bf_emma / hf_alpha) | old scratchpad | `tools/tts/say.py` with each voice |
| dissect reports (S01, reference Short) | old scratchpad | re-run dissect on the files (owner has the reference video) |
| Reference Short video (another creator) | old scratchpad | owner's upload; never commit or re-use it |
| SJinn raw clips + start frames | `out/clips/` (not committed) | processed clips are in `public/clips/`; start frames: render `ClipFrames` |

## Environment notes
- Cloud environment is named **hasthipeel-studio** and serves both repos; `edit.comfyonline.app` (SJinn's file host)
  was added to its allowed hosts on Nov 28. Hugging Face is blocked (no Whisper transcripts from dissect).
- vidIQ connector: 1 credit until it renewed on Dec 4 (150/month). Ask before spending credits (CLAUDE.md).

## Open items (as of Nov 29)
- Owner: review the clip versions of S01/S02 and swap the scheduled uploads; listen for TTS pronunciation.
- **Dec 1:** propose 3–4 new topics with solid evidence (problem → why → fix), owner picks, build it.
- Owner to say what computer they have (decides whether Wan 2.2 can run locally).
- Code: first in-house clip (rebuild M01 yawn-stretch in the rig and compare), music bed upgrade, more sets.

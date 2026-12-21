# Aaji's fixed voice (first spoken in P06): Kokoro bf_emma at speed 1.03, then pitched down to 0.93 (slower + lower = older).
# usage: python tools/tts/aaji.py <outdir> <id=text> ...   (same output as say.py: wavs + lines.json)
import json, os, subprocess, sys
import numpy as np, soundfile as sf
out, args = sys.argv[1], sys.argv[2:]
here = os.path.dirname(os.path.abspath(__file__))
subprocess.run([sys.executable, os.path.join(here, 'say.py'), out, 'bf_emma', '1.03', *args], check=True, stdout=subprocess.DEVNULL)
meta = {}
for a in args:
    i = a.split('=', 1)[0]
    p = os.path.join(out, i + '.wav')
    x, sr = sf.read(p)
    y = np.interp(np.arange(0, len(x) - 1, 0.93), np.arange(len(x)), x)
    sf.write(p, y, sr)
    win = sr // 30
    n = int(np.ceil(len(y) / win))
    r = np.array([np.sqrt(np.mean(y[k * win:(k + 1) * win] ** 2) + 1e-12) for k in range(n)])
    meta[i] = {'seconds': round(len(y) / sr, 3), 'frames': n, 'mouth': [round(float(v), 3) for v in np.clip((r / r.max() - 0.12) / 0.6, 0, 1)]}
    print(i, meta[i]['seconds'], 's')
json.dump(meta, open(os.path.join(out, 'lines.json'), 'w'))

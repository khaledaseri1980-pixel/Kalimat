"""Add a listening text to index.html (optional) and generate its audio with Kokoro (expressive American voice).
usage: python3 gen_kokoro.py <text-id> [module-with-build()]"""
import json, os, sys, subprocess, importlib
import random
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = '/tmp/claude-0/s/483952117367/kk/'; ROOT = '/home/user/Kalimat/'
tid = sys.argv[1]
p = ROOT + 'index.html'; s = open(p).read()
i = s.index('const LSN=[\n') + len('const LSN=[\n'); j = s.index('\n];', i)
texts = json.loads('[' + s[i:j] + ']')
if len(sys.argv) > 2:
    sys.path.insert(0, '/tmp/claude-0/s/483952117367/scratchpad')
    t = importlib.import_module(sys.argv[2]).build()
    texts = [x for x in texts if x['id'] != t['id']] + [t]
t = next(x for x in texts if x['id'] == tid)
k = Kokoro(K + 'kokoro-v1.0.onnx', K + 'voices-v1.0.bin')
# the user asked for one of these expressive voices, picked at random for each new text
VOICES = ['af_heart', 'af_bella', 'af_nicole', 'af_sarah', 'af_kore', 'af_aoede', 'am_michael', 'am_fenrir', 'am_puck']
voice = t.get('voice') or random.choice(VOICES)
GAP, PARA = 0.4, 0.9
parts = []; at = []; pos = 0.0; sr = 24000
d = K + 'w_' + tid + '/'; os.makedirs(d, exist_ok=True)
for n, x in enumerate(t['s']):
    f = d + '%03d.wav' % n
    if not os.path.exists(f):
        a, sr = k.create(x[0], voice=voice, speed=1.0, lang='en-us'); sf.write(f, a, sr)
    a, sr = sf.read(f, dtype='float32')
    if n > 0:
        g = PARA if (len(x) > 2 and x[2]) else GAP
        parts.append(np.zeros(int(g * sr), dtype='float32')); pos += g
    at.append(round(pos, 2)); parts.append(a); pos += len(a) / sr
wav = K + tid + '.wav'; sf.write(wav, np.concatenate(parts), sr)
os.makedirs(ROOT + 'audio', exist_ok=True); mp3 = ROOT + 'audio/' + tid + '.mp3'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-ac', '1', '-ar', '24000', '-b:a', '40k', mp3], check=True)
t.update(voice=voice, audio='audio/' + tid + '.mp3', at=at, dur=round(pos, 2))
s = s[:i] + ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in texts) + s[j:]
open(p, 'w').write(s)
print(tid, voice, len(at), 'sentences', round(pos / 60, 1), 'min', os.path.getsize(mp3) // 1024, 'KB')

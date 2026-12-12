"""Use a recorded narration and time the words to it.  python use_voice.py <videos>/<slug> <recording.mp3>"""
import json, re, subprocess, sys
from pathlib import Path

KIT = Path(__file__).resolve().parent.parent.parent / 'maven-3d-v2' / 'scripts'
if len(sys.argv) != 3: sys.exit(__doc__)
P, src = Path(sys.argv[1]).resolve(), Path(sys.argv[2])
if not src.is_file(): sys.exit(f'recording not found: {src}')
(P / 'vo').mkdir(exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(src), '-ac', '1', '-ar', '48000', str(P / 'vo' / 'raw.wav')], check=True)
subprocess.run([sys.executable, '-P', str(KIT / 'voice.py'), str(P)], check=True, stdout=subprocess.DEVNULL)

# whisper's word times can be off by a second, so snap each phrase start to a real pause in the audio
log = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(P / 'vo/voice.wav'), '-af', 'silencedetect=noise=-35dB:d=0.12', '-f', 'null', '-'],
                     capture_output=True, text=True).stderr
starts = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]
ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
J = json.loads((P / 'web/timing.json').read_text(encoding='utf-8')); W = J['words']
heads = [i for i in range(len(W)) if i == 0 or re.search(r'[.,?!]["\']?$', W[i - 1][0])]
anchor = {}
for e in ends:
    i = min(heads, key=lambda h: abs(W[h][1] - e))
    if abs(W[i][1] - e) <= .6 and (i not in anchor or abs(W[i][1] - e) < abs(W[i][1] - anchor[i])):
        anchor[i] = e
keys = sorted(anchor)
for n, i in enumerate(keys):
    j = keys[n + 1] if n + 1 < len(keys) else len(W)
    a = anchor[i]; stop = anchor[j] if j < len(W) else J['dur']
    b = max([s for s in starts if a < s <= stop + .01] or [stop])
    size = [len(re.sub(r'[^\w]', '', w[0])) + 2 for w in W[i:j]]; t = a
    for k, s in zip(range(i, j), size):
        d = (b - a) * s / sum(size); W[k][1], W[k][2] = round(t, 3), round(t + d, 3); t += d
if any(W[k][1] > W[k + 1][1] for k in range(len(W) - 1)): sys.exit('word times came out of order; check that script.txt matches the recording')
(P / 'web/timing.json').write_text(json.dumps(J, ensure_ascii=False), encoding='utf-8')
print('\n'.join(f'{w[1]:6.2f}  {w[0]}' for w in W))
print(f'{len(W)} words, {J["dur"]:.1f} s; {len(keys)} of {len(heads)} phrases anchored to pauses')

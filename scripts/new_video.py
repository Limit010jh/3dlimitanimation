"""Start a video project in the house style.  python new_video.py <videos>/<slug>"""
import json, shutil, subprocess, sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
KIT = SKILL.parent / 'maven-3d-v2' / 'scripts'
if len(sys.argv) != 2: sys.exit(__doc__)
proj = Path(sys.argv[1]).resolve()
subprocess.run([sys.executable, '-P', str(KIT / 'new.py'), str(proj)], check=True, stdout=subprocess.DEVNULL)

cfg = json.loads((proj / 'config.json').read_text(encoding='utf-8'))
cfg.update(name=proj.name, lang='en', engine='file', maxGap=.85, lead=.15, fps=120, lufs=-14, true_peak=-1.8, keepCaps=['Mom', 'Dad'], whisper_prompt='')
for f in (proj / 'config.json', proj / 'web' / 'config.json'):
    f.write_text(json.dumps(cfg, indent=1, ensure_ascii=False), encoding='utf-8')
(proj / 'sfx').mkdir(exist_ok=True); (proj / 'vo').mkdir(exist_ok=True)
shutil.copy(SKILL / 'assets' / 'town.js', proj / 'web' / 'town.js')
shutil.copy(SKILL / 'assets' / 'story-starter.js', proj / 'web' / 'story.js')
cues = {'duck_db': -16, 'cues': []}
song = SKILL / 'assets' / 'bg-music.mp3'          # optional: your own background track
if song.is_file():
    shutil.copy(song, proj / 'sfx' / 'bg-music.mp3')
    cues['music'] = {'file': 'sfx/bg-music.mp3', 'lufs': -30, 'duck_db': -9, 'fade_out': 1.5}
(proj / 'cues.json').write_text(json.dumps(cues, indent=1), encoding='utf-8')
(proj / 'script.txt').write_text('# Narration goes below, exactly as recorded. Lines starting with # are notes.\n', encoding='utf-8')
print(f'new project: {proj}')

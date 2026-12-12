"""cover.jpg from a caption-free still with a short title.  python cover.py <videos>/<slug> <seconds> "TEXT" [--y 350]"""
import json, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

KIT = Path(__file__).resolve().parent.parent.parent / 'maven-3d-v2' / 'scripts'
if len(sys.argv) < 4: sys.exit(__doc__)
P, t, text = Path(sys.argv[1]).resolve(), float(sys.argv[2]), sys.argv[3]
y = int(sys.argv[sys.argv.index('--y') + 1]) if '--y' in sys.argv else 350

cfg_file = P / 'web/config.json'; old = cfg_file.read_bytes()
try:
    cfg = json.loads(old.decode('utf-8-sig')); cfg['captionsOn'] = False
    cfg_file.write_text(json.dumps(cfg, ensure_ascii=False), encoding='utf-8')
    subprocess.run(['node', str(KIT / 'render.mjs'), str(P), 'stills', f'{t:.2f}'], check=True, stdout=subprocess.DEVNULL)
finally:
    cfg_file.write_bytes(old)

im = Image.open(P / 'check' / f't_{t:.2f}.jpg').convert('RGB'); d = ImageDraw.Draw(im)
fonts = sorted((P / 'web').rglob('*.ttf')) + [Path(r'C:\Windows\Fonts\arialbd.ttf')]
size = 108
while True:
    font = ImageFont.truetype(str(next(f for f in fonts if f.exists() and 'lalezar' not in f.name.lower())), size)
    if d.textlength(text, font=font) <= im.width - 120 or size <= 60: break
    size -= 4
d.text((im.width / 2, y), text, font=font, anchor='mm', fill='#fff59d', stroke_width=12, stroke_fill='#0d0a10')
im.save(P / 'cover.jpg', quality=92)
print(P / 'cover.jpg')

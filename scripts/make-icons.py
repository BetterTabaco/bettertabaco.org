# Makes the emergency app icons (run once; output is committed). Needs Pillow: pip install pillow
from PIL import Image, ImageDraw, ImageFont
OUT = 'src/assets/emergency'
def icon(size, maskable=False, name=None):
    im = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    pad = 0 if maskable else round(size * 0.04)
    d.rounded_rectangle([pad, pad, size - pad - 1, size - pad - 1], radius=0 if maskable else round(size * 0.2), fill=(176, 0, 32))
    safe = 0.62 if maskable else 0.78  # maskable icons keep content inside the central safe zone
    font = ImageFont.load_default(size=round(size * safe * 0.42))
    t = 'SOS'
    l, tp, r, b = d.textbbox((0, 0), t, font=font)
    d.text(((size - (r - l)) / 2 - l, (size - (b - tp)) / 2 - tp - size * 0.06), t, font=font, fill='white')
    sub = ImageFont.load_default(size=round(size * safe * 0.13))
    s = 'TABACO'
    l, tp, r, b = d.textbbox((0, 0), s, font=sub)
    d.text(((size - (r - l)) / 2 - l, size * (0.5 + safe * 0.2)), s, font=sub, fill=(255, 220, 225))
    im.save(f'{OUT}/{name or f"icon-{size}"}.png', optimize=True)
icon(192); icon(512); icon(180); icon(512, True, 'icon-maskable-512')

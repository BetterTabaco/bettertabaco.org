# Cleans the logo SVG exported from Inkscape: one path, absolute coordinates rounded to 0.01,
# shifted so the drawing starts at 0,0, written back as short relative commands. No packages.
# Usage: python scripts/clean-logo.py "path/to/logo from Inkscape.svg" src/assets/brand/logo.svg
import re, sys
src, out = sys.argv[1], sys.argv[2]
svg = open(src, encoding='utf8').read()
d = re.search(r'\sd="([^"]+)"', svg).group(1)
tx, ty = map(float, re.search(r'translate\(([-\d.]+),([-\d.]+)\)', svg).groups())
toks = re.findall(r'[A-Za-z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?', d)
NARGS = {'m': 2, 'l': 2, 'h': 1, 'v': 1, 'c': 6, 's': 4, 'q': 4, 't': 2, 'z': 0}
segs = []  # (CMD, [absolute points])
i, cmd, cx, cy, sx, sy = 0, None, 0.0, 0.0, 0.0, 0.0
while i < len(toks):
    if re.match(r'[A-Za-z]', toks[i]): cmd = toks[i]; i += 1
    lo = cmd.lower(); rel = cmd.islower()
    if lo == 'z':
        segs.append(('Z', [])); cx, cy = sx, sy; continue
    a = [float(x) for x in toks[i:i + NARGS[lo]]]; i += NARGS[lo]
    if lo == 'h': x = a[0] + (cx if rel else 0); segs.append(('L', [(x, cy)])); cx = x
    elif lo == 'v': y = a[0] + (cy if rel else 0); segs.append(('L', [(cx, y)])); cy = y
    else:
        pts = [(a[k] + (cx if rel else 0), a[k + 1] + (cy if rel else 0)) for k in range(0, len(a), 2)]
        C = {'m': 'M', 'l': 'L', 'c': 'C', 's': 'S', 'q': 'Q', 't': 'T'}[lo]
        segs.append((C, pts)); cx, cy = pts[-1]
        if lo == 'm': sx, sy = cx, cy; cmd = 'l' if rel else 'L'  # later pairs after m are lines
pts = [p for _, ps in segs for p in ps]
# Inkscape's viewBox is the drawing's visual bounds (control points can lie outside it).
_, _, W, H = map(float, re.search(r'viewBox="([^"]+)"', svg).group(1).split())
x0 = y0 = 0.0
R = lambda v: round(v * 100)  # work in hundredths, as integers, so there's no drift
f = lambda n: ('-' if n < 0 else '') + (f'{abs(n) / 100:.2f}'.rstrip('0').rstrip('.').lstrip('0') or '0')
outd, px, py, spx, spy, last = [], 0, 0, 0, 0, ''
for C, ps in segs:
    if C == 'Z': outd.append('z'); px, py = spx, spy; last = 'z'; continue
    nums = []
    for x, y in ps:
        X, Y = R(x + tx - x0), R(y + ty - y0); nums += [X - px if False else X, Y]
    # relative to the current point
    rel = []
    for k in range(0, len(nums), 2): rel += [nums[k] - px, nums[k + 1] - py]
    endX, endY = nums[-2], nums[-1]
    c = C.lower()
    if c in 'lhv' and rel == [0, 0]: continue  # zero-length line
    if c == 'l' and rel[0] == 0: c, rel = 'v', [rel[1]]
    elif c == 'l' and rel[1] == 0: c, rel = 'h', [rel[0]]
    s = ''
    for n in rel: t = f(n); s += (t if t.startswith('-') or not s else ' ' + t)  # space unless a minus sign separates
    same = c == last and c != 'm'
    # Leaving out a repeated command letter: the next number needs a separator unless it begins
    # with '-' or '.' and the previous number already has a '.'.
    if same and not (s[0] == '-' or (s[0] == '.' and '.' in re.split(r'[ -]', outd[-1])[-1])): s = ' ' + s
    outd.append(('' if same else c) + s); last = c
    px, py = endX, endY
    if c == 'm': spx, spy = px, py
dd = ''.join(outd)
vb = f'0 0 {W:.2f} {H:.2f}'
open(out, 'w', encoding='utf8').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"><path d="{dd}"/></svg>\n')
print(vb, len(dd), 'chars')

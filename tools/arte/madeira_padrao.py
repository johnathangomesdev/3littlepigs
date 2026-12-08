"""Madeira dos prédios no padrão da torre de madeira (tower1.png) + casa de pedra sem fundação.
uso: python woodpal.py <assets/buildings> <saída>"""
import sys, os, colorsys, importlib.util
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
lum = lambda c: 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]
# paleta da madeira da torre de madeira (escuro → claro)
WM, WF, WJ, WH, WL, WG = [hx(c) for c in ['#331a15', '#4a2217', '#934b1e', '#b46529', '#da8738', '#f9a94a']]
WRAMP = [WM, WF, WJ, WH, WL, WG]
OUTLINE = hx('#23171a')
# pedra (v0.49)
SW, SA, SL, SM, SD = [hx(c) for c in ['#d4d4d7', '#a1a2ab', '#787b88', '#575a66', '#363840']]
SRAMP = [SD, SM, SL, SA, SW]
def near(c, ramp): return min(ramp, key=lambda r: abs(lum(r) - lum(c)))
def is_grey(c): mx, mn = max(c[:3]), min(c[:3]); return mx >= 40 and (mx - mn) / mx < 0.2
def is_wood(c):
    r, g, b = [v / 255 for v in c[:3]]; h, s, v = colorsys.rgb_to_hsv(r, g, b)
    return 15 / 360 <= h <= 45 / 360 and s > 0.3 and v > 0.12

# piso de madeira da torre de madeira: tábuas deitadas de 3 linhas + 1 linha de fresta; trechos claros e médios alternados
PW = [7, 10, 6, 12, 8, 9]
def plank(x, y, ox=0, oy=0):
    x += ox; y += oy
    course, r = divmod(y, 4)
    if r == 0: return WJ                                   # fresta entre as tábuas
    xx = (x + course * 5) % sum(PW); acc = 0
    for i, w in enumerate(PW):
        if xx < acc + w: return WL if (i + course) % 2 == 0 else WH
        acc += w
    return WH

# blocos da parede de pedra (igual ao pedra_padrao.py)
WIDTHS = [6, 5, 7, 4, 6, 5]
def brick(x, y, ox=0, oy=0):
    x += ox; y += oy
    course, r = divmod(y, 5)
    if r == 4: return SM
    off = (course * 3) % 7; xx = (x + off) % sum(WIDTHS); acc = 0
    for w in WIDTHS:
        if xx == acc + w - 1: return SM if r < 3 else SD
        acc += w
    if r == 0 and (x + course) % 9 == 0: return SL
    return SA

def load(n): return Image.open(os.path.join(SRC, n + '.png')).convert('RGBA')
def save(im, n): im.save(os.path.join(OUT, n + '.png'))
os.makedirs(OUT, exist_ok=True)

def generic(im, region=None):
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            p = px[x, y]
            if not p[3] or (region and not region(x, y)): continue
            if is_wood(p): px[x, y] = near(p, WRAMP) + (p[3],)
    return im

# ---- casa de pedra: sem fundação (vigas e porta até o chão) + madeira na paleta da torre
im = load('house_brick'); px = im.load()
for y in range(75, 79):
    for x in range(im.width):
        if x <= 3 or x >= 60 or 27 <= x <= 36: px[x, y] = px[x, 74]
        else: px[x, y] = brick(x, y, 1, 2) + (255,)
HB = {'#8c4c33': WH, '#7b3c2a': WJ, '#582c1a': WF, '#4e2c19': WF, '#381c19': WM, '#855430': WJ}
for y in range(im.height):
    for x in range(im.width):
        p = px[x, y]; k = '#%02x%02x%02x' % p[:3]
        if p[3] and k in HB: px[x, y] = HB[k] + (p[3],)
save(im, 'house_brick')

# ---- casa de madeira: parede com o piso de tábuas da torre; vigas, porta e janelas na paleta; pedra no padrão
im = load('house_wood'); px = im.load(); src = load('house_wood').load()
N, M = hx('#d09552'), hx('#855430')
door = lambda x, y: 19 <= x <= 27 and y >= 46
HW = {'#5d342a': WF, '#4e2c19': WF, '#381c19': WM, '#1b100e': WM}
for y in range(im.height):
    for x in range(im.width):
        p = src[x, y]
        if not p[3]: continue
        c = p[:3]; k = '#%02x%02x%02x' % c
        if door(x, y):
            if c == M: px[x, y] = WJ + (255,)
            elif k in HW: px[x, y] = HW[k] + (255,)
            continue
        if c == N or (c == M and ((x > 0 and src[x - 1, y][:3] == N) or (x + 1 < im.width and src[x + 1, y][:3] == N))):
            px[x, y] = plank(x, y, 0, 1) + (255,)
        elif c == M: px[x, y] = WJ + (255,)
        elif k in HW: px[x, y] = HW[k] + (255,)
        elif is_grey(c) and (y >= 59 or y < 20): px[x, y] = near(c, SRAMP) + (255,)   # fundação e chaminé
save(im, 'house_wood')

# ---- armazém de madeira e de pedra, poço: madeira na paleta da torre
for n in ['storage1', 'storage2', 'well']:
    save(generic(load(n)), n)

# ---- horta: só a moldura de madeira (o chão fica)
im = load('farm'); px = im.load()
soil = set()                                   # cores da terra: miolo de cada quadro, sem as plantas
for c0 in (0, 128):                            # quadros vazios (seco e molhado): só terra no miolo
    for y in range(4, 27):
        for x in range(c0 + 3, c0 + 30):
            p = px[x, y]
            if p[3] and is_wood(p) and not (p[1] > p[0]): soil.add(p[:3])
fr = lambda x, y: y <= 3 or y >= 27 or x % 32 <= 2 or x % 32 >= 29
used = set()
for y in range(im.height):
    for x in range(im.width):
        p = px[x, y]
        if p[3] and fr(x, y) and is_wood(p) and p[:3] not in soil: used.add(p[:3]); px[x, y] = near(p, WRAMP) + (p[3],)
save(im, 'farm')
print('horta, cores da moldura:', sorted('#%02x%02x%02x' % c for c in used))

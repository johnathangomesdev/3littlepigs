"""Pedra dos prédios no padrão da parede da torre de pedra (tower2.png): mesma paleta e mesmos blocos.
uso: python stonepal.py <assets/buildings> <saída>"""
import sys, os
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
# paleta da parede da torre de pedra
W, A, L, M, D = hx('#d4d4d7'), hx('#a1a2ab'), hx('#787b88'), hx('#575a66'), hx('#363840')
RAMP = [D, M, L, A, W]
OUTLINE = hx('#23171a')
lum = lambda c: 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]

def is_grey(c):
    mx, mn = max(c[:3]), min(c[:3])
    return mx >= 40 and (mx - mn) / mx < 0.2

def is_outline(c): return max(c[:3]) < 40

# ---- textura de blocos da torre: fiadas de 5 linhas (4 de bloco + 1 de junta), juntas verticais desencontradas
WIDTHS = [6, 5, 7, 4, 6, 5]
def brick(x, y, ox=0, oy=0):
    x += ox; y += oy
    course, r = divmod(y, 5)
    if r == 4: return M                                    # junta horizontal
    off = (course * 3) % 7
    xx = (x + off) % sum(WIDTHS); acc = 0
    for w in WIDTHS:
        if xx == acc + w - 1: return M if r < 3 else D     # junta vertical (embaixo um pouco mais escura)
        acc += w
    if r == 0 and (x + course) % 9 == 0: return L          # um ou outro bloco com marca
    return A

def near_map(px, w, h):
    g = {px[x, y][:3] for y in range(h) for x in range(w) if px[x, y][3] and is_grey(px[x, y])}
    return {c: min(RAMP, key=lambda r: abs(lum(r) - lum(c))) for c in g}

def rank_map(px, w, h, only=None):
    from collections import Counter
    cnt = Counter(px[x, y][:3] for y in range(h) for x in range(w) if px[x, y][3] and is_grey(px[x, y]) and (only is None or only(x, y)))
    if not cnt: return {}
    dom = cnt.most_common(1)[0][0]
    greys = sorted(cnt, key=lum); m = {}
    darker = [g for g in greys if lum(g) < lum(dom) - 6][::-1]
    groups = []
    for g in darker:
        if groups and abs(lum(groups[-1][-1]) - lum(g)) < 8: groups[-1].append(g)
        else: groups.append([g])
    for i, grp in enumerate(groups):
        for g in grp: m[g] = [L, M, D][min(i, 2)]
    for g in greys:
        if g in m: continue
        m[g] = A if lum(g) <= lum(dom) + 15 else W
    return m

def recolor(im, m):
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            p = px[x, y]
            if not p[3]: continue
            if p[:3] in m: px[x, y] = m[p[:3]] + (p[3],)
            elif is_outline(p): px[x, y] = OUTLINE + (p[3],)
    return im

def load(n): return Image.open(os.path.join(SRC, n + '.png')).convert('RGBA')
os.makedirs(OUT, exist_ok=True)

# casa de tijolos: toda a pedra (parede, oitão, chaminé) vira a parede da torre
im = load('house_brick'); px = im.load()
for y in range(im.height):
    for x in range(im.width):
        p = px[x, y]
        if p[3] and is_grey(p): px[x, y] = brick(x, y, 1, 2) + (p[3],)
        elif p[3] and is_outline(p): px[x, y] = OUTLINE + (p[3],)
im.save(os.path.join(OUT, 'house_brick.png'))

# armazém de pedra: colunas laterais de 4 px com os blocos da torre (+ sombra por dentro); pedras do chão na paleta
im = load('storage2'); px = im.load()
recolor(im, near_map(px, im.width, im.height))
for y in range(24, 47):
    for x in list(range(7, 11)) + list(range(53, 57)): px[x, y] = brick(x, y, 0, 1) + (255,)
    px[11, y] = D + (255,); px[52, y] = D + (255,)
im.save(os.path.join(OUT, 'storage2.png'))

# muro, portão e poço: peças pequenas → só a paleta (o tom mais usado vira o bloco da torre)
for n in ['fence_stone', 'gate_stone', 'well']:
    im = load(n); px = im.load()
    recolor(im, near_map(px, im.width, im.height))
    if n != 'well':   # corpo do muro/pilar do portão: blocos da torre (topo claro W e sombra D ficam)
        for y in range(im.height):
            for x in range(im.width):
                p = px[x, y]
                if p[3] and p[:3] in (A, L, M): px[x, y] = brick(x, y, 0, 3) + (p[3],)
    im.save(os.path.join(OUT, n + '.png'))
print('ok')

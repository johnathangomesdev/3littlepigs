"""Tilesets das estradas (terra, madeira e pedra) para autotile por quartos de ladrilho, como o lago.
Cada folha tem V variações lado a lado; cada variação = 32x48 px de arte (1 px de arte = 2 px do mundo):
  (0,0)  16x16  ladrilho isolado (só prévia)
  (16,0) 16x16  cantos internos (os 4 quartos: grama só no cantinho de cada quarto)
  (0,16) 32x32  bloco 2x2: cantos externos, bordas e miolo
A textura é periódica de 16 px (alinhada ao mundo), então quartos vizinhos sempre emendam.
Madeira = piso de tábuas da torre de madeira (tower1.png); pedra = blocos da torre de pedra (tower2.png);
terra = paleta das trilhas do chão. Borda: contorno do material + 1 px de grama escura + tufos de grama por cima.
uso: python estradas_tileset.py <pasta assets/ground>"""
import sys, os, random
from PIL import Image

OUT = sys.argv[1]
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
V, M, RAD = 4, 2, 3                       # variações, recuo da estrada (px de arte), raio do canto externo
GRASS_RIM, GRASS = hx('#4e8f35'), [hx('#569838'), hx('#66ab40'), hx('#7ebd49')]
# madeira (tower1) e pedra (tower2)
WM, WF, WJ, WH, WL, WG = [hx(c) for c in ['#331a15', '#4a2217', '#934b1e', '#b46529', '#da8738', '#f9a94a']]
SW, SA, SL, SM, SD = [hx(c) for c in ['#d4d4d7', '#a1a2ab', '#787b88', '#575a66', '#363840']]
PA = [hx(c) for c in ['#b07a46', '#bc8450', '#c58c55', '#d59d61']]
PEB, PEBD = hx('#9a8f84'), hx('#7d7168')

def h3(*a):
    return random.Random(repr(a)).random()

# ---------- texturas periódicas (16x16), por variação ----------
def tex_wood(v, x, y, rot):
    if rot: x, y = y, x
    x %= 16; y %= 16
    course, r = divmod(y, 4)
    if r == 0: return WJ                                         # fresta
    W = [9, 7]; off = (course * 5) % 16; xx = (x + off) % 16
    i = 0 if xx < W[0] else 1
    start = (0 if i == 0 else W[0]) - off                        # a tábua passa da borda do ladrilho? então não varia
    inside = 0 <= start and start + W[i] <= 16
    light = (i + course) % 2 == 0
    if inside and h3('w', v, course, i) < 0.35: light = not light
    c = WL if light else WH
    if r == 1 and light and h3('wg', v, course, i) < 0.5 and inside: c = WG   # brilho na beira de cima de algumas tábuas
    if r == 3 and not light: c = WJ if h3('wd', v, course, i) < 0.3 and inside else c
    return c

COURSES = [5, 5, 6]                                              # 4+1, 4+1, 5+1 = 16
def tex_stone(v, x, y):
    x %= 16; y %= 16
    acc = 0
    for ci, hgt in enumerate(COURSES):
        if y < acc + hgt: break
        acc += hgt
    r = y - acc
    if r == hgt - 1: return SM                                   # junta horizontal
    Wd = [6, 5, 5]; off = (ci * 5) % 16; xx = (x + off) % 16; a = 0
    for bi, w in enumerate(Wd):
        if xx < a + w: break
        a += w
    if xx == a + w - 1: return SM if r < hgt - 2 else SD         # junta vertical (pé mais escuro)
    start = a - off
    inside = 0 <= start and start + w <= 16
    k = h3('s', v if inside else 0, ci, bi)
    if k < 0.22: return SL                                       # bloco na sombra
    if k < 0.5 and r == 0: return SW                             # brilho em cima
    return SA

_dn = {}
def tex_dirt(v, x, y):
    if v not in _dn:
        rnd = random.Random(31 + v); f = [[rnd.random() for _ in range(16)] for _ in range(16)]
        g = [[sum(f[(j + b) % 16][(i + a) % 16] for a in (-1, 0, 1) for b in (-1, 0, 1)) / 9 for i in range(16)] for j in range(16)]
        _dn[v] = (g, rnd.random())
    g, _ = _dn[v]; n = g[y % 16][x % 16]
    c = PA[1] if n < 0.43 else PA[3] if n > 0.57 else PA[2]
    if h3('p', v, x % 16, y % 16) > 0.985: c = PEB
    elif h3('p', v, (x - 1) % 16, (y - 1) % 16) > 0.985: c = PEBD
    return c

# ---------- formas (True = estrada) ----------
def shape_block(x, y):                                           # bloco 32x32: retângulo recuado com cantos arredondados
    if not (M <= x < 32 - M and M <= y < 32 - M): return False
    lo, hi = M + RAD, 31 - M - RAD                               # centros dos arcos dos cantos
    cx = lo if x < lo else hi if x > hi else None
    cy = lo if y < lo else hi if y > hi else None
    if cx is not None and cy is not None and (x - cx) ** 2 + (y - cy) ** 2 > (RAD + 0.4) ** 2: return False
    return True
def shape_inner(x, y):                                           # ladrilho cheio com grama só nos 4 cantinhos (M x M)
    return not ((x < M or x >= 16 - M) and (y < M or y >= 16 - M))
def shape_single(x, y):
    return M <= x < 16 - M and M <= y < 16 - M and not ((x in (M, 15 - M)) and (y in (M, 15 - M)))

def paint(img, ox, oy, w, h, shape, tex, edge, tufts, v):
    px = img.load()
    for y in range(h):
        for x in range(w):
            if shape(x, y):
                nb = [shape(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))]
                c = edge if not all(nb) else tex(x, y)
                # tufos de grama que invadem a borda (transição grama → estrada)
                if not all(nb) and h3('t', v, x % 16, y % 16, tufts) < tufts: c = GRASS[int(h3('tc', v, x, y) * 3)]
                px[ox + x, oy + y] = c + (255,)
            else:
                near = any(shape(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
                if near: px[ox + x, oy + y] = (GRASS_RIM if h3('r', v, x % 16, y % 16) < 0.75 else GRASS[0]) + (255,)

MATS = {
    'road_dirt':   (lambda v: (lambda x, y: tex_dirt(v, x, y)), PA[0], 0.22),
    'road_wood_v': (lambda v: (lambda x, y: tex_wood(v, x, y, False)), WM, 0.10),   # tábuas deitadas (estrada vertical)
    'road_wood_h': (lambda v: (lambda x, y: tex_wood(v, x, y, True)), WM, 0.10),    # tábuas em pé (estrada horizontal)
    'road_stone':  (lambda v: (lambda x, y: tex_stone(v, x, y)), SD, 0.10),
}
for name, (texf, edge, tufts) in MATS.items():
    img = Image.new('RGBA', (32 * V, 48), (0, 0, 0, 0))
    for v in range(V):
        t = texf(v); o = 32 * v
        paint(img, o, 0, 16, 16, shape_single, t, edge, tufts, v)
        paint(img, o + 16, 0, 16, 16, shape_inner, t, edge, tufts, v)
        paint(img, o, 16, 32, 32, shape_block, t, edge, tufts, v)
    img.save(os.path.join(OUT, name + '.png'))
print('ok')

"""Cercas e portões de madeira e de pedra a partir das peças geradas no agent-sprite-forge (rota de imagem),
com as torres de madeira (tower1.png) e de pedra (tower2.png) como referência.
Folha gerada (fundo magenta), grade 2x4: pedra = muro, pilar, muro norte-sul, portão; madeira = cerca, poste,
cerca norte-sul, portão. Cada peça é reduzida por voto da maioria (depois de prender a paleta da torre),
e os 16 quadros (máscara N=1, L=2, S=4, O=8) são montados com o contorno do jogo só nos lados abertos.
Saída: fence_wood.png, gate.png, fence_stone.png, gate_stone.png (16 quadros de 18x24, âncora embaixo no centro).
uso: python cercas_forge.py "<pedra.png>;<madeira.png>" <assets/buildings> [<prévia.png>]  (ou uma folha só com as 8 peças)"""
import sys, os
from collections import Counter
import numpy as np
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
OL = hx('#23171a')
STONE = [hx(c) for c in ['#d4d4d7', '#a1a2ab', '#787b88', '#575a66', '#363840']]
WOOD = [hx(c) for c in ['#f9a94a', '#da8738', '#b46529', '#934b1e', '#4a2217', '#331a15']]
IRON = [hx(c) for c in ['#d4d4d7', '#a1a2ab', '#787b88']]
W, H = 16, 22                                    # área de arte; o quadro final tem 1 px de contorno em volta (18x24)

def spans(v):
    out, s = [], None
    for i, x in enumerate(list(v) + [False]):
        if x and s is None: s = i
        if not x and s is not None: out.append((s, i)); s = None
    return out
def load_sheet(path):
    a = np.array(Image.open(path).convert('RGB')).astype(int)
    key = (a[..., 0] > 180) & (a[..., 1] < 90) & (a[..., 2] > 180)
    fg = ~key; bx = []
    for r0, r1 in [r for r in spans(fg.any(1)) if r[1] - r[0] > 40]:
        for c0, c1 in [c for c in spans(fg[r0:r1].any(0)) if c[1] - c[0] > 20]:
            ys = np.where(fg[r0:r1, c0:c1].any(1))[0]; bx.append((a, key, (c0, r0 + ys[0], c1, r0 + ys[-1] + 1)))
    return bx
# 1º argumento: "pedra.png;madeira.png" (pedra = 4 peças numa linha; madeira = as 4 últimas peças da folha) ou uma folha com as 8
STONE_SHEET, WOOD_SHEET = SRC.split(';') if ';' in SRC else (SRC, SRC)
boxes = load_sheet(STONE_SHEET)[:4] + load_sheet(WOOD_SHEET)[-4:]
assert len(boxes) == 8, len(boxes)

lumc = lambda c: 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]
def quant(rgb, pal):
    p = np.array(pal); d = ((rgb[..., None, :] - p[None, None]) ** 2 * np.array([0.3, 0.59, 0.11])).sum(-1)
    return d.argmin(-1)

def pixelize(box, w, h, pal, crop=None, thin=False):
    """voto da maioria: cada pixel do jogo = cor mais comum da paleta na célula (contorno escuro não conta)"""
    im, KEY, (x0, y0, x1, y1) = box
    if crop: x0, y0, x1, y1 = x0 + crop[0], y0 + crop[1], x0 + crop[2], y0 + crop[3]
    rgb, key = im[y0:y1, x0:x1], KEY[y0:y1, x0:x1]
    lum = (rgb * [0.299, 0.587, 0.114]).sum(-1)
    q = quant(rgb, pal); q[key] = -1; q[lum < 45] = -2          # -1 fundo, -2 contorno
    out = np.zeros((h, w, 4), np.uint8)
    for j in range(h):
        for i in range(w):
            c = q[int(j * q.shape[0] / h):max(int(j * q.shape[0] / h) + 1, int((j + 1) * q.shape[0] / h)),
                  int(i * q.shape[1] / w):max(int(i * q.shape[1] / w) + 1, int((i + 1) * q.shape[1] / w))].ravel()
            if (c == -1).mean() > 0.5: continue
            cnt = Counter(c[c >= 0].tolist())
            # linhas finas (rejunte, fresta) somem no voto: a cor escura ganha se cobre um quarto da célula
            dk = [(n, k) for k, n in cnt.items() if lumc(pal[k]) < 100]
            if thin and dk and sum(n for n, _ in dk) >= 0.25 * len(c): out[j, i] = (*pal[max(dk)[1]], 255)
            else: out[j, i] = (*pal[cnt.most_common(1)[0][0]], 255) if cnt else (*OL, 255)
    return out

def bw(b): return b[2][2] - b[2][0]
def bh(b): return b[2][3] - b[2][1]

def paste(dst, img, x, y):
    for j in range(img.shape[0]):
        for i in range(img.shape[1]):
            X, Y = x + i, y + j
            if 0 <= X < W and 0 <= Y < H and img[j, i, 3]: dst[Y, X] = img[j, i]

def finish(a, mask, keep_open=()):
    """contorno de 1 px em volta da silhueta, menos nos lados em que o muro continua no vizinho"""
    b = np.zeros((H + 2, W + 2, 4), np.uint8); b[1:-1, 1:-1] = a
    f = b[..., 3] > 0; n = np.zeros_like(f)
    n[1:, :] |= f[:-1, :]; n[:-1, :] |= f[1:, :]; n[:, 1:] |= f[:, :-1]; n[:, :-1] |= f[:, 1:]
    o = n & ~f
    if mask & 2: o[:, -1] = False
    if mask & 8: o[:, 0] = False
    if mask & 1: o[0, :] = False
    if mask & 4: o[-1, 4:14] = False
    b[o] = (*OL, 255)
    return b

def tile_h(strip, n=16):
    """n colunas do meio de uma faixa (repetida se for curta)"""
    while strip.shape[1] < n + 4: strip = np.concatenate([strip, strip], 1)
    c = strip.shape[1] // 2; return strip[:, c - n // 2: c + n // 2]

def tile_v(col, n):
    mid = col[col.shape[0] // 4: col.shape[0] - col.shape[0] // 4]
    return np.concatenate([mid] * (n // max(1, mid.shape[0]) + 2), 0)[:n]

# ---------------- pedra ----------------
b_wall, b_pil, b_ns, b_gate = boxes[0], boxes[1], boxes[2], boxes[3]
WALL_H = 20                                       # linhas 2..21 da arte (topo plano na linha 2, como o muro antigo)
s = WALL_H / bh(b_wall)
wall = pixelize(b_wall, round(bw(b_wall) * s), WALL_H, STONE, thin=True)
topH = next(j for j in range(WALL_H) if (wall[j, wall.shape[1] // 2, :3] != STONE[0]).all() and j > 1)   # altura da face de cima
nsw = 10; ns = pixelize(b_ns, nsw, round(bh(b_ns) * nsw / bw(b_ns)), STONE, thin=True)
ns_top = ns[:max(4, int(ns.shape[0] * 0.55))]    # parte de cima clara (lajes)
gs = WALL_H / bh(b_gate)
gate_full = pixelize(b_gate, round(bw(b_gate) * gs), WALL_H, STONE + WOOD[1:5] + IRON[2:], thin=True)
wall_t = tile_h(wall[:, 2:-2])
def door_tile():
    g = gate_full
    cols = [i for i in range(g.shape[1]) if any(tuple(g[j, i, :3]) in WOOD[1:5] for j in range(g.shape[0]))]
    c = (cols[0] + cols[-1]) // 2 if cols else g.shape[1] // 2
    return g[:, max(0, c - 8): max(0, c - 8) + 16]

def stone_frame(mask, gate=False):
    a = np.zeros((H, W, 4), np.uint8); y0 = H - WALL_H
    x0 = 0 if (mask & 8 or gate) else 3; x1 = 15 if (mask & 2 or gate) else 12
    src = door_tile() if gate else wall_t
    paste(a, src[:, x0:x1 + 1], x0, y0)
    top_col = tile_v(ns_top, H)
    if mask & 1: paste(a, top_col[:y0 + topH], 3, 0)
    if mask & 4 and not gate:
        paste(a, top_col[:H - y0], 3, y0)
        if x0 == 0: a[y0 + topH:H, 2] = (*STONE[4], 255)          # sombra onde a frente encontra o muro que desce
        if x1 == 15: a[y0 + topH:H, 13] = (*STONE[4], 255)
    return finish(a, mask)

# ---------------- madeira ----------------
b_fen, b_post, b_wns, b_wgate = boxes[4], boxes[5], boxes[6], boxes[7]
FEN_H = 17
s = FEN_H / bh(b_fen)
fence = pixelize(b_fen, round(bw(b_fen) * s), FEN_H, WOOD + IRON)
post = pixelize(b_post, max(5, round(bw(b_post) * s)), FEN_H, WOOD + IRON)
pw = post.shape[1]
rail = tile_h(fence[:, pw + 1: fence.shape[1] - pw - 1])            # trilhos entre os postes
wns = pixelize(b_wns, max(4, round(bw(b_wns) * s)), round(bh(b_wns) * s), WOOD + IRON)
rv = wns[wns.shape[0] // 4 + 2: wns.shape[0] // 2 - 1, :]          # trecho do trilho norte-sul (entre os postes)
rv = rv[:, (rv[..., 3] > 0).any(0)]
# portão: só a porta dupla entre os postes, esticada para 16 de largura
gx = round(bw(b_wgate) * 0.22); gx1 = round(bw(b_wgate) * 0.78)
door = pixelize(b_wgate, 16, FEN_H - 1, WOOD + IRON, crop=(gx, round(bh(b_wgate) * 0.08), gx1, bh(b_wgate)))

def wood_frame(mask, gate=False):
    a = np.zeros((H, W, 4), np.uint8); base = H - FEN_H
    vx = 8 - rv.shape[1] // 2
    if mask & 1: paste(a, tile_v(rv, base + 6), vx, 0)
    if mask & 4: paste(a, tile_v(rv, H - base - 6), vx, base + 6)
    if gate:
        paste(a, door, 0, H - door.shape[0]); return finish(a, mask | 10)
    if mask & 8: paste(a, rail[:, :8], 0, base)
    if mask & 2: paste(a, rail[:, 8:], 8, base)
    paste(a, post, 8 - pw // 2, base)
    return finish(a, mask)

strips = {
    'fence_stone': [stone_frame(m) for m in range(16)],
    'gate_stone': [stone_frame(m, True) for m in range(16)],
    'fence_wood': [wood_frame(m) for m in range(16)],
    'gate': [wood_frame(m, True) for m in range(16)],
}
for n, fr in strips.items(): Image.fromarray(np.concatenate(fr, 1)).save(os.path.join(OUT, n + '.png'))

if len(sys.argv) > 3:                             # prévia: um cercado de cada material com portão, x5 na grama
    lay = {(0, 0): 'f', (1, 0): 'f', (2, 0): 'g', (3, 0): 'f', (4, 0): 'f', (4, 1): 'f', (4, 2): 'f', (4, 3): 'f', (3, 3): 'f', (2, 3): 'f', (1, 3): 'f', (0, 3): 'f', (0, 2): 'f', (0, 1): 'f', (6, 1): 'f'}
    P = Image.new('RGBA', (2 * 8 * 16 + 16, 5 * 16 + 16), (88, 160, 64, 255))
    for k, (fn, gn) in enumerate((('fence_stone', 'gate_stone'), ('fence_wood', 'gate'))):
        for (x, y) in sorted(lay, key=lambda t: t[1]):
            has = lambda X, Y: (X, Y) in lay
            m = has(x, y - 1) | has(x + 1, y) << 1 | has(x, y + 1) << 2 | has(x - 1, y) << 3
            fr = strips[gn if lay[(x, y)] == 'g' else fn][m]
            P.alpha_composite(Image.fromarray(fr), (8 + k * 8 * 16 + x * 16 - 1, 8 + y * 16 - 7))
    P.resize((P.width * 5, P.height * 5), Image.NEAREST).save(sys.argv[3])
print('ok')

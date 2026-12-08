"""Cercas e portões (gravetos, madeira e pedra) a partir das peças geradas no agent-sprite-forge (rota de imagem),
com as torres de madeira (tower1.png) e de pedra (tower2.png) e as cercas antigas como referência.
Folhas geradas (fundo magenta), peças numa linha, da esquerda para a direita:
  pedra.png           muro, pilar, muro norte-sul, portão (4)
  pedra_vertical.png  muro norte-sul, portão norte-sul (2)
  madeira2.png        cerca, poste, cerca norte-sul, portão, portão norte-sul (5)
  gravetos.png        cerca, poste, cerca norte-sul, portão, portão norte-sul (5)
Cada peça é reduzida por voto da maioria (depois de prender a paleta), e os 16 quadros (máscara N=1, L=2, S=4, O=8)
são montados com o contorno do jogo só nos lados abertos. Portão com vizinho só no norte e/ou no sul (máscara 1, 4, 5)
usa a peça do portão norte-sul (o portão fica em pé no muro que desce na tela).
Saída: fence_sticks, gate_sticks, fence_wood, gate, fence_stone, gate_stone (.png, 16 quadros de 18x24, âncora embaixo no centro).
uso: python cercas_forge.py <pasta das folhas (cercas_fontes)> <assets/buildings> [<prévia.png>]"""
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
# gravetos: a paleta da cerca de gravetos antiga (casca + corda clara)
TWIG = [hx(c) for c in ['#fccb71', '#eba650', '#d0853d', '#a15d27', '#683a1b']]
W, H = 16, 22                                    # área de arte; o quadro final tem 1 px de contorno em volta (18x24)
VERT = (1, 4, 5)                                  # máscaras do portão norte-sul

def spans(v):
    out, s = [], None
    for i, x in enumerate(list(v) + [False]):
        if x and s is None: s = i
        if not x and s is not None: out.append((s, i)); s = None
    return out
def load_sheet(name):
    a = np.array(Image.open(os.path.join(SRC, name)).convert('RGB')).astype(int)
    key = (a[..., 0] > 180) & (a[..., 1] < 90) & (a[..., 2] > 180)
    fg = ~key; bx = []
    for r0, r1 in [r for r in spans(fg.any(1)) if r[1] - r[0] > 40]:
        for c0, c1 in [c for c in spans(fg[r0:r1].any(0)) if c[1] - c[0] > 20]:
            ys = np.where(fg[r0:r1, c0:c1].any(1))[0]; bx.append((a, key, (c0, r0 + ys[0], c1, r0 + ys[-1] + 1)))
    return bx

lumc = lambda c: 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]
def quant(rgb, pal):
    p = np.array(pal); d = ((rgb[..., None, :] - p[None, None]) ** 2 * np.array([0.3, 0.59, 0.11])).sum(-1)
    return d.argmin(-1)

def pixelize(box, w, h, pal, crop=None, thin=False):
    """voto da maioria: cada pixel do jogo = cor mais comum da paleta na célula (contorno escuro não conta).
    crop = (x0, y0, x1, y1) em frações da peça."""
    im, KEY, (x0, y0, x1, y1) = box
    if crop:
        bw_, bh_ = x1 - x0, y1 - y0
        x0, y0, x1, y1 = x0 + round(crop[0] * bw_), y0 + round(crop[1] * bh_), x0 + round(crop[2] * bw_), y0 + round(crop[3] * bh_)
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

def finish(a, mask):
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

def solid_cols(a): return a[:, (a[..., 3] > 0).any(0)]

# ---------------- pedra ----------------
P4 = load_sheet('pedra.png')[:4]; PV = load_sheet('pedra_vertical.png')[-2:]
b_wall, b_pil, b_ns, b_gate = P4
WALL_H = 20                                       # linhas 2..21 da arte (topo plano na linha 2, como o muro antigo)
s = WALL_H / bh(b_wall)
wall = pixelize(b_wall, round(bw(b_wall) * s), WALL_H, STONE, thin=True)
topH = next(j for j in range(WALL_H) if (wall[j, wall.shape[1] // 2, :3] != STONE[0]).all() and j > 1)   # altura da face de cima
nsw = 10; ns = pixelize(b_ns, nsw, round(bh(b_ns) * nsw / bw(b_ns)), STONE, thin=True)
ns_top = ns[:max(4, int(ns.shape[0] * 0.55))]    # parte de cima clara (lajes)
gs = WALL_H / bh(b_gate)
gate_full = pixelize(b_gate, round(bw(b_gate) * gs), WALL_H, STONE + WOOD[1:5] + IRON[2:], thin=True)
wall_t = tile_h(wall[:, 2:-2])
# portão norte-sul de pedra: do pé da tampa de cima até o começo da tampa de baixo (pilar + porta de madeira em pé)
b_vg = PV[1]
stone_vgate = pixelize(b_vg, nsw, H, STONE + WOOD[1:5] + IRON[2:], crop=(0, 0.17, 1, 0.61), thin=True)
def door_tile():
    g = gate_full
    cols = [i for i in range(g.shape[1]) if any(tuple(g[j, i, :3]) in WOOD[1:5] for j in range(g.shape[0]))]
    c = (cols[0] + cols[-1]) // 2 if cols else g.shape[1] // 2
    return g[:, max(0, c - 8): max(0, c - 8) + 16]

def stone_frame(mask, gate=False):
    a = np.zeros((H, W, 4), np.uint8); y0 = H - WALL_H
    if gate and mask in VERT:
        paste(a, stone_vgate, 3, 0); return finish(a, mask)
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

# ---------------- madeira e gravetos (mesma montagem: poste no centro, trilhos para os lados) ----------------
def post_kit(sheet, fen_h, pal, vcrop):
    b_fen, b_post, b_wns, b_wgate, b_vg = load_sheet(sheet)[-5:]
    s = fen_h / bh(b_fen)
    fence = pixelize(b_fen, round(bw(b_fen) * s), fen_h, pal)
    post = solid_cols(pixelize(b_post, max(5, round(bw(b_post) * s)), fen_h, pal))
    pw = post.shape[1]
    rail = tile_h(fence[:, pw + 1: fence.shape[1] - pw - 1])            # trilhos entre os postes
    wns = pixelize(b_wns, max(4, round(bw(b_wns) * s)), round(bh(b_wns) * s), pal)
    rv = wns[wns.shape[0] // 4 + 2: wns.shape[0] // 2 - 1, :]          # trecho do trilho norte-sul (entre os postes)
    rv = solid_cols(rv)
    # portão: só a porta entre os postes, esticada para 16 de largura
    door = pixelize(b_wgate, 16, fen_h - 1, pal, crop=(0.2, 0.06, 0.8, 1))
    # portão norte-sul: a porta em pé entre o poste do vizinho de cima e o do vizinho de baixo
    # (um pouco mais larga que a peça: fina demais, some entre os postes)
    vdoor = solid_cols(pixelize(b_vg, max(6, round(bw(b_vg) * s * 1.4)), H - fen_h + 11, pal, crop=vcrop))
    return dict(fh=fen_h, post=post, rail=rail, rv=rv, door=door, vdoor=vdoor)

def twig_door(K):
    """portão de gravetos: as varas finas da peça gerada viram ruído a 16 px, então a porta é montada com os
    pixels do próprio poste (varas em pé a cada 3 px) e os trilhos da cerca amarrados por cima"""
    fh, post, rail = K['fh'], K['post'], K['rail']
    d = np.zeros((fh, 16, 4), np.uint8)
    c = post.shape[1] // 2; stick = post[:, c - 1:c + 1]
    for k, x in enumerate(range(1, 16, 3)):
        top = 1 + (k % 2)
        d[top:fh, x:x + 2] = stick[top:fh]
        d[top, x:x + 2] = post[1, c - 1:c + 1]             # ponta clara
    r = rail.copy(); m = r[..., 3] > 0; d[m] = r[m]
    return d

def twig_vdoor(K, rows):
    """portão norte-sul de gravetos: duas varas lado a lado (pixels do poste) amarradas com corda em 3 pontos"""
    post = K['post']; c = post.shape[1] // 2; col = post[:, c - 1:c + 1]
    v = tile_v(col, rows); d = np.zeros((rows, 6, 4), np.uint8)
    d[:, 0:2] = v; d[:, 3:5] = np.roll(v, 3, 0)
    rope = (*TWIG[0], 255)
    for y in (2, rows // 2, rows - 3): d[y, 0:5] = rope
    d[0, 0:2] = d[0, 3:5] = (*TWIG[1], 255)
    return d

def post_frame(K, mask, gate=False):
    a = np.zeros((H, W, 4), np.uint8); base = H - K['fh']; rv = K['rv']
    vx = 8 - rv.shape[1] // 2
    if gate and mask in VERT:
        vd = K['vdoor']
        if mask & 1: paste(a, tile_v(rv, base + 2), vx, 0)
        paste(a, vd, 8 - vd.shape[1] // 2, H - vd.shape[0]); return finish(a, mask)
    if mask & 1: paste(a, tile_v(rv, base + 6), vx, 0)
    if mask & 4: paste(a, tile_v(rv, H - base - 6), vx, base + 6)
    if gate:
        paste(a, K['door'], 0, H - K['door'].shape[0]); return finish(a, mask | 10)
    if mask & 8: paste(a, K['rail'][:, :8], 0, base)
    if mask & 2: paste(a, K['rail'][:, 8:], 8, base)
    paste(a, K['post'], 8 - K['post'].shape[1] // 2, base)
    return finish(a, mask)

WK = post_kit('madeira2.png', 17, WOOD + IRON, (0, 0.20, 1, 0.58))
TK = post_kit('gravetos.png', 15, TWIG, (0, 0.0, 1, 0.56)); TK['door'] = twig_door(TK); TK['vdoor'] = twig_vdoor(TK, H - 15 + 11)

strips = {
    'fence_stone': [stone_frame(m) for m in range(16)],
    'gate_stone': [stone_frame(m, True) for m in range(16)],
    'fence_wood': [post_frame(WK, m) for m in range(16)],
    'gate': [post_frame(WK, m, True) for m in range(16)],
    'fence_sticks': [post_frame(TK, m) for m in range(16)],
    'gate_sticks': [post_frame(TK, m, True) for m in range(16)],
}
for n, fr in strips.items(): Image.fromarray(np.concatenate(fr, 1)).save(os.path.join(OUT, n + '.png'))

if len(sys.argv) > 3:                             # prévia: um cercado de cada material com portão em cima e do lado, x5 na grama
    lay = {(0, 0): 'f', (1, 0): 'f', (2, 0): 'g', (3, 0): 'f', (4, 0): 'f', (4, 1): 'f', (4, 2): 'g', (4, 3): 'f', (3, 3): 'f', (2, 3): 'f', (1, 3): 'f', (0, 3): 'f', (0, 2): 'f', (0, 1): 'f'}
    P = Image.new('RGBA', (3 * 6 * 16 + 16, 5 * 16 + 16), (88, 160, 64, 255))
    for k, (fn, gn) in enumerate((('fence_sticks', 'gate_sticks'), ('fence_wood', 'gate'), ('fence_stone', 'gate_stone'))):
        for (x, y) in sorted(lay, key=lambda t: t[1]):
            has = lambda X, Y: (X, Y) in lay
            m = has(x, y - 1) | has(x + 1, y) << 1 | has(x, y + 1) << 2 | has(x - 1, y) << 3
            fr = strips[gn if lay[(x, y)] == 'g' else fn][m]
            P.alpha_composite(Image.fromarray(fr), (8 + k * 6 * 16 + x * 16 - 1, 8 + y * 16 - 7))
    P.resize((P.width * 5, P.height * 5), Image.NEAREST).save(sys.argv[3])
print('ok')

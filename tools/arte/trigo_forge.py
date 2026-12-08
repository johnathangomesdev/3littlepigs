"""Horta de trigo (palha) a partir da folha gerada no agent-sprite-forge (rota de imagem), com a horta antiga como referência.
Folha (fundo magenta), 5 peças numa linha: canteiro vazio, brotos, trigo verde, trigo maduro dourado, feixe de palha.
Saída:
  farm_straw.png (horta de palha; desde a v0.61 — farm.png voltou a ser a horta de cenouras) = 8 quadros de 32x32 (vazio, broto, médio, maduro; depois os mesmos secos), como a tira antiga
  sheaf.png = feixe de palha que o porquinho carrega na cabeça depois de colher
As versões secas usam o mapa de cores úmido → seco medido na horta antiga (quadro 0 x quadro 4) para a terra e a moldura;
o verde vira oliva e o dourado fica desbotado.
uso: python trigo_forge.py <gerada.png> <farm_antiga.png> <saída farm.png> <saída sheaf.png> [prévia.png]"""
import sys
from collections import Counter
import numpy as np
from PIL import Image

GEN, OLD, OUT, OUT_SHEAF = sys.argv[1:5]
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
OL = hx('#24151c')

def spans(v):
    out, s = [], None
    for i, x in enumerate(list(v) + [False]):
        if x and s is None: s = i
        if not x and s is not None: out.append((s, i)); s = None
    return out
a = np.array(Image.open(GEN).convert('RGB')).astype(int)
key = (a[..., 0] > 180) & (a[..., 1] < 90) & (a[..., 2] > 180)
fg = ~key
boxes = []
for c0, c1 in [c for c in spans(fg.any(0)) if c[1] - c[0] > 20]:
    ys = np.where(fg[:, c0:c1].any(1))[0]; boxes.append((c0, ys[0], c1, ys[-1] + 1))
assert len(boxes) == 5, boxes

old = np.array(Image.open(OLD).convert('RGBA'))
# paleta: as cores da horta antiga (terra, moldura, verdes) + dourados do trigo tirados da peça madura
pal = sorted({tuple(p[:3]) for p in old.reshape(-1, 4) if p[3]})
x0, y0, x1, y1 = boxes[3]
gold = a[y0:y1, x0:x1][~key[y0:y1, x0:x1]]
gold = gold[(gold[:, 0] > 150) & (gold[:, 0] - gold[:, 2] > 60)]
q = Image.fromarray(gold.reshape(1, -1, 3).astype(np.uint8)).quantize(5)
pal += [tuple(c) for c in np.array(q.getpalette()[:15]).reshape(5, 3)]
P = np.array(pal)

def quant(rgb):
    d = ((rgb[..., None, :] - P[None, None]) ** 2 * np.array([0.3, 0.59, 0.11])).sum(-1)
    return d.argmin(-1)

def pixelize(box, w, h, bg_cut=0.5):
    x0, y0, x1, y1 = box
    rgb, k = a[y0:y1, x0:x1], key[y0:y1, x0:x1]
    lum = (rgb * [0.299, 0.587, 0.114]).sum(-1)
    qq = quant(rgb); qq[k] = -1; qq[lum < 40] = -2
    out = np.zeros((h, w, 4), np.uint8)
    for j in range(h):
        for i in range(w):
            c = qq[int(j * qq.shape[0] / h):max(int(j * qq.shape[0] / h) + 1, int((j + 1) * qq.shape[0] / h)),
                   int(i * qq.shape[1] / w):max(int(i * qq.shape[1] / w) + 1, int((i + 1) * qq.shape[1] / w))].ravel()
            if (c == -1).mean() > bg_cut: continue
            cnt = Counter(c[c >= 0].tolist())
            out[j, i] = (*pal[cnt.most_common(1)[0][0]], 255) if cnt and (c == -2).mean() < 0.5 else (*OL, 255)
    return out

wet = [pixelize(b, 32, 32) for b in boxes[:4]]

# úmido → seco: para cada cor da horta antiga, a cor mais comum no mesmo pixel do quadro seco correspondente
m = {}
for f in range(4):
    W, D = old[:, f * 32:(f + 1) * 32], old[:, (f + 4) * 32:(f + 5) * 32]
    for p, q2 in zip(W.reshape(-1, 4), D.reshape(-1, 4)):
        if p[3] and q2[3]: m.setdefault(tuple(p[:3]), Counter())[tuple(q2[:3])] += 1
dry_map = {k: v.most_common(1)[0][0] for k, v in m.items()}
def dry_px(c):
    if c in dry_map: return dry_map[c]
    r, g, b = c
    if g > r and g > b:                                    # verde → oliva
        return (int(r * 0.6 + 70), int(g * 0.75 + 25), int(b * 0.5))
    if r > 150 and r - b > 60:                             # dourado → palha desbotada
        return (int(r * 0.85 + 30), int(g * 0.8 + 30), int(b * 0.7 + 40))
    return c
def dry(img):
    o = img.copy()
    for j in range(32):
        for i in range(32):
            if o[j, i, 3]: o[j, i, :3] = dry_px(tuple(int(v) for v in o[j, i, :3]))
    return o

strip = np.concatenate(wet + [dry(t) for t in wet], 1)
Image.fromarray(strip).save(OUT)

# feixe: mesma escala aproximada do monte de toras (≈ 12 px de altura), contorno de 1 px em volta
bx = boxes[4]; h = 13; w = max(8, round((bx[2] - bx[0]) * h / (bx[3] - bx[1])))
s = pixelize(bx, w, h, 0.55)
f = s[..., 3] > 0; b = np.zeros((h + 2, w + 2, 4), np.uint8); b[1:-1, 1:-1] = s
F = b[..., 3] > 0; n = np.zeros_like(F)
n[1:] |= F[:-1]; n[:-1] |= F[1:]; n[:, 1:] |= F[:, :-1]; n[:, :-1] |= F[:, 1:]
b[n & ~F] = (*OL, 255)
Image.fromarray(b).save(OUT_SHEAF)

if len(sys.argv) > 5:
    pv = Image.new('RGBA', (8 * 34 + 40, 34), (88, 160, 64, 255))
    pv.alpha_composite(Image.fromarray(strip), (0, 1)); pv.alpha_composite(Image.fromarray(b), (8 * 34 + 10, 6))
    pv.resize((pv.width * 4, pv.height * 4), Image.NEAREST).save(sys.argv[5])
print('ok', len(pal), 'cores')

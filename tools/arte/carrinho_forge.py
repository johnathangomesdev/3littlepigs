"""Carrinho de mão a partir da folha gerada no agent-sprite-forge (rota de imagem; prompt em carrinho_fontes/).
Folha (fundo magenta), 5 peças numa linha, vista de lado, roda à direita: vazio, toras, pedras, cenouras, palha.
Saída: cart.png = tira de 5 quadros do mesmo tamanho (vazio, wood, stone, food, straw), fundo transparente,
roda encostada na base do quadro; contorno escuro de 1 px em volta da silhueta.
uso: python carrinho_forge.py <gerada.png> <saída cart.png> [largura em px da arte=24] [prévia.png]"""
import sys
from collections import Counter
import numpy as np
from PIL import Image

GEN, OUT = sys.argv[1:3]
W = int(sys.argv[3]) if len(sys.argv) > 3 else 24
OL = (35, 23, 26)                                           # #23171a, o mesmo contorno do jogo

def spans(v):
    out, s = [], None
    for i, x in enumerate(list(v) + [False]):
        if x and s is None: s = i
        if not x and s is not None: out.append((s, i)); s = None
    return out
a = np.array(Image.open(GEN).convert('RGB')).astype(int)
key = ((a[..., 0] > 170) & (a[..., 1] < 110) & (a[..., 2] > 170)) | ((a[..., 0] - a[..., 1] > 70) & (a[..., 2] - a[..., 1] > 70))   # magenta e as bordas rosadas
fg = ~key
boxes = []
for c0, c1 in [c for c in spans(fg.any(0)) if c[1] - c[0] > 20]:
    ys = np.where(fg[:, c0:c1].any(1))[0]; boxes.append((c0, ys[0], c1, ys[-1] + 1))
assert len(boxes) == 5, boxes

# paleta fixa: as cores de madeira/pedra/cenoura/palha que o jogo já usa (nada de cores lavadas de magenta)
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
pal = [hx(c) for c in '#6b4220 #8a5426 #a06a35 #c8904f #e0b77a #4a2c14 #3f434c #6b6f7a #8f949f #b3b8c2 #d7dbe2 #c85a14 #f08a24 #ffb45a #3c7a12 #4aaa12 #7cc025 #c9862a #e8b23a #f9d26a'.split()]
P = np.array(pal)
def quant(rgb):
    d = ((rgb[..., None, :] - P[None, None]) ** 2 * np.array([0.3, 0.59, 0.11])).sum(-1)
    return d.argmin(-1)

scale = W / max(b[2] - b[0] for b in boxes)                  # a mesma escala para as 5 peças
def pixelize(box):
    x0, y0, x1, y1 = box
    w, h = max(1, round((x1 - x0) * scale)), max(1, round((y1 - y0) * scale))
    rgb, k = a[y0:y1, x0:x1], key[y0:y1, x0:x1]
    lum = (rgb * [0.299, 0.587, 0.114]).sum(-1)
    qq = quant(rgb); qq[k] = -1; qq[lum < 45] = -2
    out = np.zeros((h, w, 4), np.uint8)
    for j in range(h):
        for i in range(w):
            c = qq[int(j * qq.shape[0] / h):max(int(j * qq.shape[0] / h) + 1, int((j + 1) * qq.shape[0] / h)),
                   int(i * qq.shape[1] / w):max(int(i * qq.shape[1] / w) + 1, int((i + 1) * qq.shape[1] / w))].ravel()
            if (c == -1).mean() > 0.55: continue
            cnt = Counter(c[c >= 0].tolist())
            out[j, i] = (*pal[cnt.most_common(1)[0][0]], 255) if cnt and (c == -2).mean() < 0.45 else (*OL, 255)
    return out

pieces = [pixelize(b) for b in boxes]
FW, FH = max(p.shape[1] for p in pieces) + 2, max(p.shape[0] for p in pieces) + 2
frames = []
for p in pieces:
    f = np.zeros((FH, FW, 4), np.uint8)
    h, w = p.shape[:2]; y0, x0 = FH - 1 - h, (FW - w) // 2
    f[y0:y0 + h, x0:x0 + w] = p
    F = f[..., 3] > 0; n = np.zeros_like(F)
    n[1:] |= F[:-1]; n[:-1] |= F[1:]; n[:, 1:] |= F[:, :-1]; n[:, :-1] |= F[:, 1:]
    f[n & ~F] = (*OL, 255)                                    # contorno de 1 px em volta
    frames.append(f)
strip = np.concatenate(frames, 1)
Image.fromarray(strip).save(OUT)
if len(sys.argv) > 4:
    pv = Image.new('RGBA', (strip.shape[1] + 8, FH + 8), (88, 160, 64, 255))
    pv.alpha_composite(Image.fromarray(strip), (4, 4))
    pv.resize((pv.width * 8, pv.height * 8), Image.NEAREST).save(sys.argv[4])
print('ok', FW, FH)

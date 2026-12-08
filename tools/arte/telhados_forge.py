"""Telhados das casas de madeira e de pedra a partir da casa redesenhada no agent-sprite-forge (a casa atual como
referência, pedido: "a mesma casa, só o telhado com telhas separadas"). A imagem gerada é reduzida para o tamanho do
sprite (voto da maioria em cada célula, com as cores da própria casa) e só os pixels do telhado são trocados:
paredes, janelas, porta, chaminé e contorno continuam os da arte atual.
uso: python telhados_forge.py <casa.png do jogo> <gerada.png> <saída.png> <cores do telhado separadas por vírgula> [fração da junta, padrão 0.25]"""
import sys
from collections import Counter
import numpy as np
from PIL import Image

src, gen, out, roofcols = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4].split(',')
DARK = 0.25 if len(sys.argv) < 6 else float(sys.argv[5])          # fração da célula para a junta escura ganhar o voto
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
ROOF = [hx(c) for c in roofcols]
cur = Image.open(src).convert('RGBA'); px = cur.load(); W, H = cur.size
g = np.array(Image.open(gen).convert('RGB')).astype(int)
key = (g[..., 0] > 180) & (g[..., 1] < 90) & (g[..., 2] > 180)
ys, xs = np.where(~key); g = g[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; key = key[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
# a mesma caixa da arte atual (pode ter margem transparente)
a = np.array(cur)[..., 3] > 0; cy, cx = np.where(a); bx0, by0, bx1, by1 = cx.min(), cy.min(), cx.max() + 1, cy.max() + 1
pal = sorted({px[x, y][:3] for y in range(H) for x in range(W) if px[x, y][3]})
P = np.array(pal)
q = ((g[..., None, :] - P[None, None]) ** 2 * [0.3, 0.59, 0.11]).sum(-1).argmin(-1); q[key] = -1
bw, bh = bx1 - bx0, by1 - by0; sh, sw = q.shape
lum = lambda c: 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]
n = 0
for y in range(by0, by1):
    for x in range(bx0, bx1):
        p = px[x, y]
        if not p[3] or p[:3] not in ROOF: continue
        j0, j1 = int((y - by0) * sh / bh), max(int((y - by0) * sh / bh) + 1, int((y - by0 + 1) * sh / bh))
        i0, i1 = int((x - bx0) * sw / bw), max(int((x - bx0) * sw / bw) + 1, int((x - bx0 + 1) * sw / bw))
        c = q[j0:j1, i0:i1].ravel(); c = c[c >= 0]
        if not len(c): continue
        cnt = Counter(c.tolist())
        # junta escura fina: ganha se cobre um quarto da célula (senão as telhas viram uma mancha só)
        dk = [(k2, v) for k2, v in cnt.items() if lum(pal[k2]) < lum(ROOF[0]) - 30 and pal[k2] in ROOF]
        k = max(dk, key=lambda t: t[1])[0] if dk and sum(v for _, v in dk) >= DARK * len(c) else cnt.most_common(1)[0][0]
        if pal[k] in ROOF: px[x, y] = pal[k] + (p[3],); n += 1     # só cor de telhado entra no telhado
cur.save(out); print('ok', n, 'pixels do telhado')

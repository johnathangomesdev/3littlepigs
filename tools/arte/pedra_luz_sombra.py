"""Casa de pedra: variação de luz e sombra nos blocos, no padrão da torre de pedra (tower2.png).
Cada bloco (área contínua do tom de bloco #a1a2ab) sorteia: normal, escuro (#787b88) ou com brilho no topo (#d4d4d7);
a linha logo abaixo de madeira/contorno (beiral, vigas, janelas) vira sombra (#575a66), e a junta debaixo de
cada junta vertical escurece (#363840), como na torre.
uso: python pedra_luz_sombra.py <entrada.png> <saída.png>"""
import sys, random
from PIL import Image

hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
W, A, L, M, D, O = hx('#d4d4d7'), hx('#a1a2ab'), hx('#787b88'), hx('#575a66'), hx('#363840'), hx('#23171a')
STONE = {W, A, L, M, D}
im = Image.open(sys.argv[1]).convert('RGBA'); px = im.load(); w, h = im.size
rgb = lambda x, y: px[x, y][:3] if 0 <= x < w and 0 <= y < h and px[x, y][3] else None
rnd = random.Random(7)

# blocos = componentes 4-conexos do tom A
seen = set(); blocks = []
for y in range(h):
    for x in range(w):
        if (x, y) in seen or rgb(x, y) != A: continue
        st = [(x, y)]; seen.add((x, y)); comp = []
        while st:
            a, b = st.pop(); comp.append((a, b))
            for c, d in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                if (c, d) not in seen and rgb(c, d) == A: seen.add((c, d)); st.append((c, d))
        blocks.append(comp)

for comp in blocks:
    if len(comp) < 6: continue
    r = rnd.random(); top = min(y for _, y in comp)
    if r < 0.22:                                   # bloco na sombra
        for x, y in comp: px[x, y] = L + (255,)
    elif r < 0.50:                                 # bloco com brilho na face de cima
        for x, y in comp:
            if y == top: px[x, y] = W + (255,)
    # um pixel escuro no canto de baixo à direita (desgaste), como os pontos 'd' da torre
    if r >= 0.22 and rnd.random() < 0.5:
        x, y = max(comp, key=lambda p: (p[1], p[0])); px[x, y] = L + (255,)

# sombra projetada: pedra logo abaixo de madeira/contorno/telhado vira M
orig = im.copy().load()
for y in range(1, h):
    for x in range(w):
        c = orig[x, y][:3] if orig[x, y][3] else None
        up = orig[x, y - 1][:3] if orig[x, y - 1][3] else None
        if c in (A, W, L) and up is not None and up not in STONE: px[x, y] = M + (255,)
# pé da junta vertical: onde a junta (M) encontra a junta horizontal, escurece (D)
orig = im.copy().load()
for y in range(h - 1):
    for x in range(w):
        if orig[x, y][3] and orig[x, y][:3] == M and orig[x, y + 1][3] and orig[x, y + 1][:3] == M:
            l = orig[x - 1, y][:3] if x > 0 and orig[x - 1, y][3] else None
            rr = orig[x + 1, y][:3] if x < w - 1 and orig[x + 1, y][3] else None
            if l in (A, W, L) and rr in (A, W, L): px[x, y] = D + (255,)
im.save(sys.argv[2]); print('ok', len(blocks), 'blocos')

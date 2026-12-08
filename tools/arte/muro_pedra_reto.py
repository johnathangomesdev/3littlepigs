"""Muro e portão de pedra retos, no estilo da torre de pedra (topo plano, sem pilar arredondado).
Gera assets/buildings/fence_stone.png e gate_stone.png: 16 quadros de 18x24 (índice = máscara N=1, L=2, S=4, O=8),
âncora no centro de baixo; o ladrilho ocupa as linhas 8..23 do quadro.
O muro tem a altura do antigo (sobe 5 px acima do ladrilho). Vista 3/4: face de cima clara (#d4d4d7, lajes) e face da frente com os blocos da torre (luz e sombra).
uso: python muro_pedra_reto.py <assets/buildings>"""
import sys, os, random
from PIL import Image

OUT = sys.argv[1]
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
W, A, L, M, D, O = [hx(c) for c in ['#d4d4d7', '#a1a2ab', '#787b88', '#575a66', '#363840', '#23171a']]
WM, WF, WJ, WH, WL, WG = [hx(c) for c in ['#331a15', '#4a2217', '#934b1e', '#b46529', '#da8738', '#f9a94a']]
FW, FH = 18, 24
TOP0, FRONT0, FRONT1 = 3, 7, 23           # face de cima: linhas 3..6; frente: 7..22; linha 23 = contorno de baixo
CX0, CX1 = 4, 13                          # miolo (largura 10)
rnd = lambda *a: random.Random(repr(a)).random()

def brick(x, y):                          # blocos da parede da torre: fiadas de 4+1, juntas desencontradas
    yy = y - FRONT0 - 1                   # 1ª linha da frente é sombra; depois 3 fiadas de 4+1
    course, r = divmod(yy, 5)
    if r == 4: return M
    Wd = [6, 5, 5]; off = (course * 5) % 16; xx = (x - 1 + off) % 16; a = 0           # período 16 = emenda com o vizinho
    for bi, w in enumerate(Wd):
        if xx < a + w: break
        a += w
    if xx == a + w - 1: return M if r < 3 else D
    k = rnd('b', course, bi)
    if k < 0.22: return L
    if k < 0.5 and r == 0: return W
    return A

def top(x, y):                            # face de cima: lajes claras com junta suave
    if y % 8 == 3 or ((x - 1) % 8 == 7 and y >= TOP0): return A
    return W

def frame(mask, gate):
    n, e, s, w = mask & 1, mask & 2, mask & 4, mask & 8
    if gate: e, w = 1, 1                  # portão sempre com as laterais
    cells = {}
    x0 = 0 if w else CX0; x1 = FW - 1 if e else CX1
    for y in range(TOP0, FRONT0):         # face de cima da parte leste-oeste
        for x in range(x0, x1 + 1): cells[(x, y)] = 'top'
    for y in range(FRONT0, FRONT1 + 1):   # frente
        for x in range(x0, x1 + 1): cells[(x, y)] = 'front'
    if n:                                 # muro para o norte: a face de cima sobe até a borda do quadro
        for y in range(0, TOP0):
            for x in range(CX0, CX1 + 1): cells[(x, y)] = 'top'
    if s:                                 # muro para o sul: a face de cima desce até embaixo (a frente fica no ladrilho de baixo)
        for y in range(TOP0, FH):
            for x in range(CX0, CX1 + 1): cells[(x, y)] = 'top'
    if gate:                              # porta de madeira no meio da frente
        for y in range(FRONT0 + 1, FRONT1 + 1):
            for x in range(4, 14): cells[(x, y)] = 'door'
    img = Image.new('RGBA', (FW, FH), (0, 0, 0, 0)); px = img.load()
    inside = lambda x, y: (x, y) in cells
    for (x, y), k in cells.items():
        # contorno: borda da silhueta (menos onde o muro continua para fora do quadro)
        edge = False
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            xx, yy = x + dx, y + dy
            if 0 <= xx < FW and 0 <= yy < FH:
                if not inside(xx, yy): edge = True
            else:
                if dx == 1 and not e or dx == -1 and not w or dy == -1 and not n or dy == 1 and not (s and CX0 <= x <= CX1): edge = True
        if edge: c = O
        elif k == 'top': c = top(x, y)
        elif k == 'front':
            c = D if y == FRONT0 else brick(x, y)      # sombra logo abaixo da face de cima (como na torre)
        else:                                          # porta
            dx = x - 4
            if y == FRONT0 + 1 or dx in (0, 9): c = O              # vão da porta
            elif dx in (1, 8) or y == FRONT0 + 2: c = WF             # batente
            elif y in (FRONT0 + 5, FRONT1 - 3): c = WJ               # travessas
            else: c = (WL if dx % 2 else WH)
            if dx == 7 and y == FRONT0 + 9: c = WG                   # argola
        px[x, y] = c + (255,)
    # frente encosta em face de cima que desce (sul): separa com sombra
    for y in range(FRONT0, FRONT1 + 1):
        for x in (CX0 - 1, CX1 + 1):
            if s and inside(x, y) and cells[(x, y)] == 'front' and px[x, y][:3] != O: px[x, y] = D + (255,)
    return img

for name, gate in (('fence_stone', False), ('gate_stone', True)):
    strip = Image.new('RGBA', (FW * 16, FH), (0, 0, 0, 0))
    for m in range(16): strip.paste(frame(m, gate), (m * FW, 0))
    strip.save(os.path.join(OUT, name + '.png'))
print('ok')

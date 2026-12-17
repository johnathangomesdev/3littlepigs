"""Cerejeira (assets/props/tree3.png) desenhada por codigo (agent-sprite-forge codeart2d, sem modelo de imagem).
Copa de guarda-chuva em tres lobos, sombra rosa-escura embaixo e do lado direito, brilho no alto a esquerda,
tronco marrom-avermelhado com raiz aberta e dois gravetos (referencia do usuario: .forge/sakura/ref_sakura.png).
Mesmo tamanho (32x48) e mesma ancora das outras arvores (centro, altura-2).
Uso: python tools/arte/sakura_forge.py <saida.pixelspec.json>   e depois render_pixelspec.py --spec <json> ...
"""
import json, sys

W, H = 30, 44          # arte dentro do canvas 32x48, com 1 px de margem para o contorno
OX, OY = 1, 1

CIRCLES = [(15, 8, 8), (7, 12, 7), (23, 12, 7), (3, 16, 3), (26, 16, 3), (15, 14, 9),
           (7, 19, 5), (15, 20, 5), (23, 19, 5), (11, 18, 4), (19, 18, 4)]


def hash2(x, y, s=0):
    h = (x * 374761393 + y * 668265263 + s * 2246822519) & 0xFFFFFFFF
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((h ^ (h >> 16)) & 0xFFFF) / 65535.0


def in_canopy(x, y):
    return any((x - cx) ** 2 + (y - cy) ** 2 <= r * r for cx, cy, r in CIRCLES)


grid = [['.'] * W for _ in range(H)]

# ---- tronco (por baixo da copa) ----
for y in range(19, 44):
    if y < 40:   # reto, 6 px, leve curva
        cx = 15 + (1 if y < 31 else 0)
        x0, x1 = cx - 2, cx + 3
    else:        # raiz abrindo so nas 4 ultimas linhas
        f = y - 39
        x0, x1 = 13 - f // 2 - (1 if f > 2 else 0), 18 + (f + 1) // 2 + (1 if f > 2 else 0)
    for x in range(x0, x1 + 1):
        t = (x - x0) / max(1, (x1 - x0))
        c = 'v' if t < 0.3 else ('u' if t < 0.7 else 't')
        if hash2(x, y, 3) > 0.9 and c == 'u':
            c = 't'
        grid[y][x] = c
# gravetos
for (x, y) in [(11, 33), (10, 32), (10, 31), (20, 31), (21, 30), (22, 30), (22, 29)]:
    grid[y][x] = 'u'
# fresta escura na base do tronco
for x in range(14, 17):
    grid[43][x] = 't'

# ---- copa ----
mask = [[in_canopy(x, y) for x in range(W)] for y in range(H)]


def inside(x, y):
    return 0 <= x < W and 0 <= y < H and mask[y][x]


# tira pontas de 1 px (so 1 vizinho): o contorno ficava espetado
for _ in range(2):
    for y in range(H):
        for x in range(W):
            if mask[y][x] and sum(inside(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))) < 2:
                mask[y][x] = False


HX, HY, HR = 12, 8, 9.5   # miolo iluminado (alto, a esquerda)
for y in range(H):
    for x in range(W):
        if not mask[y][x]:
            continue
        n = hash2(x, y)
        below = 0
        while inside(x, y + below + 1) and below < 6:
            below += 1
        right = 0
        while inside(x + right + 1, y) and right < 6:
            right += 1
        d = ((x - HX) ** 2 + (y - HY) ** 2) ** 0.5
        c = 'c'
        if d < HR - 3 * n:
            c = 'd'
        elif d < HR + 3 and n > 0.72:
            c = 'd'
        sh = below + (n - 0.5) * 1.4
        if sh < 1.0:
            c = 'a'
        elif sh < 2.6 and c != 'd':
            c = 'b'
        elif sh < 3.6 and c == 'c' and n > 0.5:
            c = 'b'
        if right < 2 and c == 'c':
            c = 'b'
        if c == 'd' and right < 3:
            c = 'c'
        if c == 'd' and hash2(x, y, 9) > 0.965:
            c = 'e'
        grid[y][x] = c

# sombra da copa no alto do tronco
for y in range(30, 33):
    for x in range(W):
        if grid[y][x] in 'vut' and inside(x, y - 1) is False and any(inside(x, yy) for yy in range(y - 4, y)):
            grid[y][x] = 't'

rows = [''.join(r) for r in grid]
spec = {
    'schema': 'codeart2d.pixelspec.v1', 'name': 'tree3', 'canvas': [32, 48], 'anchor_px': [16, 45],
    'palette': {'k': '#4a1530', 'n': '#2b1713', 'a': '#c23468', 'b': '#ed4a77', 'c': '#fc7e94', 'd': '#feb1b7', 'e': '#ffe0e6',
                'v': '#a06a5a', 'u': '#7c4a40', 't': '#52302c'},
    'outline': {'mode': 'selout', 'color': 'k', 'map': {'a': 'k', 'b': 'k', 'c': 'k', 'd': 'k', 'e': 'k', 'v': 'n', 'u': 'n', 't': 'n'}},
    'layers': [{'name': 'tree', 'origin': [OX, OY], 'rows': rows}],
}
out = sys.argv[1] if len(sys.argv) > 1 else 'sakura.pixelspec.json'
with open(out, 'w', encoding='utf-8') as f:
    json.dump(spec, f, indent=1)
print('\n'.join(rows))

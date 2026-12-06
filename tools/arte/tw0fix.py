import sys, colorsys, numpy as np
from PIL import Image
a = np.array(Image.open(sys.argv[1]).convert('RGBA')).astype(int); out = sys.argv[2]
DARK = (35, 23, 26, 255)
H, W = a.shape[:2]
for y in range(H):
    for x in range(W):
        r, g, b, al = a[y, x]
        if not al: continue
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        if s < 0.15 and 0.25 < v < 0.9: a[y, x, 3] = 0            # cinza do print = transparente
# alarga até 32 duplicando colunas internas quase iguais à vizinha (uma de cada lado do centro)
def widen(a, n):
    for k in range(n):
        w = a.shape[1]; mid = w // 2
        rng = range(4, mid - 2) if k % 2 == 0 else range(mid + 2, w - 4)
        best = min(rng, key=lambda x: np.abs(a[:, x] - a[:, x - 1]).sum())
        a = np.insert(a, best, a[:, best], axis=1)
    return a
a = widen(a, max(0, 32 - W)); H, W = a.shape[:2]
op = a[..., 3] > 0
top = next(y for y in range(H) if op[y].sum() >= W - 2)          # primeira linha cheia
for y in range(H):
    xs = np.where(op[y])[0]
    if not len(xs): continue
    if y >= top:
        a[y, 0] = DARK; a[y, W - 1] = DARK                        # laterais retas
    else:
        a[y, xs[0]] = DARK; a[y, xs[-1]] = DARK
a[H - 1, op[H - 1]] = DARK
Image.fromarray(a.astype(np.uint8)).save(out); print(a.shape, 'top', top)

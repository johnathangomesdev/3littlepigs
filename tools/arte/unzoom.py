"""lê um print ampliado de pixel art e devolve os pixels nativos (WxH): acha escala e deslocamento por eixo (menor variação dentro dos blocos)."""
import sys, numpy as np
from PIL import Image
src, dst, W, H = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
a = np.array(Image.open(src).convert('RGB')).astype(float)
def fit(a, N):  # a: (L, M, 3) ao longo do eixo 0
    L = a.shape[0]; best = None
    for s in np.arange(L / (N + 1.5), L / (N - 0.5), 0.01):
        for o in np.arange(-s / 2, L - N * s + s / 2 + 0.01, 0.25):
            if o + N * s > L + s / 3 or o < -s / 3: continue
            err = 0
            for i in range(N):
                lo, hi = int(round(o + i * s + 1)), int(round(o + (i + 1) * s - 1))
                lo, hi = max(0, lo), min(L, hi)
                if hi - lo < 1: continue
                err += a[lo:hi].std(0).sum()
            if best is None or err < best[0]: best = (err, s, o)
    return best[1], best[2]
sy, oy = fit(a, H); sx, ox = fit(a.transpose(1, 0, 2), W)
o = np.zeros((H, W, 3), np.uint8)
for y in range(H):
    for x in range(W):
        cy, cx = int(oy + (y + 0.5) * sy), int(ox + (x + 0.5) * sx)
        blk = a[max(0, cy - 1):cy + 2, max(0, cx - 1):cx + 2].reshape(-1, 3)
        vals, cnt = np.unique(blk.astype(int), axis=0, return_counts=True); o[y, x] = vals[cnt.argmax()]
Image.fromarray(o).save(dst); print(dst, 'scale', round(sx, 3), round(sy, 3), 'off', ox, oy)

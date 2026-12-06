"""estreita sem redimensionar: apaga colunas/linhas inteiras quase iguais à vizinha (texturas repetidas), mantendo as bordas."""
import sys, numpy as np
from PIL import Image
src, dst, W, H = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
a = np.array(Image.open(src).convert('RGBA')).astype(int)
ys, xs = np.where(a[..., 3] > 0); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
def shrink(a, n, keep=3):
    side = 0
    for _ in range(n):
        w = a.shape[1]; mid = w // 2
        rng = range(keep, mid - 2) if side == 0 else range(mid + 2, w - keep)
        best = min(rng, key=lambda x: np.abs(a[:, x] - a[:, x - 1]).sum())
        a = np.delete(a, best, axis=1); side ^= 1
    return a
a = shrink(a, max(0, a.shape[1] - W))
a = shrink(a.transpose(1, 0, 2), max(0, a.shape[0] - H)).transpose(1, 0, 2)
o = np.zeros((H, W, 4), np.uint8); h, w = a.shape[:2]; o[H - h:, (W - w) // 2:(W - w) // 2 + w] = a
Image.fromarray(o).save(dst); print(dst, a.shape[1], a.shape[0])

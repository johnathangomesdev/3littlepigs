"""Le uma pose gerada (pixel_look ask-pose + route_media) na grade do mestre e devolve o quadro 1x no tamanho do quadro do jogo.
Uso: python tools/arte/forge_pose_read.py --take generated.png --request <pasta do ask-pose> --frame <quadro 0 do jogo, PNG 1x> --out pose.png [--margin 3]
O pixel_look.py pose do Forge falha (broadcast) quando so uma faixa pequena muda, entao a leitura e feita aqui: cada celula da grade (cell px, origem masterAt) vira UM pixel (mediana do miolo da celula); verde = transparente; cores a menos de 28 de uma cor do mestre viram a do mestre."""
import argparse, json, pathlib
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--take'); ap.add_argument('--request'); ap.add_argument('--frame'); ap.add_argument('--out'); ap.add_argument('--margin', type=int, default=3)
a = ap.parse_args()
req = json.loads((pathlib.Path(a.request) / 'request.json').read_text(encoding='utf8'))
cell, (mx, my), (mw, mh) = req['cell'], req['masterAt'], req['master']['size']
M = a.margin
gen = np.array(Image.open(a.take).convert('RGB')).astype(int)
frame = Image.open(a.frame).convert('RGBA'); F = np.array(frame)
ys, xs = np.nonzero(F[..., 3] > 0); fx0, fy0 = xs.min(), ys.min()    # canto do mestre dentro do quadro do jogo
assert xs.max() - fx0 + 1 == mw and ys.max() - fy0 + 1 == mh, ('tamanho do mestre difere do quadro', xs.max() - fx0 + 1, mw, ys.max() - fy0 + 1, mh)
key = np.array({'green': (0, 255, 0), 'magenta': (255, 0, 255), 'blue': (0, 0, 255)}[req['key']])
pal = [tuple(int(v) for v in c) for c in np.unique(F[F[..., 3] > 0][:, :3], axis=0)]
out = np.zeros_like(F); same = tot = 0
for j in range(-M, mh + M):
    for i in range(-M, mw + M):
        x0, y0 = (mx + i) * cell, (my + j) * cell
        if x0 < 0 or y0 < 0 or x0 + cell > gen.shape[1] or y0 + cell > gen.shape[0]: continue
        blk = gen[y0 + cell // 4: y0 + 3 * cell // 4, x0 + cell // 4: x0 + 3 * cell // 4].reshape(-1, 3); c = np.median(blk, axis=0)
        if np.abs(c - key).sum() < 120: continue
        c = tuple(int(v) for v in c)
        if req['key'] == 'magenta' and c[0] > c[1] + 50 and c[2] > c[1] + 50 and c not in pal: continue   # sobra da cor-chave nas bordas
        near = min(pal, key=lambda q: sum(abs(q[k] - c[k]) for k in range(3)))
        if sum(abs(near[k] - c[k]) for k in range(3)) < 28: c = near
        tx, ty = fx0 + i, fy0 + j
        if 0 <= tx < F.shape[1] and 0 <= ty < F.shape[0]: out[ty, tx] = (*c, 255)
for j in range(mh):
    for i in range(mw):
        if F[fy0 + j, fx0 + i, 3]:
            tot += 1; same += int(out[fy0 + j, fx0 + i, 3] and tuple(out[fy0 + j, fx0 + i, :3]) == tuple(F[fy0 + j, fx0 + i, :3]))
Image.fromarray(out).save(a.out)
print(json.dumps({'cells_do_mestre_iguais_pct': round(100 * same / tot, 1), 'saida': a.out}))
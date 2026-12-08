"""Telhados das casas de madeira e de pedra com telhas separadas (antes: riscos contínuos do topo até as pontas).
Cada água do telhado é refeita em faixas na direção da descida (como os riscos antigos), mas cada faixa é cortada
em telhas, desencontradas da faixa vizinha: junta escura entre as faixas, sombra na ponta de baixo de cada telha
e brilho na de cima. Mantém a cumeeira, o contorno e as sombras do oitão; usa só as cores que o telhado já tinha.
uso: python telhado_telhas.py <assets/buildings>"""
import sys, os
from PIL import Image

SRC = sys.argv[1]
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
# casa: (cumeeira x, última linha do telhado, base, meio-escuro, junta, brilho)
ROOF = {
    'house_wood':  (24, 44, hx('#b0503b'), hx('#783228'), hx('#642c24'), hx('#eaa078')),
    'house_brick': (32.5, 48, hx('#6686a2'), hx('#55708b'), hx('#3c4d62'), hx('#8ca9be')),
}
BAND, TILE = 4, 4                          # largura da faixa (em x+y) e comprimento da telha (em linhas)
for name, (xr, ymax, B, Mm, J, HL) in ROOF.items():
    p = os.path.join(SRC, name + '.png'); im = Image.open(p).convert('RGBA'); px = im.load()
    roof = {B, Mm, J}
    for y in range(ymax + 1):
        for x in range(im.width):
            c = px[x, y]
            if not c[3] or c[:3] not in roof: continue
            left = x < xr
            d = (x + y) if left else (y - x + im.width)            # constante ao longo da descida de cada água
            k, r = divmod(d, BAND)
            if r == BAND - 1: col = J                                # junta entre as faixas
            else:
                t = (y + (k % 2) * (TILE // 2)) % TILE              # telhas desencontradas
                if t == TILE - 1: col = J                            # corte entre uma telha e a de baixo
                elif t == TILE - 2: col = Mm                         # sombra na ponta de baixo
                elif t == 0 and r == (0 if left else BAND - 2): col = HL   # brilho na quina de cima
                else: col = B
            px[x, y] = col + (c[3],)
    im.save(p)
print('ok')

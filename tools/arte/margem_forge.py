# Plantas de margem de lago, 6 quadros de 8x8 px de arte (assets/ground/shore.png). Rodar na raiz: python tools/arte/margem_forge.py
# 0 taboa  1 junco  2 iris azul  3 samambaia  4 vitoria-regia com flor (vai na agua rasa)  5 mato com florzinhas brancas
from PIL import Image
P = {'g': '#4f9a3c', 'l': '#86cc5c', 'd': '#2f6b2a', 'b': '#8a5a2b', 'B': '#4e2f16', 'v': '#8f7bff', 'V': '#5b46c9', 'w': '#ffffff', 'p': '#ff8fb1', 'y': '#ffd23f'}
F = [
 ["....BB..", "....bb..", "....bb..", "....Bb..", ".l..g...", ".g..g.l.", "dgl.gdg.", "dgggggd."],
 ["..l.....", "..g..l..", ".lg..g..", ".gg.lg.l", ".gd.gg.g", "ggd.gdgg", "gdggddgd", "ddddddd."],
 ["...vv...", "..vVvv..", "...vv...", "...g....", ".l.g.g..", ".lgggl..", "gggdggg.", ".dd.dd.."],
 ["...l....", "..lgl...", ".lgglgl.", "lgg.ggl.", ".gdgggd.", "..gdgd..", "...dd...", "........"],
 ["...pp...", "..pyp...", "...pp...", "..gggg..", ".ggggdg.", ".gdgggg.", "..gggg..", "........"],
 ["..w...w.", ".www.www", "..y...y.", ".lg.l.g.", ".gg.gggl", "ggdgggdg", "gdddgdd.", "dd.dddd."],
]
im = Image.new('RGBA', (8 * len(F), 8), (0, 0, 0, 0))
for i, rows in enumerate(F):
    assert len(rows) == 8 and all(len(r) == 8 for r in rows), i
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c != '.': im.putpixel((i * 8 + x, y), tuple(int(P[c][k:k + 2], 16) for k in (1, 3, 5)) + (255,))
im.save('assets/ground/shore.png')
bg = Image.new('RGBA', (8 * len(F) + 4, 12), (60, 120, 50, 255)); bg.alpha_composite(im, (2, 2)); bg.resize((bg.width * 14, bg.height * 14), Image.NEAREST).save('shore_preview.png')

# Indicadores em pixel art (gota = horta seca, estrela = prioridade, exclamacao = colheita pronta).
# Rodar na raiz do repo: python tools/arte/indicadores_forge.py  -> assets/props/ind_*.png
from PIL import Image
K = '#24151c'
ICONS = {
 'ind_drop': ({'k': K, 'b': '#4fb3ff', 'd': '#2b7fd1', 'w': '#e8f6ff'}, [
  "....k....", "...kbk...", "...kbk...", "..kbbbk..", "..kbbbk..", ".kbwbbbk.",
  ".kbwbbbk.", "kbbwbbbdk", "kbbbbbbdk", "kbbbbbddk", ".kbbbddk.", "..kkkkk.."]),
 'ind_star': ({'k': K, 'y': '#ffd23f', 'h': '#fff3a8', 'o': '#e8a317'}, [
  ".....k.....", "....kyk....", "....kyk....", "kkkkkykkkkk", "kyhhyyyyyok", ".kyhyyyyok.",
  "..kyyyyok..", "..kyyyyok..", ".kyyykyyok.", ".kyykkkyok.", ".kk.....kk."]),
 'ind_bang': ({'k': K, 'y': '#ffd23f', 'h': '#fff3a8', 'o': '#e8a317'}, [
  ".kkk.", "kyhyk", "kyhyk", "kyhyk", "kyyok", "kyyok", "kyyok", ".kyk.", ".kok.", ".kkk.",
  ".....", ".kkk.", "kyyok", "kyyok", ".kkk."]),
}
for name, (pal, rows) in ICONS.items():
    assert len({len(r) for r in rows}) == 1, name
    im = Image.new('RGBA', (len(rows[0]), len(rows)), (0, 0, 0, 0))
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c != '.': im.putpixel((x, y), Image.new('RGB', (1, 1), pal[c]).getpixel((0, 0)) + (255,))
    im.save(f'assets/props/{name}.png')

"""Monta os quadros de "levou golpe" gerados no Sprite Forge dentro dos arquivos do jogo.
Uso (raiz do repo): python tools/arte/forge_hit_assemble.py <pasta com hit_<nome>_A.png / _B.png>
 lobos: acrescenta 2 quadros no fim de assets/wolves/<look>.png (A = gemido, B = susto); WOLF_SHEET[look].n = quadros da folha original
 porquinhos: assets/pigs/hit_<id>.png = tira de 2 quadros 24x21 [A, B]"""
import sys, pathlib
from PIL import Image
src = pathlib.Path(sys.argv[1]); root = pathlib.Path('.')
N = {'grey': (35, 24), 'archer': (39, 28), 'alpha': (38, 26)}
for look, (w, n) in N.items():
    a, b = src / f'hit_wolf_{look}_A.png', src / f'hit_wolf_{look}_B.png'
    if not (a.exists() and b.exists()): print('sem quadros para o lobo', look); continue
    sheet = Image.open(root / 'assets/wolves' / f'{look}.png').convert('RGBA')
    if sheet.width != n * w: print('folha ja tem os quadros extras?', look, sheet.width, n * w); sheet = sheet.crop((0, 0, n * w, sheet.height))
    out = Image.new('RGBA', (sheet.width + 2 * w, sheet.height), (0, 0, 0, 0)); out.paste(sheet, (0, 0))
    for i, f in enumerate((a, b)):
        fr = Image.open(f).convert('RGBA'); assert fr.size == (w, sheet.height), (look, fr.size); out.alpha_composite(fr, (sheet.width + i * w, 0))
    out.save(root / 'assets/wolves' / f'{look}.png'); print('lobo', look, sheet.width, '->', out.width)
(root / 'assets/pigs').mkdir(exist_ok=True)
for pid in ('pratico', 'valente', 'esperto'):
    a, b = src / f'hit_pig_{pid}_A.png', src / f'hit_pig_{pid}_B.png'
    if not (a.exists() and b.exists()): print('sem quadros para o porquinho', pid); continue
    out = Image.new('RGBA', (48, 21), (0, 0, 0, 0))
    for i, f in enumerate((a, b)):
        fr = Image.open(f).convert('RGBA'); assert fr.size == (24, 21), (pid, fr.size); out.alpha_composite(fr, (i * 24, 0))
    out.save(root / 'assets/pigs' / f'hit_{pid}.png'); print('porquinho', pid)
"""Gera jogar.html a partir de index.html: tira o botao/painel DEV e a dica F2 e liga window.NO_DEV. Rodar na raiz: python tools/make_jogar.py"""
import re, pathlib
h = pathlib.Path('index.html').read_text(encoding='utf8').replace('\r\n', '\n')
for pat in (r'(?m)^\s*<button id="dev-btn".*\n', r'(?m)^\s*<div id="dev-panel".*\n', r'(?m)^\s*<div><b>F2</b> modo DEV</div>\n'):
    h, n = re.subn(pat, '', h); assert n == 1 or 'F2' in pat, pat   # a dica F2 saiu das Configuracoes na v1.35
assert '<script src="i18n.js"></script>' in h
h = h.replace('<script src="game.js"></script>', '<script>window.NO_DEV = true;</script>\n<script src="game.js"></script>')
pathlib.Path('jogar.html').write_text(h.replace('\n', '\r\n'), encoding='utf8', newline='')
print('jogar.html gerado')

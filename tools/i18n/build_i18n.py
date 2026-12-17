"""Regera o bloco `const I18N = {...}` do i18n.js a partir de tools/i18n/*.txt. Rodar na raiz do repo: python tools/i18n/build_i18n.py
- tr1..tr4.txt: linhas `N || EN || ES || DE || ZH || JA`, N = posicao (1..518) em keys_frozen.json (chaves em portugues da v1.33; NAO reordene)
- extras.txt: linhas `trecho em PT || EN || ES || DE || ZH || JA` (texto novo entra aqui; nao muda os indices)
Mais simples para texto novo: acrescente uma linha no extras.txt e rode o script."""
import json, pathlib
here = pathlib.Path(__file__).parent
keys = json.load(open(here / 'keys_frozen.json', encoding='utf8'))
D = {l: {} for l in ['en', 'es', 'de', 'zh', 'ja']}
rd = lambda f: (here / f).read_text(encoding='utf-8-sig').splitlines()
for f in ['tr1.txt', 'tr2.txt', 'tr3.txt', 'tr4.txt']:
    for line in rd(f):
        if not line.strip(): continue
        p = [x.strip() for x in line.split(' || ')]; assert len(p) == 6, line[:60]
        for l, t in zip(D, p[1:]): D[l][keys[int(p[0]) - 1]] = t
for line in rd('extras.txt'):
    if not line.strip(): continue
    p = [x.strip() for x in line.split(' || ')]; assert len(p) == 6, line[:60]
    for l, t in zip(D, p[1:]): D[l][p[0]] = t
body = ',\n'.join('  %s: {\n%s\n  }' % (l, ',\n'.join('    %s: %s' % (json.dumps(k, ensure_ascii=False), json.dumps(v, ensure_ascii=False)) for k, v in D[l].items())) for l in D)
js = pathlib.Path('i18n.js'); s = js.read_text(encoding='utf8')
a = s.index('const I18N = {'); b = s.index('// ---- motor ----')
js.write_text(s[:a] + 'const I18N = {\n' + body + '\n};\n\n' + s[b:], encoding='utf8')
print('i18n.js atualizado:', {l: len(D[l]) for l in D})
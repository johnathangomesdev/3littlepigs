"""Bichos do cenário (borboleta, abelha, sapo, coelho): escreve os PixelSpec em bichos_fontes/ e renderiza com o codeart2d.

python tools/arte/cenario_forge.py <pasta skills/codeart2d/scripts> [nomes...]   (rodar na raiz do repo; grava assets/props/)
Os desenhos vão sem contorno; o contorno #24151c de 1 px é posto aqui, quadro a quadro. Cada PNG é uma tira de quadros.
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile

K = "#24151c"


def contorno(linhas):
    h, w = len(linhas), len(linhas[0])
    out = [list(l) for l in linhas]
    for y in range(h):
        for x in range(w):
            if linhas[y][x] != ".":
                continue
            if any(0 <= x + i < w and 0 <= y + j < h and linhas[y + j][x + i] not in ".k" for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                out[y][x] = "k"
    return ["".join(l) for l in out]


BORBOLETA = [
    ["........", ".aa..aa.", ".abkkba.", ".aakkaa.", "..akka..", ".abkkba.", ".aa..aa.", "........"],
    ["........", "........", ".a....a.", ".aakkaa.", "..bkkb..", "..akka..", "..a..a..", "........"],
    ["........", "........", "..aaaa..", "..abba..", "...kk...", "...kk...", "........", "........"],
]
# segunda cor: mesmas asas com c/d no lugar de a/b
BORBOLETA += [[l.replace("a", "c").replace("b", "d") for l in q] for q in BORBOLETA]

ABELHA = [
    ["........", "...ww...", "..www...", ".yykyy..", "kyykyky.", ".yykyy..", "........", "........"],
    ["........", "........", ".yykyy..", "kyykyky.", ".yykyy..", "..www...", "...ww...", "........"],
]

SAPO = [
    ["........", "........", "...W.W..", "..ggkgk.", ".ggggll.", ".gglll..", ".g.g.g..", "........"],
    ["........", "........", "...W.W..", "..ggkgk.", ".gggyyy.", ".ggyyyy.", ".g.g.g..", "........"],
    ["........", "......W.", "....ggk.", "...gggl.", "..ggll..", ".gg..g..", ".g......", "........"],
]

# coelho: sentado, encolhido e no salto; depois os mesmos três com a cenoura na boca
SENTADO = [
    "................",
    "........w..w....",
    ".......wpw.wp...",
    ".......wpw.wp...",
    ".......wpwwp....",
    ".......wwwww....",
    "......wwwwwww...",
    "......wwwwewwn..",
    "....wwwwwwwwww..",
    "..wwwwwwwwsww...",
    "..wwwwwwwsww....",
    ".Wwwwwssswww....",
    ".WWwwsssswww....",
    "..wwwsswwwwww...",
    "...wwww..www....",
    "................",
]
ENCOLHIDO = [
    "................",
    "................",
    "................",
    "................",
    "......ww........",
    "......wpww......",
    ".......wppw.....",
    "........wwwwww..",
    ".......wwwwwew..",
    "....wwwwwwwwwwn.",
    "..wwwwwwwwwwww..",
    ".wwwwwwwwwwss...",
    ".Wwwwsssswwww...",
    ".WWwsssswwwww...",
    "..wwwwww.wwww...",
    "................",
]
SALTO = [
    "................",
    "................",
    "................",
    "....www.........",
    "....wppwww......",
    ".......wppww....",
    ".........wwwww..",
    "........wwwwew..",
    ".W.wwwwwwwwwwwn.",
    ".WWwwwwwwwwwww..",
    "..wwwwwwwwwww...",
    "..wwwssswwwww...",
    ".wwwsss....www..",
    ".ww.........ww..",
    "................",
    "................",
]


def cenoura(quadro):
    """cenoura atravessada na boca: logo abaixo do focinho (a letra n)."""
    g = [list(l) for l in quadro]
    ny, nx = next((y, l.index("n")) for y, l in enumerate(quadro) if "n" in l)
    for dx, dy, c in ((-2, 1, "o"), (-1, 1, "o"), (0, 1, "o"), (-1, 2, "o"), (1, 0, "g"), (1, 1, "g")):
        x, y = nx + dx, ny + dy
        if 0 < x < 15 and 0 < y < 15:
            g[y][x] = c
    return ["".join(l) for l in g]


COELHO = [SENTADO, ENCOLHIDO, SALTO]
COELHO += [cenoura(q) for q in COELHO]
assert all(len(q) == 16 and all(len(l) == 16 for l in q) for q in COELHO), "coelho fora de 16x16"


BICHOS = {
    "butterfly": (BORBOLETA, {"a": "#f07a22", "b": "#ffd23f", "c": "#5aa0e6", "d": "#f4f8ff"}),
    "bee": (ABELHA, {"y": "#ffd23f", "w": "#e8f4ff"}),
    "rabbit": (COELHO, {"w": "#f4efe2", "W": "#ffffff", "s": "#c9bfae", "p": "#f7b2ab", "e": "#24151c", "n": "#d86361", "o": "#f07a22", "g": "#6aae3c"}),
    "frog": (SAPO, {"g": "#4f9a34", "l": "#a8e07a", "y": "#e8f08a", "W": "#ffffff"}),
}


def gera(render, nome, quadros, cores):
    quadros = [contorno(q) for q in quadros]
    linhas = ["".join(q[y] for q in quadros) for y in range(len(quadros[0]))]
    pal = dict(cores, k=K)
    usadas = {c for l in linhas for c in l} - {"."}
    spec = {"schema": "codeart2d.pixelspec.v1", "name": nome, "canvas": [len(linhas[0]), len(linhas)],
            "palette": {c: v for c, v in pal.items() if c in usadas}, "outline": {"mode": "none"},
            "layers": [{"name": "quadros", "origin": [0, 0], "rows": linhas}]}
    os.makedirs("tools/arte/bichos_fontes", exist_ok=True)
    arq = f"tools/arte/bichos_fontes/{nome}.pixelspec.json"
    with open(arq, "w", newline="\n") as f:
        json.dump(spec, f, indent=1)
    with tempfile.TemporaryDirectory() as tmp:
        saida = os.path.join(tmp, "out")
        subprocess.run([sys.executable, render, "--spec", arq, "--output-dir", saida, "--strict-qc"], check=True, stdout=subprocess.DEVNULL)
        shutil.copy(os.path.join(saida, "base", "frames", nome + ".png"), f"assets/props/{nome}.png")
    print("ok", nome, len(linhas[0]), len(linhas))


if __name__ == "__main__":
    render = os.path.join(sys.argv[1], "render_pixelspec.py")
    for nome in sys.argv[2:] or BICHOS:
        gera(render, nome, *BICHOS[nome])

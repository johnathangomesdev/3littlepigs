"""Cenário do menu em pixel art: escreve os PixelSpec (menu_fontes/) e renderiza com o codeart2d do agent-sprite-forge.

python tools/arte/menu_forge.py <pasta skills/codeart2d/scripts>   (rodar na raiz do repo; grava assets/menu/)
As peças repetem na horizontal (morros, grama, piso, céu), por isso todo desenho dá a volta na largura.
"""
import json
import math
import os
import random
import shutil
import subprocess
import sys
import tempfile


class Peca:
    def __init__(self, w, h, fundo="."):
        self.w, self.h, self.g = w, h, [[fundo] * w for _ in range(h)]

    def p(self, x, y, c):
        if 0 <= y < self.h:
            self.g[y][x % self.w] = c

    def rect(self, x, y, w, h, c):
        for j in range(y, y + h):
            for i in range(x, x + w):
                self.p(i, j, c)

    def disco(self, cx, cy, r, c, ate=10 ** 6):
        for y in range(cy - r, min(cy + r + 1, ate)):
            for x in range(cx - r, cx + r + 1):
                if (x - cx) ** 2 + (y - cy) ** 2 <= r * r + r * 0.6:
                    self.p(x, y, c)


BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]


def ceu():
    cores, a = "abcdef", Peca(32, 128)
    for y in range(a.h):
        pos = (y / (a.h - 1)) * (len(cores) - 1)
        i, resto = int(pos), pos - int(pos)
        mistura = min(1, max(0, (resto - 0.55) / 0.45))   # faixas lisas com transição pontilhada
        for x in range(a.w):
            a.p(x, y, cores[min(len(cores) - 1, i + (1 if mistura * 16 > BAYER[y % 4][x % 4] else 0))])
    return a, dict(zip(cores, ["#4a8fd8", "#5ca2e2", "#74b4ee", "#90c8f6", "#b8e0fa", "#d8f0fc"]))


def sol():
    a = Peca(33, 33)
    for dx, dy in ((0, -1), (1, 0), (0, 1), (-1, 0)):           # 4 raios longos
        for r in range(12, 17):
            a.p(16 + dx * r, 16 + dy * r, "o" if r > 13 else "y")
    for dx, dy in ((1, -1), (1, 1), (-1, 1), (-1, -1)):         # 4 diagonais curtos
        for r in range(9, 12):
            a.p(16 + dx * r, 16 + dy * r, "o")
    a.disco(16, 16, 10, "o")
    a.disco(16, 16, 9, "y")
    a.disco(14, 14, 6, "l")
    a.disco(12, 12, 2, "w")
    return a, {"o": "#f5a030", "y": "#ffd23f", "l": "#ffe680", "w": "#fff8d0"}


def nuvem(w, h, bolas):
    a = Peca(w, h)
    for x, y, r in bolas:
        a.disco(x, y, r, "s", ate=h - 1)
    for x, y, r in bolas:
        a.disco(x, y - 2, r - 1, "c", ate=h - 3)
        a.disco(x - 1, y - 3, max(1, r - 4), "w", ate=h - 5)
    return a, {"s": "#b8d4ee", "c": "#e6f2fc", "w": "#ffffff"}


def morro(h, base, ondas, copas, cores, semente):
    a, rnd = Peca(256, h), random.Random(semente)
    topo = [int(base - sum(amp * math.sin(2 * math.pi * n * x / a.w + f) for n, amp, f in ondas)) for x in range(a.w)]
    for x in range(a.w):
        for y in range(topo[x], h):
            a.p(x, y, "l" if y - topo[x] < 2 else "m")
    for _ in range(copas):                                        # moitas/copas ao longe
        x = rnd.randrange(a.w)
        y = topo[x] + rnd.randrange(1, max(2, h - topo[x]))
        r = rnd.randrange(2, 5)
        a.disco(x, y, r, "d")
        a.disco(x - 1, y - 1, r - 1, "m")
        a.p(x - 1, y - r + 1, "l")
    return a, dict(zip("ldm", cores))


def grama():
    a, rnd = Peca(128, 96, "m"), random.Random(7)
    def solto():
        return rnd.randrange(a.w), rnd.randrange(a.h - 4)
    for _ in range(26):                                           # manchas de tom
        x, y = solto()
        for j in range(rnd.randrange(2, 4)):
            a.rect(x + rnd.randrange(-3, 3), y + j, rnd.randrange(6, 14), 1, "n")
    for _ in range(95):                                           # tufos
        x, y = solto()
        for dx, dy in ((0, 1), (1, 0), (1, 1), (2, 2), (3, 0), (3, 1), (4, 1)):
            a.p(x + dx, y + dy, "d")
        a.p(x + 1, y - 1, "l")
        a.p(x + 3, y - 1, "l")
    for _ in range(70):
        x, y = solto()
        a.rect(x, y, 2, 1, "l")
    for k in range(9):                                            # florzinhas
        x, y = solto()
        petala = "w" if k % 3 else "y"
        for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)):
            a.p(x + dx, y + dy, petala)
        a.p(x, y, "o")
        a.p(x, y + 2, "d")
    return a, {"m": "#7cb848", "n": "#74ae43", "d": "#57913a", "l": "#9bd25c", "w": "#f4f1ea", "y": "#ffd84a", "o": "#e88a2a"}


def beirada():
    a, rnd = Peca(64, 6), random.Random(3)
    a.rect(0, 4, 64, 2, "m")
    for x in range(64):
        alt = rnd.choice((0, 0, 1, 1, 2, 3))
        for y in range(4 - alt, 4):
            a.p(x, y, "l" if y == 4 - alt else "m")
    return a, {"m": "#7cb848", "l": "#9bd25c"}


def piso():
    a, rnd = Peca(128, 22, "."), random.Random(11)
    a.rect(0, 2, 128, 18, "m")
    a.rect(0, 2, 128, 2, "d")                                     # sulco de cima (sombra da grama)
    a.rect(0, 18, 128, 2, "l")
    for _ in range(150):
        a.rect(rnd.randrange(128), rnd.randrange(5, 17), rnd.choice((1, 2, 3)), 1, rnd.choice("nnl"))
    for _ in range(22):                                           # pedrinhas
        x, y, w = rnd.randrange(128), rnd.randrange(6, 15), rnd.choice((3, 4, 5))
        a.rect(x + 1, y, w - 2, 1, "p")
        a.rect(x, y + 1, w, 1, "q")
        a.rect(x + 1, y + 2, w - 1, 1, "d")
    for x in range(128):                                          # franja de grama nas duas bordas
        for y, sent in ((2, 1), (19, -1)):
            alt = rnd.choice((0, 1, 1, 2, 2, 3))
            for k in range(alt):
                a.p(x, y + k * sent, "g" if k < alt - 1 else "h")
    return a, {"m": "#d2a064", "n": "#c48f55", "d": "#a87440", "l": "#e4b87c", "p": "#e8dcc4", "q": "#b7a990", "g": "#7cb848", "h": "#57913a"}


PECAS = {
    "sky": ceu(), "sun": sol(),
    "cloud0": nuvem(44, 20, [(11, 13, 7), (22, 10, 9), (33, 14, 6)]),
    "cloud1": nuvem(30, 15, [(8, 10, 5), (17, 8, 7), (23, 11, 4)]),
    "cloud2": nuvem(62, 24, [(12, 17, 7), (25, 12, 11), (39, 11, 10), (51, 17, 7)]),
    "hills_far": morro(48, 20, [(2, 9, 0.4), (5, 4, 2.0)], 70, ["#9ccf8e", "#6f9f78", "#80b284"], 5),
    "hills_near": morro(36, 14, [(3, 6, 1.7), (7, 3, 0.2)], 110, ["#7cbc52", "#457a38", "#579444"], 9),
    "grass": grama(), "grass_edge": beirada(), "path": piso(),
}

if __name__ == "__main__":
    render = os.path.join(sys.argv[1], "render_pixelspec.py")
    os.makedirs("assets/menu", exist_ok=True)
    os.makedirs("tools/arte/menu_fontes", exist_ok=True)
    for nome, (a, cores) in PECAS.items():
        usadas = {c for linha in a.g for c in linha}
        spec = {"schema": "codeart2d.pixelspec.v1", "name": nome, "canvas": [a.w, a.h], "palette": {c: v for c, v in cores.items() if c in usadas},
                "outline": {"mode": "none"}, "layers": [{"name": "arte", "origin": [0, 0], "rows": ["".join(l) for l in a.g]}]}
        arq = f"tools/arte/menu_fontes/{nome}.pixelspec.json"
        with open(arq, "w", newline="\n") as f:
            json.dump(spec, f, indent=1)
        with tempfile.TemporaryDirectory() as tmp:
            saida = os.path.join(tmp, "out")
            subprocess.run([sys.executable, render, "--spec", arq, "--output-dir", saida, "--strict-qc"], check=True, stdout=subprocess.DEVNULL)
            shutil.copy(os.path.join(saida, "base", "frames", nome + ".png"), f"assets/menu/{nome}.png")
        print("ok", nome, a.w, a.h)

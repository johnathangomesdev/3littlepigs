# Empacota os efeitos gerados no ElevenLabs (8 sons x 2 variacoes de 3 s) num unico assets/sfx/sfx.mp3 + atlas.json.
# Uso (na raiz do repo): python tools/arte/sfx_elevenlabs_pack.py <pasta com abelha_1.mp3 ... carrinho_2.mp3>
# Cada recorte: [arquivo, inicio, fim]. one-shots normalizados em pico 0,9 (fade 4 ms); loops em RMS 0,12 com emenda em crossfade.
import sys, json, subprocess, pathlib, numpy as np
from scipy.io import wavfile
src = pathlib.Path(sys.argv[1]); SR = 44100
def load(n):
    subprocess.run(['ffmpeg','-y','-v','error','-i',str(src/(n+'.mp3')),'-ac','1','-ar',str(SR),'-f','wav','tmp.wav'],check=True)
    sr,x = wavfile.read('tmp.wav'); return x.astype(float)/32768
HIT = lambda ts, a: [(a, t-0.01, t+0.20) for t in ts]
ONE = {   # categoria -> lista de (arquivo, ini, fim)
 'martelada': HIT([0.34,0.59,0.84,1.07,1.32,1.55,1.75,1.95], 'martelada_1') + HIT([0.54,0.87,1.21,1.55,1.89,2.2], 'martelada_2'),
 'passos': [('passos_1',t-0.03,t+0.17) for t in (0.61,1.30,1.89,2.58)] + [('passos_2',t-0.03,t+0.17) for t in (0.17,1.32,2.06)],
 'armazem': [('armazem_1',1.34,2.3),('armazem_2',1.18,2.0)],
 'sapo': [('sapo_1',0.30,0.95),('sapo_1',1.92,2.55),('sapo_2',0.32,1.65),('sapo_2',1.95,2.25)],
 'peixe': [('peixe_1',0.0,1.15),('peixe_2',0.0,1.3)],
 'passarinho': [('passarinho_1',0.12,2.1),('passarinho_2',0.08,0.85),('passarinho_2',0.83,2.5)],
 # v1.27
 'galo': [('galo_1',0.03,2.45),('galo_2',0.03,2.4)],
 'cortar': [('cortar_1',0.52,1.0),('cortar_1',0.99,1.54),('cortar_1',1.56,2.06),('cortar_2',0.54,1.4),('cortar_2',1.43,2.26),('cortar_2',2.28,2.95)],
 'minerar': [('minerar_1',0.38,0.92),('minerar_1',0.92,1.45),('minerar_1',1.71,2.3),('minerar_1',2.32,2.9),('minerar_2',0.57,1.03),('minerar_2',1.03,1.44),('minerar_2',1.44,2.04),('minerar_2',2.04,2.8)],
 'besta': [('besta_1',0.0,0.9),('besta_2',0.0,0.9)],
 'catapulta': [('catapulta_1',0.0,0.65),('catapulta_1',1.0,1.65),('catapulta_2',0.0,0.7),('catapulta_2',2.0,2.5)],
 # v1.36
 'pedraimpacto': [('impacto_pedra_1',0.05,1.5),('impacto_pedra_2',0.08,1.4)],
 'flechaimpacto': [('impacto_flecha_1',0.03,0.55),('impacto_flecha_1',1.74,2.05),('impacto_flecha_2',0.5,0.95)],
 # v1.37 (4o item = fade-out em s): jingles e gritos de dor de cada lobo (so o 1o grito, ~0,8 s)
 'vitoria': [('vitoria_1',0.0,2.2,0.2),('vitoria_2',0.0,2.2,0.2)],
 'derrota': [('derrota_1',0.05,2.75,0.25),('derrota_2',0.0,2.4,0.25)],
 'dano_lobo': [('dano_lobo_1',0.0,0.8,0.08),('dano_lobo_2',0.0,0.9,0.08)],
 'dano_arqueiro': [('dano_arqueiro_1',0.03,0.8,0.08),('dano_arqueiro_2',0.02,0.8,0.08)],
 # v1.39: gritos dos porcos (1 por porco) e ataque a estruturas por material
 'dano_porco_pratico': [('dano_porco_pratico_1',0.0,0.7,0.1),('dano_porco_pratico_2',0.01,0.64,0.1)],
 'dano_porco_valente': [('dano_porco_valente_1',0.0,0.75,0.1),('dano_porco_valente_2',0.06,0.8,0.1)],
 'dano_porco_esperto': [('dano_porco_esperto_1',0.0,0.5,0.08),('dano_porco_esperto_2',0.08,0.9,0.1)],
 'ataque_palha': [('ataque_palha_1',0.38,0.7,0.08),('ataque_palha_1',1.28,1.8,0.1),('ataque_palha_2',0.17,0.6,0.08)],
 'ataque_madeira': [('ataque_madeira_1',0.0,0.65,0.08),('ataque_madeira_2',0.05,0.55,0.08)],
 'ataque_pedra': [('ataque_pedra_1',0.04,0.7,0.1),('ataque_pedra_2',0.0,0.75,0.1)],
 'dano_alfa': [('dano_alfa_1',0.0,1.3,0.12),('dano_alfa_2',0.0,1.3,0.12)],
}
LOOP = {'abelha': [('abelha_2',0.2,2.9),('abelha_1',0.62,2.2)], 'carrinho': [('carrinho_2',0.6,2.3),('carrinho_1',1.08,2.48)]}
XF = int(0.25*SR); out = []; atlas = {}; cur = 0; GAP = np.zeros(int(0.12*SR)); cache = {}
def get(n):
    if n not in cache: cache[n] = load(n)
    return cache[n]
def put(cat, y, loop):
    global cur
    atlas.setdefault(cat, []).append([round(cur/SR,3), round(len(y)/SR,3)]); out.append(y); out.append(GAP); cur += len(y)+len(GAP)
for cat, L in ONE.items():
    for t in L:
        n,a,b = t[:3]; y = get(n)[int(a*SR):int(b*SR)].copy(); y /= np.abs(y).max()+1e-9; y *= 0.9
        f = int(0.004*SR); fo = int((t[3] if len(t) > 3 else 0.012)*SR); y[:f] *= np.linspace(0,1,f); y[-fo:] *= np.linspace(1,0,fo); put(cat, y, False)
for cat, L in LOOP.items():
    for n,a,b in L:
        x = get(n)[int(a*SR):int(b*SR)].copy(); x *= 0.12/(np.sqrt((x**2).mean())+1e-9)
        t = np.linspace(0,np.pi/2,XF); y = x[XF:].copy(); y[-XF:] = x[-XF:]*np.cos(t) + x[:XF]*np.sin(t); put(cat, y, True)
pcm = (np.clip(np.concatenate(out),-1,1)*32767).astype(np.int16); wavfile.write('tmp_atlas.wav', SR, pcm)
subprocess.run(['ffmpeg','-y','-v','error','-i','tmp_atlas.wav','-ac','1','-b:a','80k','assets/sfx/sfx.mp3'],check=True)
pathlib.Path('assets/sfx/atlas.json').write_text(json.dumps(atlas, separators=(',',':')))
pathlib.Path('tmp.wav').unlink(); pathlib.Path('tmp_atlas.wav').unlink(); print(json.dumps(atlas)); print('dur %.1fs'%(cur/SR))

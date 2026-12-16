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
    for n,a,b in L:
        y = get(n)[int(a*SR):int(b*SR)].copy(); y /= np.abs(y).max()+1e-9; y *= 0.9
        f = int(0.004*SR); y[:f] *= np.linspace(0,1,f); y[-f:] *= np.linspace(1,0,f); put(cat, y, False)
for cat, L in LOOP.items():
    for n,a,b in L:
        x = get(n)[int(a*SR):int(b*SR)].copy(); x *= 0.12/(np.sqrt((x**2).mean())+1e-9)
        t = np.linspace(0,np.pi/2,XF); y = x[XF:].copy(); y[-XF:] = x[-XF:]*np.cos(t) + x[:XF]*np.sin(t); put(cat, y, True)
pcm = (np.clip(np.concatenate(out),-1,1)*32767).astype(np.int16); wavfile.write('tmp_atlas.wav', SR, pcm)
subprocess.run(['ffmpeg','-y','-v','error','-i','tmp_atlas.wav','-ac','1','-b:a','80k','assets/sfx/sfx.mp3'],check=True)
pathlib.Path('assets/sfx/atlas.json').write_text(json.dumps(atlas, separators=(',',':')))
pathlib.Path('tmp.wav').unlink(); pathlib.Path('tmp_atlas.wav').unlink(); print(json.dumps(atlas)); print('dur %.1fs'%(cur/SR))

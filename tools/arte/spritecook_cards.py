"""Gera as ilustracoes das 15 cartas (SpriteCook API). Chave so em SC_KEY. Cada carta usa a 1a como referencia de estilo."""
import os, sys, json, time, urllib.request, urllib.error
STYLE_ID = '6a5182b4-78c7-42c4-81f4-69c842766bff'   # velocista (1a carta, aprovada)
CARDS = [
 ('treinamento', 'A small pink piglet wearing a tiny iron helmet practicing sword swings against a straw training dummy in a farm yard, wooden fence, determined face'),
 ('furia', 'A furious pink piglet with glowing red eyes and steam puffing from its snout, charging forward with a wooden club, red angry aura, dramatic stormy sky'),
 ('pele_grossa', 'A sturdy pink piglet with a very thick tough hide and leather armor patches, arms crossed and smug, an arrow bouncing harmlessly off its skin, farm background'),
 ('barriga', 'A very plump happy pink piglet with a huge round belly patting it after a feast, empty plates and chicken bones on a wooden table, cozy farm kitchen'),
 ('adrenalina', 'A pink piglet with wide wild eyes surrounded by yellow lightning bolts and energy swirls, hooves sparking, vibrating with energy, bright dramatic background'),
 ('lenhador', 'A pink piglet with big muscular arms holding a huge axe next to a pile of chopped logs and a freshly felled tree stump in a forest clearing'),
 ('mestre_obras', 'A pink piglet foreman in a yellow hard hat holding a rolled blueprint and a hammer in front of a half-built brick house with wooden scaffolding'),
 ('pressa_obra', 'A pink piglet hammering extremely fast with several blurred motion arms, nails and wood chips flying, building a wooden wall in a hurry, speed lines'),
 ('remendo', 'A pink piglet carefully patching a damaged wall with a neat wooden board, holding a hammer and a handful of nails, tidy tools on the ground, farmhouse wall'),
 ('jardineiro', 'A calm pink piglet in a straw hat watering rows of carrots and green sprouts with a watering can in a peaceful vegetable garden, soft morning light'),
 ('mao_terra', 'A pink piglet kneeling and digging in dark soil with its bare hooves, planting carrot seeds, dirt on its snout, garden rows and a small shovel nearby'),
 ('mula', 'A pink piglet bent over under a huge heavy load of stacked logs and sacks strapped to its back like a pack mule, sweating, dirt road'),
 ('mochila', 'A pink piglet proudly wearing a big reinforced leather backpack with metal buckles and straps stuffed with supplies, standing on a trail'),
 ('coleta', 'A panicked pink piglet in a hurry with arms full of apples, carrots and small logs, dropping some of them while running, comedic scene in an orchard'),
]
def post(prompt, out):
    body = {'prompt': prompt + ', card illustration, no text, no letters', 'width': 128, 'height': 128, 'pixel': True, 'bg_mode': 'include', 'smart_crop': False, 'model': 'gpt-image-2', 'quality': 'low', 'resolution': '1K', 'aspect_ratio': '1:1',
            'theme': 'cute medieval fantasy farm, warm colors', 'style': '16-bit pixel art card illustration, bold dark outlines, flat colors, no text', 'style_asset_ids': [STYLE_ID]}
    req = urllib.request.Request('https://api.spritecook.ai/v1/api/generate-sync', data=json.dumps(body).encode(), headers={'Authorization': 'Bearer ' + os.environ['SC_KEY'], 'Content-Type': 'application/json'})
    r = json.loads(urllib.request.urlopen(req, timeout=180).read())
    if r.get('status') != 'succeeded': raise RuntimeError(str(r)[:300])
    open(out, 'wb').write(urllib.request.urlopen(r['assets'][0]['url']).read()); json.dump({k: r[k] for k in ('job_id', 'credits_used', 'credits_remaining')} | {'asset': r['assets'][0]['id'], 'w': r['assets'][0]['width'], 'h': r['assets'][0]['height'], 'prompt': prompt}, open(out + '.json', 'w'))
    return r['credits_remaining']
os.makedirs('art', exist_ok=True)
for name, prompt in CARDS:
    out = f'art/{name}.png'
    if os.path.exists(out): continue
    for tent in (1, 2):
        try:
            left = post(prompt, out); print(name, 'ok, creditos restantes', left, flush=True); break
        except urllib.error.HTTPError as e:
            print(name, 'HTTP', e.code, e.read()[:200].decode('utf8', 'replace'), flush=True); break
        except Exception as e:
            print(name, 'erro', str(e)[:200], flush=True); time.sleep(5)
    if os.path.exists(out) and json.load(open(out + '.json'))['credits_remaining'] < 2: print('creditos acabando'); break
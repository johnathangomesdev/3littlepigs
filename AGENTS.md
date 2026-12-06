# The Three Little Pigs — Registro técnico para agentes

Leia antes de mexer. Registre aqui **toda** mudança publicada: o que foi alterado/criado/ajustado e **como** (arquivo, função, números), na seção 7.

- Jogo: https://johnathangomesdev.github.io/3littlepigs/ (GitHub Pages; serve a branch `gh-pages`).
- Repositório: https://github.com/johnathangomesdev/3littlepigs (branch `main`).
- Idioma do jogo, do código (comentários) e do usuário: português (BR). O usuário dita por voz.
- HTML5 + CSS + JavaScript puro + Canvas 2D, sem build e sem bibliotecas. Funciona abrindo `index.html` direto.

## 1. Regras de publicação

- **Toda mudança publicada:** aumente `GAME_VERSION` (topo do `game.js`, formato `'v0.NN · DD/MM/AAAA'`), ponha a entrada nova **no topo** do `CHANGELOG` (mesmo arquivo; aparece na tela inicial e no canto), atualize `README.md` se a regra do jogo mudou e acrescente a seção 7 deste arquivo.
- Publicar: commit em `main`, `git push origin main` e `git push origin main:gh-pages`. Conferir no ar: `https://johnathangomesdev.github.io/3littlepigs/game.js?nc=<aleatório>` deve mostrar a versão nova (o Pages leva ~1 min).
- **Mais de uma sessão de agente publica neste repositório ao mesmo tempo.** Sempre `git fetch` antes de começar e antes de publicar. Se o remoto andou: faça merge (nunca `push --force`, nunca descarte o trabalho da outra sessão), mantenha as duas mudanças e use uma versão **acima** da maior já publicada. Conflito típico: as linhas do `GAME_VERSION`/`CHANGELOG`.
- Os arquivos usam CRLF (`core.autocrlf=true`).

## 2. Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | HUD (barra de recursos, relógio, onda `x/11`), menus, telas (início, pausa, cartas, fim), painel DEV. |
| `style.css` | Visual dos painéis (madeira), botões, toasts. |
| `game.js` | Todo o jogo (~3700 linhas). Seções numeradas no cabeçalho (1 CONFIG … 14 BOOT). |
| `assets/props/` | Árvores `tree0-2` (32×48), pedras `rock0-2(s)`, lagos `pond0-1` (PNG). |
| `assets/buildings/` | Casas, torres `tower0-2`, armazéns `storage0-2`, cercas `fence_sticks/wood/stone`, portões `gate_sticks`/`gate`/`gate_stone` (tiras 16×18×24, um quadro por máscara de vizinhos N=1 E=2 S=4 W=8, igual às cercas), horta `farm.png` (8 quadros 32×32). Toda arte PNG tem contorno `#24151c`. `xbow1-3.png` não são mais usados (v0.22). |
| `assets/ground/deco.png` | Flores e capim do chão. |

## 3. Arquitetura do `game.js`

- **Dados (seção 1):** `BTYPES` (construções), `BLD_TIERS` (3 níveis palha/gravetos → madeira → pedra de torre, cerca, portão e armazém), `UPGRADES` (casas), `WEAPONS`/`CATA` (besta e catapulta, `ups` = custo de cada melhoria), `ENEMY_TYPES` e `WAVES` (uma entrada por noite; `TOTAL_WAVES = 11`), `START_RES`, `FOOD_HARVEST`, `FARM_GROW_DAYS`, `FARM_WET_MIN`, `MIN_PER_SEC` (relógio).
- **Arte:** PNG quando existe (`PROP_IMG`, `imgReady`, `bldSpr`, `stripSpr`); senão desenho procedural em `PixelArt` (`artTower`, `artStorageSmall`, `artCatapult`, `artTowerXbow`, `artWell`, `artWolf`…). `mk(art, ax, ay)` gera o sprite com contorno; `drawSpr(g, s, x, y, flip, scale)` desenha (escala padrão `ART = 2`). `TILE = 32`.
- **Mundo:** `World.gen(seed)` (trilhas com curva sorteada, lagos em posição sorteada via `placePonds`), `World.populate()` (pedras em grupos, árvores por manchas). `?seed=N` fixa o mapa.
- **Entidades:** `Building` (`update`, `updateTower`), `Pig` (jobs: `jobBuild`, `jobFarm`, `jobDefend`…; `orderMove`, `orderTower`, `orderHouse`, `safeExit`), `Wolf` (IA de alvo: `prey`, `firstInRange`, `lockOn`), `Bolt`, `CataStone`, `WolfArrow`.
- **Tarefas:** `Tasks.targets/find` — prioridade × distância, reservas, caminho (A* em `PF`, custos `pigCost`/`wolfCost`; árvore/pedra/água bloqueiam os dois; portão só deixa porquinho passar).
- **Relógio/ondas:** `Clock` (`Clock.dmin` = minutos de jogo do passo atual), `Waves` (fila de grupos por entrada W/E/N).
- **Robô:** objeto `Bot` (seção 13b), ligado no painel DEV (F2).

## 4. Sistemas atuais (v0.24)

- **Horta e poço:** a horta leva `FARM_GROW_DAYS = 3` dias de jogo (contado por `Clock.dmin`) e rende `FOOD_HARVEST = 45`. Molhada, aguenta `FARM_WET_MIN = [360, 480]` minutos **de dia** (à noite não seca); seca, para de crescer. Regar: `jobFarm` leva o porquinho primeiro ao **Poço** mais perto (`nearestWell`) encher o regador (1,2 s) e depois à horta. Sem poço `farmNeed` não pede rega. Poço: `BTYPES.well` (2×2, 8 madeira + 6 pedra, 120 de vida, atacável), arte `artWell`, ícone `well`.
- **Armas da torre:** besta (1/2/3 virotes por disparo, cada um num lobo diferente) e catapulta (pedra em arco, dano em área; nível aumenta o raio `CATA.radius`). Estoque `G.wstock = {xbow: [níveis], cata: [níveis]}` — arma guardada mantém o nível. Desenho: `drawTowerTop` → catapulta `artCatapult`; besta `artXbowStand` (cavalete fixo) + `artTowerXbow(n, fired)` (gira para mirar).
- **Lobo Alfa** (onda 11, pelo norte): `ENEMY_TYPES.alpha` com `armor: 6` (cada golpe perde 6, mínimo 1, em `Wolf.damage`), `scale: 1.55` (desenho e barra maiores em `drawWolf`), `boss: true` (barra roxa sempre visível, aviso ao entrar). Visual `WOLF_LOOKS.alpha` (vermelho-escuro, placas de ferro, elmo, coleira, olho vermelho).
- **Movimento por clique:** porquinho selecionado + clique no destino (chão, construção, recurso); torre armada = sobe; casa = abriga. Saída da torre/casa pelo lado oposto ao lobo (`safeExit`).
- **Lobos:** caçam o porquinho exposto mais perto; abrigado (casa/torre) deixa de ser alvo — **inclusive para o lobo arqueiro** (v0.26: `targetValid` recusa `onTower`, `Pig.damage` ignora qualquer dano na torre, flecha em voo cai no chão se o alvo subiu). Todos abrigados → arqueiro atira na torre (50%).
- **Armazém:** a fogueira não guarda nada; começa com armazém de palha ao lado (`CAMP.tx - 3`).
- **Coleta (v0.24):** `jobGather` bate (0,75 s por golpe ÷ coleta) até `n.hits` (= `fellHits` = ⌈recurso × `FELL_HITS` 0,6⌉) chegar a 0; `fellNode` remove o nó (`depleteNode`) e cria `Pile`s (`G.piles`, até `PILE_SIZE` 5 cada, no ladrilho e em volta). `jobPickup` (mesmo tipo de tarefa `wood`/`stone`, alvo `kind: 'pile'`, objetivo `inside: true`) pega até `carryCap`, junta o monte vizinho (≤ 2,6 ladrilhos) e chama `startDeliver`. `Tasks.targets` lista montes + árvores/pedras; monte ganha só +250 de pontuação (com +40000 o robô largava as obras para recolher e perdia todas). `Build.canPlace` recusa ladrilho com monte. Arte `artGroundLogs`/`artGroundStones` (cuidado: já existe uma `artLogPile` antiga no arquivo — nome repetido de `function` sobrescreve em silêncio).

## 4b. Arte das construções (v0.27–v0.31)

- **Tamanhos atuais (px da arte; 16 px = 1 ladrilho):** `house_straw` 32×48 (2×3), `house_wood` 48×64 (3×4), `house_brick` = casa de pedra 64×80 (4×5); `tower0` 32×48 (2×3), `tower1`/`tower2` 32×64 (2×4); `storage0` 38×31; árvores 32×48. A **área ocupada no mapa não mudou** (`BTYPES` w/h: casas 3×2, torres 2×2) — a arte maior só passa para os lados/para cima.
- **Padrão pedido pelo usuário:** pixel art nativa (nunca gerar grande e reduzir), contorno escuro `#23171a` de 1 px **sempre reto**, sem serrilhado, luz de cima à esquerda. Casas: mesma fundação (4 linhas), mesma porta de tábuas 8 px no centro, chaminé sempre à direita, paredes até a borda do telhado; madeira = tábuas verticais + enxaimel, pedra = tijolos horizontais com as mesmas vigas/chaminé da casa de madeira. Torres: retângulo cheio, laterais retas, vão aberto só no topo; palha = escada de gravetos, madeira = escada de tábuas, pedra = porta (sem bandeira).
- **Ao trocar arte de casa/torre, remeça no código:** `HOUSE_PNG` (janelas que acendem à noite `[x, y, w, h]` e boca da chaminé `[x, y]`, em px do PNG) e `TOWER_PLAT` (altura do piso da plataforma em px do mundo = (altura−2 − linha do piso) × 2). Âncora de `bldSpr`/`propSpr`: centro, `altura − 2`.
- **Como foi feito (Sprite Forge, plugin agent-sprite-forge 0.7.0):** `generate2dsprite/scripts/pixel_look.py ask-cast` (régua = sprite nativo no tamanho exato + referência do usuário) → `generate2dmedia/scripts/route_media.py image` → `pixel_look.py cast --colors 16` (lê 1 pixel por bloco, sem mistura). O prompt do ask-cast fala de personagem: passe `tools/arte/patch_prompt.py` (tira olhos/rosto). Saiu mais largo que a régua → `tools/arte/narrow.py` (apaga colunas internas repetidas, nunca redimensiona). Mais estreito → duplica colunas internas (`tools/arte/tw0fix.py`, que também limpa o cinza de print e fecha as laterais).
- **Edições à mão do usuário chegam como print ampliado:** `tools/arte/unzoom.py <print> <saida> W H` acha escala/deslocamento e lê os pixels nativos; o xadrez cinza do editor (128/192) = transparente.
- **Pendente (aprovado só como prévia, fora do jogo):** armazéns novos `storage0-2` 48×32/48×48/64×48, muro de pedra 16×32, cerca de madeira 16×32, portão de frente e de lado 32×32 (quadros soltos — para o jogo precisam virar tiras de 16 máscaras como `fence_*`/`gate*`); **água em autotile** Wang-16 (`codeart2d/scripts/autotile_build.py --material-spec tools/arte/agua_grama.material.json --kind wang_corner`; emendas verificadas, 16 peças × 4 variações) para trocar os lagos PNG `pond0-1` por lagos de qualquer formato. Prévias no Desktop do usuário: `tres_porquinhos_16px\props_forge\` (`grade_assets_atualizada.png`, `lagos\autotile_agua\`).
## 5. Robô (`Bot`)

- `setPrios` (papéis: Prático constrói, Valente defende, Esperto cultiva), `goals()` (lista em ordem de importância; o 1º acessível é feito; esperando >40 s pega outro acessível), `think()` a cada 1 s.
- **Poço:** objetivo logo depois da 1ª horta (`place('well', cx - 6, cy + 1)`).
- **Muralha** (`planWall`, `wallMissing`, `buildWall`): planejada uma vez — casco convexo de todas as construções + lugares das 3 primeiras torres, hortas e poço, com 1 ladrilho de folga; o anel de ladrilhos logo fora vira cerca, com 1 portão por lado (oeste/leste/norte/sul). Construções novas do robô ficam do lado de dentro (`inWall` em `spot`). Árvore/pedra no anel já barra o lobo e não é marcada para corte (marcar derrubava a economia). Só constrói com madeira ≥ 40, antes das 15h, 8 peças a cada 45 s.
- **Troca de torre no combate** (`shiftDefenders`, à noite): ameaça por torre (lobo no alcance = 1, chegando = 0,4, Alfa ×3). Torre ameaçada e vazia recebe o defensor de uma torre sem ameaça, se: torre a ≤ 8 ladrilhos, caminho sem lobo a 110 px (`pathClear`), base do destino sem lobo de mordida a 70 px, porquinho com ≥ 40% de vida, 8 s entre trocas. Ao subir, a "ordem" é solta (`botForced`) para ele poder descer ferido.

## 6. Como testar

- Teste headless com Edge (`msedge --headless --dump-dom` / `--screenshot`, `--user-data-dir` separado). Timers não disparam em headless: os testes chamam `Game.update(0.05)` em laço.
- `?autotest=SEGUNDOS` roda o "jogador de teste" embutido (`runAutotest`) e escreve em `#testlog`. Esperado: `errors=0`.
- Testes de agente (fora do repo): páginas com o `game.js` embutido + um script de prova. Robô: `UI.act('play'); Bot.toggle();` e laço até `G.over`. Rode **6 partidas em paralelo** (mapas sorteados) — a variação é grande; 1 partida não diz nada.
- Referência de vitórias do robô (11 noites): v0.20 (10 noites) 6/6; v0.22 ~4/6 (derrotas nas noites 10-11). Ao mexer em economia, compare com a versão anterior nas mesmas condições.
- Aberto via `file://`, o navegador bloqueia `getImageData` em PNG: `damagedCanvas` tem `try/catch` (fica sem rachaduras).

## 7. Histórico (o que mudou e como)
- **docs (sem versão nova):** seção 4b (arte das construções, padrão visual, Sprite Forge, pendências) e scripts em `tools/arte/` (`unzoom.py`, `narrow.py`, `patch_prompt.py`, `tw0fix.py`, `agua_grama.material.json`).
- **v0.31:** ssets/props/tree0..2.png trocadas pelas árvores da grade v8 aprovada pelo usuário (32×48 cada, tufo de grama na base). Mesma âncora de propSpr (centro, altura−2); sombra projetada vem da silhueta, sem mudança de código.
- **v0.30:** 	ower0.png (torre de palha, 32×48) refeita no Sprite Forge (pixel_look ask-cast/cast: régua = torre anterior, referência = edição à mão do usuário). Cinza do print (xadrez de transparência no topo e nas janelinhas) virou transparente; alargada de 30 para 32 duplicando colunas internas repetidas (sem redimensionar); laterais e base com contorno escuro reto. Plataforma na mesma altura (TOWER_PLAT[0] = 56).
- **v0.29:** storage0.png (armazém de palha, 38×31) = edição à mão do usuário (print convertido em pixels nativos por leitura de 1 pixel por bloco) + dois montes de pedra de 3 pedras (8×6 px, cinzas com luz em cima à esquerda) no pé das pilhas de lenha.
- **v0.28:** casa de pedra (house_brick.png) ganhou a chaminé desenhada pelo usuário na casa de madeira (mesmos pixels, deslocados +14,+6 seguindo a inclinação do telhado; a antiga foi apagada e o telhado refeito) e as vigas da frente iguais às da madeira: travessa de 2 px no alto da empena (linha 30) e montantes em x 19 e 43 até a viga do beiral; o montante central e as mãos-francesas viraram tijolo. HOUSE_PNG.brick.chimney = [50, 11].
- **v0.27:** casas e torres novas (pedido do usuário). Geradas com Sprite Forge (pixel_look ask-cast/cast: régua nativa no tamanho exato + leitura de 1 pixel por bloco, sem redimensionar) e depois ajustadas à mão pelo usuário. Tamanhos da arte: house_straw 32×48 (2×3), house_wood 48×64 (3×4, tábuas verticais + enxaimel), house_brick 64×80 (casa de pedra 4×5, tijolos horizontais); fundação de 4 linhas, mesma porta 8 px e chaminé sempre à direita nas três. 	ower0 32×48 (escada de gravetos), 	ower1 32×64 (escada de tábuas), 	ower2 32×64 (porta, sem bandeira). Só visual: a área ocupada (BTYPES w/h) não mudou, então a casa de pedra passa meio ladrilho de cada lado. HOUSE_PNG (janelas acesas à noite + boca da chaminé) e TOWER_PLAT = [56, 78, 72] remedidos nas artes novas. Torres mais largas que 2 ladrilhos foram estreitadas apagando colunas repetidas do meio (
arrow.py, scratchpad).

- **v0.5–v0.15** (antes deste arquivo): ver `git log` e o `CHANGELOG` no `game.js` — colisões, portão, cartas roguelike, comida diária, lobo arqueiro (ondas 6-10), moradia, modo DEV + robô, árvores/pedras em PNG.
- **v0.16/v0.17** (outra sessão): PNG de casas, armazéns, torres, cercas, bestas; torre/cerca em 3 níveis; lagos em pixel art com água seguindo o desenho.
- **v0.18** (outra sessão): chão em manchas de 3 tons, trilhas arredondadas, flores e mato (`assets/ground/deco.png`).
- **v0.19:** mover direto por clique (`UI.clickWorld`, `orderMove/orderHouse`, botão "Mover para…" removido); `safeExit`; lobo larga porquinho abrigado (`exposedPig`, `lockOn(t, why)`); mapa sorteado (semente por partida, `placePonds`, grupos de pedras, manchas de árvores, `n.flip`); portão e armazém em 3 níveis (`BLD_TIERS`, `lv` no lugar de `slv`); armazém inicial e fogueira sem estoque (`CAMP_CAP` só de emergência); catapulta (`WEAPONS.cata`, `CataStone`, sons `throw`/`boom`); estoque de armas `G.wstock`.
- **v0.20/v0.21** (outra sessão): horta em pixel art (`farm.png`, 4 estágios molhada/seca); flores e capim menores.
- **v0.22:** poço + rega com viagem ao poço (`jobFarm`, `nearestWell`, `farmNeed`); horta em 3 dias de jogo (`Clock.dmin`, `FARM_GROW_DAYS`, `FARM_WET_MIN`, colheita 45, comida inicial 20); Lobo Alfa na 11ª noite (`TOTAL_WAVES = 11`, `WAVES[10]`, armadura/escala/aviso); besta redesenhada no estilo da catapulta (`artTowerXbow`, `artXbowStand`; PNG `xbow1-3` deixou de ser carregado); robô com muralha em volta de tudo e troca de torre no combate (seção 5). Balanceamento medido com o robô: colheita 15→45 porque com a horta lenta a comida ficava baixa, o robô punha todos para cultivar e perdia nas noites 9-10.
- **v0.23:** horta `farm.png` ganhou o contorno escuro `#24151c` (por dentro, nos 8 quadros). Portões dos 3 níveis viraram PNG gerados por script Python com a paleta exata da cerca do mesmo nível (mourões + folha + mão-francesa; pedra = pilares + lintel + porta de madeira com ferragens) e contorno por fora; `buildingSprite` usa `stripSpr(['gate_sticks','gate','gate_stone'][lv])` e o desenho procedural (`artTwigGate`/`artGate`/`artStoneGate`) fica só de reserva. Motivo: o portão de gravetos procedural era bege-oliva sem contorno ao lado da cerca laranja.
- **v0.24:** coleta por derrubada + montes no chão (seção 4). Medido: produção de 1 porquinho igual à antiga (madeira 46 × 51 e pedra 40 × 45 em 100 s); robô 1/3 (v0.23 nas mesmas condições 2/3).
- **v0.25:** sprites novos (árvores, pedras, torres, casas, armazéns 0-2, poço) gerados por outra sessão (props_forge, `forge/r2/final`, sem contorno) + o código dela trazido por `git apply --3way` (`TOWER_PLAT`/`platH` = altura da plataforma por nível, `HOUSE_PNG` com as janelas novas, `drawCastShadows` = sombras projetadas, poço e armazém 0 em PNG). Contorno `#24151c` acrescentado por fora com 1 px de margem (script `outline_png.py`: alfa binário, padding 1, pinta vizinhos transparentes); como a âncora é centro/altura−2, ela continua no pé, mas coordenadas medidas no PNG (janelas/chaminé em `HOUSE_PNG`) andaram +1. Arte nova sem contorno → passe pelo mesmo script antes de usar.
- **v0.26:** porquinho na torre protegido também das flechas do lobo arqueiro (pedido do usuário). `targetValid`: `!t.onTower` para todos; removida a exceção que pulava a torre ocupada em `firstInRange`; `Pig.damage` retorna se `onTower`; `WolfArrow` não persegue nem acerta porquinho que subiu. Teste `t16/probe_twr.js` (2 arqueiros × porquinho na torre, 30 s: vida 100→100, torre 110→89).

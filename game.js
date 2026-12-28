'use strict';
/* =============================================================================
   PIGLETS MUST LIVE — Demo jogável
   Gerenciamento de trabalhadores + construção + Tower Defense com sobrevivência.
   HTML5 + Canvas 2D + JavaScript puro, sem bibliotecas.

   Módulos (em ordem):
     1. CONFIG / DADOS        — números de balanceamento, tarefas, construções, inimigos, ondas
     2. UTIL                  — matemática, aleatório, ruído
     3. ARTE                  — pixel art procedural (PixelArt) e cache de sprites
     4. ÁUDIO                 — efeitos sonoros sintetizados (Web Audio)
     5. MUNDO + PATHFINDING   — mapa em grid, ocupação, custos e A*
     6. ENTIDADES             — Building, ResNode, Pig, Wolf, Bolt
     7. TAREFAS               — fila/busca de trabalho com prioridades e reservas
     8. RELÓGIO + ONDAS       — ciclo dia/noite e ondas de lobos
     9. JOGO                  — estado, regras, vitória/derrota
    10. CONSTRUÇÃO + AÇÕES    — modo de construção (fantasma) e ações do jogador
    11. CÂMERA + ENTRADA      — WASD, zoom, cliques
    12. RENDERIZAÇÃO          — mundo, iluminação noturna, overlays
    13. INTERFACE             — HUD e painéis em DOM
    14. BOOT                  — laço principal e teste automático (?autotest=1)
   ============================================================================= */

/* =============================== 1. CONFIG / DADOS ============================ */
// Versão visível no canto da tela. A cada atualização publicada: aumente a versão e ponha as mudanças no TOPO da lista.
const GAME_VERSION = 'DEMO v1.59 · 28/12/2026';
const CHANGELOG = [
  { v: 'v1.59', d: '28/12/2026', items: [
    'O jogo está no portal Steamboat Games, em um endereço novo',
  ] },
  { v: 'v1.58', d: '19/12/2026', items: [
    'A fogueira não guarda mais nenhum recurso: construa o armazém (o jogo começa com o que ele pede)',
  ] },
  { v: 'v1.57', d: '19/12/2026', items: [
    'Os lagos agora cintilam e refletem o que está na margem',
    'À noite a luz de fogo é âmbar e tremula, diferente da luz do dia',
    'Fogueira, tochas e casas agora tiram a névoa e mostram os lobos que entram na luz',
    'A luz das tochas e da fogueira é bloqueada por árvores, pedras, construções e bichos, que fazem sombra',
    'De dia o sol ilumina árvores e pedras pelo lado em que ele está',
    'As casas iluminam bem mais do lado de fora, e os lobos somem e aparecem aos poucos na névoa',
    'Ao amanhecer a luz do sol entra pela esquerda e avança pelo mapa',
    'À noite a fogueira, as tochas e as casas fazem sombra a partir de um mapa de alturas',
    'Um porquinho acende a fogueira ao anoitecer e a apaga com um balde ao amanhecer',
    'A névoa agora entra por um lado do mapa e vai se espalhando',
    'A noite só acelera depois que os porquinhos entram em casa e dormem',
    'Contador de FPS, ligado ou desligado em Configurações',
    'A música de ataque entra aos poucos, assim que o aviso de ataque aparece',
  ] },
  { v: 'v1.56', d: '19/12/2026', items: [
    'Visual: a pixel art do jogo agora usa uma paleta única de 46 cores, a mesma dos porquinhos',
  ] },
  { v: 'v1.55', d: '19/12/2026', items: [
    'Corrigido: ao carregar um jogo salvo enquanto um porquinho puxava o carrinho, o jogo dava erro a cada quadro',
  ] },
  { v: 'v1.54', d: '19/12/2026', items: [
    'Momento épico quando o Lobo Alfa aparece na tela: câmera aproxima, o tempo fica lento, faixas de cinema, título e rugido próprio',
  ] },
  { v: 'v1.53', d: '18/12/2026', items: [
    'Três dificuldades: Fácil (ataque a cada 2 noites), Normal (toda noite, lobos crescendo em linha reta) e Difícil (toda noite, crescimento exponencial)',
    'Agora a primeira noite já tem um lobo, em todas as dificuldades',
  ] },
  { v: 'v1.52', d: '18/12/2026', items: [
    'A partida começa sem o armazém: quem constrói é o jogador (o tutorial ensina o passo a passo)',
    'Tutorial: nos passos em que você precisa clicar no mapa, o pergaminho sai da frente e vai para um canto',
  ] },
  { v: 'v1.51', d: '18/12/2026', items: [
    'Aviso de DEMO no menu inicial e na versão: o jogo está em desenvolvimento e pode ter bugs e mudanças',
  ] },
  { v: 'v1.50', d: '18/12/2026', items: [
    'Estatísticas anônimas de jogo (sem dados pessoais) para o Painel Jogos',
  ] },
  { v: 'v1.49', d: '18/12/2026', items: [
    'Ilustrações novas em todas as cartas (15) e texto do título e dos bônus/custos centralizado na vertical',
  ] },
  { v: 'v1.48', d: '17/12/2026', items: [
    'Novo título do jogo no menu principal',
    'Cartas: rosto centralizado, nome maior e centralizado na faixa, arte não cobre mais a faixa, sem ícones nos bônus/custos; botões Rolar de novo e Pular cartas do mesmo tamanho',
  ] },
  { v: 'v1.47', d: '17/12/2026', items: [
    'Cartas usando a arte nova em PNG (papel antigo, faixa do nome e caixas de bônus/custo por raridade)',
  ] },
  { v: 'v1.46', d: '17/12/2026', items: [
    'Cartas com cara de papel antigo (bordas rasgadas, manchas e sombra nas pontas) e nome dentro de uma faixa com pontas cortadas',
  ] },
  { v: 'v1.45', d: '17/12/2026', items: [
    'Tela de cartas refeita igual ao modelo: jogo pausado, fundo escurecido, faixa vermelha de título, cartas com brilho da raridade, bônus verde e custo vermelho com ícones, botões Rolar de novo (1 vez por escolha) e Pular cartas',
  ] },
  { v: 'v1.44', d: '17/12/2026', items: [
    'Nova tela de cartas: ilustração grande, rosto do porquinho no círculo, nome, bônus (verde) e custo (vermelho), botão Pegar e opção de não pegar nada',
  ] },
  { v: 'v1.43', d: '17/12/2026', items: [
    'Animação de levar golpe (gemido e susto, feita no Sprite Forge) completa: os três lobos (comum, arqueiro e alfa) e os três porquinhos (Prático, Valente e Esperto)',
  ] },
  { v: 'v1.42', d: '17/12/2026', items: [
    'Cartas com ilustração própria (feitas no SpriteCook) e, por cima, só o rosto do porquinho que recebe a carta (os três rostos nas cartas épicas)',
  ] },
  { v: 'v1.41', d: '17/12/2026', items: [
    'Todos os sons do lobo (grito de dor, passos, mordida e uivo) 50% mais baixos',
    'Animação de levar golpe (susto e gemido, feita no Sprite Forge) nos porquinhos Prático e Valente; o resto dos personagens vem em seguida',
  ] },
  { v: 'v1.39', d: '17/12/2026', items: [
    'Sons novos: cada porquinho grita de um jeito ao ser atacado, e as estruturas fazem barulho diferente conforme o material (palha, madeira ou pedra)',
  ] },
  { v: 'v1.38', d: '17/12/2026', items: [
    'Gritos de dor só para os 3 lobos que existem: comum, arqueiro e alfa',
  ] },
  { v: 'v1.37', d: '17/12/2026', items: [
    'Fanfarra ao vencer a onda e música de derrota; cada tipo de lobo tem o seu grito de dor',
  ] },
  { v: 'v1.36', d: '17/12/2026', items: [
    'Sons novos: pedra da catapulta batendo no chão e flecha da besta acertando o lobo',
  ] },
  { v: 'v1.35', d: '17/12/2026', items: [
    'Configurações enxutas (tremor, sons, tela cheia e cor do cursor), iguais no menu inicial e no jogo; a engrenagem abre um menu com Continuar, Configurações e Sair',
  ] },
  { v: 'v1.34', d: '17/12/2026', items: [
    'Logo e link do TikTok no menu e na tela final',
  ] },
  { v: 'v1.33', d: '17/12/2026', items: [
    'Sons novos: galo ao amanhecer, cortar árvore, minerar pedra, flecha da besta e disparo da catapulta (e melhorias usam o som de martelo)',
    'Música também no menu inicial; o zumbido da abelha ficou raro e curto',
    'Lobos com o dobro de vida e empurrados para trás por flechas e pedras; torres com uma única arma',
    'Folhas caem ao cortar árvores e lascas voam ao minerar; pedra carregada centralizada; plantas nas margens dos lagos',
    'Menu: logos das redes e cinemática com fumaça de obra e porquinhos que se abrigam nas casas',
    'Jogo traduzido para inglês, espanhol, alemão, chinês e japonês (Configurações > Idioma)',
  ] },
  { v: 'v1.32', d: '17/12/2026', items: [
    'Golpes fortes têm impacto: o jogo para um instante e a tela treme (queda do Lobo Alfa, morte de um porquinho, construção destruída, pedra da catapulta)',
    'Configurações: o tremor de tela pode ser reduzido ou desligado',
    'Volume dos efeitos separado do volume geral e da música',
  ] },
  { v: 'v1.31', d: '17/12/2026', items: [
    'Links para mandar feedback e reportar bugs e para seguir o projeto no YouTube e no X, no menu e na tela final',
    'A vitória ganhou um gancho e uma prévia do jogo completo',
  ] },
  { v: 'v1.30', d: '17/12/2026', items: [
    'Tutorial guiado em pergaminho: a tela escurece e mostra onde clicar. Ensina o armazém de palha, a prioridade dos porquinhos, a prioridade da obra, a torre e, na primeira noite, a Defesa',
    'Todo passo tem "Próximo" (para quem já sabe) e dá para pular o tutorial; em Configurações há "Rever tutorial"',
  ] },
  { v: 'v1.29', d: '17/12/2026', items: [
    'Lista de novidades sem as notas do modo de testes',
  ] },
  { v: 'v1.28', d: '17/12/2026', items: [
    'No canto de cima, a placa do dia e o avatar trocaram de lugar',
    'Cerejeira nova: copa em guarda-chuva rosa, tronco marrom aparecendo embaixo',
  ] },
  { v: 'v1.27', d: '17/12/2026', items: [
    'A barra de baixo agora tem só os ícones; o nome aparece ao passar o mouse',
  ] },
  { v: 'v1.26', d: '16/12/2026', items: [
    'A câmera fica presa ao mapa: não dá mais para ver fora das bordas (o zoom mínimo faz o mapa preencher a tela)',
    'Os lobos só começam a aparecer depois que a névoa cobre o mapa',
  ] },
  { v: 'v1.25', d: '16/12/2026', items: [
    'Música de combate: quando lobos atacam a vila, a trilha muda para uma versão sombria e urgente (tambores de guerra, cordas em staccato, metais e sopros) e volta à calma depois',
  ] },
  { v: 'v1.24', d: '16/12/2026', items: [
    'Música mais longa e variada (90 s): arpejo contínuo de cordas dedilhadas, harpa e flauta pastoral com apojaturas e crescendos; segue lenta, calma e sem bateria',
  ] },
  { v: 'v1.23', d: '16/12/2026', items: [
    'Música remixada: ambiente de vila medieval, mais lenta e tranquila, com violão dedilhado, harpa suave e flauta de madeira; sem bateria',
  ] },
  { v: 'v1.22', d: '16/12/2026', items: [
    'Música: instrumento de corda (dedilhado e baixo) bem mais baixo, a flauta fica na frente',
  ] },
  { v: 'v1.21', d: '16/12/2026', items: [
    'Música original em loop durante o jogo (6/8, flauta, dedilhado e percussão leve), com controle de volume da música nas Configurações e na pausa',
  ] },
  { v: 'v1.20', d: '16/12/2026', items: [
    'Passos ainda mais baixos; sons do ambiente (abelha, sapo, peixe, passarinho, carrinho) agora ficam abaixo dos sons de ação (cortar, minerar, construir, regar)',
  ] },
  { v: 'v1.19', d: '16/12/2026', items: [
    'Controle de volume nas Configurações e no menu de pausa (fica salvo)',
    'Passos de porquinho e de lobo bem mais baixos',
  ] },
  { v: 'v1.18', d: '16/12/2026', items: [
    'Sons novos (gerados no ElevenLabs): abelha, sapo, peixe, passarinho, martelada, armazém, carrinho e passos',
    'Passos de porquinho e de lobo na cadência da animação; sons do cenário em intervalos e alturas aleatórios',
  ] },
  { v: 'v1.17', d: '16/12/2026', items: [
    'Novos sons de referência: martelada na obra, guardar recursos no armazém e carrinho de mão rolando; zumbido da abelha mais baixo',
  ] },
  { v: 'v1.16', d: '16/12/2026', items: [
    'Sons de abelha, sapo, peixe e passarinho refeitos a partir de vídeos de referência (medidos por espectrograma)',
  ] },
  { v: 'v1.15', d: '16/12/2026', items: [
    'O zumbido da abelha agora é contínuo durante todo o voo (some quando ela pousa)',
  ] },
  { v: 'v1.14', d: '16/12/2026', items: [
    'Novos sons: zumbido da abelha, coaxar do sapo, splash do peixe pulando e passos dos porquinhos',
  ] },
  { v: 'v1.13', d: '16/12/2026', items: [
    'Indicadores em pixel art: gota de água (horta seca), estrela (prioridade) e exclamação (colheita pronta)',
  ] },
  { v: 'v1.12', d: '16/12/2026', items: [
    'Borboletas, abelhas, passarinhos e sapos agora respeitam a profundidade (y): ficam atrás de pedras, árvores e construções que estão mais à frente',
  ] },
  { v: 'v1.11', d: '16/12/2026', items: [
    'Abelhas e borboletas não ficam mais presas num canteiro: de vez em quando voam para flores de outros lugares',
    'Mais 2 passarinhos: vermelho e amarelo',
  ] },
  { v: 'v1.10', d: '16/12/2026', items: [
    'Nova página jogar.html: o mesmo jogo, sem o modo DEV (para outras pessoas jogarem)',
  ] },
  { v: 'v1.09', d: '14/12/2026', items: [
    'A sombra do muro agora é contínua entre os trechos, inclusive nos cantos e portões',
  ] },
  { v: 'v1.08', d: '14/12/2026', items: [
    'O armazém de pedra ocupa 3 de largura por 2 de altura',
  ] },
  { v: 'v1.07', d: '14/12/2026', items: [
    'O armazém de pedra ocupa a área do desenho (4x3); para melhorar é preciso ter espaço em volta',
    'Barra de cima conta todas as bestas e catapultas construídas, guardadas ou nas torres',
  ] },
  { v: 'v1.06', d: '14/12/2026', items: ['Portão em muro vertical agora fica em pé, mesmo em muro de duas fileiras'] },
  { v: 'v1.05', d: '14/12/2026', items: ['Poço com telhado no formato do das casas, em azul'] },
  { v: 'v1.04', d: '14/12/2026', items: ['Poço de telhado azul pontudo, redesenhado no estilo das outras construções'] },
  { v: 'v1.03', d: '14/12/2026', items: ['Cursor em pixel art, com escolha de cor nas Configurações e na pausa'] },
  { v: 'v1.02', d: '14/12/2026', items: ['Árvores com o tronco da versão antiga (curto, com a base redonda), sem a grama em volta'] },
  { v: 'v1.01', d: '14/12/2026', items: ['Raízes ramificadas na base de todas as árvores'] },
  { v: 'v1.00', d: '14/12/2026', items: [
    'Nova árvore: cerejeira em flor',
    'Todas as árvores com tronco mais curto, para uma visão mais de cima',
  ] },
  { v: 'v0.99', d: '14/12/2026', items: [
    'Antes de anoitecer, borboletas, abelhas e passarinhos entram na floresta; voltam de manhã',
  ] },
  { v: 'v0.98', d: '14/12/2026', items: [
    'Amanhecer rosado e dourado e entardecer laranja e roxo, com a luz vindo do lado do sol',
    'Borboletas e abelhas só pousam em flores à vista (não mais sobre as árvores)',
  ] },
  { v: 'v0.97', d: '14/12/2026', items: [
    'Um coelho rouba cenoura da horta madura e corre para a mata (cerque a horta para protegê-la)',
  ] },
  { v: 'v0.96', d: '14/12/2026', items: [
    'Sombra do sol: porquinhos e lobos projetam a própria silhueta; todas as sombras giram da manhã até a tarde',
    'Borboletas e abelhas nas flores e sapos na beira dos lagos',
  ] },
  { v: 'v0.95', d: '14/12/2026', items: [
    'Tela inicial com cenário todo em pixel art: céu, sol, nuvens, morros, grama e caminho',
  ] },
  { v: 'v0.94', d: '14/12/2026', items: [
    'Os peixes ficam só dentro da água; o passarinho não pousa mais na fogueira',
    'Passarinho canta quando a câmera está em cima dele, de perto',
  ] },
  { v: 'v0.93', d: '14/12/2026', items: [
    'Passarinho e peixe redesenhados: o pássaro pisca, abaixa a cabeça e bate as asas; o peixe nada para os lados, para cima e para baixo',
  ] },
  { v: 'v0.92', d: '13/12/2026', items: [
    'Passarinhos solitários voam de árvore em árvore e de flor em flor; peixes com desenho novo',
    'Fogueira redonda de novo; poeira dos passos por baixo dos porquinhos; placa mostra só o dia',
  ] },
  { v: 'v0.91', d: '13/12/2026', items: [
    'Poeira nos passos dos porquinhos e uma nuvem de obra cobrindo a construção enquanto ela sobe',
    'Sombras de nuvens no chão, bandos de pássaros e peixes nos lagos',
  ] },
  { v: 'v0.90', d: '13/12/2026', items: ['Menu com historinha: os porquinhos constroem, os lobos derrubam, há perseguição e tudo recomeça'] },
  { v: 'v0.89', d: '13/12/2026', items: ['Título do menu no centro, com letra de quadrinhos'] },
  { v: 'v0.88', d: '13/12/2026', items: [
    'Carregar jogo: a partida é salva sozinha durante o dia, ao amanhecer e ao voltar ao menu',
  ] },
  { v: 'v0.87', d: '13/12/2026', items: [
    'O jogo agora se chama Piglets Must Live e tem menu principal: porquinhos construindo ao fundo e placas penduradas numa haste de ferro',
    'Caixa de eventos no canto inferior esquerdo, transparente; os avisos antigos vão sumindo',
  ] },
  { v: 'v0.86', d: '13/12/2026', items: [
    'Fogueira quadrada, no mesmo grid das outras construções (também o lampião e o farol assentam na base do terreno)',
  ] },
  { v: 'v0.85', d: '13/12/2026', items: ['Republicação: o endereço do jogo estava abrindo em branco'] },
  { v: 'v0.84', d: '13/12/2026', items: [
    'Hora e avatar pendurados por correntes em hastes de ferro que saem do relógio',
    'Ícones alinhados dentro das barras de cima e de baixo',
  ] },
  { v: 'v0.83', d: '13/12/2026', items: [
    'Relógio: hora e avatar encostados à direita do círculo, moldura de madeira no avatar e corrente em pixels na placa do dia',
    'Barra de recursos sem o nome da vila e com largura fixa; botão da Vila removido',
  ] },
  { v: 'v0.82', d: '13/12/2026', items: [
    'Farol da vila refeito no padrão da torre de pedra: blocos quadrados, sala de vidro e telhado vermelho',
  ] },
  { v: 'v0.81', d: '13/12/2026', items: [
    'Textos brancos com contorno preto em todo o jogo',
    'Avisos numa caixa de tamanho fixo, com rolagem; abas de baixo dentro de um card de madeira',
  ] },
  { v: 'v0.80', d: '13/12/2026', items: [
    'Relógio novo: janela redonda com o céu da manhã, tarde e noite, placa com a hora e placa com o dia',
    'Escolha o seu avatar (porquinhos ou lobos) na tela inicial ou clicando nele ao lado do relógio',
  ] },
  { v: 'v0.79', d: '13/12/2026', items: [
    'Menu Porquinhos: barras de quanto cada um é forte em cada área e as cartas que ele já tem (saiu o que está fazendo)',
  ] },
  { v: 'v0.78', d: '13/12/2026', items: [
    'Barra de cima: só o contador de ondas e o aviso Pacífico ou Ataque (saíram o cronômetro e a contagem de lobos)',
  ] },
  { v: 'v0.77', d: '13/12/2026', items: [
    'Interface inteira em pixel art: janelas, cartas, botões, avisos, abas e fundos dos menus',
  ] },
  { v: 'v0.76', d: '13/12/2026', items: [
    'Lampião da praça refeito no padrão das torres: torre de madeira com grande lanterna de ferro',
  ] },
  { v: 'v0.75', d: '13/12/2026', items: [
    'Carrinho de mão novo, do tamanho do porquinho, com a roda girando: de lado, para cima e para baixo',
  ] },
  { v: 'v0.74', d: '13/12/2026', items: [
    'HUD em pixel art: todos os ícones redesenhados, botões novos de pausa, velocidades, som e configurações',
    'Fonte pixelada em todo o jogo',
  ] },
  { v: 'v0.73', d: '13/12/2026', items: [
    'A fogueira do centro agora melhora: Lampião da praça (candelabro com três lanternas) e Farol da vila, com facho giratório',
    'Cada nível ilumina mais, abre a névoa da noite e mostra os lobos por perto (as torres passam a poder mirar neles)',
    'Fogueira redesenhada; torre de gravetos com travessas nos pilares',
  ] },
  { v: 'v0.72', d: '13/12/2026', items: [
    'Lobos atacam de costas quando o alvo está acima deles',
  ] },
  { v: 'v0.71', d: '13/12/2026', items: [
    'Lobos: focinho mais alto; de costas o rabo abana e o arqueiro tem uma aljava só, na borda',
  ] },
  { v: 'v0.70', d: '13/12/2026', items: [
    'Lobos: focinho um pouco mais curto; de costas, cauda pequena e em pé',
  ] },
  { v: 'v0.69', d: '13/12/2026', items: [
    'Lobos com focinho mais comprido e as presas nos cantos',
    'Lobos subindo o mapa agora aparecem de costas, com rabo',
  ] },
  { v: 'v0.68', d: '13/12/2026', items: [
    'Porquinhos com animação nova: agacham, esticam e piscam de força no golpe das ferramentas; orelhas balançam',
    'Na caminhada a mão da frente fica maior e a de trás menor; carregando, o peso afunda o corpo e a carga balança',
  ] },
  { v: 'v0.67', d: '13/12/2026', items: [
    'Lobos novos, em pé e no estilo dos porquinhos: lobo comum, arqueiro e Alfa, com caminhada e ataque animados',
    'O golpe e a flecha saem no quadro certo da animação (a mordida, o dano e o intervalo não mudaram)',
  ] },
  { v: 'v0.66', d: '09/12/2026', items: [
    'Barra de recursos colada no topo da tela; no celular ela ocupa a largura toda e o medalhão, o relógio e os botões ficam logo abaixo',
    'Barra de construções: clicar na aba aberta (ex.: Casas) esconde os quadrados e deixa só as abas; a partida começa com ela fechada',
  ] },
  { v: 'v0.65', d: '09/12/2026', items: [
    'Celular: HUD própria para telas pequenas (barra de recursos quebra em linhas embaixo do medalhão, doca e abas cabem na tela, só os 2 avisos mais novos aparecem, o texto não aumenta sozinho)',
    'Celular: arrastar um dedo move o mapa, pinça com dois dedos dá zoom, toque rápido = clique',
  ] },
  { v: 'v0.64', d: '09/12/2026', items: [
    'HUD responsiva: medalhão, barra de recursos, botões, painéis, doca e telas crescem e diminuem junto com a janela (do celular deitado ao 4K) e não cobrem mais o jogo em telas pequenas',
  ] },
  { v: 'v0.63', d: '08/12/2026', items: [
    'Colheita igual à madeira e à pedra: as cenouras e a palha caem no chão da horta em montes e os porquinhos com Agricultura levam ao armazém (12 por viagem, 24 com carrinho de mão)',
  ] },
  { v: 'v0.62', d: '08/12/2026', items: [
    'Carrinho de mão novo (pixel art): a carga (madeira, pedra, comida ou palha) vai dentro da caçamba, não mais na cabeça do porquinho',
    'Borda do mapa fechada por uma faixa de árvores (pedras perto dos lagos): os porquinhos não dão mais a volta no mapa pela beirada; só as trilhas dos lobos ficam abertas',
  ] },
  { v: 'v0.61', d: '08/12/2026', items: [
    'Duas hortas: de comida (cenouras, 36 de comida por colheita) e de palha (trigo, 20 de palha por colheita)',
    'A barra de construção mostra cada nível liberado como um quadrado próprio (ex.: torre de gravetos, de madeira e de pedra), sem escolher no cartão',
    'Cartões de informação no canto de baixo à esquerda; painéis da Vila/Porquinhos/Prioridades à direita; botão redondo da Vila encaixado no medalhão',
  ] },
  { v: 'v0.60', d: '08/12/2026', items: [
    'Casa que cresce ocupa o chão do desenho novo: madeira 3x3, tijolos 4x3 (palha continua 3x2). Os porquinhos não passam mais por dentro das paredes',
    'Ao melhorar, o caminho construído embaixo da casa é desfeito; sem espaço livre atrás (ou ao lado, para tijolos), a melhoria avisa e não começa',
  ] },
  { v: 'v0.59', d: '08/12/2026', items: [
    'Horta virou plantação de trigo (sprite forge): canteiro, brotos, trigo verde e trigo dourado maduro, mais as versões secas',
    'Ao colher, o porquinho leva um feixe de palha na cabeça',
    'Relógio (sol e lua no céu, hora, dia e período) foi para o cartão ao lado do medalhão; porquinhos, bestas e catapultas foram para junto dos recursos na faixa central',
  ] },
  { v: 'v0.58', d: '08/12/2026', items: [
    'Porquinhos e Prioridades viraram abas da barra de baixo, junto de Casas, Produção, Defesa e Caminhos: abrem o painel e a barra mostra os retratos (clique seleciona o porquinho)',
  ] },
  { v: 'v0.57', d: '08/12/2026', items: [
    'Interface nova em pergaminho: medalhão do porquinho com bestas/catapultas no canto, faixa da vila com recursos, relógio e onda no centro, botões redondos de velocidade à direita',
    'Barra de construção embaixo com miniaturas e abas (Casas, Produção, Defesa, Caminhos); passar o mouse mostra a ficha da construção no canto',
    'Confirmar/cancelar obra em botões ✔ ✖ acima da barra; avisos agora aparecem à esquerda, embaixo do medalhão',
  ] },
  { v: 'v0.56', d: '08/12/2026', items: [
    'Cerca de gravetos e cerca de madeira refeitas no sprite forge',
    'Portões na vertical: portão em muro que desce na tela (gravetos, madeira e pedra) agora fica em pé no muro',
    'Telhados da casa de madeira e da casa de pedra refeitos no sprite forge, com telhas separadas',
  ] },
  { v: 'v0.55', d: '08/12/2026', items: [
    'Cercas e portões de madeira e de pedra refeitos com arte gerada no sprite forge, com as torres como referência',
    'Madeira: postes quadrados com cinta de ferro e tábuas da torre de madeira; portão de folha dupla com dobradiças',
    'Pedra: muro de topo plano com os blocos da torre de pedra; portão com porta de tábuas e cintas de ferro',
  ] },
  { v: 'v0.54', d: '08/12/2026', items: [
    'Muro e portão de pedra retos como a torre de pedra: topo plano, sem o pilar arredondado (a cerca de madeira continua igual)',
    'Telhados das casas de madeira e de pedra com telhas separadas e desencontradas, em vez de riscos contínuos',
    'Não dá mais para fazer caminho em cima das trilhas de terra da clareira',
  ] },
  { v: 'v0.53', d: '08/12/2026', items: [
    'Caminhos de terra, madeira e pedra viraram tilesets (autotile como o lago): cantos arredondados, curvas, cruzamentos e blocos emendam sem costura',
    'Transição da grama para a estrada: contorno do material, faixa de grama escura e tufos de grama invadindo a borda',
    'Madeira com o piso de tábuas da torre de madeira (tábuas atravessadas no sentido do caminho) e pedra com os blocos da torre de pedra (com luz e sombra)',
  ] },
  { v: 'v0.52', d: '08/12/2026', items: [
    'Mais pedras: grupos novos nas bordas do mapa e pedras na margem de cada lago',
    'A carga em cima do porquinho agora é a mesma tora/pedra que cai da árvore e da pedra',
    'Casa de pedra com a variação de luz e sombra da torre de pedra (blocos claros, médios e escuros, sombra sob vigas e beiral)',
    'Pedras soltas no chão ganharam o brilho da paleta da torre',
  ] },
  { v: 'v0.51', d: '08/12/2026', items: [
    'Lobo arqueiro não chega mais perto para atacar: atira de longe também na cerca/portão que fecha o caminho e recua se um porquinho encostar',
    'Cada onda é um ataque só: lobos, arqueiros e Alfas misturados, chegando juntos pelas 4 entradas (oeste, leste, norte e sul)',
    'Arqueiros aparecem já a partir da 3ª onda (poucos); o total de lobos por onda continua o mesmo',
  ] },
  { v: 'v0.50', d: '08/12/2026', items: [
    'Casa de pedra sem a fundação: as vigas de madeira e a porta vão até o chão',
    'A madeira das construções usa a paleta da torre de madeira: casa de madeira, armazém de madeira (e o de pedra), moldura da horta, poço e as vigas/porta da casa de pedra',
    'A parede da casa de madeira tem a mesma textura do piso de tábuas da torre de madeira',
  ] },
  { v: 'v0.49', d: '08/12/2026', items: [
    'Toda construção de pedra usa a pedra da torre de pedra (mesmas cores e mesmos blocos): casa de tijolos, armazém de pedra, muro de pedra, portão de pedra, poço e caminho de pedra',
    'Armazém de pedra com colunas de pedra mais largas',
  ] },
  { v: 'v0.48', d: '06/12/2026', items: [
    'Cada lobo tem vida e dano fixos (os do seu tipo) em todas as ondas: o que aumenta é a quantidade de lobos',
    'Ondas com mais lobos para compensar: 1, 3, 5, 10, 18, 16, 24, 30, 38, 59 e, na 11ª, 50 lobos + 2 Lobos Alfa',
    'Modo Infinito: 60 lobos na 12ª onda e +8 por onda (até 150); Alfas a cada 5 ondas (2, e mais um a cada 5)',
  ] },
  { v: 'v0.47', d: '06/12/2026', items: [
    'Cortar uma árvore ou quebrar uma pedra específica: clique nela e depois em Cortar/Quebrar. Quem tem Coleta de madeira/pedra vai nela antes das outras, mesmo com o armazém cheio (o recurso fica no chão). Um machado/picareta aparece em cima das marcadas',
    'O robô usa a mesma marcação para abrir caminho pelas árvores até as pedras',
    'Robô: com madeira ou palha cheia, faz mais um armazém (até 3), além de melhorar o que já existe',
  ] },
  { v: 'v0.46', d: '06/12/2026', items: [
    'Novo recurso: PALHA. Cada colheita da horta dá 36 de comida + 10 de palha. Começa com 25 de palha',
    'A palha é ingrediente da casa de palha (12 madeira + 4 palha), da torre de gravetos (18 madeira + 3 palha) e do armazém de palha (12 madeira + 4 palha). O armazém guarda 40/80/150 de palha',
    'A besta não pede mais pedra (15 madeira) e a torre de madeira também não (25 madeira)',
    'Robô: colhe mesmo com comida sobrando quando falta palha, faz uma 4ª horta se a palha acabar e, faltando pedra ou palha, segue com obras de madeira',
  ] },
  { v: 'v0.45', d: '06/12/2026', items: [
    'Robô: depois das 4 torres de entrada, as torres novas ficam FORA da muralha, espalhadas pelas diagonais (até 6 externas), em vez de amontoadas lá dentro',
    'Robô: sem pedra, continua fazendo torres (a torre é só madeira); a arma entra quando chegar pedra',
  ] },
  { v: 'v0.44', d: '06/12/2026', items: [
    'Ainda mais pedras no mapa: 16 a 18 grupos (8 na borda da clareira) e 20 pedras soltas — o dobro da v0.42',
    'Robô: quando falta só pedra para a próxima obra, não fica esperando — faz na hora outra obra só de madeira (sem gastar a madeira da obra principal)',
    'Robô: com madeira sobrando, faz torres extras (até 8); a arma entra quando chegar pedra',
  ] },
  { v: 'v0.43', d: '06/12/2026', items: [
    'Mais pedras no mapa (+50%): 12 a 14 grupos (6 na borda da clareira) e 14 pedras soltas. A pedra não acaba mais no fim da partida',
  ] },
  { v: 'v0.42', d: '06/12/2026', items: [
    'Fugindo de um lobo, o porquinho sobe numa torre perto com posto livre (mesmo com aliados nos outros postos) antes de ir para casa — se chegar lá antes do lobo. Desce quando não há lobo perto por 3 s',
    'Corrigido: porquinho ficava parado quando as primeiras pedras estavam atrás das árvores, mesmo com madeira para cortar',
    'Robô: faz caminhos de terra onde os porquinhos mais passam (dentro da muralha) e depois melhora todos para madeira',
    'Robô: abre caminho até pedras e montes de pedra presos atrás das árvores e, se a pedra acabar, para de esperar por ela e gasta a madeira em outras obras',
  ] },
  { v: 'v0.41', d: '06/12/2026', items: [
    'Os lobos atacam 1 noite a cada 2 dias (noites dos dias 2, 4, 6…). Nas outras noites todos vão dormir e a noite passa rápido',
  ] },
  { v: 'v0.40', d: '06/12/2026', items: [
    'Cada torre leva 1 porquinho e 1 arma (besta ou catapulta, com nível próprio). Melhorar a torre dá mais vida e alcance',
    'No painel da torre, cada posto tem os botões Equipar, Melhorar e Remover. Mandar um porquinho para a torre ocupa um posto livre',
  ] },
  { v: 'v0.39', d: '06/12/2026', items: [
    'Carrinho de mão (menu Construções ou no armazém; 20 madeira + 5 pedra): quem vai coletar madeira ou pedra pega um no armazém antes, carrega 12 em vez de 5 e anda 15% mais rápido. 1 carrinho com armazém de madeira, 2 com armazém de pedra',
    'A horta rende 20% menos comida (36 por colheita)',
    'Onda 11 (Lobo Alfa) mais fraca: lobos com 15% menos vida e dano',
  ] },
  { v: 'v0.38', d: '06/12/2026', items: [
    'Caminhos (menu Construções, arraste para desenhar): terra é grátis e deixa os porquinhos 20% mais rápidos; melhorados para madeira (+35%) e pedra (+50%). Os porquinhos preferem passar por eles',
    'Nível liberado: depois de melhorar uma torre, cerca, portão, armazém ou caminho até madeira ou pedra, dá para construir esse nível direto (botões no card do menu Construções; custa a obra + as melhorias)',
  ] },
  { v: 'v0.37', d: '06/12/2026', items: [
    'Botão ☆ Prioridade nas construções (obra, melhoria ou reparo): quem constrói/repara faz essa primeiro (marca ★ no mapa)',
    'Horta madura com o armazém de comida cheio fica esperando a colheita (não se perde)',
    'Robô (DEV): controla os recursos — com a comida em 80% do armazém para de colher e vai buscar madeira/pedra; estoque de madeira ou pedra cheio troca para o outro',
    'Robô (DEV): torre nova ou que caiu é construída com prioridade',
  ] },
  { v: 'v0.36', d: '06/12/2026', items: [
    'Lobos vão atrás da casa ou torre onde está o porquinho: não param mais na primeira construção que aparece no caminho',
    'Lobo comum só derruba cerca, portão ou casa quando ela fecha o caminho até os porquinhos (a primeira do caminho)',
    'Lobo arqueiro atira de longe na torre ou casa do porquinho assim que ela entra no alcance',
    'Porquinho fugindo sem casa por perto não corre mais para dentro da floresta',
  ] },
  { v: 'v0.35', d: '06/12/2026', items: [
    'Robô (DEV): primeiro fecha a vila com cerca e portões, depois põe uma torre em cada entrada e melhora torres e armas',
    'Porquinho não foge de lobo que está do outro lado da cerca: dentro da vila fechada dá para trocar de torre com segurança',
    'Luz da torre na névoa = alcance inteiro (antes 80%): o lobo que morde a cerca perto da torre é visto e leva flechada',
    'Cerca de gravetos com o dobro de vida (90) e portão de gravetos com 100',
    'Corrigido: porquinho ferido parava de fugir para ir para casa e era pego no caminho',
  ] },
  { v: 'v0.34', d: '06/12/2026', items: [
    'Quarta entrada: os lobos agora chegam também pela trilha do sul',
    'Névoa à noite: os lobos só aparecem quando chegam perto, na luz das torres (e as torres só atiram no que enxergam)',
    'Vencida a onda, os porquinhos vão dormir até o amanhecer',
    'Começou o ataque com recurso na mão? O porquinho larga a carga no chão e vai defender',
    'Porquinhos não lutam mais corpo a corpo: quando um lobo chega perto, eles fogem (para casa, se der)',
  ] },
  { v: 'v0.33', d: '06/12/2026', items: [
    'Lagos montados com ladrilhos de água (autotile): forma nova sorteada a cada partida',
    'Armazéns de madeira e de pedra com a arte nova',
    'Árvores sem o tufo de mato na base do tronco; corrigida a linha do topo da torre de palha',
  ] },
  { v: 'v0.32', d: '06/12/2026', items: [
    'Modo Infinito: as noites não acabam; depois da 11ª cada onda traz mais lobos, mais fortes, e um Lobo Alfa a cada 5 noites (recorde salvo)',
  ] },
  { v: 'v0.31', d: '06/12/2026', items: [
    'Árvores novas (carvalho, pinheiro e árvore de outono), 2x3 ladrilhos, com tufo de grama na base',
  ] },
  { v: 'v0.30', d: '06/12/2026', items: [
    'Torre de palha nova (desenho ajustado à mão, refeito no Sprite Forge): postes com amarras, janelinhas, plataforma de palha e escada de gravetos; contorno reto',
  ] },
  { v: 'v0.29', d: '06/12/2026', items: [
    'Armazém de palha novo (desenho ajustado à mão): telhado de palha reto, pilhas de lenha e montes de pedra',
  ] },
  { v: 'v0.28', d: '06/12/2026', items: [
    'Casa de pedra com a mesma chaminé e as mesmas vigas da frente da casa de madeira (travessa no alto da empena e dois montantes)',
  ] },
  { v: 'v0.27', d: '06/12/2026', items: [
    'Casas novas em pixel art (Sprite Forge + ajustes à mão): palha 2x3, madeira 3x4 (tábuas verticais, enxaimel) e pedra 4x5 (tijolos horizontais); mesma fundação, mesma porta e chaminé sempre à direita',
    'Torres novas: palha 2x3 com escada de gravetos, madeira 2x4 com escada de tábuas, pedra 2x4 com porta; altura da plataforma medida nas artes novas',
  ] },
  { v: 'v0.26', d: '06/12/2026', items: [
    'Porquinho na torre fica protegido de tudo: as flechas do lobo arqueiro não o alcançam mais',
    'Se todos os porquinhos estão abrigados, o arqueiro atira na torre (metade do dano), não em quem está nela',
  ] },
  { v: 'v0.25', d: '06/12/2026', items: [
    'Sprites novos de árvores, pedras, torres, casas, armazéns e poço (novo ângulo), todos com o contorno escuro das outras peças',
    'Poço agora em PNG; armazém de palha também em PNG',
    'Sombras projetadas no chão pelas árvores, pedras e construções',
    'Porquinho e arma ficam na altura certa da plataforma em cada nível de torre; janelas das casas acendem no lugar certo',
  ] },
  { v: 'v0.24', d: '05/12/2026', items: [
    'Nova coleta: o porquinho derruba a árvore inteira (ou quebra a pedra inteira) e todo o recurso cai no chão em montes de troncos/pedras',
    'Os porquinhos com Coleta recolhem os montes do chão (pegam o que cabe e o monte ao lado) e levam ao armazém',
    'Painel da árvore/pedra mostra quanto ela rende e a barra dos golpes até cair; não dá para construir em cima de um monte',
  ] },
  { v: 'v0.23', d: '05/12/2026', items: [
    'Horta com contorno escuro, igual às outras construções',
    'Portões de gravetos, madeira e pedra redesenhados com as cores e o contorno das cercas de cada nível (mourões + folha de tábuas/varas; o de pedra tem pilares e lintel)',
  ] },
  { v: 'v0.22', d: '05/12/2026', items: [
    'Nova construção: Poço. Para regar a horta o porquinho primeiro enche o regador no poço; sem poço a horta seca e para de crescer',
    'A horta agora leva 3 dias de jogo para ficar pronta (rende 45 de comida por colheita; à noite a terra não seca)',
    'Novo inimigo na 11ª noite: Lobo Alfa, maior, vermelho-escuro, com muita vida, mordida forte e armadura (cada golpe perde 6 de dano)',
    'Agora são 11 noites para sobreviver',
    'Besta da torre redesenhada no estilo da catapulta: cavalete de madeira e besta com 1, 2 ou 3 virotes carregados',
    'Robô: no combate troca os porquinhos de torre conforme o lado do ataque (oeste, leste ou norte)',
    'Robô: constrói uma muralha de cercas em volta de todas as construções, com portões, para os porquinhos irem de uma torre a outra por dentro',
  ] },
  { v: 'v0.21', d: '05/12/2026', items: [
    'Flores e tufos de capim do chão menores (pixel art miúda, no tamanho das flores antigas) para combinar com os porquinhos',
  ] },
  { v: 'v0.20', d: '05/12/2026', items: [
    'Horta redesenhada em pixel art: canteiro com moldura de tábuas, vazia, brotos, crescendo e cenouras maduras',
    'Horta sem água: terra clara e rachada e plantas murchas em cada estágio (a terra também fica seca depois da colheita)',
  ] },
  { v: 'v0.19', d: '05/12/2026', items: [
    'Mover direto: selecione o porquinho e clique no chão, numa construção, árvore ou pedra (sem o botão "Mover para…"); torre armada = sobe nela, casa = se abriga',
    'Saída segura: ao descer da torre ou sair de casa, o porquinho sai pelo lado oposto ao lobo mais perto',
    'Porquinho que entra em casa ou sobe na torre deixa de ser alvo: o lobo procura o porquinho exposto mais perto',
    'Mapa sorteado a cada partida: posição dos lagos, curvas das trilhas, grupos de pedras, manchas de carvalho, pinheiro e outono, quantidade e lado de cada árvore/pedra',
    'Portão e armazém também têm 3 níveis: palha e gravetos → madeira → pedra',
    'A fogueira não guarda mais nada: o jogo começa com um armazém de palha ao lado dela',
    'Nova arma da torre: Catapulta, que joga pedra com dano em área; as melhorias aumentam a área',
  ] },
  { v: 'v0.18', d: '05/12/2026', items: [
    'Chão redesenhado no estilo das novas artes: grama em manchas de 3 tons, trilhas de terra com borda arredondada e pedrinhas',
    'Flores (margarida, ranúnculo, rosa, miosótis, papoula) em canteiros e mato (tufos de capim, trevo, samambaia) em pixel art',
  ] },
  { v: 'v0.17', d: '05/12/2026', items: [
    'Lagos redesenhados em pixel art: margem de areia arredondada, barranco, vitórias-régias, taboas e pedras com musgo',
    'A área de água bloqueada agora segue o formato do desenho do lago',
  ] },
  { v: 'v0.16', d: '05/12/2026', items: [
    'Arte nova em pixel art para casas (palha, madeira, tijolos), armazéns (pequeno, médio, grande), torres e cercas',
    'Torre e cerca agora têm 3 níveis: gravetos e palha (barata e frágil) → madeira → pedra',
    'Besta com melhorias: começa atirando 1 flecha, depois 2 e 3 (em lobos diferentes quando houver); a arte mostra as flechas carregadas',
    'Bestas guardadas mantêm o nível; ao equipar, a melhor vai para a torre',
  ] },
  { v: 'v0.15', d: '05/12/2026', items: [
    'A macieira virou uma árvore de outono, com folhas laranjas (sem maçãs)',
  ] },
  { v: 'v0.14', d: '05/12/2026', items: [
    'Árvores novas em pixel art: carvalho, pinheiro e macieira',
    'Pedras novas: 3 tipos (com musgo, dupla e rachada), e elas aparecem quebradas depois de meio mineradas',
  ] },
  { v: 'v0.12', d: '03/12/2026', items: [
    'Todo porquinho precisa de casa: sem casa (ou com a casa em ruínas) fica Sem teto, −10% em todas as atividades e na velocidade',
    'Casa de palha tira o Sem teto; casa de madeira dá +5% e casa de tijolos +10% em tudo (coleta, obra, reparo, agricultura, dano e velocidade)',
    'O efeito da casa aparece no painel do porquinho e na lista de porquinhos; ao amanhecer o jogo avisa quem está sem teto',
  ] },
  { v: 'v0.11', d: '03/12/2026', items: [
    'Mais 5 ondas: agora são 10 noites para sobreviver',
    'Novo inimigo: Lobo arqueiro (ondas 6-10), com arco, aljava e bandana verde',
    'Ele para de longe (alcance ~150) e atira flechas em arco; acerta até o porquinho em cima da torre',
    'Flecha em construção causa só metade do dano',
  ] },
  { v: 'v0.10', d: '03/12/2026', items: [
    'Cartas com nome e trade-off: cada uma dá um bônus e cobra um custo ligado a ele',
    'Ex.: Velocista faminto (+20% velocidade, come +1 comida por dia), Treinamento militar (+25% dano, −10% coleta)',
    '15 cartas: Fúria cega, Pele grossa, Mula de carga, Jardineiro paciente, Mestre de obras…',
    'Consumo de comida agora é por porquinho (aparece no painel do porquinho e na Vila)',
  ] },
  { v: 'v0.9', d: '03/12/2026', items: [
    'Árvores, pedras e construções redesenhadas em perspectiva 3/4 (telhados vistos de cima + parede da frente)',
    'Torres com plataforma de tábuas/ameias vistas de cima; cercas, muros e portão com topo visível',
    'Árvores com copa, tronco e sombra no chão; pedras com face de cima clara e face da frente escura',
  ] },
  { v: 'v0.8', d: '03/12/2026', items: [
    'Trocar porquinhos de torre: selecione o porquinho, clique em "Mover para…" e depois na torre',
    'Quem já estava na torre desce e vai procurar outra tarefa; o escolhido fica lá até amanhecer',
    'Dá para tirar um porquinho da torre com "Mover para…" e mandar para outro lugar (de dia)',
  ] },
  { v: 'v0.7', d: '03/12/2026', items: [
    'Cada porquinho come 1 comida por dia (3 no total)',
    'O ataque começa assim que anoitece (18:00), sem espera',
    'Acabou o ataque, o tempo acelera até o amanhecer',
  ] },
  { v: 'v0.6', d: '03/12/2026', items: [
    'Sem noites tranquilas: a 1ª noite já vem com 1 lobo',
    'Roguelike: depois de cada onda vencida, escolha 1 de 3 cartas aleatórias de melhoria',
    'Cartas comuns (+20% para um porquinho), raras (+35%) e épicas (+15% para todos)',
    'O painel do porquinho mostra as cartas que ele ganhou',
  ] },
  { v: 'v0.5', d: '03/12/2026', items: [
    'Versão do jogo aparece no canto da tela, com esta lista de novidades',
    'Porquinhos não atravessam mais construções, obras nem a fogueira',
    'Novo Portão: único jeito de passar por uma cerca (lobos precisam derrubar)',
    'Folha de sprites nova dos porquinhos (mãos e braços ajustados)',
    'Picareta, martelo, enxada, regador e porrete com a mesma animação do machado',
    'Fogueira e pilhas de madeira/pedra em pixel art',
    'Armazém em 3 tamanhos: pequeno → médio → grande (de pedra)',
  ] },
  { v: 'v0.4', d: '03/12/2026', items: ['Porquinhos novos em pixel art 16×16 (mesmo corpo, só muda roupa e chapéu)'] },
  { v: 'v0.3', d: '03/12/2026', items: ['Armazém, melhorias de madeira para pedra e porquinhos de costas'] },
  { v: 'v0.2', d: '03/12/2026', items: ['Começo na clareira, recursos finitos e nova IA dos lobos'] },
  { v: 'v0.1', d: '02/12/2026', items: ['Demo jogável'] },
];
const TILE = 32, ART = 2;                      // 1 pixel de arte = 2 px de mundo
const MAP_W = 64, MAP_H = 44;
const WORLD_W = MAP_W * TILE, WORLD_H = MAP_H * TILE;
const T_GRASS = 0, T_PATH = 1, T_PLAZA = 2, T_WATER = 3;

const DAY_START = 6 * 60, NOON = 12 * 60, PREP_START = 18 * 60, ATTACK_START = 18 * 60, NIGHT_HOLD = 5 * 60 + 30;   // o ataque começa ao anoitecer (ATTACK_START = PREP_START)
const MIN_PER_SEC = 4.8;          // minutos de jogo por segundo real (velocidade 1x) → dia ≈ 150 s
const FF_MIN_PER_SEC = 90;        // avanço rápido até o amanhecer depois de vencer a onda
const CARRY_CAP = 5, FOOD_HARVEST = 36, FOOD_PER_PIG = 1;
const STRAW_HARVEST = 20;   // palha de cada colheita da horta de palha (antes vinha 10 junto com a comida)   // palha que vem junto com cada colheita (ingrediente da casa de palha, da torre de gravetos e do armazém de palha)   // colheita: 45 → 36 na v0.39 (sobrava comida)
// Carrinho de mão: feito no armazém (1 com armazém de madeira, 2 com armazém de pedra). Quem vai coletar madeira/pedra
// pega um carrinho livre no armazém antes: carrega CART.cap em vez de CARRY_CAP e anda CART.speed× mais rápido.
const CART = { cost: { wood: 20, stone: 5 }, work: 6, cap: 12, speed: 1.15, park: 1.5 };
// Horta: leva 3 dias de jogo (contados em minutos do relógio) para ficar pronta. Molhada, aguenta FARM_WET_MIN minutos
// de dia antes de secar (à noite não seca); seca, para de crescer até alguém regar com água do poço.
const FARM_GROW_DAYS = 3, FARM_WET_MIN = [360, 480];
const REPAIR_RATE = 14, HP_PER_WOOD = 15;
const TOWER = { range: 260, rate: 1.0, dmg: 15, platform: 66 };
// altura do piso da plataforma (px do mundo acima da base) em cada nível de torre, medida nas artes tower0..2.png
const TOWER_PLAT = [56, 78, 72];
const platH = b => TOWER_PLAT[(b && b.lv) || 0] || TOWER.platform;
const HOLD_LIMIT = 45;            // segundos presos às 05:30 antes dos lobos restantes fugirem
const CROSSBOW_COST = { wood: 15 };   // v0.46: a 1ª arma não pede pedra
// Armas da torre: besta (1/2/3 flechas por disparo) e catapulta (pedra com dano em área; o nível aumenta a área).
// ups[n] = custo para ir do nível n para o n+1.
const CATA = { rate: 2.8, dmg: 24, radius: [36, 54, 76] };
const WEAPONS = {
  xbow: { name: 'Besta', plural: 'bestas', cost: CROSSBOW_COST, ups: [null, { cost: { wood: 20, stone: 15 } }, { cost: { wood: 30, stone: 30 } }] },
  cata: { name: 'Catapulta', plural: 'catapultas', cost: { wood: 30, stone: 20 }, ups: [null, { cost: { wood: 25, stone: 20 } }, { cost: { wood: 20, stone: 40 } }] },
};
function weaponEff(k, lv) { return k === 'cata' ? `pedra em área (dano ${CATA.dmg}, raio ${(CATA.radius[lv - 1] / TILE).toFixed(1)} quadros)` : `${lv} flecha${lv > 1 ? 's' : ''} por disparo (dano ${TOWER.dmg} cada)`; }
const START_RES = { wood: 12, stone: 0, food: 20, straw: 25 };   // começa com o que o armazém de palha pede (a fogueira não guarda nada)
// v1.53: dificuldades. A 1ª noite sempre tem 1 lobo (onda 1). Fácil: ataque a cada 2 noites (noites dos dias 1, 3, 5…), ondas feitas à mão (WAVE_MIX).
// Normal: ataque TODA noite, lobos crescem em linha reta (1 + 4·(onda−1)). Difícil: toda noite, crescimento exponencial (1,58^(onda−1)).
const DIFFS = {
  easy: { name: 'Fácil', hint: 'Ataque a cada 2 noites, começando na primeira. Ondas moderadas.' },
  normal: { name: 'Normal', hint: 'Ataque toda noite. Cada onda traz mais lobos, de forma constante (progressão linear).' },
  hard: { name: 'Difícil', hint: 'Ataque toda noite. Cada onda traz muito mais lobos que a anterior (progressão exponencial).' },
};
const curDiff = () => { try { const d = localStorage.getItem('tlp_diff'); return DIFFS[d] ? d : 'normal'; } catch (e) { return 'normal'; } };
const attackDay = d => G.diff === 'easy' ? d % 2 === 1 : true;
const TOTAL_WAVES = 11;   // a 11ª noite traz o Lobo Alfa
const FIRST_WAVE_NIGHT = 1;       // a onda 1 (1 lobo) já vem na primeira noite
const NODE_AMOUNT = { tree: 10, rock: 20 };   // recursos acabam: árvore/pedra esgotada some do mapa
// Coleta: o porquinho bate até derrubar a árvore / quebrar a pedra inteira (golpes = recurso × FELL_HITS);
// tudo cai no chão em montes de até PILE_SIZE e os porquinhos recolhem e levam ao armazém.
const FELL_HITS = 0.6, PILE_SIZE = 5;
// v0.63: a colheita cai no chão em montes (como madeira/pedra) e é levada ao armazém; cenoura/palha são leves: cabe CROP_CARRY por viagem (o dobro com carrinho)
const CROP_PILE = 12, CROP_CARRY = 12;
const isCrop = t => t === 'food' || t === 'straw';
const CAMP = { tx: 31, ty: 21, w: 2, h: 2 };  // fogueira do acampamento (ponto de entrega e abrigo improvisado)
const GUARD = { dmg: 9, rate: 0.9, reach: 26, sight: 330, leash: 420 };   // (sem uso desde a v0.34: porquinho não luta corpo a corpo)
const FLEE_HOME = 11;
const FLEE_TOWER = 9;            // fugindo: torre com posto livre até essa distância (ladrilhos) vem antes da casa            // fugindo sem abrigo, o porquinho não se afasta mais que isso (ladrilhos) da fogueira
const FLEE_R = 120;              // lobo a menos disso (px do mundo) → o porquinho fora de casa/torre larga tudo e foge
const TOWER_LIGHT = 1.0;         // à noite, luz da torre = alcance inteiro: só ali a névoa deixa ver (e a torre mirar) os lobos

const RES_NAMES = { wood: 'madeira', stone: 'pedra', food: 'comida', straw: 'palha' };

const TASKS = {
  build:  { label: 'Construção',        icon: 'hammer', night: false },
  repair: { label: 'Reparação',         icon: 'repair', night: true },
  defend: { label: 'Defesa',            icon: 'shield', night: true },
  wood:   { label: 'Coleta de madeira', icon: 'axe',    night: false },
  stone:  { label: 'Coleta de pedra',   icon: 'pick',   night: false },
  farm:   { label: 'Agricultura',       icon: 'farm',   night: false },
};
const TASK_ORDER = ['build', 'repair', 'defend', 'wood', 'stone', 'farm'];
const PRIO = [
  { label: 'Desligada', short: '—' },
  { label: 'Baixa',     short: 'Baixa' },
  { label: 'Normal',    short: 'Normal' },
  { label: 'Alta',      short: 'Alta' },
];
const STATE_LABEL = {
  IDLE: 'Ocioso', WALKING: 'Andando', GATHERING: 'Trabalhando', BUILDING: 'Construindo', REPAIRING: 'Reparando',
  DEFENDING: 'Defendendo', RETURNING_HOME: 'Voltando p/ casa', SLEEPING: 'Dormindo', ATTACKING: 'Atacando', FLEEING: 'Fugindo',
  INJURED: 'Ferido', DEAD: 'Eliminado',
};

const BTYPES = {
  tower:   { name: 'Torre de gravetos', w: 2, h: 2, cost: { wood: 18, straw: 3 }, hp: 110, work: 8, blocks: true, attackable: true, buildable: true, icon: 'tower',
             desc: 'Posto de defesa: 1 porquinho + 1 arma (besta ou catapulta). Melhorar dá mais vida e alcance.' },
  fence:   { name: 'Cerca de gravetos', w: 1, h: 1, cost: { wood: 2 }, hp: 90, work: 1.5, blocks: true, attackable: true, buildable: true, icon: 'fence',
             desc: 'Ninguém passa: os lobos precisam derrubá-la. Arraste para desenhar uma linha (deixe um portão). Melhora para madeira e pedra.' },
  gate:    { name: 'Portão de gravetos', w: 1, h: 1, cost: { wood: 4 }, hp: 100, work: 2, blocks: true, attackable: true, buildable: true, icon: 'gate',
             desc: 'Passagem na cerca: os porquinhos atravessam, os lobos precisam derrubá-lo. Melhora para madeira e pedra.' },
  farm:    { name: 'Horta de comida', w: 2, h: 2, cost: { wood: 10 }, hp: 80, work: 6, blocks: false, attackable: false, buildable: true, icon: 'farm', crop: 'food',
             desc: 'Cenouras: plantar, regar e colher gera comida para os porquinhos.' },
  strawfarm: { name: 'Horta de palha', w: 2, h: 2, cost: { wood: 10 }, hp: 80, work: 6, blocks: false, attackable: false, buildable: true, icon: 'farm', crop: 'straw',
             desc: 'Trigo: plantar, regar e colher gera palha (casa de palha, torre de gravetos e armazém de palha).' },
  storage: { name: 'Armazém de palha', w: 2, h: 2, cost: { wood: 12, straw: 4 }, hp: 90, work: 5, blocks: true, attackable: true, buildable: true, icon: 'storage',
             desc: 'Guarda madeira, pedra, comida e palha (a fogueira não guarda nada). Melhora para madeira e depois pedra: guarda bem mais.' },
  road:    { name: 'Caminho de terra', w: 1, h: 1, cost: {}, hp: 1, work: 0.8, blocks: false, attackable: false, buildable: true, icon: 'road',
             desc: 'Porquinhos andam 20% mais rápido por ele (e preferem passar por ali). Arraste para desenhar. Melhora para madeira (+35%) e pedra (+50%).' },
  house:   { name: 'Casa', w: 3, h: 2, cost: {}, hp: 300, work: 0, blocks: true, attackable: true, buildable: false, icon: 'house' },  well:    { name: 'Poço', w: 2, h: 2, cost: { wood: 8, stone: 6 }, hp: 120, work: 6, blocks: true, attackable: true, buildable: true, icon: 'well',
             desc: 'Água para regar as hortas: quem tem Agricultura enche o regador aqui. Sem poço, a horta seca e para de crescer.' },
};
// 3 níveis para torre, cerca, portão e armazém: palha e gravetos → madeira → pedra (o 1º é o que se constrói).
const BLD_TIERS = {
  tower:   [{ name: 'Torre de gravetos', hp: 110, range: 230 },
            { name: 'Torre de madeira', hp: 240, range: 260, cost: { wood: 25 }, work: 10, desc: 'Vigas de madeira: mais resistente e com alcance normal.' },
            { name: 'Torre de pedra', hp: 600, range: 308, cost: { stone: 30 }, work: 16, desc: 'Muito mais resistente e mais alta: alcance maior.' }],
  fence:   [{ name: 'Cerca de gravetos', hp: 90 },
            { name: 'Cerca de madeira', hp: 100, cost: { wood: 3 }, work: 2, desc: 'Tábuas e mourões: mais que o dobro da vida.' },
            { name: 'Muro de pedra', hp: 260, cost: { stone: 4 }, work: 3, desc: 'Quase 2,5× mais resistente.' }],
  gate:    [{ name: 'Portão de gravetos', hp: 100 },
            { name: 'Portão de madeira', hp: 110, cost: { wood: 4 }, work: 2.5, desc: 'Mais que o dobro da vida.' },
            { name: 'Portão de pedra', hp: 260, cost: { stone: 5 }, work: 3.5, desc: 'Pilares de pedra e porta reforçada.' }],
  road:    [{ name: 'Caminho de terra', hp: 1 },
            { name: 'Caminho de madeira', hp: 1, cost: { wood: 2 }, work: 1, desc: 'Tábuas no chão: porquinhos andam 35% mais rápido.' },
            { name: 'Caminho de pedra', hp: 1, cost: { stone: 2 }, work: 1.5, desc: 'Calçamento de pedra: porquinhos andam 50% mais rápido.' }],
  storage: [{ name: 'Armazém de palha', hp: 90 },
            { name: 'Armazém de madeira', hp: 220, cost: { wood: 30 }, work: 10, desc: 'Galpão de madeira: guarda o dobro.' },
            { name: 'Armazém de pedra', hp: 520, cost: { stone: 30 }, work: 14, desc: 'De pedra: muito resistente e guarda o dobro do de madeira.' }],
};
const TIER_MAT = ['palha e gravetos', 'madeira', 'pedra'];
const ROAD_MAT = ['terra', 'madeira', 'pedra'];
const ROAD_SPEED = [1.2, 1.35, 1.5];
const ROAD_HEAT = 5;
const EXT_TOWERS = 6;   // robô: até 4 de entrada + 6 externas (fora da muralha, nas diagonais)   // robô: segundos de porquinho andando num ladrilho (com decaimento diário) para virar caminho   // velocidade dos porquinhos em cima do caminho (terra, madeira, pedra)
// Construir direto num nível já alcançado por melhoria: custo e trabalho = o da obra + o de cada melhoria até lá
function tierCost(type, k) { const c = { ...BTYPES[type].cost }, T = BLD_TIERS[type]; for (let i = 1; i <= k; i++) for (const r in T[i].cost) c[r] = (c[r] || 0) + T[i].cost[r]; return c; }
function tierWork(type, k) { let w = BTYPES[type].work; const T = BLD_TIERS[type]; for (let i = 1; i <= k; i++) w += T[i].work; return w; }
function maxTierOf(type) { return BLD_TIERS[type] ? Math.min(BLD_TIERS[type].length - 1, (G.maxTier || {})[type] || 0) : 0; }
// área (ladrilhos) de uma construção num nível: o armazém de pedra ocupa 4x3, como o desenho dele
const TIER_FP = { storage: [null, null, [3, 2]] };
function fpOf(type, lv) { const f = TIER_FP[type] && TIER_FP[type][lv || 0]; return f || [BTYPES[type].w, BTYPES[type].h]; }
function setTier(b, k) { [b.w, b.h] = TIER_FP[b.type] ? fpOf(b.type, k) : [b.w, b.h]; const T = BLD_TIERS[b.type][k]; b.lv = k; b.tier = k >= 2 ? 1 : 0; b.name = T.name; b.maxHp = T.hp; b.work = tierWork(b.type, k); b.cost = tierCost(b.type, k); }
function cartLimit() { const st = G.buildings.filter(b => b.type === 'storage' && b.complete && !b.removed); const lv = Math.max(0, ...st.map(b => b.lv || 0)); return lv >= 2 ? 2 : lv >= 1 ? 1 : 0; }
function cartsOrdered() { return (G.carts || []).length + G.buildings.filter(b => b.cartJob && !b.removed).length; }
function cartStorage() { return G.buildings.filter(b => b.type === 'storage' && b.complete && !b.removed && !b.ruined && (b.lv || 0) >= 1).sort((a, b) => (b.lv || 0) - (a.lv || 0))[0] || null; }
function homeOfCart(c) { if (c.storage && !c.storage.removed) return c.storage; return (c.storage = G.buildings.find(b => b.type === 'storage' && b.complete && !b.removed) || null); }
function roadAt(x, y) { const b = buildingAt(x, y); return b && b.type === 'road' && b.complete && !b.removed ? b : null; }
// capacidade por nível do armazém: palha, madeira, pedra
const STORAGE_CAPS = [{ wood: 80, stone: 60, food: 40, straw: 40 }, { wood: 160, stone: 150, food: 90, straw: 80 }, { wood: 320, stone: 300, food: 170, straw: 150 }];
// Melhorias das casas (palha → madeira → tijolos); custam recurso e trabalho de um porquinho com Construção.
const UPGRADES = {

  straw:   { name: 'Casa de madeira',  cost: { wood: 30 },  work: 10, to: 'wood',  desc: 'Troca a palha por troncos.' },
  wood:    { name: 'Casa de tijolos',  cost: { stone: 45, wood: 5 }, work: 18, to: 'brick', desc: 'Paredes de tijolo: o lobo sopra e nada.' },
};
function upgradeOf(b) { if (b && b.kind === 'camp') return CAMP_TIERS[b.lv + 1] || null; if (!b || b.kind !== 'building') return null; if (b.type === 'house') return UPGRADES[b.style] || null;
  const T = BLD_TIERS[b.type]; return T ? T[(b.lv || 0) + 1] || null : null; }
// mesmo tipo e mesmo nível (para "Melhorar todas")
function sameLevel(a, b) { return a.type === b.type && (a.lv || 0) === (b.lv || 0); }
// Área sólida (quadros) de cada casa: o desenho cresce a cada nível (palha 2x3 de arte, madeira 3x4, tijolos 4x5),
// então a casa ocupa mais chão para ninguém passar "por dentro" das paredes. Cresce para cima (a base e a porta ficam).
const HOUSE_FP = { straw: [3, 2], wood: [3, 3], brick: [4, 3] };
const HOUSE_STYLES = {
  straw: { name: 'Casa de palha',   hp: 120, work: 8,  cost: { wood: 12, straw: 4 },  desc: 'Barata e rápida, mas frágil. Abriga e cura um porquinho.' },
  wood:  { name: 'Casa de madeira', hp: 300, work: 16, cost: { wood: 40 },            desc: 'Abrigo resistente de troncos.' },
  brick: { name: 'Casa de tijolos', hp: 600, work: 26, cost: { wood: 15, stone: 45 }, desc: 'Muito resistente: o lobo sopra, sopra e nada.' },
};
for (const [k, s] of Object.entries(HOUSE_STYLES))
  BTYPES['h' + k] = { name: s.name, w: HOUSE_FP[k][0], h: HOUSE_FP[k][1], cost: s.cost, hp: s.hp, work: s.work, blocks: true, attackable: true, buildable: true, icon: 'house', style: k, desc: s.desc };
const BUILD_MENU = ['hstraw', 'hwood', 'hbrick', 'storage', 'farm', 'strawfarm', 'well', 'fence', 'gate', 'tower', 'road'];
// abas da doca de construção (embaixo): cada aba mostra só os quadrados da categoria
const DOCK_TABS = [
  { name: 'Casas', icon: 'house', items: ['hstraw', 'hwood', 'hbrick'] },
  { name: 'Produção', icon: 'food', items: ['storage', 'farm', 'strawfarm', 'well', 'cart'] },
  { name: 'Defesa', icon: 'shield', items: ['fence', 'gate', 'tower'] },
  { name: 'Caminhos', icon: 'road', items: ['road'] },
];

const PIG_DEFS = [
  { id: 'pratico', name: 'Prático', house: 'brick', speed: 68, hp: 100,
    desc: 'Construtor caprichoso: constrói e repara 35% mais rápido.',
    trait: { build: 1.35, repair: 1.35 }, prio: { build: 3, repair: 2, defend: 0, wood: 2, stone: 2, farm: 1 } },
  { id: 'valente', name: 'Valente', house: 'wood', speed: 80, hp: 120,
    desc: 'Corajoso e veloz: +30% de dano com a besta.',
    trait: { combat: 1.3 }, prio: { build: 1, repair: 2, defend: 3, wood: 2, stone: 1, farm: 0 } },
  { id: 'esperto', name: 'Esperto', house: 'straw', speed: 74, hp: 100,
    desc: 'Agricultor inventivo: planta, rega, colhe e coleta 30% mais rápido.',
    trait: { farm: 1.3, gather: 1.3 }, prio: { build: 1, repair: 1, defend: 0, wood: 2, stone: 2, farm: 3 } },
];

// Inimigos: a demo usa só o lobo comum; os outros já estão prontos para expansão.
const ENEMY_TYPES = {
  wolf:   { name: 'Lobo comum', hp: 45, dmg: 5, speed: 50, range: 24, atkInterval: 1.3, detect: 140, look: 'grey' },
  fast:   { name: 'Lobo veloz', hp: 30, dmg: 4, speed: 80, range: 24, atkInterval: 1.0, detect: 160, look: 'brown', future: true },
  strong: { name: 'Lobo forte', hp: 110, dmg: 10, speed: 40, range: 26, atkInterval: 1.6, detect: 130, look: 'black', future: true },
  // Lobo Alfa (11ª noite): maior (scale), muita vida, morde forte e tem armadura (cada golpe perde `armor` de dano, mínimo 1)
  alpha:  { name: 'Lobo Alfa',  hp: 420, dmg: 16, speed: 46, range: 34, atkInterval: 1.4, detect: 190, look: 'alpha', boss: true, armor: 6, scale: 1.55 },
  // arqueiro: atira flechas de longe; não alcança o porquinho na torre (flecha em construção causa só 50%)
  archer: { name: 'Lobo arqueiro', hp: 32, dmg: 7, speed: 44, range: 150, atkInterval: 2.2, detect: 200, look: 'archer', ranged: true },
};
// v0.48: cada lobo tem vida e dano fixos (os do tipo); a onda fica mais difícil só pelo NÚMERO de lobos.
// v0.51: cada onda é UM ataque só: lobos, arqueiros e Alfas misturados, chegando juntos por todas as entradas.
// WAVE_MIX[n-1] = [lobos, arqueiros, alfas]
const WAVE_MIX = [[1, 0, 0], [3, 0, 0], [4, 1, 0], [8, 2, 0], [14, 4, 0], [12, 4, 0], [16, 8, 0], [20, 10, 0], [24, 14, 0], [39, 20, 0], [36, 14, 2]];
const WAVE_DIRS = ['W', 'E', 'N', 'S'];
// reparte cada tipo pelas 4 entradas (o resto vai girando de entrada, para não amontoar sempre no oeste)
function mixWave(wolf, archer, alpha) {
  const groups = [], L = WAVE_DIRS.length; let off = 0;
  for (const [type, n] of [['wolf', wolf], ['archer', archer], ['alpha', alpha]]) {
    for (let i = 0; i < L; i++) { const c = Math.floor(n / L) + ((i - off + L) % L < n % L ? 1 : 0); if (c) groups.push({ t: 0, from: WAVE_DIRS[i], type, n: c }); }
    off = (off + n) % L;
  }
  return { hp: 1, dmg: 1, groups };
}
const WAVES = WAVE_MIX.map(m => mixWave(...m));
// Modo Infinito (G.endless): ondas 1-11 iguais; da 12ª em diante são geradas, cada vez maiores.
// k = noites depois da 11ª: vida e dano fixos; lobos 60 + 8·k (teto 150), ~30% arqueiros,
// Lobos Alfa nas noites 16, 21, 26... (2, mais um a cada 5 noites). Tudo junto, pelas 4 entradas.
const ENDLESS_MAX_WOLVES = 150;
const ENDLESS_CACHE = new Map();
function endlessWave(n) {
  if (ENDLESS_CACHE.has(n)) return ENDLESS_CACHE.get(n);
  const k = n - TOTAL_WAVES;
  const total = Math.min(ENDLESS_MAX_WOLVES, 60 + 8 * k), archers = Math.round(total * 0.3);
  const alphas = (n - 1) % 5 === 0 ? 2 + Math.floor(k / 5) : 0;
  const def = mixWave(total - archers - alphas, archers, alphas);
  ENDLESS_CACHE.set(n, def); return def;
}
const DIFF_CACHE = new Map();
function diffWave(d, n) {   // Normal e Difícil: ondas geradas por fórmula (teto igual ao do Infinito)
  const key = d + n; if (DIFF_CACHE.has(key)) return DIFF_CACHE.get(key);
  const k = n - TOTAL_WAVES;
  const total = Math.min(ENDLESS_MAX_WOLVES, Math.max(1, d === 'hard' ? Math.round(Math.pow(1.58, n - 1)) : 1 + 4 * (n - 1)));
  const archers = n >= (d === 'hard' ? 4 : 3) ? Math.round(total * 0.25) : 0;
  const alphas = n === TOTAL_WAVES ? (d === 'hard' ? 3 : 2) : (n > TOTAL_WAVES && (n - 1) % 5 === 0 ? 2 + Math.floor(k / 5) : 0);
  const def = mixWave(Math.max(0, total - archers - alphas), archers, alphas); DIFF_CACHE.set(key, def); return def;
}
const waveDef = n => {
  const d = G.diff || 'normal';
  if (!G.endless && n > TOTAL_WAVES) return undefined;
  if (d === 'easy') return (G.endless && n > TOTAL_WAVES) ? endlessWave(n) : WAVES[n - 1];
  return diffWave(d, n);
};

/* =================================== 2. UTIL =================================== */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const tc = t => t * TILE + TILE / 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const chance = p => Math.random() < p;
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash2(x, y, s) { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 982451653)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fmtClock(min) { min = ((Math.floor(min) % 1440) + 1440) % 1440; return String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0'); }
function fmtSecs(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function rectDist(px, py, rx, ry, rw, rh) { const dx = Math.max(rx - px, 0, px - (rx + rw)); const dy = Math.max(ry - py, 0, py - (ry + rh)); return Math.hypot(dx, dy); }
function chebRect(x, y, r) { const dx = Math.max(r.x - x, 0, x - (r.x + r.w - 1)); const dy = Math.max(r.y - y, 0, y - (r.y + r.h - 1)); return Math.max(dx, dy); }
function octRect(x, y, r) { const dx = Math.max(r.x - x, 0, x - (r.x + r.w - 1)); const dy = Math.max(r.y - y, 0, y - (r.y + r.h - 1)); return Math.max(dx, dy) + 0.414 * Math.min(dx, dy); }
function oct(x, y, a, b) { const dx = Math.abs(x - a), dy = Math.abs(y - b); return Math.max(dx, dy) + 0.414 * Math.min(dx, dy); }
function costText(c) { return Object.entries(c).map(([k, v]) => `${v} ${RES_NAMES[k]}`).join(' + '); }
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

/* =================================== 3. ARTE =================================== */
const ERASE = '__erase';
const HEX = {};
function hexRGB(h) {
  let c = HEX[h]; if (c) return c;
  let s = h.slice(1); if (s.length === 3) s = s.split('').map(ch => ch + ch).join('');
  c = [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)]; HEX[h] = c; return c;
}
// Tela de pixels de baixa resolução: formas sem antisserrilhado + contorno escuro automático.
class PixelArt {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill(null); }
  p(x, y, c) {
    x = Math.floor(x); y = Math.floor(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const v = typeof c === 'function' ? c(x, y) : c; if (!v) return;
    this.d[y * this.w + x] = v === ERASE ? null : v;
  }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.p(x + i, y + j, c); }
  erase(x, y, w, h) { this.rect(x, y, w, h, ERASE); }
  ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++)
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry; if (dx * dx + dy * dy <= 1) this.p(x, y, c);
      }
  }
  line(x0, y0, x1, y1, c, t = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (t === 1) this.p(x, y, c); else this.rect(Math.floor(x - (t - 1) / 2), Math.floor(y - (t - 1) / 2), t, t, c);
    }
  }
  tri(ax, ay, bx, by, cx, cy, c) {
    const x0 = Math.floor(Math.min(ax, bx, cx)), x1 = Math.ceil(Math.max(ax, bx, cx)), y0 = Math.floor(Math.min(ay, by, cy)), y1 = Math.ceil(Math.max(ay, by, cy));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5;
      const w0 = (bx - px) * (cy - py) - (by - py) * (cx - px), w1 = (cx - px) * (ay - py) - (cy - py) * (ax - px), w2 = (ax - px) * (by - py) - (ay - py) * (bx - px);
      if ((w0 >= 0 && w1 >= 0 && w2 >= 0) || (w0 <= 0 && w1 <= 0 && w2 <= 0)) this.p(x, y, c);
    }
  }
  render(outline = '#24151c', flash = false) {
    const W = this.w + 2, H = this.h + 2, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'), img = g.createImageData(W, H), D = img.data;
    const filled = (x, y) => x >= 0 && y >= 0 && x < this.w && y < this.h && this.d[y * this.w + x] !== null;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const sx = x - 1, sy = y - 1; let col = null;
      if (filled(sx, sy)) col = flash ? '#ffffff' : this.d[sy * this.w + sx];
      else if (outline && (filled(sx - 1, sy) || filled(sx + 1, sy) || filled(sx, sy - 1) || filled(sx, sy + 1))) col = outline;
      if (col) { const [r, gg, b] = hexRGB(col), i = (y * W + x) * 4; D[i] = r; D[i + 1] = gg; D[i + 2] = b; D[i + 3] = 255; }
    }
    g.putImageData(img, 0, 0); return cv;
  }
}
const SPR = new Map();
function sprite(key, make) { let s = SPR.get(key); if (!s) { s = make(); SPR.set(key, s); } return s; }
function mk(A, ax, ay, outline, flash) { return { cv: A.render(outline === undefined ? '#24151c' : outline, flash), ax: ax + 1, ay: ay + 1 }; }
// Sprites prontos em PNG (assets/props, gerados com o agent-sprite-forge): âncora = centro do pé (última linha antes do contorno).
// Enquanto a imagem não carrega, propSpr devolve null e o jogo usa o desenho procedural antigo.
const PROP_IMG = {};
for (const n of ['tree0', 'tree1', 'tree2', 'tree3', 'rock0', 'rock1', 'rock2', 'rock0s', 'rock1s', 'rock2s', 'sheaf', 'butterfly', 'bee', 'frog', 'rabbit', 'bird', 'bird_red', 'bird_yellow', 'ind_drop', 'ind_star', 'ind_bang', 'fish', 'fish_v']) { const im = new Image(); im.src = 'assets/props/' + n + '.png'; PROP_IMG[n] = im; }
for (const n of ['house_straw', 'house_wood', 'house_brick', 'tower0', 'tower1', 'tower2', 'storage0', 'storage1', 'storage2', 'well',
  'fence_sticks', 'fence_wood', 'fence_stone', 'gate_sticks', 'gate', 'gate_stone', 'farm', 'farm_straw', 'lamp', 'lighthouse']) { const im = new Image(); im.src = 'assets/buildings/' + n + '.png'; PROP_IMG[n] = im; }
// Lagos: forma sorteada a cada partida e desenhada com o autotile de água (assets/ground/water.png: Wang de cantos,
// 16 combinações × 4 variações; feito no codeart2d autotile_build, com a grama do atlas apagada para aparecer a do chão).
// Índice da coluna = 8·TL + 4·TR + 2·BL + BR (1 = grama), linha = variação. Um canto é água se os 4 ladrilhos em volta são água.
const LAKES = [{ w: 9, h: 6, tx: 5, ty: 32 }, { w: 7, h: 5, tx: 52, ty: 7 }];
// arte que vai pintada no chão: ao carregar depois do mapa, redesenha o chão
for (const [n, src] of [['water', 'assets/ground/water.png'], ['deco', 'assets/ground/deco.png'], ['shore', 'assets/ground/shore.png']]) {
  const im = new Image(); im.onload = () => { if (World.tiles && World.ground) World.renderGround(); }; im.src = src; PROP_IMG[n] = im;
}
// Estradas (v0.53): tilesets de autotile por quartos de ladrilho (tools/arte/estradas_tileset.py). Cada folha: 4 variações
// de 32x48 px de arte: (16,0) cantos internos, (0,16) bloco 2x2 com cantos externos, bordas e miolo. Madeira tem 2 folhas
// (tábuas deitadas na estrada vertical, em pé na horizontal).
for (const n of ['road_dirt', 'road_wood_v', 'road_wood_h', 'road_stone']) { const im = new Image(); im.src = 'assets/ground/' + n + '.png'; PROP_IMG[n] = im; }
const imgReady = n => { const im = PROP_IMG[n]; return !!(im && im.complete && im.naturalWidth); };
// Forma do lago: elipse com borda ondulada; tira água que não fecha um bloco 2x2 (sem canto de água ela não apareceria).
function lakeShape(R, w, h) {
  const cx = (w - 1) / 2, cy = (h - 1) / 2, p1 = R() * 6.28, p2 = R() * 6.28, g = [];
  for (let j = 0; j < h; j++) { let row = ''; for (let i = 0; i < w; i++) { const a = Math.atan2(j - cy, i - cx), r = Math.hypot((i - cx) / (w / 2), (j - cy) / (h / 2)); row += r <= 1.02 + 0.16 * Math.sin(a * 2 + p1) + 0.1 * Math.sin(a * 3 + p2) ? '#' : '.'; } g.push(row); }
  const wt = (i, j) => g[j] && g[j][i] === '#';
  const ok = (i, j) => [[-1, -1], [0, -1], [-1, 0], [0, 0]].some(([a, b]) => wt(i + a, j + b) && wt(i + a + 1, j + b) && wt(i + a, j + b + 1) && wt(i + a + 1, j + b + 1));
  return g.map((row, j) => [...row].map((c, i) => c === '#' && ok(i, j) ? '#' : '.').join(''));
}
// Sorteia forma e lugar de cada lago. Caixa em ladrilhos: de (tx-1, ty-2) até (tx+w, ty+h+2).
// Longe da clareira, das trilhas (roadPts) e dos outros lagos; sem lugar livre, fica na posição padrão.
function placePonds(R, roadPts) {
  const out = [], box = (p, tx, ty) => ({ x0: tx - 1, y0: ty - 2, x1: tx + p.rows[0].length, y1: ty + p.rows.length + 2 });
  for (const L of LAKES) {
    const p = { rows: lakeShape(R, L.w, L.h) }, w = L.w, h = L.h; let got = null;
    for (let k = 0; k < 300 && !got; k++) {
      const tx = 2 + Math.floor(R() * (MAP_W - w - 4)), ty = 3 + Math.floor(R() * (MAP_H - h - 7)), b = box(p, tx, ty);
      let bad = false;
      for (let y = b.y0; y <= b.y1 && !bad; y++) for (let x = b.x0; x <= b.x1 && !bad; x++) if (Math.hypot((x + 0.5 - 32) / 1.25, y + 0.5 - 22) < 12.5) bad = true;
      if (bad || roadPts.some(([x, y]) => x >= b.x0 - 3 && x <= b.x1 + 2 && y >= b.y0 - 3 && y <= b.y1 + 2)) continue;
      if (out.some(o => { const c = box(o, o.tx, o.ty); return b.x0 <= c.x1 + 3 && b.x1 >= c.x0 - 3 && b.y0 <= c.y1 + 3 && b.y1 >= c.y0 - 3; })) continue;
      got = { tx, ty };
    }
    out.push({ ...p, ...(got || { tx: L.tx, ty: L.ty }) });
  }
  return out;
}
function propSpr(n) {
  if (!imgReady(n)) return null; const im = PROP_IMG[n];
  return sprite('png|' + n, () => ({ cv: im, ax: Math.floor(im.naturalWidth / 2), ay: im.naturalHeight - 2 }));
}
// Construção em PNG com dano: rachaduras (dl 1) e buracos (dl 2) desenhados por cima, só onde há pixel.
function damagedCanvas(im, dl, seed) {
  const W = im.naturalWidth || im.width, H = im.naturalHeight || im.height, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'); g.drawImage(im, 0, 0); if (!dl) return cv;
  let D; try { D = g.getImageData(0, 0, W, H); } catch (e) { return cv; }   // aberto via file:// o navegador bloqueia ler os pixels: fica sem rachaduras
  const d = D.data, r = mulberry32(seed + dl * 101);
  const solid = (x, y) => x > 1 && y > 1 && x < W - 2 && y < H - 2 && d[(y * W + x) * 4 + 3] > 0 && d[((y - 1) * W + x) * 4 + 3] > 0 && d[((y + 1) * W + x) * 4 + 3] > 0 && d[(y * W + x - 1) * 4 + 3] > 0 && d[(y * W + x + 1) * 4 + 3] > 0;
  const put = (x, y, c) => { if (!solid(x, y)) return; const i = (y * W + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; };
  const CR = [42, 26, 20], HOLE = [18, 10, 8], n = Math.round(W * H / 220) * (dl >= 2 ? 2 : 1);
  for (let k = 0; k < n; k++) { let x = Math.floor(r() * W), y = Math.floor(r() * H); for (let s = 0; s < 5; s++) { put(x, y, CR); x += r() < 0.5 ? 1 : -1; y++; } }
  if (dl >= 2) for (let k = 0; k < Math.max(2, Math.round(W * H / 500)); k++) { const x = Math.floor(r() * W), y = Math.floor(r() * H); if (!solid(x, y)) continue; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (Math.abs(i) + Math.abs(j) < 2 || r() < 0.4) put(x + i, y + j, HOLE); }
  g.putImageData(D, 0, 0); return cv;
}
function bldSpr(n, dl) {
  if (!imgReady(n)) return null; const im = PROP_IMG[n];
  return sprite(`bld|${n}|${dl}`, () => ({ cv: damagedCanvas(im, dl, n.length * 37), ax: Math.floor(im.naturalWidth / 2), ay: im.naturalHeight - 2 }));
}
// cercas e portão: tiras com 16 quadros 18×24 (um por máscara de conexão N=1 L=2 S=4 O=8), âncora igual à do desenho antigo
function stripSpr(n, mask, dl) {
  if (!imgReady(n)) return null; const im = PROP_IMG[n];
  return sprite(`strip|${n}|${mask}|${dl}`, () => {
    const c = document.createElement('canvas'); c.width = 18; c.height = 24; c.getContext('2d').drawImage(im, mask * 18, 0, 18, 24, 0, 0, 18, 24);
    return { cv: damagedCanvas(c, dl, 7 + mask), ax: 9, ay: 23 };
  });
}
// janelas (luz à noite) e chaminé das casas novas, em pixels do PNG
const HOUSE_PNG = {
  straw: { win: [[4, 35, 6, 6], [22, 35, 6, 6]], chimney: [22, 4] },                     // 32x48 (2x3 ladrilhos)
  wood:  { win: [[9, 48, 5, 5], [35, 48, 5, 5], [21, 34, 5, 5]], chimney: [36, 5] },      // 48x64 (3x4)
  brick: { win: [[13, 58, 6, 5], [47, 58, 6, 5], [29, 39, 6, 5]], chimney: [50, 11] },     // casa de pedra 64x80 (4x5)
};
function drawSpr(g, s, x, y, flip = false, scale = ART) {
  const w = s.cv.width * scale, h = s.cv.height * scale;
  if (flip) { g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(-1, 1); g.drawImage(s.cv, -s.ax * scale, -s.ay * scale, w, h); g.restore(); }
  else g.drawImage(s.cv, Math.round(x - s.ax * scale), Math.round(y - s.ay * scale), w, h);
}

// ---------- Porquinhos: folha de sprites 22×19 desenhada à mão ----------
// PIG_SHEET guarda a folha editada no Aseprite (uma linha por porquinho, 12 quadros):
//  0 parado · 1-3 passos · 4-6 de costas (parado, passo 1, passo 3) · 7 carregando · 8 carregando de costas (passo 1)
//  9-11 machado (levantado, no meio, embaixo).
// As outras poses são montadas por cima: a diferença entre um quadro e o quadro-base vira uma "camada"
// (braços de carregar, braço + ferramenta) que pode ser aplicada em qualquer passo, subindo junto com o pulinho.
const EYE = '#1d1020';
const PIG_PAL = {
  a: '#1e0427', f: '#f7b2ab', g: '#8b3842', h: '#e18782', i: '#a8464d', j: '#d86361',
  b: '#fef693', c: '#e5a919', d: '#ffe658', e: '#f9d32c', k: '#f9fafa', l: '#142d62', m: '#1f4984', n: '#120e36',
  o: '#9c1d23', q: '#a1adbc', r: '#f8fdfe', t: '#808fa2', w: '#727f92', x: '#c3252c', z: '#491c19', A: '#efb747', B: '#801c1f',
  D: '#c59c52', E: '#dcb867', F: '#ad8340', G: '#1c2541', H: '#437cc3', I: '#6b666b', J: '#0d000d',
  R: '#efeac9', S: '#1d3f1d', T: '#6aae3c', V: '#255523',
  W: '#f4efe2', Y: '#d33333', X: '#5a1626',
  // ferramentas: madeira, brilho, metal, ferro escuro, ferro claro, regador, regador escuro, porrete, porrete claro
  1: '#8a5a2b', 2: '#eef2f6', 3: '#aab3bd', 4: '#5f6670', 5: '#8a929c', 6: '#4f8fd6', 7: '#2f6fb6', 8: '#7a4a22', 9: '#a8703a',
};
const PIG_SHEET = {
  pratico: [
    '......................|......................|......aabbaa..........|.....abcddcba.........|...aaeeceeceeaa.......|..afaceceececafa......|.affaedddddeeaffa.....|.afghaaaaaaaahgfa.....|..aaffffffffffaa......|...affaffffaffa.......|...afhfjjjjfhfa.......|...afffijjifffa.......|....ahffffffha........|...aalahhhhalaa.......|..afflekkkkelffa......|..afhlmmmmmmlhfa......|...aaamnaanmaaa.......|......aa..aa..........|......................',
    '......................|......aabbaa..........|.....abcddcba.........|...aaeeceeceeaa.......|..afaceceececafa......|.affaedddddeeaffa.....|.afghaaaaaaaahgfa.....|..aaffffffffffaa......|...affaffffaffa.......|...afhfjjjjfhfa.......|...afffijjifffa.......|....ahffffffha........|...aalahhhhalaa.......|..afflekkkkelffa......|..afhlmmmmmmlhfa......|...aaaaaaanmaaa.......|..........aa..........|......................|......................',
    '......................|......................|......aabbaa..........|.....abcddcba.........|...aaeeceeceeaa.......|..afaceceececafa......|.affaedddddeeaffa.....|.afghaaaaaaaahgfa.....|..aaffffffffffaa......|...affaffffaffa.......|...afhfjjjjfhfa.......|...afffijjifffa.......|....ahffffffha........|...aalahhhhalaa.......|..afflekkkkelffa......|..afhlmmmmmmlhfa......|...aaamnaanmaaa.......|......aa..aa..........|......................',
    '......................|......aabbaa..........|.....abcddcba.........|...aaeeceeceeaa.......|..afaceceececafa......|.affaedddddeeaffa.....|.afghaaaaaaaahgfa.....|..aaffffffffffaa......|...affaffffaffa.......|...afhfjjjjfhfa.......|...afffijjifffa.......|....ahffffffha........|...aalahhhhalaa.......|..afflekkkkelffa......|..afhlmmmmmmlhfa......|...aaamnaaaaaaa.......|......aa..............|......................|......................',
    '......................|......................|......aabbaa..........|.....abcddcba.........|...aaeeceeceeaa.......|..afaceceececafa......|.affaedddddeeaffa.....|.affhaaaaaaaahffa.....|..aaffffffffffaa......|...affffffffffa.......|...affffffffffa.......|...ahffffffffha.......|....ahhhhhhhha........|...aalakkkkalaa.......|..afflkmmmmklffa......|..afhlmmfhmmlhfa......|...aaamnaanmaaa.......|......aa..aa..........|......................',
    '......................|......aabbaa..........|.....abcddcba.........|...aaeeceeceeaa.......|..afaceceececafa......|.affaedddddeeaffa.....|.affhaaaaaaaahffa.....|..aaffffffffffaa......|...affffffffffa.......|...affffffffffa.......|...ahffffffffha.......|....ahhhhhhhha........|...aalakkkkalaa.......|..afflkmmmmklffa......|..afhlmmfhmmlhfa......|...aaaaaaanmaaa.......|..........aa..........|......................|......................',
    '......................|......aabbaa..........|.....abcddcba.........|...aaeeceeceeaa.......|..afaceceececafa......|.affaedddddeeaffa.....|.affhaaaaaaaahffa.....|..aaffffffffffaa......|...affffffffffa.......|...affffffffffa.......|...ahffffffffha.......|....ahhhhhhhha........|...aalakkkkalaa.......|..afflkmmmmklffa......|..afhlmmfhmmlhfa......|...aaamnaaaaaaa.......|......aa..............|......................|......................',
    '......................|......................|......aabbaa..........|.....abcddcba.........|...aaeeceeceeaa.......|..afaceceececafa......|.affaedddddeeaffa.....|.afghaaaaaaaahgfa.....|..aaffffffffffaa......|.aaaffaffffaffaaa.....|afhafhfjjjjfhfahfa....|affafffijjifffaffa....|.aaaahffffffhaaaa.....|....alahhhhala........|....alekkkkela........|....almmmmmmla........|.....amnaanma.........|......aa..aa..........|......................',
    '......................|......aabbaa..........|.....abcddcba.........|...aaeeceeceeaa.......|..afaceceececafa......|.affaedddddeeaffa.....|.affhaaaaaaaahffa.....|..aaffffffffffaa......|...affffffffffa.......|.aaaffffffffffaaa.....|afhahffffffffhahfa....|affaahhhhhhhhaaffa....|.aaaalakkkkalaaaa.....|....alkmmmmkla........|....almmfhmmla........|.....aaaaanma.........|..........aa..........|......................|......................',
    '......................|......................|......aabbaa..........|.....abcddcba.........|...aaeeceeceeaa.......|..afaceceececafaaa....|.affaedddddeeaff32a...|.afghaaaaaaaahgf32a...|..aaffffffffffaa1a....|...affaffffaffaa1a....|...afhfjjjjfhfafha....|...afffijjifffaffa....|....ahffffffha.aa.....|...aalahhhhala........|..afflekkkkela........|..afhlmmmmmmla........|...aaamnaanma.........|......aa..aa..........|......................',
    '......................|......................|......aabbaa..........|.....abcddcba.........|...aaeeceeceeaa.......|..afaceceececafa......|.affaedddddeeaffa.....|.afghaaaaaaaahgfa.aa..|..aaffffffffffaa.a32a.|...affaffffaffa.a12a..|...afhfjjjjfhfaa1aa...|...afffijjifffafha....|....ahffffffhaaffa....|...aalahhhhala.aa.....|..afflekkkkela........|..afhlmmmmmmla........|...aaamnaanma.........|......aa..aa..........|......................',
    '......................|......................|......aabbaa..........|.....abcddcba.........|...aaeeceeceeaa.......|..afaceceececafa......|.affaedddddeeaffa.....|.afghaaaaaaaahgfa.....|..aaffffffffffaa......|...affaffffaffa.......|...afhfjjjjfhfa.......|...afffijjifffa.......|....ahffffffhaaa......|...aalahhhhalaffa.....|..afflekkkkelafh1aa...|..afhlmmmmmmlaaaa33a..|...aaamnaanmaa..a22a..|......aa..aa.....aa...|......................',
  ],
  valente: [
    '......................|......................|.......aoxa...........|......aqrqqa..........|...aaqrqqqqqtaa.......|..afaqqqqqqqtafa......|.affawttttttwaffa.....|.afghaaaaaaaahgfa.....|..aaffffffffffaa......|...affaffffaffa.......|...afhfjjjjfhfa.......|...afffijjifffa.......|....ahffffffha........|...aaxahhhhaxaa.......|..affBxxxxxxBffa......|..afhzzzAAzzzhfa......|...aaaBoaaoBaaa.......|......aa..aa..........|......................',
    '......................|.......aoxa...........|......aqrqqa..........|...aaqrqqqqqtaa.......|..afaqqqqqqqtafa......|.affawttttttwaffa.....|.afghaaaaaaaahgfa.....|..aaffffffffffaa......|...affaffffaffa.......|...afhfjjjjfhfa.......|...afffijjifffa.......|....ahffffffha........|...aaxahhhhaxaa.......|..affBxxxxxxBffa......|..afhzzzAAzzzhfa......|...aaaaaaaoBaaa.......|..........aa..........|......................|......................',
    '......................|......................|.......aoxa...........|......aqrqqa..........|...aaqrqqqqqtaa.......|..afaqqqqqqqtafa......|.affawttttttwaffa.....|.afghaaaaaaaahgfa.....|..aaffffffffffaa......|...affaffffaffa.......|...afhfjjjjfhfa.......|...afffijjifffa.......|....ahffffffha........|...aaxahhhhaxaa.......|..affBxxxxxxBffa......|..afhzzzAAzzzhfa......|...aaaBoaaoBaaa.......|......aa..aa..........|......................',
    '......................|.......aoxa...........|......aqrqqa..........|...aaqrqqqqqtaa.......|..afaqqqqqqqtafa......|.affawttttttwaffa.....|.afghaaaaaaaahgfa.....|..aaffffffffffaa......|...affaffffaffa.......|...afhfjjjjfhfa.......|...afffijjifffa.......|....ahffffffha........|...aaxahhhhaxaa.......|..affBxxxxxxBffa......|..afhzzzAAzzzhfa......|...aaaBoaaaaaaa.......|......aa..............|......................|......................',
    '......................|......................|.......aoxa...........|......aqrqqa..........|...aaqrqqqqqtaa.......|..afaqqqqqqqtafa......|.affawttttttwaffa.....|.affhaaaaaaaahffa.....|..aaffffffffffaa......|...affffffffffa.......|...affffffffffa.......|...ahffffffffha.......|....ahhhhhhhha........|...aaxaxxxxaxaa.......|..affBxxxxxxBffa......|..afhzzzfhzzzhfa......|...aaaBoaaoBaaa.......|......aa..aa..........|......................',
    '......................|.......aoxa...........|......aqrqqa..........|...aaqrqqqqqtaa.......|..afaqqqqqqqtafa......|.affawttttttwaffa.....|.affhaaaaaaaahffa.....|..aaffffffffffaa......|...affffffffffa.......|...affffffffffa.......|...ahffffffffha.......|....ahhhhhhhha........|...aaxaxxxxaxaa.......|..affBxxxxxxBffa......|..afhzzzfhzzzhfa......|...aaaaaaaoBaaa.......|..........aa..........|......................|......................',
    '......................|.......aoxa...........|......aqrqqa..........|...aaqrqqqqqtaa.......|..afaqqqqqqqtafa......|.affawttttttwaffa.....|.affhaaaaaaaahffa.....|..aaffffffffffaa......|...affffffffffa.......|...affffffffffa.......|...ahffffffffha.......|....ahhhhhhhha........|...aaxaxxxxaxaa.......|..affBxxxxxxBffa......|..afhzzzfhzzzhfa......|...aaaBoaaaaaaa.......|......aa..............|......................|......................',
    '......................|......................|.......aoxa...........|......aqrqqa..........|...aaqrqqqqqtaa.......|..afaqqqqqqqtafa......|.affawttttttwaffa.....|.afghaaaaaaaahgfa.....|..aaffffffffffaa......|.aaaffaffffaffaaa.....|afhafhfjjjjfhfahfa....|affafffijjifffaffa....|.aaaahffffffhaaaa.....|....axahhhhaxa........|....aBxxxxxxBa........|....azzzAAzzza........|.....aBoaaoBa.........|......aa..aa..........|......................',
    '......................|.......aoxa...........|......aqrqqa..........|...aaqrqqqqqtaa.......|..afaqqqqqqqtafa......|.affawttttttwaffa.....|.affhaaaaaaaahffa.....|..aaffffffffffaa......|...affffffffffa.......|.aaaffffffffffaaa.....|afhahffffffffhahfa....|affaahhhhhhhhaaffa....|.aaaaxaxxxxaxaaaa.....|....aBxxxxxxBa........|....azzzfhzzza........|.....aaaaaoBa.........|..........aa..........|......................|......................',
    '......................|......................|.......aoxa...........|......aqrqqa..........|...aaqrqqqqqtaa.......|..afaqqqqqqqtafaaa....|.affawttttttwaff32a...|.afghaaaaaaaahgf32a...|..aaffffffffffaa1a....|...affaffffaffaa1a....|...afhfjjjjfhfafha....|...afffijjiffhaffa....|....ahffffffha.aa.....|...aaxahhhhaxa........|..affBxxxxxxBa........|..afhzzzAAzzza........|...aaaBoaaoBa.........|......aa..aa..........|......................',
    '......................|......................|.......aoxa...........|......aqrqqa..........|...aaqrqqqqqtaa.......|..afaqqqqqqqtafa......|.affawttttttwaffa.....|.afghaaaaaaaahgfa.aa..|..aaffffffffffaa.a32a.|...affaffffaffa.a12a..|...afhfjjjjfhfaa1aa...|...afffijjifffafha....|....ahffffffhaaffa....|...aaxahhhhaxa.aa.....|..affBxxxxxxBa........|..afhzzzAAzzza........|...aaaBoaaoBa.........|......aa..aa..........|......................',
    '......................|......................|.......aoxa...........|......aqrqqa..........|...aaqrqqqqqtaa.......|..afaqqqqqqqtafa......|.affawttttttwaffa.....|.afghaaaaaaaahgfa.....|..aaffffffffffaa......|...affaffffaffa.......|...afhfjjjjfhfa.......|...afffijjifffa.......|....ahffffffhaaa......|...aaxahhhhaxaffa.....|..affBxxxxxxBafh1aa...|..afhzzzAAzzzaaaa33a..|...aaaBoaaoBaa..a22a..|......aa..aa.....aa...|......................',
  ],
  esperto: [
    '......................|......................|......aaaaaa..........|.....aEDEEDEa.........|...aaEFEEEFEEaa.......|..afaGHHHHHHGafa......|.affaDEFEEFEDaffa.....|.afghaaaaaaaahgfa.....|..aJJIIIJJIIIJJa......|...afIaIffIaIfa.......|...afhfjjjjfhfa.......|...afffijjifffa.......|....ahffffffha........|...aaTahhhhaTaa.......|..affTRRRRRRTffa......|..afhVTRRRRTVhfa......|...aaaSVaaVSaaa.......|......aa..aa..........|......................',
    '......................|......aaaaaa..........|.....aEDEEDEa.........|...aaEFEEEFEEaa.......|..afaGHHHHHHGafa......|.affaDEFEEFEDaffa.....|.afghaaaaaaaahgfa.....|..aJJIIIJJIIIJJa......|...afIaIffIaIfa.......|...afhfjjjjfhfa.......|...afffijjifffa.......|....ahffffffha........|...aaTahhhhaTaa.......|..affTRRRRRRTffa......|..afhVTRRRRTVhfa......|...aaaaaaaVSaaa.......|..........aa..........|......................|......................',
    '......................|......................|......aaaaaa..........|.....aEDEEDEa.........|...aaEFEEEFEEaa.......|..afaGHHHHHHGafa......|.affaDEFEEFEDaffa.....|.afghaaaaaaaahgfa.....|..aJJIIIJJIIIJJa......|...afIaIffIaIfa.......|...afhfjjjjfhfa.......|...afffijjifffa.......|....ahffffffha........|...aaTahhhhaTaa.......|..affTRRRRRRTffa......|..afhVTRRRRTVhfa......|...aaaSVaaVSaaa.......|......aa..aa..........|......................',
    '......................|......aaaaaa..........|.....aEDEEDEa.........|...aaEFEEEFEEaa.......|..afaGHHHHHHGafa......|.affaDEFEEFEDaffa.....|.afghaaaaaaaahgfa.....|..aJJIIIJJIIIJJa......|...afIaIffIaIfa.......|...afhfjjjjfhfa.......|...afffijjifffa.......|....ahffffffha........|...aaTahhhhaTaa.......|..affTRRRRRRTffa......|..afhVTRRRRTVhfa......|...aaaSVaaaaaaa.......|......aa..............|......................|......................',
    '......................|......................|......aaaaaa..........|.....aEDEEDEa.........|...aaEFEEEFEEaa.......|..afaGHHHHHHGafa......|.affaDEFEEFEDaffa.....|.affhaaaaaaaahffa.....|..aJJffffffffJJa......|...affffffffffa.......|...affffffffffa.......|...ahffffffffha.......|....ahhhhhhhha........|...aaTaTTTTaTaa.......|..affTTTTTTTTffa......|..afhVTTfhTTVhfa......|...aaaSVaaVSaaa.......|......aa..aa..........|......................',
    '......................|......aaaaaa..........|.....aEDEEDEa.........|...aaEFEEEFEEaa.......|..afaGHHHHHHGafa......|.affaDEFEEFEDaffa.....|.affhaaaaaaaahffa.....|..aJJffffffffJJa......|...affffffffffa.......|...affffffffffa.......|...ahffffffffha.......|....ahhhhhhhha........|...aaTaTTTTaTaa.......|..affTTTTTTTTffa......|..afhVTTfhTTVhfa......|...aaaaaaaVSaaa.......|..........aa..........|......................|......................',
    '......................|......aaaaaa..........|.....aEDEEDEa.........|...aaEFEEEFEEaa.......|..afaGHHHHHHGafa......|.affaDEFEEFEDaffa.....|.affhaaaaaaaahffa.....|..aJJffffffffJJa......|...affffffffffa.......|...affffffffffa.......|...ahffffffffha.......|....ahhhhhhhha........|...aaTaTTTTaTaa.......|..affTTTTTTTTffa......|..afhVTTfhTTVhfa......|...aaaSVaaaaaaa.......|......aa..............|......................|......................',
    '......................|......................|......aaaaaa..........|.....aEDEEDEa.........|...aaEFEEEFEEaa.......|..afaGHHHHHHGafa......|.affaDEFEEFEDaffa.....|.afghaaaaaaaahgfa.....|..aJJIIIJJIIIJJa......|.aaafIaIffIaIfaaa.....|afhafhfjjjjfhfahfa....|affafffijjifffaffa....|.aaaahffffffhaaaa.....|....aTahhhhaTa........|....aTRRRRRRTa........|....aVTRRRRTVa........|.....aSVaaVSa.........|......aa..aa..........|......................',
    '......................|......aaaaaa..........|.....aEDEEDEa.........|...aaEFEEEFEEaa.......|..afaGHHHHHHGafa......|.affaDEFEEFEDaffa.....|.affhaaaaaaaahffa.....|..aJJffffffffJJa......|..aaffffffffffaa......|.aaaffffffffffaaa.....|afhahffffffffhahfa....|affaahhhhhhhhaaffa....|.aaaaTaTTTTaTaaaa.....|....aTTTTTTTTa........|....aVTTfhTTVa........|.....aaaaaVSa.........|..........aa..........|......................|......................',
    '......................|......................|......aaaaaa..........|.....aEDEEDEa.........|...aaEFEEEFEEaa.......|..afaGHHHHHHGafaaa....|.affaDEFEEFEDaff32a...|.afghaaaaaaaahgf32a...|..aJJIIIJJIIIJJa1a....|...afIaIffIaIfaa1a....|...afhfjjjjfhfafha....|...afffijjifffaffa....|....ahffffffha.aa.....|...aaTahhhhaTa........|..affTRRRRRRTa........|..afhVTRRRRTVa........|...aaaSVaaVSa.........|......aa..aa..........|......................',
    '......................|......................|......aaaaaa..........|.....aEDEEDEa.........|...aaEFEEEFEEaa.......|..afaGHHHHHHGafa......|.affaDEFEEFEDaffa.....|.afghaaaaaaaahgfa.aa..|..aJJIIIJJIIIJJa.a32a.|...afIaIffIaIfa.a12a..|...afhfjjjjfhfaa1aa...|...afffijjifffafha....|....ahffffffhaaffa....|...aaTahhhhaTa.aa.....|..affTRRRRRRTa........|..afhVTRRRRTVa........|...aaaSVaaVSa.........|......aa..aa..........|......................',
    '......................|......................|......aaaaaa..........|.....aEDEEDEa.........|...aaEFEEEFEEaa.......|..afaGHHHHHHGafa......|.affaDEFEEFEDaffa.....|.afghaaaaaaaahgfa.....|..aJJIIIJJIIIJJa......|...afIaIffIaIfa.......|...afhfjjjjfhfa.......|...afffijjifffa.......|....ahffffffhaaa......|...aaTahhhhaTaffa.....|..affTRRRRRRTafh1aa...|..afhVTRRRRTVaaaa33a..|...aaaSVaaVSaa..a22a..|......aa..aa.....aa...|......................',
  ],
};
const PIG_FW = 22, PIG_FH = 19;
// As outras ferramentas usam o braço e a mão do machado; só troca o que está na mão (x,y,cor por tempo do golpe).
const PIG_TOOL_PATCH = {
  pick:   ['16,7,1 16,8,1 16,9,1 16,6,2 15,6,3 17,6,3 14,7,3 18,7,3',
           '16,10,1 17,9,1 18,8,1 19,7,2 18,6,3 20,8,3 17,6,3 20,9,3',
           '16,14,1 17,15,1 18,16,2 19,15,3 17,17,3 19,14,3 16,17,3'],
  hammer: ['16,7,1 16,8,1 16,9,1 15,5,5 16,5,5 17,5,5 15,6,4 16,6,4 17,6,4',
           '16,10,1 17,9,1 18,7,5 19,7,5 18,8,4 19,8,4 20,8,4 18,9,4',
           '16,14,1 17,14,5 18,14,5 17,15,4 18,15,4 17,16,4 18,16,4'],
  hoe:    ['16,5,1 16,6,1 16,7,1 16,8,1 16,9,1 17,5,3 18,5,3 18,6,2',
           '16,10,1 17,9,1 18,8,1 19,7,1 20,7,3 20,8,3 20,9,2',
           '16,14,1 17,15,1 18,16,1 19,16,3 19,17,2 20,17,3'],
  can:    ['17,9,6 18,9,6 17,10,7 18,10,7 16,9,6 19,9,6 20,8,6 17,8,7 18,8,7',
           '17,10,6 18,10,6 17,11,7 18,11,7 16,10,6 19,10,6 20,9,6 17,9,7 18,9,7',
           '17,14,6 18,14,6 17,15,7 18,15,7 16,14,6 19,14,6 20,13,6 17,13,7 18,13,7'],
  club:   ['16,8,8 16,9,8 16,5,9 17,5,9 16,6,9 17,6,8 16,7,9 17,7,8',
           '16,10,8 17,9,8 18,7,9 19,7,9 18,8,9 19,8,8 20,8,8',
           '16,14,8 17,15,9 18,15,9 17,16,9 18,16,8 19,16,8'],
};
const PIG_CACHE = {};
function pigFrameGrid(id, i) {
  const k = id + '#' + i;
  return PIG_CACHE[k] || (PIG_CACHE[k] = PIG_SHEET[id][i].split('|').map(r => r.split('')));
}
function gridDiff(a, b) { const o = []; for (let y = 0; y < PIG_FH; y++) for (let x = 0; x < PIG_FW; x++) if (a[y][x] !== b[y][x]) o.push([x, y, a[y][x]]); return o; }
// camada de ferramenta: a do machado vem direto da folha; as outras = braço do machado + desenho próprio
function pigToolLayer(id, tool, tp) {
  const k = `tool|${id}|${tool}|${tp}`; if (PIG_CACHE[k]) return PIG_CACHE[k];
  const base = pigFrameGrid(id, 0), axe = pigFrameGrid(id, 9 + tp);
  if (tool === 'axe') return (PIG_CACHE[k] = gridDiff(axe, base));
  const G = axe.map(r => r.slice()), W = PIG_FW, H = PIG_FH, at = (x, y) => (x >= 0 && y >= 0 && x < W && y < H ? G[y][x] : '.');
  // tira o machado e o contorno que só servia para ele
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if ('123'.includes(G[y][x])) G[y][x] = base[y][x];
  for (let y = 0; y < H; y++) for (let x = 14; x < W; x++) {
    if (G[y][x] !== 'a' || base[y][x] === 'a') continue;
    const solid = c => c !== '.' && c !== 'a';
    if (!(solid(at(x - 1, y)) || solid(at(x + 1, y)) || solid(at(x, y - 1)) || solid(at(x, y + 1)))) G[y][x] = base[y][x];
  }
  const P = PIG_TOOL_PATCH[tool][tp].split(' ').map(s => s.split(',')), mine = new Set();
  for (const [x, y, c] of P) { G[+y][+x] = c; mine.add(+y * W + +x); }
  for (const [sx, sy] of P) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const x = +sx + dx, y = +sy + dy; if (at(x, y) === '.' && !mine.has(y * W + x)) G[y][x] = 'a';
  }
  return (PIG_CACHE[k] = gridDiff(G, base));
}
function pigLayer(id, name) {
  const k = `ly|${id}|${name}`; if (PIG_CACHE[k]) return PIG_CACHE[k];
  const L = name === 'carry' ? gridDiff(pigFrameGrid(id, 7), pigFrameGrid(id, 0)) : gridDiff(pigFrameGrid(id, 8), pigFrameGrid(id, 5));
  return (PIG_CACHE[k] = L);
}
// v0.68: poses montadas em cima da folha, com os 12 princípios: f.sq (1 achata, -1 estica), f.ears (1 caídas, -1 empinadas),
// f.shut (olhos fechados no esforço). As mãos são peças soltas; no passo, a de trás fica menor e mais alta.
function pigRows(id, f) {
  const back = !!f.back, leg = f.leg || 0, b = f.bob || 0, sq = f.sq || 0, carry = f.pose === 'carry', tool = f.tool && !back ? f.tool : null;
  const fi = back ? [4, 5, 4, 6][leg] : leg;
  let R = pigFrameGrid(id, fi).map(r => r.slice());
  const set = (x, y, c) => { if (x >= 0 && x < PIG_FW && y >= 0 && y < PIG_FH) R[y][x] = c; };
  if (carry) for (const [x, y, c] of pigLayer(id, back ? 'carryBack' : 'carry')) set(x, y + (back ? b + 1 : b), c);
  else pigStripHands(R, b);
  if (f.ears) for (const x0 of [0, 14]) {                                   // orelhas com atraso
    const cut = [];
    for (let y = 4 + b; y <= 8 + b; y++) cut.push(R[y].slice(x0, x0 + 4));
    for (let y = 4 + b; y <= 8 + b; y++) for (let x = x0; x < x0 + 4; x++) R[y][x] = '.';
    cut.forEach((row, j) => row.forEach((c, i) => { if (c !== '.') set(x0 + i, 4 + b + j + f.ears, c); }));
  }
  if (sq > 0) { R.splice(14 + b, 1); R.unshift(Array(PIG_FW).fill('.')); }   // achata: tira uma linha do corpo
  if (sq < 0) { R.splice(14 + b, 0, R[14 + b].slice()); R.shift(); }         // estica: repete uma linha
  const dy = b + sq;
  if (!back) {
    if (f.shut) for (const x of [5, 6, 11, 12]) set(x, 9 + dy, 'g');
    else if (f.blink) { set(6, 9 + dy, 'g'); set(11, 9 + dy, 'g'); }
    if (f.hurt) { set(8, 12 + dy, 'X'); set(9, 12 + dy, 'X'); }
    if (f.inj) { set(12, 8 + dy, 'W'); set(13, 8 + dy, 'Y'); set(13, 9 + dy, 'W'); }      // curativo na testa
  } else if (f.inj) for (let x = 4; x <= 13; x++) set(x, 9 + dy, 'W');                 // atadura em volta da cabeça
  if (!carry) {
    // passo: o pé levantado fica atrás, então a mão do mesmo lado vem à frente (inteira) e a outra recua (menor e mais alta)
    const lh = f.lh || 0;
    pigHand(R, 3, 14 + dy + lh, leg === 3 && !tool);
    if (tool) for (const [x, y, c] of pigToolStamp(id, tool, f.tp || 0)) set(x, y + dy, c);
    else pigHand(R, 13, 14 + dy, leg === 1, true);
  }
  pigClose(R, dy);
  if (f.streak) for (const [x, y] of [[19, 9], [20, 10], [21, 11], [21, 13]]) if (R[y + dy] && R[y + dy][x] === '.') R[y + dy][x] = 'r';
  return R;
}
// tira as mãos da folha e fecha o contorno do tronco no lugar
function pigStripHands(R, b) {
  for (const [hx, edge, side] of [[[2, 3], 4, 3], [[14, 15], 13, 14]]) {
    for (const y of [14, 15]) { for (const x of hx) R[y + b][x] = '.'; R[y + b][edge] = 'a'; }
    R[13 + b][side] = '.'; R[16 + b][side] = '.'; R[16 + b][edge] = '.';
  }
}
// mão: 2x2 (4 pixels); `far` = mão de trás, só 2 pixels e uma linha mais alta
function pigHand(R, x, y, far, right) {
  const cells = far ? [[0, -1, 'f'], [1, -1, 'f']] : [[0, 0, 'f'], [1, 0, 'f'], [0, 1, right ? 'h' : 'f'], [1, 1, right ? 'f' : 'h']];
  for (const [i, j, c] of cells) R[y + j][x + i] = c;
  for (const [i, j] of cells) for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const row = R[y + j + v]; if (row && row[x + i + u] === '.') row[x + i + u] = 'a';
  }
}
// mão direita + ferramenta no tempo tp, como estão na folha
function pigToolStamp(id, tool, tp) {
  const k = `stamp|${id}|${tool}|${tp}`; if (PIG_CACHE[k]) return PIG_CACHE[k];
  const full = pigFrameGrid(id, 0).map(r => r.slice()), bare = pigFrameGrid(id, 0).map(r => r.slice());
  for (const [x, y, c] of pigToolLayer(id, tool, tp)) full[y][x] = c;
  pigStripHands(bare, 0);
  return (PIG_CACHE[k] = gridDiff(full, bare).filter(([x, , c]) => x >= 13 && c !== '.'));
}
// contorno sempre fechado: nenhum pixel colorido encosta no vazio
function pigClose(R, dy) {
  const edge = [];
  for (let y = 0; y < PIG_FH; y++) for (let x = 0; x < PIG_FW; x++) {
    if (R[y][x] !== '.' || (y <= 3 + dy && x >= 4 && x <= 13)) continue;   // o topo do chapéu fica como foi desenhado
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => { const c = R[y + v] && R[y + v][x + u]; return c && c !== '.' && c !== 'a' && c !== 'J'; })) edge.push([x, y]);
  }
  for (const [x, y] of edge) R[y][x] = 'a';
}
// golpe de ferramenta: antecipa agachando, estica no alto, desce rápido, achata no impacto (olhos fechados) e volta
const PIG_SWING = [
  { ms: 90,  tp: 1, sq: 1,  ears: 1 },
  { ms: 200, tp: 0, sq: -1, ears: -1, lh: -1 },
  { ms: 50,  tp: 1, streak: 1 },
  { ms: 130, tp: 2, sq: 1,  ears: -1, shut: 1 },
  { ms: 100, tp: 2, sq: 1,  ears: 1,  shut: 1 },
  { ms: 130, tp: 1 },
];
const PIG_WATER = [{ ms: 260, tp: 1 }, { ms: 110, tp: 1, sq: 1, ears: 1 }, { ms: 420, tp: 2, ears: 1, shut: 1 }, { ms: 130, tp: 1, sq: -1, ears: -1 }];
function pigStep(seq, t) {
  let ms = (t * 1000) % seq.reduce((a, s) => a + s.ms, 0);
  for (const s of seq) { ms -= s.ms; if (ms < 0) return s; }
  return seq[0];
}
function artPig(id, f) {
  const A = new PixelArt(PIG_FW, PIG_FH), R = pigRows(id, f), fl = !!f.flash;
  for (let y = 0; y < PIG_FH; y++) for (let x = 0; x < PIG_FW; x++) {
    const c = R[y][x]; if (c === '.') continue;
    A.p(x, y, fl && c !== 'a' ? '#ffffff' : PIG_PAL[c]);
  }
  return A;
}
// v1.40 (Sprite Forge): 2 quadros PNG por porquinho (assets/pigs/hit_<id>.png, cada um 24x21 como o sprite): [0] gemido, [1] susto. So rosto muda; o resto e o sprite original.
for (const id of ['pratico', 'valente', 'esperto']) { const im = new Image(); im.src = 'assets/pigs/hit_' + id + '.png'; PROP_IMG['pighit_' + id] = im; }
function pigHitSprite(id, i, flash) {
  const im = PROP_IMG['pighit_' + id]; if (!im || !im.complete || im.naturalWidth < 48) return null;
  return sprite(`pighit|${id}|${i}|${flash}`, () => {
    const c = document.createElement('canvas'); c.width = 24; c.height = 21; const g = c.getContext('2d'); g.drawImage(im, i * 24, 0, 24, 21, 0, 0, 24, 21);
    if (flash) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(0, 0, 24, 21); }
    return { cv: c, ax: 10, ay: 18 };
  });
}
function pigSprite(id, f) {
  return sprite(`pig|${id}|${f.sq}|${f.ears}|${f.shut}|${f.lh}|${f.streak}|${f.leg}|${f.bob}|${f.pose}|${f.tool}|${f.tp}|${f.blink}|${f.inj}|${f.flash}|${f.hurt}|${f.back ? 1 : 0}`,
    () => mk(artPig(id, f), 9, 17, null, false));
}

// ---------- Lobos ----------
const WOLF_LOOKS = {
  grey:  { body: '#8e93a6', dark: '#5d6276', light: '#cdd0da', inner: '#e7a0a8', paw: '#3d3f4c' },
  brown: { body: '#9a6a44', dark: '#6b4428', light: '#d8b48a', inner: '#e7a0a8', paw: '#3d2a1c' },
  black: { body: '#4a4d5c', dark: '#2c2e38', light: '#8a8ea0', inner: '#c07080', paw: '#15161c' },
  white: { body: '#dfe3ea', dark: '#a6adbb', light: '#ffffff', inner: '#f0a8b0', paw: '#6b7080' },
  archer: { body: '#a3845c', dark: '#6e5536', light: '#dcc8a0', inner: '#e7a0a8', paw: '#3d2a1c', bow: true },
  alpha:  { body: '#6e2a2e', dark: '#43161a', light: '#b0656a', inner: '#e7a0a8', paw: '#1e0f10', armor: true, eye: '#ff4a2a' },
};
// Tiny pixel art: lobo em 22×14 (um pouco maior que o porquinho).
function artWolf(P, f) {
  const A = new PixelArt(22, 14), hx = f.atk ? 1 : 0, ph = f.leg;
  const l1 = ph === 1 ? 1 : 0, l2 = ph === 3 ? 1 : 0;
  A.rect(0, 4, 2, 2, P.body); A.rect(1, 3, 2, 1, P.light); A.rect(2, 5, 2, 2, P.body);     // rabo
  A.rect(4, 11, 2, 2, P.dark); A.rect(11, 11, 2, 2, P.dark);                               // patas de trás
  for (let y = 5; y <= 10; y++) { const w = y === 5 || y === 10 ? 5 : 6; for (let x = 9 - w; x < 9 + w; x++) A.p(x, y, y >= 9 ? P.light : (y <= 6 ? P.dark : P.body)); }   // corpo
  A.rect(6, 11 - l1, 2, 2, P.body); A.rect(6, 13 - l1, 2, 1, P.paw);                       // patas da frente
  A.rect(13, 11 - l2, 2, 2, P.body); A.rect(13, 13 - l2, 2, 1, P.paw);
  const H = 15 + hx;                                                                       // cabeça
  A.p(H - 1, 0, P.body); A.p(H - 1, 1, P.inner); A.p(H + 2, 0, P.body); A.p(H + 2, 1, P.inner);   // orelhas
  for (let y = 1; y <= 7; y++) { const w = y === 1 || y === 7 ? 2 : 3; for (let x = H + 1 - w; x < H + 1 + w; x++) A.p(x, y, y >= 6 ? P.light : P.body); }
  A.rect(H + 3, 4, 3, 2, P.light); A.p(H + 5, 4, '#1a1418');                               // focinho
  A.p(H + 1, 3, P.eye || '#ffd23f'); A.p(H, 2, P.dark);                                    // olho bravo
  if (f.atk) { A.rect(H + 3, 6, 3, 1, '#7a1020'); A.p(H + 4, 6, '#ffffff'); }
  else A.p(H + 4, 6, P.dark);
  if (P.armor) {                                                                           // armadura do Alfa: placas de ferro, elmo e coleira com cravos
    const M = '#8a909c', MD = '#5d616c', ML = '#c9ced6';
    A.rect(5, 4, 9, 3, (x, y) => y === 4 ? ML : (x % 3 === 2 ? MD : M)); A.rect(4, 5, 1, 2, MD); A.rect(14, 5, 1, 2, MD);
    for (const x of [6, 9, 12]) A.p(x, 5, '#f2f4f7');
    A.rect(H - 1, 1, 4, 2, M); A.rect(H - 1, 1, 4, 1, ML); A.p(H + 1, 0, ML);                 // elmo
    A.rect(H - 2, 6, 2, 2, MD); A.p(H - 3, 6, ML); A.p(H - 2, 8, ML);                        // coleira
  }
  if (P.bow) {
    A.rect(5, 2, 3, 4, '#6b4220'); A.p(5, 1, '#e04a3a'); A.p(7, 1, '#f4efe2'); A.p(6, 0, '#e04a3a');   // aljava nas costas
    for (let x = 4; x <= 13; x++) A.p(x, 6, '#4f7a3a');                                                // faixa verde no peito
    A.rect(H - 2, 1, 4, 1, '#4f7a3a'); A.p(H - 3, 2, '#4f7a3a');                                       // bandana verde
    const bx = 19 + (f.atk ? 1 : 0);                                                                   // arco na frente
    A.p(bx, 5, '#8a5a2b'); A.p(bx + 1, 6, '#8a5a2b'); A.p(bx + 1, 7, '#8a5a2b'); A.p(bx + 1, 8, '#8a5a2b'); A.p(bx + 1, 9, '#8a5a2b'); A.p(bx, 10, '#8a5a2b');
    for (let y = 6; y <= 9; y++) A.p(bx - (f.atk ? 0 : 1), y, '#efe6cc');                               // corda
  }
  return A;
}
// v0.67: lobos em PNG (assets/wolves). Folha: quadro 0 parado, depois o ataque, o parado de novo, 4 passos, 4 passos de costas e o ataque de costas (mesmos quadros do de frente).
// ms = duração dos quadros 1.. do ataque; hit = posição em ms do quadro do impacto; rows = altura do lobo na arte.
const WOLF_SHEET = {
  // n = quadros da folha ORIGINAL; os 2 ultimos quadros extras (v1.40, Sprite Forge) sao o "levou golpe": n = gemido (olhos fechados, boca aberta), n+1 = susto (olhos arregalados, orelhas em pe)
  grey:   { w: 35, h: 28, ax: 17.5, rows: 21, hit: 3, ms: [130, 260, 60, 120, 160, 90], n: 24 },
  archer: { w: 39, h: 28, ax: 19.5, rows: 21, hit: 6, ms: [140, 120, 120, 260, 70, 70, 90, 180], n: 28 },
  alpha:  { w: 38, h: 33, ax: 19, rows: 26, hit: 3, ms: [160, 340, 60, 110, 90, 90, 110], n: 26 },
};
for (const k in WOLF_SHEET) { const im = new Image(); im.src = 'assets/wolves/' + k + '.png'; PROP_IMG['wolf_' + k] = im; }
// quadro do lobo: o golpe começa antes (pelo tempo que falta, atkT) para o impacto cair junto com o dano
function wolfFrame(w, S) {
  if (w.hitT > 0 && PROP_IMG['wolf_' + w.def.look].naturalWidth >= (S.n + 2) * S.w) { const el = 0.3 - w.hitT; if (el < 0.24) return S.n + (el < 0.08 ? 1 : 0); }   // levando golpe: susto (0,08 s) e gemido (ate 0,24 s), depois volta ao normal
  if (w.movingT > 0) return S.ms.length + 2 + Math.floor(w.walkT / 0.15) % 4 + (w.back ? 4 : 0);   // 4 passos de frente, 4 de costas
  const pre = S.ms.slice(0, S.hit).reduce((a, b) => a + b, 0) / 1000, post = S.ms.slice(S.hit).reduce((a, b) => a + b, 0) / 1000;
  let t = w.sinceHit < post ? pre + w.sinceHit : w.state === 'ATTACKING' && w.target && w.atkT < pre ? pre - Math.max(0, w.atkT) : -1;
  const costas = w.back ? S.ms.length + 10 : 0;   // o ataque de costas fica no fim da folha
  if (t < 0) return costas;
  for (let i = 0; i < S.ms.length; i++) { t -= S.ms[i] / 1000; if (t < 0) return costas + i + 1; }
  return costas;
}
function wolfSheetSprite(look, i, flash) {
  const S = WOLF_SHEET[look];
  return sprite(`wolfpng|${look}|${i}|${flash}`, () => {
    const c = document.createElement('canvas'); c.width = S.w; c.height = S.h; const g = c.getContext('2d');
    g.drawImage(PROP_IMG['wolf_' + look], i * S.w, 0, S.w, S.h, 0, 0, S.w, S.h);
    if (flash) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(0, 0, S.w, S.h); }
    return { cv: c, ax: S.ax, ay: S.h - 2 };
  });
}
function wolfSprite(look, f) { return sprite(`wolf|${look}|${f.leg}|${f.atk}|${f.flash}`, () => mk(artWolf(WOLF_LOOKS[look], f), 10, 13, '#1d1a24', !!f.flash)); }

// ---------- Casas ----------
const HOUSE_PAL = {
  straw: { wall: '#d9b86a', wallD: '#b8923f', wallL: '#ecd08a', roof: '#e8c55a', roofD: '#b8902f', roofL: '#f6dc84', door: '#8a5a2b', doorD: '#6b4220', frame: '#6b4220', crack: '#5e3d18' },
  wood:  { wall: '#a8683a', wallD: '#7d4a26', wallL: '#c08250', roof: '#7a4a2a', roofD: '#5b331b', roofL: '#93603a', door: '#5b331b', doorD: '#3e2210', frame: '#4a2a14', crack: '#2e1a0c' },
  brick: { wall: '#b8503b', wallD: '#943c2b', wallL: '#cf6a52', mortar: '#e3c7a6', roof: '#5a6275', roofD: '#444b5c', roofL: '#6f788c', door: '#6b4220', doorD: '#4a2c14', frame: '#e3c7a6', crack: '#3a1a12' },
};
function roof34(A, x0, x1, y0, ridge, y1, P, style, seed = 1) {
  for (let y = y0; y <= y1; y++) {
    const back = y < ridge, inset = back ? Math.max(0, Math.round((ridge - y) * 0.45)) : 0;
    for (let x = x0 + inset; x <= x1 - inset; x++) {
      let c;
      if (y === ridge || y === ridge - 1) c = y === ridge - 1 ? P.roofL : P.roof;             // cumeeira
      else if (x === x0 + inset || x === x1 - inset) c = P.roofD;                          // beirais laterais
      else if (y >= y1 - 1) c = P.roofD;                                                     // beiral da frente
      else if (style === 'straw') { const k = hash2(x, Math.floor(y / 2), seed); c = back ? (k < 0.25 ? P.roof : P.roofL) : (k < 0.22 ? P.roofD : (k > 0.85 ? P.roofL : P.roof)); }
      else if (style === 'wood') { const row = Math.floor((y - y0) / 3); c = (y - y0) % 3 === 2 ? P.roofD : ((x + row * 3) % 6 === 0 ? P.roofD : (back ? P.roofL : P.roof)); }
      else { const row = Math.floor((y - y0) / 3); c = (y - y0) % 3 === 2 ? P.roofD : ((x + row * 2) % 4 === 0 ? P.roofD : (back ? P.roofL : P.roof)); }
      A.p(x, y, c);
    }
  }
  if (style === 'straw') for (let x = x0; x <= x1; x++) if (x % 2) A.p(x, y1 + 1, P.roofD);   // franja de palha
}
function wall34(A, x0, x1, y0, y1, P, style) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    let c;
    if (style === 'straw') c = x % 3 === 0 ? P.wallD : ((y * 7 + x * 13) % 11 === 0 ? P.wallL : P.wall);
    else if (style === 'wood') c = (y - y0) % 4 === 3 ? P.wallD : ((y - y0) % 4 === 0 ? P.wallL : P.wall);
    else { const row = Math.floor((y - y0) / 3); if ((y - y0) % 3 === 2) c = P.mortar; else if ((x + (row % 2) * 3) % 6 === 5) c = P.mortar; else c = ((Math.floor((x + (row % 2) * 3) / 6) + row) % 3 === 0) ? P.wallD : P.wall; }
    A.p(x, y, c);
  }
  A.rect(x0, y0, x1 - x0 + 1, 2, P.wallD);                     // sombra do beiral na parede
  A.rect(x0, y0, 1, y1 - y0 + 1, P.wallL); A.rect(x1, y0, 1, y1 - y0 + 1, P.wallD);
}
function artHouse(style, dmg) {
  const A = new PixelArt(48, 60), P = HOUSE_PAL[style], r = mulberry32(style.length * 31 + dmg * 7 + 3);
  wall34(A, 3, 44, 34, 56, P, style);
  A.rect(2, 57, 44, 3, (x, y) => y === 57 ? '#a2a6b0' : ((x + y) % 5 === 0 ? '#6f7380' : '#8d919c'));   // alicerce
  roof34(A, 0, 47, 2, 12, 33, P, style, 11);
  if (style !== 'straw') {                                      // chaminé vista de cima
    const cc = style === 'brick' ? P.wall : '#7d828e', cd = style === 'brick' ? P.wallD : '#5d616c';
    A.rect(33, 1, 6, 8, (x, y) => (y + (x % 3 === 0 ? 1 : 0)) % 3 === 0 ? cd : cc);
    A.rect(33, 0, 6, 2, style === 'brick' ? P.mortar : '#a2a6b0'); A.rect(34, 0, 4, 1, '#2a2226');
    A.rect(38, 1, 1, 8, cd);
  }
  // porta
  A.rect(19, 42, 10, 15, P.door); A.rect(20, 41, 8, 1, P.door); A.rect(21, 40, 6, 1, P.door);
  for (const x of [21, 24, 27]) A.rect(x, 42, 1, 15, P.doorD);
  A.p(26, 50, '#f2c14e'); A.rect(18, 57, 12, 2, '#9a9aa5'); A.rect(18, 57, 12, 1, '#b9bdc6');
  // janelas com floreira
  for (const wx of [7, 32]) {
    A.rect(wx, 36, 9, 8, P.frame); A.rect(wx + 1, 37, 7, 6, '#9fd8ff'); A.rect(wx + 1, 37, 7, 2, '#5f8fb8');
    A.rect(wx + 4, 37, 1, 6, P.frame); A.rect(wx + 1, 39, 7, 1, P.frame); A.p(wx + 2, 40, '#e8f7ff');
    A.rect(wx, 44, 9, 2, '#8a5a2b'); A.rect(wx, 44, 9, 1, '#a8703a'); A.p(wx + 1, 43, '#ff6b8b'); A.p(wx + 4, 43, '#ffd84a'); A.p(wx + 7, 43, '#ff6b8b');
  }
  if (dmg >= 1) for (let i = 0; i < 6; i++) { let x = 4 + Math.floor(r() * 40), y = 36 + Math.floor(r() * 16); for (let k = 0; k < 5; k++) { A.p(x, y, P.crack); x += r() < 0.5 ? 1 : -1; y += 1; } }
  if (dmg >= 2) {
    for (let i = 0; i < 4; i++) { const cx = 6 + r() * 36, cy = 6 + r() * 22; A.ell(cx, cy, 2.6, 1.8, '#2a1a14'); A.ell(cx, cy - 0.6, 1.6, 0.9, '#120a08'); }
    for (let i = 0; i < 3; i++) A.ell(6 + r() * 36, 38 + r() * 14, 1.8, 1.4, '#2a1a14');
  }
  return A;
}
function artRuins(style) {
  const A = new PixelArt(48, 30), P = HOUSE_PAL[style], r = mulberry32(99 + style.length);
  A.rect(2, 8, 44, 20, (x, y) => (hash2(x >> 2, y >> 1, 4) < 0.3 ? '#7d7466' : '#958b7b'));   // piso de terra batida visto de cima
  // tocos de parede (topo claro + frente)
  for (const [x, y, w, h] of [[2, 5, 14, 4], [30, 5, 16, 4], [2, 9, 3, 14], [43, 9, 3, 12]]) { A.rect(x, y, w, h, P.wall); A.rect(x, y, w, 1, P.wallL); A.rect(x, y + h - 1, w, 1, P.wallD); }
  for (let i = 0; i < 22; i++) { const x = 5 + r() * 38, y = 10 + r() * 15, c = r() < 0.45 ? P.wall : (r() < 0.5 ? P.roof : P.wallD); A.ell(x, y, 1.5 + r() * 2.5, 1 + r() * 1.5, c); A.p(x - 1, y - 1, r() < 0.5 ? P.wallL : P.roofL); }
  A.line(8, 22, 20, 13, '#3a2414', 2); A.line(28, 12, 40, 22, '#3a2414', 2); A.line(9, 21, 19, 13, '#5a3418');
  A.rect(2, 27, 44, 3, (x, y) => y === 27 ? '#a2a6b0' : '#8d919c');
  return A;
}

// ---------- Pedra (melhorias) ----------
const STONE = { mortar: '#575a66', d: '#787b88', m: '#a1a2ab', l: '#a1a2ab', top: '#d4d4d7' };   // v0.49: paleta da parede da torre de pedra (tower2.png)
// alvenaria: blocos desencontrados com argamassa
const masonry = (oy = 0) => (x, y) => { const yy = y - oy, row = Math.floor(yy / 4); if (yy % 4 === 3 || (x + (row % 2) * 3) % 6 === 5) return STONE.mortar; return hash2(Math.floor((x + (row % 2) * 3) / 6), row, 3) < 0.35 ? STONE.d : (yy % 4 === 0 ? STONE.l : STONE.m); };
function artStoneTower(dmg) {
  const A = new PixelArt(34, 64), r = mulberry32(77 + dmg * 13);
  A.rect(3, 24, 28, 40, masonry(24)); A.rect(3, 24, 1, 40, STONE.l); A.rect(30, 24, 1, 40, STONE.d);   // face da frente
  A.rect(3, 24, 28, 2, STONE.mortar);
  // topo: piso de lajes visto de cima
  A.rect(1, 6, 32, 18, (x, y) => ((y - 6) % 5 === 4 || (x + (Math.floor((y - 6) / 5) % 2) * 4) % 8 === 7) ? STONE.d : (hash2(x >> 3, (y - 6) / 5 | 0, 2) < 0.3 ? STONE.m : STONE.l));
  // ameias: atrás (topo claro + frente), laterais e frente (baixas)
  for (const px of [1, 9, 17, 25]) { A.rect(px, 0, 6, 6, masonry(0)); A.rect(px, 0, 6, 2, STONE.top); }
  A.rect(1, 4, 32, 2, STONE.d);
  A.rect(1, 6, 3, 18, (x) => x === 1 ? STONE.top : STONE.m); A.rect(30, 6, 3, 18, (x) => x === 32 ? STONE.d : STONE.m);
  for (const px of [1, 13, 25]) { A.rect(px, 19, 8, 5, masonry(19)); A.rect(px, 19, 8, 2, STONE.top); }
  A.rect(15, 33, 4, 8, '#2b2b36'); A.rect(16, 34, 2, 6, '#151520');                                       // seteira
  A.rect(13, 52, 8, 12, '#4a2c14'); A.rect(14, 51, 6, 1, '#4a2c14'); A.rect(16, 52, 1, 12, '#3a2010');    // porta
  A.rect(31, -1, 1, 1, '#4a3020'); A.rect(32, 0, 1, 6, '#4a3020'); A.tri(26, 0, 32, 0, 32, 4, '#d8443a');
  if (dmg >= 1) for (let i = 0; i < 5; i++) { let x = 5 + Math.floor(r() * 24), y = 26 + Math.floor(r() * 34); for (let k = 0; k < 5; k++) { A.p(x, y, '#2a2a33'); x += r() < 0.5 ? 1 : -1; y++; } }
  if (dmg >= 2) { A.erase(9, 0, 6, 3); A.erase(25, 0, 4, 2); A.rect(6, 10, 6, 4, STONE.mortar); A.erase(3, 34, 2, 6); }
  return A;
}
function artStoneWall(mask, dmg) {
  const A = new PixelArt(16, 22);
  const seg = (x, y, w, h) => { A.rect(x, y, w, h, masonry(y)); A.rect(x, y, w, 3, (xx, yy) => yy === y ? STONE.top : STONE.l); };
  if (mask & 8) seg(0, 6, 6, 15); if (mask & 2) seg(10, 6, 6, 15);
  if (mask & 1) { A.rect(3, 0, 10, 6, (x, y) => (x + y) % 7 === 0 ? STONE.m : STONE.l); A.rect(12, 0, 1, 6, STONE.d); }
  if (mask & 4) { A.rect(3, 9, 10, 13, (x, y) => (x + y) % 7 === 0 ? STONE.m : STONE.l); A.rect(12, 9, 1, 13, STONE.d); }
  A.rect(3, 3, 10, 18, masonry(3)); A.rect(3, 3, 10, 4, (x, y) => y === 3 ? STONE.top : (y === 6 ? STONE.m : STONE.l)); A.rect(12, 3, 1, 18, STONE.d);
  if (dmg >= 1) { A.p(6, 10, '#2a2a33'); A.p(7, 11, '#2a2a33'); A.p(6, 12, '#2a2a33'); A.p(10, 14, '#2a2a33'); }
  if (dmg >= 2) { A.erase(3, 3, 3, 3); A.erase(11, 4, 2, 2); }
  return A;
}

// ---------- Torre ----------
function artTower(dmg) {
  const A = new PixelArt(34, 64), r = mulberry32(55 + dmg * 13), W = '#9a6232', WD = '#6b4220', WL = '#c08a50', PL = '#b07a43', PD = '#8a5a2b';
  // pernas de trás (na sombra) e travas
  A.rect(6, 22, 2, 36, '#4a2c14'); A.rect(26, 22, 2, 36, '#4a2c14');
  A.line(5, 30, 28, 60, WD, 2); A.line(28, 30, 5, 60, WD, 2);
  // pernas da frente
  A.rect(1, 24, 4, 40, (x) => x === 1 ? WL : (x === 4 ? WD : W)); A.rect(29, 24, 4, 40, (x) => x === 29 ? WL : (x === 32 ? WD : W));
  // escada
  A.rect(13, 26, 1, 38, WD); A.rect(20, 26, 1, 38, WD); for (let y = 29; y < 64; y += 4) { A.rect(13, y, 8, 1, WL); A.rect(13, y + 1, 8, 1, WD); }
  // piso da plataforma visto de cima (tábuas)
  A.rect(0, 6, 34, 16, (x, y) => (y - 6) % 4 === 3 ? PD : ((x + Math.floor((y - 6) / 4) * 5) % 11 === 0 ? PD : PL));
  A.rect(0, 6, 34, 1, WL);
  A.rect(0, 22, 34, 4, (x, y) => y === 22 ? WL : (y === 25 ? WD : W));        // viga da frente
  // guarda-corpo: atrás (alto) e laterais; na frente fica baixo para ver o defensor
  for (const px of [0, 8, 16, 24, 32]) { A.rect(px, 0, 2, 7, W); A.p(px, 0, WL); A.p(px + 1, 6, WD); }
  A.rect(0, 1, 34, 2, (x, y) => y === 1 ? WL : W);
  A.rect(0, 6, 2, 16, W); A.rect(32, 6, 2, 16, WD);
  for (const px of [0, 16, 32]) A.rect(px, 18, 2, 5, (x) => x === px ? WL : WD);
  A.rect(0, 19, 34, 1, WL);
  A.rect(32, -1, 1, 1, '#4a3020'); A.rect(31, 0, 1, 5, '#4a3020'); A.tri(25, 0, 31, 0, 31, 3, '#d8443a');
  if (dmg >= 1) for (let i = 0; i < 5; i++) { let x = 2 + Math.floor(r() * 30), y = 24 + Math.floor(r() * 36); for (let k = 0; k < 5; k++) { A.p(x, y, '#3a2010'); x += r() < 0.5 ? 1 : -1; y++; } }
  if (dmg >= 2) { A.rect(8, 9, 5, 3, '#3a2414'); A.rect(22, 14, 6, 2, '#3a2414'); A.erase(17, 1, 3, 2); A.erase(1, 34, 2, 4); }
  return A;
}
// ---------- Cerca (com conexões N=1, E=2, S=4, W=8) ----------
// ---------- Montes de recurso no chão (n = 1..3 conforme a quantidade) ----------
function artGroundLogs(n, seed) {
  const A = new PixelArt(18, 12), B = '#a0602a', BL = '#c8904f', BD = '#6b4220', END = '#f0cf94', RING = '#b07a43';
  // tronco deitado: casca com veios + ponta cortada clara com anel
  const log = (x, y, len) => {
    for (let j = 0; j < 4; j++) for (let i = 0; i < len; i++) A.p(x + i, y + j, j === 0 ? BL : j === 3 ? BD : ((i + j * 2 + seed) % 4 === 0 ? BD : B));
    A.rect(x + len, y, 3, 4, END); A.p(x + len + 1, y + 1, RING); A.p(x + len + 1, y + 2, RING); A.p(x + len + 2, y + 1, RING);
    A.p(x + len + 2, y, ERASE); A.p(x + len + 2, y + 3, ERASE);
  };
  const off = seed % 2;
  if (n === 1) log(2 + off, 7, 11);
  else if (n === 2) { log(1, 7, 12); log(3 + off, 3, 9); }
  else { log(0, 8, 6); log(8, 8, 6); log(3 + off, 4, 9); }
  return A;
}
function artGroundStones(n, seed) {
  const A = new PixelArt(17, 10), S = STONE;
  const st = (x, y, rx, ry) => { A.ell(x, y, rx, ry, S.m); A.ell(x - 0.6, y - 0.8, rx * 0.6, ry * 0.5, S.top); A.rect(Math.floor(x - rx + 1), Math.floor(y + ry - 1), Math.round(rx * 2 - 1), 1, S.d); };
  const off = seed % 2;
  st(5 + off, 7, 3.5, 2.5); if (n >= 2) st(11 + off, 7.5, 3, 2.2); if (n >= 3) st(8 + off, 4, 3, 2.4);
  return A;
}
function artFence(mask, dmg) {
  const A = new PixelArt(16, 22), W = '#a06a35', WL = '#d09a5f', WD = '#6b4220';
  const railH = (x0, x1) => { for (const y of [8, 13]) { A.rect(x0, y, x1 - x0, 1, WL); A.rect(x0, y + 1, x1 - x0, 1, W); A.rect(x0, y + 2, x1 - x0, 1, WD); } };
  if (mask & 8) railH(0, 7); if (mask & 2) railH(9, 16);
  // trilho N/S visto de cima: topo claro + lateral escura
  if (mask & 1) { A.rect(6, 0, 3, 8, WL); A.rect(9, 0, 1, 8, WD); A.rect(6, 0, 1, 8, W); }
  if (mask & 4) { A.rect(6, 12, 3, 10, WL); A.rect(9, 12, 1, 10, WD); A.rect(6, 12, 1, 10, W); }
  // mourão: topo (tampa clara) + frente
  A.rect(6, 6, 4, 14, (x) => x === 6 ? WL : (x === 9 ? WD : W)); A.rect(6, 4, 4, 2, '#e6bc85'); A.rect(6, 5, 4, 1, WL);
  A.rect(6, 19, 4, 1, WD);
  if (dmg >= 1) { A.p(7, 9, '#3a2010'); A.p(8, 10, '#3a2010'); A.p(7, 11, '#3a2010'); }
  if (dmg >= 2) { A.erase(1, 8, 3, 3); A.erase(12, 13, 3, 3); A.erase(6, 4, 2, 2); }
  return A;
}
function artGate(mask, dmg) {
  const A = new PixelArt(16, 22), W = '#a06a35', WL = '#d09a5f', WD = '#6b4220', IR = '#4a4a55';
  if (mask & 1) { A.rect(1, 0, 2, 4, WL); A.rect(13, 0, 2, 4, WL); }
  if (mask & 4) { A.rect(1, 19, 2, 3, WL); A.rect(13, 19, 2, 3, WL); }
  if (mask & 8) { A.rect(0, 8, 1, 1, WL); A.rect(0, 9, 1, 2, W); A.rect(0, 13, 1, 1, WL); A.rect(0, 14, 1, 2, W); }
  if (mask & 2) { A.rect(15, 8, 1, 1, WL); A.rect(15, 9, 1, 2, W); A.rect(15, 13, 1, 1, WL); A.rect(15, 14, 1, 2, W); }
  // mourões com tampa
  for (const px of [1, 13]) { A.rect(px, 4, 2, 16, (x) => x === px ? WL : WD); A.rect(px, 2, 2, 2, '#e6bc85'); }
  // folha do portão: travessas com topo claro, tábuas e mão-francesa
  for (const x of [4, 7, 10]) A.rect(x, 7, 2, 11, (xx) => xx === x ? WL : W);
  A.rect(3, 7, 10, 1, '#e6bc85');
  for (const y of [8, 14]) { A.rect(3, y, 10, 1, WL); A.rect(3, y + 1, 10, 1, W); }
  A.line(3, 15, 12, 9, WD);
  A.p(3, 9, IR); A.p(3, 15, IR); A.p(11, 12, IR);
  if (dmg >= 1) { A.p(7, 11, '#3a2010'); A.p(8, 12, '#3a2010'); }
  if (dmg >= 2) { A.erase(4, 7, 2, 3); A.erase(10, 14, 3, 2); }
  return A;
}
// ---------- Nível 1 (palha e gravetos) e portão de pedra ----------
function artTwigTower(dmg) {
  const A = new PixelArt(34, 64), r = mulberry32(91 + dmg * 13), T = '#b08a55', TD = '#7a5a30', TL = '#d8b47a', ROPE = '#e3cf94';
  // pernas de trás e travas cruzadas (galhos finos)
  A.line(7, 22, 6, 63, '#5a4024', 2); A.line(27, 22, 28, 63, '#5a4024', 2);
  A.line(4, 30, 29, 60, TD); A.line(30, 30, 4, 60, TD); A.line(3, 46, 30, 46, TD);
  // pernas da frente, tortas, com amarras de corda
  A.line(2, 24, 1, 63, T, 3); A.line(32, 24, 32, 63, T, 3); A.line(1, 24, 0, 63, TL);
  for (const y of [30, 45, 58]) { A.rect(0, y, 4, 2, ROPE); A.rect(30, y, 4, 2, ROPE); }
  // escada de galhos
  A.line(13, 26, 12, 63, TD); A.line(20, 26, 21, 63, TD); for (let y = 30; y < 63; y += 5) A.line(12, y, 21, y + 1, TL);
  // piso: galhos lado a lado vistos de cima
  for (let y = 6; y < 22; y++) for (let x = 0; x < 34; x++) { const row = (y - 6) >> 1; A.p(x, y, (y - 6) % 2 === 1 ? (hash2(x, row, 5) < 0.3 ? TD : T) : (hash2(x >> 2, row, 6) < 0.2 ? TD : TL)); }
  A.rect(0, 22, 34, 3, (x, y) => y === 22 ? TL : (y === 24 ? '#5a4024' : TD));   // viga
  for (const [x, y] of [[4, 9], [24, 13], [14, 18], [29, 8]]) { A.p(x, y, '#e8c55a'); A.p(x + 1, y, '#f6dc84'); A.p(x + 1, y + 1, '#b8902f'); }   // palha solta
  // guarda-corpo de gravetos
  for (const px of [0, 7, 14, 21, 27, 32]) A.line(px, 0, px + 1, 7, TD, 2);
  A.line(0, 2, 33, 1, T); A.line(0, 3, 33, 3, TD);
  A.rect(0, 6, 2, 16, T); A.rect(32, 6, 2, 16, TD);
  for (const px of [0, 16, 32]) A.rect(px, 18, 2, 5, TD);
  A.line(0, 19, 33, 20, TL);
  A.line(31, 0, 31, 5, '#4a3020'); A.tri(25, 0, 31, 0, 31, 3, '#d8c08a');   // bandeirinha de pano
  if (dmg >= 1) for (let i = 0; i < 5; i++) { const x = 2 + Math.floor(r() * 30), y = 8 + Math.floor(r() * 12); A.p(x, y, '#3a2010'); A.p(x + 1, y, '#3a2010'); }
  if (dmg >= 2) { A.erase(10, 9, 5, 3); A.erase(22, 14, 6, 2); A.erase(17, 1, 4, 3); A.erase(30, 36, 4, 5); }
  return A;
}
function artTwigFence(mask, dmg) {
  const A = new PixelArt(16, 22), T = '#b08a55', TD = '#7a5a30', TL = '#d8b47a';
  const weave = (x0, x1) => { for (let x = x0; x < x1; x++) for (const y of [9, 12, 15]) A.p(x, y + ((x >> 1) % 2), (x + y) % 3 ? T : TL); };   // varas trançadas
  if (mask & 8) weave(0, 7); if (mask & 2) weave(9, 16);
  if (mask & 1) { A.line(7, 0, 8, 8, T); A.line(9, 0, 8, 8, TL); }
  if (mask & 4) { A.line(7, 13, 8, 21, T); A.line(9, 13, 8, 21, TL); }
  A.line(7, 5, 8, 19, TD, 2); A.p(7, 4, TL); A.p(8, 4, T); A.line(9, 8, 11, 6, TD);   // estaca torta com galhinho
  if (dmg >= 1) { A.p(3, 10, ERASE); A.p(12, 13, ERASE); }
  if (dmg >= 2) { A.erase(1, 9, 3, 4); A.erase(11, 12, 3, 4); }
  return A;
}
function artTwigGate(mask, dmg) {
  const A = new PixelArt(16, 22), T = '#b08a55', TD = '#7a5a30', TL = '#d8b47a', ROPE = '#e3cf94';
  if (mask & 1) { A.line(2, 0, 2, 4, T); A.line(13, 0, 13, 4, T); }
  if (mask & 4) { A.line(2, 19, 2, 21, T); A.line(13, 19, 13, 21, T); }
  if (mask & 8) { A.line(0, 10, 1, 11, T); A.line(0, 14, 1, 15, T); }
  if (mask & 2) { A.line(14, 11, 15, 10, T); A.line(14, 15, 15, 14, T); }
  for (const px of [1, 13]) { A.line(px, 3, px + 1, 19, TD, 2); A.p(px, 2, TL); }
  for (let x = 4; x <= 11; x += 2) A.line(x, 7, x + (x % 4 ? 1 : 0), 17, x % 4 ? T : TL);   // varas da folha
  for (const y of [9, 14]) A.line(3, y, 12, y + 1, ROPE);
  A.line(3, 16, 12, 8, TD);
  if (dmg >= 1) { A.p(7, 11, '#3a2010'); A.p(8, 12, '#3a2010'); }
  if (dmg >= 2) { A.erase(4, 7, 3, 3); A.erase(10, 14, 2, 3); }
  return A;
}
function artStoneGate(mask, dmg) {
  const A = new PixelArt(16, 22), W = '#8a5a2b', WL = '#b07a43', IR = '#4a4a55';
  if (mask & 1) { A.rect(0, 0, 4, 5, STONE.l); A.rect(12, 0, 4, 5, STONE.l); }
  if (mask & 4) { A.rect(0, 19, 4, 3, STONE.l); A.rect(12, 19, 4, 3, STONE.l); }
  A.rect(4, 6, 8, 14, (x) => x % 3 === 0 ? '#6b4220' : W); A.rect(4, 6, 8, 1, WL);           // porta grossa de madeira
  for (const y of [8, 15]) A.rect(4, y, 8, 1, IR); A.p(10, 12, '#c9ced6');                     // ferragens
  for (const px of [0, 12]) { A.rect(px, 2, 4, 19, masonry(2)); A.rect(px, 2, 4, 3, (x, y) => y === 2 ? STONE.top : STONE.l); A.rect(px + 3, 2, 1, 19, STONE.d); }   // pilares
  A.rect(3, 3, 10, 3, (x, y) => y === 3 ? STONE.top : STONE.m);                               // lintel
  if (dmg >= 1) { A.p(6, 11, '#2a2a33'); A.p(7, 12, '#2a2a33'); A.p(1, 9, '#2a2a33'); }
  if (dmg >= 2) { A.erase(0, 2, 2, 2); A.erase(8, 15, 3, 3); }
  return A;
}
// Catapulta (em cima da torre): braço armado com a pedra ou já lançado.
function artCatapult(fired) {
  const A = new PixelArt(20, 16), W = '#9a6232', WD = '#6b4220', WL = '#c08a50';
  A.rect(1, 10, 18, 2, (x, y) => y === 10 ? WL : W); A.rect(1, 12, 18, 1, WD);              // base
  for (const x of [4, 15]) { A.ell(x, 13, 2.2, 2.2, '#5a361a'); A.p(x, 13, '#c9ced6'); }    // rodas
  A.line(6, 10, 10, 4, WD, 2); A.line(14, 10, 10, 4, W, 2); A.rect(9, 3, 3, 2, '#5d616c');   // cavalete
  if (fired) { A.line(10, 4, 17, 1, WL, 2); A.ell(17.5, 1.5, 2, 1.4, '#5a361a'); }
  else { A.line(10, 4, 2, 8, WL, 2); A.ell(2.5, 7.5, 2.4, 1.8, '#5a361a'); A.ell(2.5, 6.5, 1.6, 1.3, '#9aa0aa'); A.p(2, 6, '#d6dae0'); }
  A.line(11, 5, 13, 9, '#e3cf94');   // corda de torção
  return A;
}
// Besta da torre (mesmo estilo da catapulta): apontada para a direita, com 1, 2 ou 3 virotes carregados.
// Pivô do giro em (6,7). fired = corda solta (acabou de disparar).
function artTowerXbow(n, fired) {
  const A = new PixelArt(22, 15), W = '#9a6232', WD = '#6b4220', WL = '#c08a50', M = '#5d616c', ML = '#9aa0aa';
  A.rect(0, 6, 15, 3, (x, y) => y === 6 ? WL : y === 8 ? WD : W);                            // coronha
  A.rect(0, 5, 3, 5, WD); A.rect(1, 6, 1, 3, W);                                              // culatra
  A.rect(5, 9, 2, 3, WD);                                                                     // pega
  A.line(15, 6, 13, 1, WD, 2); A.line(15, 8, 13, 13, WD, 2); A.p(12, 0, M); A.p(12, 14, M);   // braços do arco
  A.rect(14, 5, 2, 5, M); A.p(14, 5, ML);                                                     // braçadeira de ferro
  const sx = fired ? 13 : 7;                                                                  // corda armada ou solta
  A.line(12, 1, sx, 7, '#e3cf94'); A.line(sx, 7, 12, 13, '#e3cf94');
  if (!fired) for (const y of (n >= 3 ? [5, 7, 9] : n === 2 ? [6, 8] : [7])) { A.rect(7, y, 13, 1, '#d6dae0'); A.p(20, y, ML); A.p(21, y, M); A.p(7, y, '#e04a3a'); A.p(8, y, '#e04a3a'); }
  return A;
}
function artXbowStand() {
  const A = new PixelArt(12, 10), W = '#9a6232', WD = '#6b4220';
  A.rect(5, 1, 2, 7, WD); A.rect(5, 1, 1, 7, W);
  A.line(5, 7, 1, 9, WD, 2); A.line(6, 7, 10, 9, W, 2);
  A.rect(4, 0, 4, 2, '#5d616c');
  return A;
}
// ---------- Poço ----------
function artWell(dmg = 0) {
  const A = new PixelArt(30, 36), W = '#9a6232', WD = '#6b4220', WL = '#c08a50';
  for (let y = 0; y < 7; y++) { const w = 6 + y * 3, x0 = Math.round(15 - w / 2); A.rect(x0, y, w, 1, y === 6 ? WD : (y % 2 ? W : WL)); }   // telhadinho de tábuas
  A.rect(5, 7, 2, 18, WD); A.rect(5, 7, 1, 18, W); A.rect(23, 7, 2, 18, WD); A.rect(24, 7, 1, 18, W);   // postes
  A.rect(5, 9, 20, 2, (x, y) => y === 9 ? WL : W);                                                       // sarilho
  A.rect(25, 9, 3, 1, '#5d616c'); A.rect(27, 9, 1, 3, '#5d616c');                                         // manivela
  A.rect(14, 11, 1, 6, '#e3cf94');                                                                       // corda
  A.rect(12, 16, 5, 4, WD); A.rect(12, 16, 5, 1, WL); A.rect(12, 18, 5, 1, '#5d616c');                     // balde
  A.rect(3, 24, 24, 11, masonry(24)); A.rect(3, 24, 1, 11, STONE.l); A.rect(26, 24, 1, 11, STONE.d);       // parede de pedra
  A.ell(15, 24, 12, 3.5, STONE.top); A.ell(15, 24, 9.5, 2.3, '#1e3550');                                 // borda e água
  A.p(12, 24, '#5b8fc8'); A.p(13, 24, '#5b8fc8'); A.p(18, 23, '#7fc4ff');
  A.rect(3, 34, 24, 1, STONE.d);
  if (dmg >= 1) { A.p(8, 28, '#2a2a33'); A.p(9, 29, '#2a2a33'); A.p(20, 30, '#2a2a33'); A.p(10, 3, '#3e2210'); }
  if (dmg >= 2) { A.erase(17, 1, 5, 3); A.erase(22, 28, 3, 3); }
  return A;
}
// ---------- Horta ----------
// Horta em PNG (assets/buildings/farm.png: 8 quadros 32x32 = vazia, broto, crescendo, madura; molhada e depois seca).
// Sem a imagem, usa o desenho procedural antigo.
const FARM_STAGES = ['empty', 'sprout', 'mid', 'ripe'];
function drawFarmArt(g, stage, dry, x, y, crop) {
  const n = crop === 'straw' ? 'farm_straw' : 'farm';   // cenoura (comida) ou trigo (palha)
  if (imgReady(n)) { const i = Math.max(0, FARM_STAGES.indexOf(stage)) + (dry ? 4 : 0); g.drawImage(PROP_IMG[n], i * 32, 0, 32, 32, x, y, 64, 64); return; }
  const s = sprite(`farm|${stage}|${!!dry}`, () => mk(artFarm(stage, dry), 0, 0, null)); g.drawImage(s.cv, 1, 1, 32, 32, x, y, 64, 64);
}
function artFarm(stage, dry) {
  const A = new PixelArt(32, 32);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const ridge = (y % 4) < 2; let c = dry ? (ridge ? '#a7825a' : '#8e6b47') : (ridge ? '#8a5a34' : '#6a4226');
    if (dry && hash2(x, y, 5) < 0.06) c = '#6e5236';
    if (x === 0 || y === 0 || x === 31 || y === 31) c = '#9a6a3a';
    A.p(x, y, c);
  }
  for (const [x, y] of [[0, 0], [30, 0], [0, 30], [30, 30]]) A.rect(x, y, 2, 2, '#6b4220');
  for (let gy = 0; gy < 4; gy++) for (let gx = 0; gx < 4; gx++) {
    const x = 4 + gx * 8, y = 4 + gy * 8;
    if (stage === 'sprout') { A.p(x, y, '#7ccf52'); A.p(x + 1, y - 1, '#7ccf52'); A.p(x - 1, y - 1, '#5aa83a'); }
    else if (stage === 'mid') { A.ell(x + 0.5, y, 2.4, 1.8, '#5aa83a'); A.p(x, y - 1, '#8fdc63'); }
    else if (stage === 'ripe') { A.ell(x + 0.5, y, 3, 2.5, '#6cc04a'); A.ell(x + 0.5, y - 0.5, 1.8, 1.4, '#a8e07a'); A.p(x + 2, y + 2, '#f08a24'); A.p(x - 1, y + 2, '#f08a24'); }
  }
  return A;
}
// ---------- Armazém ----------
function artStorage(stone, dmg = 0) {
  const A = new PixelArt(36, 46), r = mulberry32(31 + dmg);
  const P = stone ? { roof: '#5a6275', roofD: '#444b5c', roofL: '#6f788c' } : { roof: '#a8432f', roofD: '#7a2f22', roofL: '#c85a42' };
  // parede da frente
  if (stone) A.rect(2, 22, 32, 22, masonry(22)); else A.rect(2, 22, 32, 22, (x, y) => (y - 22) % 4 === 3 ? '#6b4220' : ((y - 22) % 4 === 0 ? '#a8703a' : '#8a5a2b'));
  A.rect(2, 22, 32, 2, stone ? STONE.mortar : '#5a361a');
  A.rect(2, 22, 1, 22, stone ? STONE.l : '#c08a50'); A.rect(33, 22, 1, 22, stone ? STONE.d : '#6b4220');
  // portão de celeiro aberto: interior escuro com a carga
  A.rect(9, 29, 18, 15, '#2e1a0e'); A.rect(9, 29, 18, 2, '#1e1008');
  A.rect(7, 28, 2, 16, stone ? STONE.d : '#6b4220'); A.rect(27, 28, 2, 16, stone ? STONE.d : '#6b4220'); A.rect(7, 27, 22, 2, stone ? STONE.top : '#c08a50');
  for (let row = 0; row < 2; row++) for (let i = 0; i < 3 - row; i++) { const x = 12 + i * 4 + row * 2, y = 41 - row * 4; A.ell(x, y, 2.2, 2.2, '#c79a5f'); A.p(x - 0.5, y - 0.5, '#8a5a2b'); }
  A.rect(18, 36, 6, 6, '#b07a43'); A.rect(18, 36, 6, 1, '#d09a5f'); A.line(18, 37, 23, 41, '#7a4a22'); A.line(23, 37, 18, 41, '#7a4a22');
  A.ell(24.5, 42, 2.5, 1.6, '#9aa0aa'); A.p(24, 41, '#c9ced6');
  // placa
  A.rect(12, 24, 12, 3, '#e3c48a'); A.rect(14, 25, 8, 1, '#6b4220');
  A.rect(1, 44, 34, 2, (x, y) => y === 44 ? '#a2a6b0' : '#8d919c');
  roof34(A, 0, 35, 2, 9, 21, P, stone ? 'brick' : 'wood', 5);
  if (dmg >= 1) for (let i = 0; i < 4; i++) { let x = 4 + Math.floor(r() * 28), y = 24 + Math.floor(r() * 16); for (let k = 0; k < 4; k++) { A.p(x, y, '#2a1a14'); x += r() < 0.5 ? 1 : -1; y++; } }
  if (dmg >= 2) for (let i = 0; i < 3; i++) A.ell(5 + r() * 26, 5 + r() * 12, 2.2, 1.5, '#2a1a14');
  return A;
}
// Armazém pequeno: barracão aberto de tábuas (o médio é o galpão e o grande é o de pedra).
function artStorageSmall(dmg = 0) {
  const A = new PixelArt(32, 34), r = mulberry32(17 + dmg), WD = '#6b4220', W = '#8a5a2b', WL = '#c08a50';
  A.rect(3, 16, 26, 15, (x, y) => y < 19 ? '#3e2412' : (x % 4 === 0 ? '#5a361a' : WD));   // fundo na sombra
  for (const [x, y] of [[8, 28], [12, 28], [10, 25]]) { A.ell(x, y, 2.2, 2.2, '#c79a5f'); A.p(x - 0.5, y - 0.5, '#8a5a2b'); }
  A.rect(15, 23, 7, 7, '#b07a43'); A.rect(15, 23, 7, 1, '#d09a5f'); A.line(15, 24, 21, 29, '#7a4a22'); A.line(21, 24, 15, 29, '#7a4a22');
  A.ell(25, 28.5, 2.6, 1.8, '#9aa0aa'); A.p(24, 27, '#d6dae0'); A.ell(13.5, 30.5, 2.2, 1.2, '#d8c08a');
  A.rect(1, 31, 30, 3, (x, y) => y === 31 ? '#c08a50' : (y === 32 ? '#a06a35' : WD));      // piso (borda da frente)
  A.rect(1, 15, 3, 17, (x) => x === 1 ? WL : W); A.rect(28, 15, 3, 17, (x) => x === 30 ? WD : W);
  // telhado de uma água (tábuas vistas de cima, caindo para a frente)
  A.rect(0, 2, 32, 12, (x, y) => { const k = hash2(x, Math.floor(y / 2), 21); return k < 0.22 ? '#b8902f' : (k > 0.82 || y < 5 ? '#f6dc84' : '#e8c55a'); });   // telhado de palha
  A.rect(0, 2, 32, 1, '#f6dc84'); A.rect(0, 14, 32, 2, (x, y) => y === 14 ? '#b8902f' : '#8a6a22');
  for (let x = 0; x < 32; x += 2) A.p(x, 16, '#b8902f');                                     // franja de palha
  if (dmg >= 1) for (let i = 0; i < 3; i++) { let x = 5 + Math.floor(r() * 22), y = 3 + Math.floor(r() * 8); for (let k = 0; k < 3; k++) { A.p(x, y, '#2a1a14'); x += r() < 0.5 ? 1 : -1; y++; } }
  if (dmg >= 2) { A.rect(8, 5, 4, 2, '#2a1a14'); A.rect(20, 8, 5, 2, '#2a1a14'); A.erase(28, 22, 2, 3); }
  return A;
}
// ---------- Acampamento: fogueira e pilhas de madeira/pedra ----------
function artCampfire(fr, big, apagada = false) {
  const A = new PixelArt(32, 36), cx = 16, cy = 25, base = 28, h = big ? 22 : 17, wob = [0, 1, -1][fr];
  A.ell(cx, cy, 13, 8.5, '#4a2217'); A.ell(cx, cy, 9, 5.5, '#2a1a14');                        // chão de cinza redondo
  const stones = [];
  for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * Math.PI * 2; stones.push([Math.round(cx + Math.cos(a) * 13) - 2, Math.round(cy + Math.sin(a) * 8.5) - 2, Math.sin(a)]); }
  const stone = ([x, y]) => { A.rect(x + 1, y, 3, 1, '#d4d4d7'); A.rect(x, y + 1, 5, 2, '#a1a2ab'); A.rect(x + 1, y + 1, 2, 1, '#d4d4d7'); A.rect(x + 1, y + 3, 3, 1, '#575a66'); A.p(x + 4, y + 2, '#787b88'); };
  for (const s of stones) if (s[2] < 0) stone(s);
  A.line(8, 30, 20, 23, '#934b1e', 3); A.line(24, 30, 12, 23, '#4a2217', 3); A.line(9, 29, 19, 23, '#f9a94a'); A.line(22, 29, 15, 25, '#934b1e');   // lenha cruzada
  A.rect(7, 29, 2, 2, '#fbc66f'); A.rect(23, 29, 2, 2, '#fbc66f');
  const tongue = (mx, th, w, sway) => { for (let y = base - th; y <= base; y++) {            // chama: vermelho, laranja, amarelo e miolo
    const t = (y - (base - th)) / th, hw = (0.5 + w * Math.pow(t, 0.7)) * (t > 0.85 ? 0.85 : 1), x = mx + sway * (1 - t);
    A.rect(Math.round(x - hw), y, Math.max(1, Math.round(hw * 2)), 1, '#e8481c');
    if (t > 0.2) A.rect(Math.round(x - hw * 0.72), y, Math.max(1, Math.round(hw * 1.44)), 1, '#ff7a1a');
    if (t > 0.45) A.rect(Math.round(x - hw * 0.45), y, Math.max(1, Math.round(hw * 0.9)), 1, '#ffd23f');
    if (t > 0.7) A.rect(Math.round(x - hw * 0.2), y, Math.max(1, Math.round(hw * 0.4)), 1, '#fff6c0');
  } };
  if (!apagada) {
  tongue(cx - 5, Math.round(h * 0.55) + wob, 3, -wob - 1); tongue(cx + 5, Math.round(h * 0.6) - wob, 3, wob + 1); tongue(cx, h, 5.5, wob * 1.5);
  A.p(cx + wob * 2 - 6, base - h + 4, '#ffb43f'); A.p(cx - wob * 2 + 6, base - h + 2, '#ffd23f'); A.p(cx + wob, base - h - 2, '#ff7a1a');   // fagulhas
  }
  for (const s of stones) if (s[2] >= 0) stone(s);
  return A;
}
// fogueira do centro: 3 níveis. light = luz; fog/k = névoa que abre; see = raio em que os lobos aparecem à noite
const CAMP_TIERS = [
  { name: 'Fogueira do acampamento', light: 170, fog: 400, k: 0.45, see: 0, hit: 16, glow: 0 },
  { name: 'Lampião da praça', light: 250, fog: 480, k: 0.75, see: 220, hit: 84, top: 124, glow: 90, cost: { wood: 30, stone: 10 }, work: 10, desc: 'Torre de madeira com um grande lampião: ilumina mais longe, abre a névoa e mostra os lobos por perto.' },
  { name: 'Farol da vila', light: 340, fog: 620, k: 1, see: 340, hit: 90, top: 130, glow: 96, cost: { stone: 50, wood: 15 }, work: 18, desc: 'Farol de pedra com luz giratória: clareia o meio da vila inteiro.' },
];
const campTier = () => CAMP_TIERS[(G.camp && G.camp.lv) || 0];
// v0.75: carrinho de mão 16x16 (14x14 + contorno). Vistas: 'side' (para a direita; esquerda = espelhado),
// 'up' (indo para cima: roda em cima) e 'down' (indo para baixo: roda embaixo). 2 quadros de roda.
const CART_PAL = { o: '#f9a94a', B: '#b46529', b: '#934b1e', D: '#4a2217', S: '#3b3f4a', a: '#7a8a9c', A: '#bec7cf', y: '#ffd23f', h: '#c98a1a', r: '#f07a22', g: '#6aae3c', m: '#8f949f', M: '#c9ced6' };
const CART_ART = {
  side: ['..............', '..............', '..............', '..............', '..............', '.oooooooooo...', 'bbBBBBBBBBB...', 'DDbBBBBBBBb...', '...bbbbbbb....', '...bD.........', '...bD.........', '..DD..........', '..............', '..............'],
  up:   ['..............', '..............', '..............', '...oooooooo...', '...obbbbbbo...', '..oBBBBBBBBo..', '..oBBBBBBBBo..', '..oBBBBBBBBo..', '..obbbbbbbbo..', '...DDDDDDDD...', '..b........b..', '..b........b..', '..D........D..', '..............'],
  down: ['..D........D..', '..b........b..', '..b........b..', '...oooooooo...', '..obbbbbbbbo..', '..oBBBBBBBBo..', '..oBBBBBBBBo..', '..oBBBBBBBBo..', '..obbbbbbbbo..', '...DDDDDDDD...', '..............', '..............', '..............', '..............'],
};
const CART_WHEEL = {
  side: [['.SSS.', 'SAaAS', 'SaAaS', 'SAaAS', '.SSS.'], ['.SSS.', 'SaAaS', 'SAAAS', 'SaAaS', '.SSS.']],   // raios girando
  end: [['SSSS', 'SaaS', 'SAAS', 'SaaS'], ['SSSS', 'SAAS', 'SaaS', 'SAAS']],                               // pneu de frente: sulcos rolando
};
const CART_LOAD = {
  wood:  ['.oooooBo', 'bBBBBByB', '.oooooBo', 'bBBBBByB'],
  stone: ['..MM....', '.MmmmMM.', 'MmmmMmmm', 'mmmmmmmm'],
  food:  ['.g..g.g.', 'ggrggrgg', 'rrrrrrrr', 'brrbrrbr'],
  straw: ['..yy.y..', '.yyyyyy.', 'yyhyyyhy', 'hyyyhyyy'],
};
function artCart(view, load, fr) {
  const A = new PixelArt(14, 14), put = (rows, x0, y0) => rows.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') A.p(x0 + x, y0 + y, CART_PAL[c]); }));
  put(CART_ART[view], 0, 0);
  if (view === 'side') put(CART_WHEEL.side[fr], 9, 8);
  else put(CART_WHEEL.end[fr], 5, view === 'up' ? 0 : 10);
  if (CART_LOAD[load]) put(CART_LOAD[load], view === 'side' ? 2 : 3, (view === 'side' ? 2 : 3) - (fr && load === 'straw' ? 1 : 0));
  return A;
}
const PILE_POS = [[0, 9], [8, 9], [16, 9], [4, 5], [12, 5], [8, 1]];
function artLogPile(n) {
  const A = new PixelArt(26, 14);
  for (let i = 0; i < n; i++) {
    const [x, y] = PILE_POS[i];
    A.rect(x, y, 9, 4, (xx, yy) => yy === y ? '#a86a34' : (yy === y + 3 ? '#5b331b' : '#8a5426'));
    A.rect(x + 6, y, 3, 4, '#e0b77a'); A.p(x + 7, y + 1, '#b88a55'); A.p(x + 7, y + 2, '#b88a55');
  }
  return A;
}
function artRockPile(n) {
  const A = new PixelArt(26, 14);
  for (let i = 0; i < n; i++) {
    const [x, y] = PILE_POS[i];
    A.ell(x + 4.5, y + 2.5, 4.2, 2.4, '#8f949f'); A.ell(x + 3.5, y + 1.6, 2.2, 1.1, '#b6bbc4'); A.p(x + 2, y + 1, '#d6dae0'); A.rect(x + 2, y + 4, 6, 1, '#6f747f');
  }
  return A;
}
// ---------- Natureza ----------
function artTree(v) {
  const A = new PixelArt(30, 40);
  if (v === 1) {                                              // pinheiro: andares vistos de cima, topo claro
    A.rect(13, 31, 4, 7, '#5a361a'); A.rect(13, 31, 1, 7, '#7a4a24'); A.p(12, 37, '#5a361a'); A.p(17, 37, '#5a361a');
    const tiers = [[15, 26, 13, 7], [15, 19, 11, 7], [15, 12, 8, 6], [15, 6, 5, 5]];
    for (const [cx, cy, rx, h] of tiers) {
      for (let y = cy - h; y <= cy + 3; y++) {
        const t = (y - (cy - h)) / (h + 3), w = Math.max(1, rx * Math.min(1, t * 1.25));
        for (let x = Math.floor(cx - w); x <= Math.ceil(cx + w - 1); x++) {
          const edge = y >= cy + 2 ? '#174a26' : null, lit = x < cx - w * 0.2 && y < cy;
          if (y === cy + 3 && (x % 3 === 0)) continue;                                   // franja serrilhada
          A.p(x, y, edge || (lit ? '#4f9a52' : (x > cx + w * 0.45 ? '#1f5a2e' : '#2e7038')));
        }
      }
    }
    A.p(14, 1, '#7cc070'); A.p(15, 1, '#4f9a52');
  } else {                                                    // árvore redonda: copa vista de cima
    A.ell(15, 37, 6, 1.6, '#3e5a2a');                                                    // sombra/raízes no chão
    A.rect(13, 27, 4, 10, '#7a4a24'); A.rect(13, 27, 1, 10, '#9a6232'); A.rect(16, 27, 1, 10, '#5a361a');
    A.p(12, 36, '#7a4a24'); A.p(17, 36, '#7a4a24'); A.p(11, 37, '#5a361a'); A.p(18, 37, '#5a361a');
    const dark = v === 2 ? '#b8400f' : '#2a6e2e', mid = v === 2 ? '#e8700f' : '#43a047', lt = v === 2 ? '#f79a2a' : '#66bb6a', hl = v === 2 ? '#ffc35a' : '#9be08a';   // v2: folhas de outono
    A.ell(15, 16, 14, 12.5, dark);                                                       // base e "barriga" escura
    A.ell(14, 14, 12, 10, mid);
    for (const [x, y, rx, ry] of [[9, 12, 6, 5], [19, 10, 6, 5], [14, 7, 6, 4.5], [20, 17, 5, 4], [8, 18, 4.5, 3.5]]) A.ell(x, y, rx, ry, mid);
    for (const [x, y, rx, ry] of [[9, 10, 3.5, 2.6], [14, 5, 3.5, 2.4], [19, 8, 3, 2.2], [6, 15, 2, 1.6]]) A.ell(x, y, rx, ry, lt);
    for (const [x, y] of [[8, 9], [13, 4], [18, 7], [9, 10]]) A.p(x, y, hl);
    for (let x = 4; x <= 26; x++) if (hash2(x, 1, 7) < 0.5) A.p(x, 27 - Math.round(Math.abs(x - 15) * 0.18), dark);   // borda de baixo recortada
  }
  return A;
}
function artStump() {
  const A = new PixelArt(14, 10);
  A.rect(2, 4, 10, 5, (x) => x < 4 ? '#8a5a2b' : (x > 9 ? '#5a361a' : '#7a4a24'));           // casca (frente)
  A.ell(7, 4, 5, 2.4, '#d8b07a'); A.ell(7, 4, 3, 1.4, '#c49a62'); A.ell(7, 4, 1.2, 0.7, '#a8804c');   // topo com anéis
  A.p(1, 8, '#5a361a'); A.p(12, 8, '#5a361a');
  return A;
}
function artRock(big) {
  const A = new PixelArt(22, 16), s = big ? 1 : 0.65, cx = 11, cy = 10;
  // face da frente (escura) e topo (claro) — pedra vista de cima/frente
  A.ell(cx, cy + 1.5 * s, 9.5 * s + 0.5, 4.5 * s + 0.5, '#6e727d');
  A.ell(cx, cy + 0.5 * s, 9 * s + 0.5, 4 * s, '#8f949f');
  A.ell(cx - 0.5, cy - 2.5 * s, 8 * s, 4.2 * s, '#b3b8c2');
  A.ell(cx - 2 * s, cy - 3.5 * s, 4 * s, 2.2 * s, '#c9ced6');
  A.p(cx - 4 * s, cy - 5 * s, '#eef0f3'); A.p(cx - 3 * s, cy - 5 * s, '#e3e6ea');
  A.line(cx + 2 * s, cy - 4 * s, cx + 3 * s, cy - 1 * s, '#8f949f'); A.line(cx + 3 * s, cy - 1 * s, cx + 4 * s, cy + 3 * s, '#5d616c');
  A.p(cx - 6 * s, cy - 1 * s, '#6aa84f'); A.p(cx - 5 * s, cy - 1 * s, '#86c06a'); A.p(cx + 6 * s, cy + 3 * s, '#5f9c4a');
  return A;
}
function artGrave() { const A = new PixelArt(12, 14); A.ell(6, 5, 4, 3.5, '#9aa0aa'); A.rect(2, 5, 8, 7, '#9aa0aa'); A.rect(5, 3, 2, 6, '#6b6f7a'); A.rect(4, 5, 4, 1, '#6b6f7a'); A.rect(0, 12, 12, 2, '#4f8f2f'); A.p(2, 11, '#ff6b8b'); A.p(9, 11, '#ffd84a'); return A; }
function artCrossbow() {
  const A = new PixelArt(16, 10);
  A.rect(1, 4, 11, 2, '#8a5a2b'); A.rect(3, 6, 2, 2, '#6b4220');
  A.line(11, 0, 13, 4, '#5f6670'); A.line(13, 5, 11, 9, '#5f6670');
  A.line(11, 0, 7, 4, '#efe6cc'); A.line(7, 5, 11, 9, '#efe6cc'); A.rect(7, 4, 8, 1, '#d0d4da');
  return A;
}
// ---------- Ícones (HUD e carga) ----------
// v0.74: ícones da HUD em pixel art, 14x14 (o contorno fecha em 16x16). '.' = vazio
const ICON_PAL = { w: '#f4efe2', W: '#ffffff', a: '#a1a2ab', A: '#d4d4d7', S: '#575a66', b: '#934b1e', B: '#c66e2d', o: '#f9a94a', O: '#fbc66f', D: '#4a2217', y: '#ffd23f', Y: '#fff6c0', h: '#c98a1a', r: '#e0473a', R: '#a5372a', p: '#f7b2ab', P: '#d86361', g: '#6aae3c', G: '#3f7a26', c: '#5aa0e6', C: '#2f68a8', k: '#24151c' };
const ICON_ART = {
  wood: '..............|..............|..bbbbbbbbOO..|.boooooooOBBO.|.bBBBBBBBOBbO.|.bDBBBDBBOBBO.|..bbbbbbbbOO..|OOoooooooooo..|OBBOBBBBBBBBb.|OBbOBDBBBDBBD.|OBBOBBBBBBBBD.|.OObbbbbbbbb..|..............|..............',
  stone: '..............|..............|......AAAA....|.....AAAaaa...|....AAaaaaaS..|....AaaaaaaSS.|...AAAAaSSaSS.|..AAaaaaaaSS..|.AAaaaaaSaaaS.|.AaaaaaSaaaaSS|.aaaaaaSaaaSSS|..SSSSSSSSSSS.|..............|..............',
  food: '........g..g..|........gggg.g|.......GgGgggg|......ooGGgg..|.....oooBoG...|....oooooB....|....oooBoB....|...oBooooB....|...oooooB.....|..oooBooB.....|..ooooB.......|.oooBB........|.oBB..........|.B............',
  straw: '..O..O.O..O...|..yO.y.y.Oy...|...y.yOy.y....|...hyyOyyh....|....hyOyh.....|....bbbbb.....|....BBBBB.....|....hyOyh.....|...hyyOyyh....|...y.yOy.y....|..yh.yhy.hy...|..h..h.h..h...|..............|..............',
  pig: '..............|.pp........pp.|.pPpp....ppPp.|.pPppppppppPp.|..pppppppppp..|.pppppppppppp.|.ppkkppppkkpp.|.ppkkppppkkpp.|.pppPPPPPPppp.|.pppPkPPkPppp.|..ppPPPPPPpp..|...pppppppp...|..............|..............',
  xbow: '......AA......|.....aAAa.....|......BB......|..bbb.BB.bbb..|.bBBBbBBbBBBb.|.bw...BB...wb.|..ww..BB..ww..|....wwBBww....|......ww......|......BB......|.....bBBb.....|.....bBBb.....|......bb......|..............',
  cata: '..aaa.........|.aAAaa........|.aaaSa........|..aBa.........|....bB........|.....bB.......|......bB......|...bb..bB..bb.|...bB..bBb.bB.|..bbbbbbbbbbbb|..BooooooooooB|..aSa.....aSa.|..SaS.....SaS.|..............',
  hammer: '..............|...aAAAAaa....|..aAAAAAAaS...|..aaaaaaaaS...|..SSSaaaSSS...|.....bBo......|.....bBo......|.....bBo......|.....bBo......|.....bBo......|.....bBo......|.....DDD......|..............|..............',
  repair: '.........AAa..|........AA....|........Aa...A|........AaaaaA|.......aaaaaA.|......AaaSSS..|.....AaaS.....|....AaaS......|...AaaS.......|.AAaaS........|AaaaaS........|A...aS........|...aS.........|.aaS..........',
  shield: '..............|.AAAAAAAAAAAA.|.AccccCCccccA.|.AcWccCCccccA.|.AcWccCCccccA.|.AyyyyyyyyyyA.|.AyyyyyyyyyhA.|.AccccCCccccA.|..AcccCCcccA..|..AcccCCcccA..|...AccCCccA...|....AcCCcA....|.....AAAA.....|..............',
  axe: '..............|.....aaab.....|....aAAaBo....|...aAAAaBaa...|...aAAaaBaa...|...aaaa.Bo....|....aa..Bo....|........Bo....|........Bo....|........Bo....|........Bo....|........Bb....|........DD....|..............',
  pick: '..............|...aAAAAAa....|..aAAaaaAAa...|.aAa..Bo.aAa..|.aa...Bo..aa..|.a....Bo...a..|......Bo......|......Bo......|......Bo......|......Bo......|......Bo......|......Bb......|......DD......|..............',
  farm: '..............|......g.......|..gg..g..gg...|..ggg.g.ggg...|...ggggggg....|.....gGg......|......G.......|......G.......|..bbbbGbbbb...|.bBBBBBBBBBb..|bBDBBBDBBBDBb.|bBBBDBBBDBBBb.|.bbbbbbbbbbb..|..............',
  well: '......cc......|....cccccc....|..cccccccccc..|.CCCCCCCCCCCC.|...b......b...|...b..DD..b...|...b..BB..b...|...b..BB..b...|..AAAAAAAAAA..|..acccccccca..|..aAaaSaaAaa..|..aaSaaaSaaa..|...SSSSSSSS...|..............',
  sun: '......y.......|......y.......|..y.......y...|...y.yyy.y....|....yYYYy.....|...yYYYyyy....|yy.yYYyyyy.yy.|...yYyyyyh....|....yyyyh.....|...y.yhh.y....|..y.......y...|......y.......|......y.......|..............',
  moon: '..............|.....AAAA.....|...AAAAA......|..AAAAa.......|..AAAa........|.AAAAa........|.AAAAa........|.AAAAaa.......|..AAAAaa....A.|..AAAAAaaaaA..|...AAAAAAAA...|.....AAAA.....|..............|..............',
  wolf: '..............|.aa........aa.|.awa......awa.|.awwaaaaaawwa.|.aaaaaaaaaaaa.|aaaaaaaaaaaaaa|aakyaaaaaaykaa|aawwwwaawwwwaa|.wwwwwkkwwwww.|.SwwwwkkwwwwS.|..wWwwwwwwWw..|...SwwkkwwS...|.....wwww.....|..............',
  tower: '..aa......aa..|..aA.a..a.aA..|..aaaaaaaaaa..|..SSSSSSSSSS..|...aAAaaaaa...|...aaaaaaSa...|...aaakkaaa...|...aaakkaaa...|...aSaaaaaa...|...aaaaaaaa...|...aaabbaaa...|..AaaaBbaaaA..|..SSSSbbSSSS..|..............',
  fence: '..............|..o....o....o.|.oBo..oBo..oB.|.oBb..oBb..oBb|.oBb..oBb..oBb|OooooooooooooO|.bbb..bbb..bbb|.oBb..oBb..oBb|.oBb..oBb..oBb|OooooooooooooO|.bbb..bbb..bbb|.oBb..oBb..oBb|.DDD..DDD..DDD|..............',
  gate: '..............|.AAAAAAAAAAAA.|.aaaaaaaaaaaa.|.aaboBboBbBaa.|.aaoBboBboBaa.|.aaSSSSSSSSaa.|.aaoBboBboBaa.|.aaoBboBbyBaa.|.aaoBboBboBaa.|.aaSSSSSSSSaa.|.aaoBboBboBaa.|.aaoBboBboBaa.|.SS........SS.|..............',
  house: '..............|......rr..SS..|.....rrrr.aS..|....rrrrrraS..|...rrrrrrrrr..|..rrrrrrrrrrr.|.RRRRRRRRRRRRR|..wwwwwwwwwww.|..wccwwwwccww.|..wccwbbwccww.|..wwwwBywwwww.|..wwwwBBwwwww.|..aaaabbaaaaa.|..............',
  storage: '..............|......yy......|....yyOOyy....|..yyOOOOOOyy..|.hhhhhhhhhhhh.|..bBBBBBBBBb..|..boooooooob..|..bDDDDDDDDb..|..bDoOoOoODb..|..bDbbbbbbDb..|..bDoOoOoODb..|..bDbbbbbbDb..|..bbbbbbbbbb..|..............',
  list: '..............|..wwwwwwwww...|..wwwwBBwww...|..wgwwwwwww...|..ggwSSSSww...|..wwwwwwwww...|..wywwwwwww...|..yywSSSSww...|..wwwwwwwww...|..wrwwwwwww...|..rrwSSSSww...|..wwwwwwwww...|..aaaaaaaaa...|..............',
  heart: '..............|..rrr...rrr...|.rWWrr.rrrrr..|rWWrrrrrrrrrr.|rWrrrrrrrrrrR.|rrrrrrrrrrrrR.|.rrrrrrrrrrR..|..rrrrrrrrR...|...rrrrrrR....|....rrrrR.....|.....rrR......|......R.......|..............|..............',
  road: '..............|....AAaaaAA...|....aaaaaaa...|...gOOOOOOOg..|...gOOhOOOOg..|..ggOOOOOOOgg.|..gOOOOOhOOOg.|..gOOOOOOOOOg.|.ggOhOOOOOOOgg|.gOOOOOOOOOOOg|.gOOOOOOOhOOOg|gOOOOhOOOOOOOg|gOOOOOOOOOOOOg|..............',
  cart: '..............|..............|..........bb..|........bbb...|.oooooobb.....|.oBBBBBBB.....|.oBbBBbBB.....|..oBBBBB......|..bbbbbb......|...aSa...b....|..aSSSa..b....|..SSASS..b....|..aSSSa.......|...aSa........',
  pause: '..............|..............|...ww...ww....|...ww...ww....|...ww...ww....|...ww...ww....|...ww...ww....|...ww...ww....|...ww...ww....|...ww...ww....|...aa...aa....|..............|..............|..............',
  play: '..............|..............|....ww........|....wwww......|....wwwwww....|....wwwwwwww..|....wwwwwwwww.|....wwwwwwww..|....wwwwww....|....wwwa......|....aa........|..............|..............|..............',
  ff: '..............|..............|.ww....ww.....|.wwww..wwww...|.wwwwwwwwwwww.|.wwwwwwwwwwwww|.wwwwwwwwwwwww|.wwwwwwwwwwww.|.wwww..wwww...|.ww....ww.....|.aa....aa.....|..............|..............|..............',
  fff: '..............|..............|w....w....w...|ww...ww...ww..|www..www..www.|wwww.wwww.wwww|wwww.wwww.wwww|www..www..www.|ww...ww...ww..|w....w....w...|a....a....a...|..............|..............|..............',
  sound: '..............|.......w...y..|......ww....y.|.....www..y..y|.wwwwwww...y.y|.wwwwwww.y.y.y|.wwwwwww.y.y.y|.wwwwwww...y.y|.aaaawww..y..y|.....aww....y.|......aw...y..|.......a......|..............|..............',
  mute: '..............|.......w......|......ww......|.....www......|.wwwwwwwr...r.|.wwwwwww.r.r..|.wwwwwww..r...|.wwwwwww.r.r..|.aaaawwwr...r.|.....aww......|......aw......|.......a......|..............|..............',
  gear: '..............|......AA......|..AA.AAAA.AA..|..AAAAAAAAAA..|...AAaaaaAA...|.AAAaa..aaAAA.|.AAAa....aAAA.|.AAAa....aAAA.|.AAAaa..aaAAa.|...AAaaaaAA...|..AAAAAAAAaa..|..Aa.AAAa.aa..|......aa......|..............',
  ok: '..............|..............|...........ww.|..........www.|.........www..|........www...|.ww....www....|.www..www.....|..wwwwww......|...wwww.......|....aa........|..............|..............|..............',
  no: '..............|..............|..ww......ww..|..www....www..|...www..www...|....wwwwww....|.....wwww.....|.....wwww.....|....wwwwww....|...www..www...|..www....www..|..aa......aa..|..............|..............',
};
function artIcon(name) {
  const A = new PixelArt(14, 14), rows = ICON_ART[name];
  if (!rows) { A.rect(2, 2, 10, 10, '#ff00ff'); return A; }
  rows.split('|').forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') A.p(x, y, ICON_PAL[c]); }));
  return A;
}
const ICON = {};
function iconSpr(name) { return sprite('icon|' + name, () => mk(artIcon(name), 7, 7)); }
function buildIcons() { for (const n in ICON_ART) ICON[n] = iconSpr(n).cv.toDataURL(); }
// v0.80: avatar do jogador (porquinhos ou lobos), guardado no navegador. Recorte [x, y, w, h] em px da arte
const AVATARS = [
  { id: 'pratico' }, { id: 'valente' }, { id: 'esperto' },
  { id: 'grey', sheet: 28, crop: [8, 3, 19, 19] }, { id: 'archer', sheet: 28, crop: [10, 3, 19, 19] }, { id: 'alpha', sheet: 33, crop: [9, 4, 20, 20] },
];
let AVATAR = 'pratico';
try { const a = localStorage.getItem('tlp_avatar'); if (AVATARS.some(v => v.id === a)) AVATAR = a; } catch (e) { /* sem armazenamento */ }
function avatarHtml(id, k = 3) {
  const a = AVATARS.find(v => v.id === id) || AVATARS[0];
  if (!a.sheet) return `<span class="av" style="width:${20 * k}px;height:${20 * k}px;background:url(${portraitOf(a.id)}) 0 0 / ${20 * k}px ${20 * k}px no-repeat"></span>`;
  const [x, y, w, h] = a.crop;
  return `<span class="av" style="width:${w * k}px;height:${h * k}px;background:url(assets/wolves/${a.id}.png) ${-x * k}px ${-y * k}px / auto ${a.sheet * k}px no-repeat"></span>`;
}
const PORTRAIT = {};
function portraitOf(id) {
  if (PORTRAIT[id]) return PORTRAIT[id];
  const s = pigSprite(id, { leg: 0, bob: 0, pose: 'stand', tool: null, tp: 0, blink: 0, inj: 0, flash: 0, hurt: 0 });
  const c = document.createElement('canvas'); c.width = 20; c.height = 20; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  g.drawImage(s.cv, 0, 0);
  return (PORTRAIT[id] = c.toDataURL());
}

/* =================================== 4. ÁUDIO ================================== */
// v1.24: MUSICA ambiente de vila medieval: 6/8 a 64 BPM (pulso pontuado), La dorico, 48 compassos = 90 s em loop. SEM bateria.
// Cordas acusticas: violao/alaude em arpejo suave continuo (2 padroes que se alternam) + harpa; flauta de madeira pastoral: apojaturas, crescendo nas notas longas, respiros.
// Forma: A (1-8) motivo, B (9-16) frase mais alta, A' (17-24) variacao, C (25-32) ponte baixa e fluida, D (33-40) oitava acima, E (41-48) descida final.
// Emenda do loop: o compasso 48 e E maior (G# sensivel, flauta segura 5 colcheias) e o 1 comeca em La; o agendador nunca reinicia o relogio e a reverb/caudas atravessam a emenda.
const FADE_MUS = 1.5;   // constante de tempo (s) da troca entre a música calma e a de ataque
const MUS = {
  SLOT: 60 / 64 / 3, N: 288, vol: (() => { try { const v = parseFloat(localStorage.getItem('tlp_music')); return v >= 0 && v <= 1 ? v : 0.6; } catch (e) { return 0.6; } })(),
  CH: ['Am', 'Am', 'G', 'G', 'C', 'C', 'Em', 'Em', 'Am', 'Am', 'D', 'D', 'G', 'G', 'Em', 'Em', 'Am', 'Am', 'G', 'G', 'C', 'D', 'Em', 'Em',
    'C', 'C', 'G', 'G', 'D', 'D', 'Em', 'Em', 'Am', 'Am', 'G', 'G', 'C', 'C', 'D', 'D', 'C', 'C', 'D', 'D', 'Em', 'Em', 'E', 'E'],
  CHORD: { Am: [57, 3], G: [55, 4], D: [50, 4], Em: [52, 3], C: [48, 4], E: [52, 4] },   // [raiz, intervalo da terca]
  // melodia: por compasso, [colcheia (0-5), nota MIDI, duracao em colcheias, apojatura opcional (MIDI)]; sobra = respiro
  ML: [
    // A
    [[0, 81, 3], [3, 76, 2]], [[0, 74, 2], [2, 72, 4, 74]], [[0, 74, 3], [3, 71, 2]], [[0, 71, 4, 72]],
    [[0, 72, 2], [2, 76, 3, 74]], [[0, 79, 4]], [[0, 78, 3], [3, 76, 2]], [[0, 74, 3]],
    // B
    [[0, 81, 3], [3, 79, 2]], [[0, 76, 2], [2, 79, 2], [4, 76, 1]], [[0, 78, 3], [3, 74, 3]], [[0, 78, 2], [2, 81, 4, 83]],
    [[0, 79, 3], [3, 76, 2]], [[0, 74, 4]], [[0, 76, 2], [2, 79, 2], [4, 76, 2]], [[0, 76, 3]],
    // A'
    [[0, 76, 2], [2, 79, 1], [3, 76, 2]], [[0, 74, 2], [2, 72, 2], [4, 71, 1]], [[0, 74, 3], [3, 71, 2]], [[0, 67, 2], [2, 71, 2], [4, 74, 2]],
    [[0, 79, 3], [3, 76, 2]], [[0, 78, 3], [3, 74, 2]], [[0, 76, 4]], [[0, 71, 2]],
    // C: ponte, registro grave, fluida
    [[0, 72, 2], [2, 74, 2], [4, 76, 2]], [[0, 79, 3], [3, 76, 2, 77]], [[0, 74, 2], [2, 76, 2], [4, 74, 2]], [[0, 71, 4]],
    [[0, 74, 2], [2, 78, 2], [4, 74, 2]], [[0, 76, 3], [3, 74, 2]], [[0, 76, 2], [2, 74, 2], [4, 71, 2]], [[0, 71, 3]],
    // D: oitava acima
    [[0, 81, 3], [3, 79, 2]], [[0, 76, 2], [2, 81, 2], [4, 79, 2]], [[0, 79, 3], [3, 74, 2]], [[0, 79, 2], [2, 83, 4, 81]],
    [[0, 81, 3], [3, 79, 2]], [[0, 76, 4], [4, 72, 1]], [[0, 78, 3], [3, 81, 2]], [[0, 78, 4]],
    // E: descida final
    [[0, 72, 3], [3, 76, 2]], [[0, 79, 2], [2, 76, 2], [4, 72, 2]], [[0, 74, 3], [3, 78, 2]], [[0, 81, 3]],
    [[0, 79, 2], [2, 76, 2], [4, 74, 2]], [[0, 71, 4]], [[0, 76, 3], [3, 71, 2]], [[0, 80, 5]],
  ],
  ev: null,
  build() {   // eventos por colcheia: [tipo, nota, duracao/velocidade, apojatura]  p = violao, b = baixo dedilhado, h = harpa, l = flauta
    if (this.ev) return; this.ev = Array.from({ length: this.N }, () => []);
    const VEL = [1, 0.5, 0.62, 0.8, 0.5, 0.62];
    this.CH.forEach((c, b) => {
      const [r, t] = this.CHORD[c], arp = b % 2 ? [r, r + 7, r + 12 + t, r + 19, r + 12 + t, r + 7] : [r, r + 7, r + 12 + t, r + 12, r + 12 + t, r + 7];   // arpejo continuo; compassos impares sobem ate a quinta de cima
      for (let s = 0; s < 6; s++) this.ev[b * 6 + s].push(['p', arp[s], VEL[s]]);
      this.ev[b * 6].push(['b', r - 12, 1]);
      if (b % 4 === 0) [r + 12, r + 19, r + 24 + t, r + 31].forEach((n, i) => this.ev[b * 6 + i].push(['h', n, 0.8 - i * 0.1]));   // harpa sobe o acorde no comeco de cada frase
      else if (b % 4 === 2) { this.ev[b * 6 + 1].push(['h', r + 24, 0.55]); this.ev[b * 6 + 4].push(['h', r + 24 + t, 0.45]); }   // e responde com duas notas
      for (const [s, m, d, gr] of this.ML[b]) this.ev[b * 6 + s].push(['l', m, d, gr]);
    });
  },
  nbuf(ctx) { if (!ctx._mn) { const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; ctx._mn = b; } return ctx._mn; },
  bus(ctx, dest, wetAmt = 0.42) {   // entrada unica -> seco + reverb de sala (reflexoes iniciais + cauda de 2,4 s que perde o agudo primeiro)
    const sr = ctx.sampleRate, inp = ctx.createGain(), dry = ctx.createGain(), wet = ctx.createGain(), cv = ctx.createConvolver(), n = Math.floor(sr * 2.4), ir = ctx.createBuffer(1, n, sr), d = ir.getChannelData(0);
    let y = 0; for (let i = 0; i < n; i++) { const t = i / sr; y += (0.6 - 0.52 * Math.min(1, t / 1.6)) * ((Math.random() * 2 - 1) - y); d[i] = y * Math.exp(-t / 0.7) * Math.min(1, t / 0.02); }
    for (const [tt, a] of [[0.011, 0.5], [0.017, -0.4], [0.026, 0.35], [0.038, -0.3], [0.047, 0.25]]) d[Math.floor(tt * sr)] += a;
    cv.buffer = ir; dry.gain.value = 0.8; wet.gain.value = wetAmt; inp.connect(dry); dry.connect(dest); inp.connect(cv); cv.connect(wet); wet.connect(dest);
    const lp = ctx.createBiquadFilter(), lf = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1700; lp.connect(inp); lf.type = 'lowpass'; lf.frequency.value = 2600; lf.connect(inp);
    inp._str = lp; inp._fl = lf; return inp;   // _str: cordas (calor), _fl: flauta
  },
  pluckBuf(ctx, midi) {   // Karplus-Strong em cache por nota (amortecimento forte do agudo = som quente de corda de nylon)
    ctx._mp = ctx._mp || {}; if (ctx._mp[midi]) return ctx._mp[midi];
    const sr = ctx.sampleRate, N = Math.round(sr / (440 * Math.pow(2, (midi - 69) / 12))), len = Math.floor(sr * 2), b = ctx.createBuffer(1, len, sr), o = b.getChannelData(0), ln = new Float32Array(N);
    for (let i = 0, y = 0; i < N; i++) { y += 0.5 * ((Math.random() * 2 - 1) - y); ln[i] = y; }   // excitacao ja suavizada (sem estalo)
    for (let i = 0, p = 0; i < len; i++) { o[i] = ln[p]; ln[p] = (ln[p] + ln[(p + 1) % N]) * 0.4975; p = (p + 1) % N; }
    let mx = 0; for (let i = 0; i < len; i++) mx = Math.max(mx, Math.abs(o[i])); const f = Math.floor(sr * 0.15); for (let i = 0; i < len; i++) o[i] = o[i] / mx * (i > len - f ? (len - i) / f : 1);
    return ctx._mp[midi] = b;
  },
  play(ctx, dest, slot, t) {
    this.build(); const st = dest._str || dest, fl = dest._fl || dest;
    for (const [k, m, v, gr] of this.ev[slot % this.N]) {
      const j = (Math.random() - 0.5) * 0.024;   // humaniza: +-12 ms
      if (k === 'p' || k === 'b') { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = this.pluckBuf(ctx, m); g.gain.value = (k === 'p' ? 0.085 : 0.14) * v; s.connect(g); g.connect(st); s.start(t + (k === 'p' ? j : 0)); }
      else if (k === 'h') this.harp(ctx, dest, t + j, m, v);
      else if (k === 'l') { if (gr) this.lead(ctx, fl, t - 0.11, gr, 0.11, 0.6); this.lead(ctx, fl, t + Math.max(0, j), m, v * this.SLOT, 1); }
    }
  },
  harp(ctx, dest, t, midi, v) {   // harpa: parciais 1-4 com ataque curto e ressonancia de ~2 s
    const f = 440 * Math.pow(2, (midi - 69) / 12), g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.085 * v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0005, t + 2.4);
    for (const [h, a, tau] of [[1, 1, 1], [2, 0.3, 0.6], [3, 0.1, 0.4], [4, 0.04, 0.3]]) { const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.value = f * h; og.gain.setValueAtTime(a, t); og.gain.exponentialRampToValueAtTime(0.001, t + 2.4 * tau); o.connect(og); og.connect(g); o.start(t); o.stop(t + 2.5); }
    g.connect(dest);
  },
  lead(ctx, dest, t, midi, dur, vel) {   // flauta de madeira pastoral: quase senoidal, ataque lento, sopro suave, notas longas fazem crescendo e recuam; vel < 1 = apojatura
    const f = 440 * Math.pow(2, (midi - 69) / 12), g = ctx.createGain(), end = t + dur * 0.95, lf = ctx.createOscillator(), lg = ctx.createGain(), pk = 0.16 * vel, a = Math.min(0.14, dur * 0.4);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(pk, t + a);
    if (dur > 1.1) { g.gain.linearRampToValueAtTime(pk * 1.25, t + dur * 0.55); g.gain.linearRampToValueAtTime(pk * 0.85, end - 0.1); } else g.gain.setValueAtTime(pk, Math.max(t + a + 0.01, end - 0.1));
    g.gain.linearRampToValueAtTime(0, end + 0.22);
    lf.frequency.value = 4.8; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.004, t + 0.6); lf.connect(lg);
    for (const [h, am] of [[1, 1], [2, 0.12], [3, 0.02]]) { const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.value = f * h; og.gain.value = am; lg.connect(o.frequency); o.connect(og); og.connect(g); o.start(t); o.stop(end + 0.25); }
    const ns = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), ng = ctx.createGain(); ns.buffer = this.nbuf(ctx); bp.type = 'bandpass'; bp.frequency.value = f * 2; bp.Q.value = 1.5; ng.gain.value = 0.06; ns.connect(bp); bp.connect(ng); ng.connect(g);
    ns.start(Math.max(0, t), Math.random() * 0.5); ns.stop(end + 0.25); lf.start(t); lf.stop(end + 0.25); g.connect(dest);
  },
  // tempo real: agenda 0,3 s a frente; o relogio (nextT) nunca volta, entao o fim do compasso 48 emenda no 1 sem pausa
  bus0: null, nextT: 0, slot: 0, running: false,
  K: 0.7, wet: 0.42, hold: 0,
  // liga/desliga esta faixa com fade (calma e combate alternam); ao ligar, comeca do compasso 1
  run(c, on) {
    // troca gradual: a faixa que sai continua tocando enquanto o volume cai (uns 5 s)
    if (!on) {
      if (!this.running || !this.bus0 || !c) return;
      this.offAt ??= c.currentTime + FADE_MUS * 3.5;
      if (c.currentTime > this.offAt) { this.running = false; this.bus0.gain.value = 0; return; }
      this.bus0.gain.setTargetAtTime(0, c.currentTime, FADE_MUS);
      while (this.nextT < c.currentTime + 0.3) { this.play(c, this.bus0, this.slot, this.nextT); this.slot = (this.slot + 1) % this.N; this.nextT += this.SLOT; }
      return;
    }
    this.offAt = null;
    if (!this.bus0 || this.bus0.context !== c) { this.bus0 = this.bus(c, SFX.master, this.wet); this.bus0.gain.value = 0; this.running = false; }   // a música passa só pelo volume geral (não pelo dos efeitos)
    if (!this.running) { this.running = true; this.slot = 0; this.nextT = c.currentTime + 0.15; }
    this.bus0.gain.setTargetAtTime(MUS.vol * this.K, c.currentTime, FADE_MUS);
    while (this.nextT < c.currentTime + 0.3) { this.play(c, this.bus0, this.slot, this.nextT); this.slot = (this.slot + 1) % this.N; this.nextT += this.SLOT; }
  },
  tick() {   // chamado a cada 50 ms: combate enquanto houver lobo vivo (+5 s), senao a trilha calma
    const c = SFX.ctx, ok = c && c.state === 'running' && SFX.on && this.vol > 0;   // v1.33: toca tambem no menu inicial (depois do 1o clique, regra do navegador)
    if (!ok) { MUS.run(c, false); MUSB.run(c, false); return; }
    const menu = UI.screen === 'start';
    if (Waves.alive() > 0 && !menu) MUS.hold = 5; else MUS.hold = Math.max(0, MUS.hold - 0.05);
    // combate desde o selo 'Ataque' da barra, antes de o primeiro lobo aparecer
    const aviso = G.started && !G.over && Clock.phase === 'attack' && !G.quiet && !G.waveCleared;
    const bat = !menu && (aviso || MUS.hold > 0); MUS.run(c, !bat); MUSB.run(c, bat);
  },  setVol(v) {
    this.vol = clamp(v, 0, 1); try { localStorage.setItem('tlp_music', String(this.vol)); } catch (e) { /* sem armazenamento */ }
    for (const s of document.querySelectorAll('.mus-slider')) s.value = Math.round(this.vol * 100);
  },
};
// v1.25: MUSICA DE COMBATE (a vila e atacada): remix da trilha da vila — o motivo A5-E5-D5-C5-B4 (compassos 1-4 da vila) volta reconhecivel, agora em La menor sombrio.
// 120 BPM (pulso pontuado, 6/8, 32 compassos = 32 s em loop), sem cordas calmas/harpa: percussao de guerra (tambores graves + tons tribais), cordas em spiccato (ostinato),
// metais graves (swell) e sopros dramaticos (flauta forte + palheta). Compasso 8, 16, 24 e 32 trazem virada de tambores; o 32 (E maior, G# sensivel) volta ao 1 (Am).
// Herda de MUS (bus, nbuf, estado de loop) — por isso declara os proprios bus0/nextT/slot/running/ev. Alterna com a calma em MUS.tick (lobos vivos => combate; +5 s de sobra).
const MUSB = Object.assign(Object.create(MUS), {
  SLOT: 60 / 120 / 3, N: 192, K: 0.75, wet: 0.28, bus0: null, nextT: 0, slot: 0, running: false, ev: null,
  CH: ['Am', 'Am', 'F', 'F', 'Dm', 'Dm', 'E', 'E', 'Am', 'Am', 'G', 'G', 'F', 'F', 'E', 'E', 'Dm', 'Dm', 'Am', 'Am', 'F', 'F', 'E', 'E', 'Am', 'F', 'G', 'Am', 'Dm', 'F', 'E', 'E'],
  CHORD: { Am: [57, 3], F: [53, 4], G: [55, 4], Dm: [50, 3], E: [52, 4] },
  ML: [
    [[0, 81, 3], [3, 76, 2], [5, 74, 1]], [[0, 72, 3], [3, 71, 2], [5, 72, 1]], [[0, 77, 3], [3, 74, 2], [5, 72, 1]], [[0, 72, 2], [2, 69, 4]],
    [[0, 74, 3], [3, 77, 2], [5, 74, 1]], [[0, 81, 3], [3, 77, 3]], [[0, 76, 2], [2, 80, 2], [4, 83, 2]], [[0, 81, 5]],
    [[0, 84, 3], [3, 81, 2], [5, 79, 1]], [[0, 76, 2], [2, 79, 2], [4, 81, 2]], [[0, 83, 3], [3, 79, 3]], [[0, 74, 2], [2, 79, 2], [4, 83, 2]],
    [[0, 84, 3], [3, 81, 2], [5, 77, 1]], [[0, 77, 3], [3, 81, 3]], [[0, 80, 2], [2, 83, 2], [4, 80, 2]], [[0, 76, 5]],
    [[0, 81, 3], [3, 77, 2], [5, 74, 1]], [[0, 72, 3], [3, 74, 3]], [[0, 81, 3], [3, 76, 2], [5, 74, 1]], [[0, 72, 3], [3, 71, 2], [5, 72, 1]],
    [[0, 77, 2], [2, 81, 2], [4, 84, 2]], [[0, 84, 4], [4, 81, 2]], [[0, 83, 2], [2, 80, 2], [4, 76, 2]], [[0, 80, 5]],
    [[0, 81, 3], [3, 76, 2], [5, 74, 1]], [[0, 77, 3], [3, 74, 2], [5, 72, 1]], [[0, 79, 3], [3, 74, 2], [5, 71, 1]], [[0, 72, 3], [3, 76, 3]],
    [[0, 74, 2], [2, 77, 2], [4, 81, 2]], [[0, 84, 3], [3, 81, 3]], [[0, 83, 2], [2, 80, 2], [4, 83, 2]], [[0, 80, 5]],
  ],
  build() {   // [tipo, nota/freq, velocidade, duracao em colcheias]  d = tambor, k = estalo, sp = spiccato, br = metal, w = flauta, rd = palheta
    if (this.ev) return; this.ev = Array.from({ length: this.N }, () => []);
    const DR = [[95, 1], [120, 0.3], [175, 0.55], [95, 0.9], [120, 0.3], [190, 0.6]], FILL = [230, 210, 190, 170, 150, 130], SV = [1, 0.5, 0.65, 0.9, 0.5, 0.65];
    this.CH.forEach((c, b) => {
      const [r] = this.CHORD[c], fill = b % 8 === 7, intense = (b >= 8 && b < 16) || b >= 24, e = s => this.ev[b * 6 + s];
      for (let s = 0; s < 6; s++) {
        if (fill) e(s).push(['d', FILL[s], 0.5 + s * 0.1]); else e(s).push(['d', DR[s][0], DR[s][1]]);
        if (b % 2 && (s === 1 || s === 4)) e(s).push(['k', 0, 0.3]);
        e(s).push(['sp', [r, r + 7, r + 12, r, r + 7, r + 12][s], SV[s]]);
      }
      e(0).push(['br', r - 12, fill ? 1 : 0.8, 5]); if (!fill && b % 2 === 0) e(3).push(['br', r - 5, 0.55, 1]);
      for (const [s, m, d] of this.ML[b]) { e(s).push(['w', m, 1, d]); if (intense) e(s).push(['rd', m - 12, 0.6, d]); }
    });
  },
  play(ctx, dest, slot, t) {
    this.build();
    for (const [k, m, v, d] of this.ev[slot % this.N]) {
      const j = (Math.random() - 0.5) * 0.012;
      if (k === 'd') this.drum(ctx, dest, t + j, m, v);
      else if (k === 'k') this.clack(ctx, dest, t + j, v);
      else if (k === 'sp') this.spic(ctx, dest, t + j, m, v);
      else if (k === 'br') this.brass(ctx, dest, t, m, d * this.SLOT, v);
      else if (k === 'w') this.wind(ctx, dest, t, m, d * this.SLOT, v);
      else if (k === 'rd') this.reed(ctx, dest, t, m, d * this.SLOT, v);
    }
  },
  drum(ctx, dest, t, f0, v) {   // tambor de guerra: seno que cai de pitch + baque de pele (ruido passa-baixa)
    const o = ctx.createOscillator(), g = ctx.createGain(), dur = f0 < 130 ? 0.4 : 0.22;
    o.frequency.setValueAtTime(f0 * 1.6, t); o.frequency.exponentialRampToValueAtTime(f0 * 0.55, t + 0.12); g.gain.setValueAtTime(0.5 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.02);
    const ns = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), ng = ctx.createGain(); ns.buffer = this.nbuf(ctx); lp.type = 'lowpass'; lp.frequency.value = f0 < 130 ? 500 : 1400;
    ng.gain.setValueAtTime(0.3 * v, t); ng.gain.exponentialRampToValueAtTime(0.001, t + 0.06); ns.connect(lp); lp.connect(ng); ng.connect(dest); ns.start(t, Math.random() * 0.5); ns.stop(t + 0.08);
  },
  clack(ctx, dest, t, v) {   // osso/madeira tribal: estalo curto de ruido passa-faixa
    const ns = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain(); ns.buffer = this.nbuf(ctx); bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = 3;
    g.gain.setValueAtTime(0.35 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05); ns.connect(bp); bp.connect(g); g.connect(dest); ns.start(t, Math.random() * 0.5); ns.stop(t + 0.07);
  },
  spic(ctx, dest, t, midi, v) {   // cordas em spiccato: 2 serras desafinadas, ataque seco, decaimento curto
    const f = 440 * Math.pow(2, (midi - 69) / 12), g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200; lp.Q.value = 1;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.07 * v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    for (const dt of [-6, 6]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = dt; o.connect(lp); o.start(t); o.stop(t + 0.14); }
    lp.connect(g); g.connect(dest);
  },
  brass(ctx, dest, t, midi, dur, v) {   // metais graves: 2 serras + sub quadrada, filtro que abre no ataque (swell)
    const f = 440 * Math.pow(2, (midi - 69) / 12), g = ctx.createGain(), lp = ctx.createBiquadFilter(), end = t + dur * 0.97; lp.type = 'lowpass'; lp.Q.value = 2;
    lp.frequency.setValueAtTime(320, t); lp.frequency.linearRampToValueAtTime(1300, t + 0.18); lp.frequency.linearRampToValueAtTime(650, end);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.11 * v, t + 0.09); g.gain.setValueAtTime(0.11 * v, Math.max(t + 0.1, end - 0.05)); g.gain.linearRampToValueAtTime(0, end + 0.12);
    for (const [ty, dt, a] of [['sawtooth', -7, 1], ['sawtooth', 7, 1], ['square', 0, 0.5]]) { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = ty; o.frequency.value = f; o.detune.value = dt; og.gain.value = a; o.connect(og); og.connect(lp); o.start(t); o.stop(end + 0.15); }
    lp.connect(g); g.connect(dest);
  },
  wind(ctx, dest, t, midi, dur, v) {   // flauta dramatica: harmonicos fortes (sobressoprada), ataque rapido, vibrato largo, sopro audivel
    const f = 440 * Math.pow(2, (midi - 69) / 12), g = ctx.createGain(), end = t + dur * 0.92, lf = ctx.createOscillator(), lg = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.15 * v, t + 0.04); g.gain.setValueAtTime(0.15 * v, Math.max(t + 0.05, end - 0.06)); g.gain.linearRampToValueAtTime(0, end + 0.08);
    lf.frequency.value = 5.8; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.007, t + 0.2); lf.connect(lg);
    for (const [h, a] of [[1, 1], [2, 0.5], [3, 0.22], [4, 0.08]]) { const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.value = f * h; og.gain.value = a; lg.connect(o.frequency); o.connect(og); og.connect(g); o.start(t); o.stop(end + 0.1); }
    const ns = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), ng = ctx.createGain(); ns.buffer = this.nbuf(ctx); bp.type = 'bandpass'; bp.frequency.value = f * 2; bp.Q.value = 1.2; ng.gain.value = 0.1; ns.connect(bp); bp.connect(ng); ng.connect(g);
    ns.start(t, Math.random() * 0.5); ns.stop(end + 0.1); lf.start(t); lf.stop(end + 0.1); g.connect(dest);
  },
  reed(ctx, dest, t, midi, dur, v) {   // palheta grave (tipo charamela/gaita) uma oitava abaixo da melodia
    const f = 440 * Math.pow(2, (midi - 69) / 12), o = ctx.createOscillator(), bp = ctx.createBiquadFilter(), g = ctx.createGain(), end = t + dur * 0.92; o.type = 'sawtooth'; o.frequency.value = f;
    bp.type = 'bandpass'; bp.frequency.value = Math.min(2400, f * 3); bp.Q.value = 2.5; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.1 * v, t + 0.05); g.gain.setValueAtTime(0.1 * v, Math.max(t + 0.06, end - 0.05)); g.gain.linearRampToValueAtTime(0, end + 0.08);
    o.connect(bp); bp.connect(g); g.connect(dest); o.start(t); o.stop(end + 0.1);
  },
});
// v1.18: efeitos gerados no ElevenLabs (8 sons x 2 variacoes de 3 s), recortados e empacotados por tools/arte/sfx_elevenlabs_pack.py em assets/sfx/sfx.mp3; categoria -> lista de [inicio, duracao] em segundos. Sem o arquivo (ou file://) o jogo usa a sintese antiga.
const SFX_ATLAS = {"martelada":[[0.0,0.21],[0.33,0.21],[0.66,0.21],[0.99,0.21],[1.32,0.21],[1.65,0.21],[1.98,0.21],[2.31,0.21],[2.64,0.21],[2.97,0.21],[3.3,0.21],[3.63,0.21],[3.96,0.21],[4.29,0.21]],"passos":[[4.62,0.2],[4.94,0.2],[5.26,0.2],[5.58,0.2],[5.9,0.2],[6.22,0.2],[6.54,0.2]],"armazem":[[6.86,0.96],[7.94,0.82]],"sapo":[[8.88,0.65],[9.65,0.63],[10.4,1.33],[11.85,0.3]],"peixe":[[12.27,1.15],[13.54,1.3]],"passarinho":[[14.96,1.98],[17.06,0.77],[17.95,1.67]],"galo":[[19.74,2.42],[22.28,2.37]],"cortar":[[24.77,0.48],[25.37,0.55],[26.04,0.5],[26.66,0.86],[27.64,0.83],[28.59,0.67]],"minerar":[[29.38,0.54],[30.04,0.53],[30.69,0.59],[31.4,0.58],[32.1,0.46],[32.68,0.41],[33.21,0.6],[33.93,0.76]],"besta":[[34.81,0.9],[35.83,0.9]],"catapulta":[[36.85,0.65],[37.62,0.65],[38.39,0.7],[39.21,0.5]],"pedraimpacto":[[39.83,1.45],[41.4,1.32]],"flechaimpacto":[[42.84,0.52],[43.48,0.31],[43.91,0.45]],"vitoria":[[44.48,2.2],[46.8,2.2]],"derrota":[[49.12,2.7],[51.94,2.4]],"dano_lobo":[[54.46,0.8],[55.38,0.9]],"dano_arqueiro":[[56.4,0.77],[57.29,0.78]],"dano_porco_pratico":[[58.19,0.7],[59.01,0.63]],"dano_porco_valente":[[59.76,0.75],[60.63,0.74]],"dano_porco_esperto":[[61.49,0.5],[62.11,0.82]],"ataque_palha":[[63.05,0.32],[63.49,0.52],[64.13,0.43]],"ataque_madeira":[[64.68,0.65],[65.45,0.5]],"ataque_pedra":[[66.07,0.66],[66.85,0.75]],"dano_alfa":[[67.72,1.3],[69.14,1.3]],"abelha":[[70.56,2.45],[73.13,1.33]],"carrinho":[[74.58,1.45],[76.15,1.15]]};
const SFX = {
  ctx: null, out: null, master: null, on: true, last: {}, nb: null, AB: null, li: {},   // out = barramento dos efeitos (todo som de ação liga nele); master = volume geral (efeitos + música) → saída
  vol: (() => { try { const v = parseFloat(localStorage.getItem('tlp_volume')); return v >= 0 && v <= 1 ? v : 1; } catch (e) { return 1; } })(),   // volume geral 0-1 (Configuracoes), multiplica o ganho mestre 0,32
  setVol(v) {
    this.vol = clamp(v, 0, 1); try { localStorage.setItem('tlp_volume', String(this.vol)); } catch (e) { /* sem armazenamento */ }
    if (this.master) this.master.gain.value = 0.32 * this.vol;
    for (const s of document.querySelectorAll('.vol-slider')) s.value = Math.round(this.vol * 100);
  },
  sfxVol: (() => { try { const v = parseFloat(localStorage.getItem('tlp_sfx')); return v >= 0 && v <= 1 ? v : 1; } catch (e) { return 1; } })(),   // volume só dos efeitos 0-1
  setSfxVol(v) {
    this.sfxVol = clamp(v, 0, 1); try { localStorage.setItem('tlp_sfx', String(this.sfxVol)); } catch (e) { /* sem armazenamento */ }
    if (this.out) this.out.gain.value = this.sfxVol;
    for (const s of document.querySelectorAll('.sfx-slider')) s.value = Math.round(this.sfxVol * 100);
  },
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain(); this.master.gain.value = 0.32 * this.vol; this.master.connect(this.ctx.destination);
      this.out = this.ctx.createGain(); this.out.gain.value = this.sfxVol; this.out.connect(this.master);
      const len = this.ctx.sampleRate; this.nb = this.ctx.createBuffer(1, len, len); const d = this.nb.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      fetch('assets/sfx/sfx.mp3').then(r => r.arrayBuffer()).then(b => this.ctx.decodeAudioData(b)).then(b => { this.AB = b; }).catch(() => { /* sem arquivo: fica a sintese */ });
    } catch (e) { this.ctx = null; }
  },
  // toca um recorte aleatorio (nunca o mesmo duas vezes seguidas) da categoria; false se o arquivo ainda nao carregou
  smp(cat, vol, rate, delay = 0) {
    if (!this.AB) return false;
    const L = SFX_ATLAS[cat]; let i = Math.floor(Math.random() * L.length); if (L.length > 1 && i === this.li[cat]) i = (i + 1) % L.length; this.li[cat] = i;
    const c = this.ctx, src = c.createBufferSource(), g = c.createGain(); src.buffer = this.AB; src.playbackRate.value = rate; g.gain.value = vol;
    src.connect(g); g.connect(this.out); src.start(c.currentTime + delay, L[i][0], L[i][1]); return true;
  },
  tone(f, dur, type = 'square', vol = 0.2, f2 = null, delay = 0) {
    const c = this.ctx, t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.out); o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, vol, freq, type = 'bandpass', delay = 0) {
    const c = this.ctx, t = c.currentTime + delay, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.nb; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.out); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  },
  // ---- sons copiados de videos de referencia (medidos por espectrograma) ----
  // buffer em cache: fn(t, i) -> amostra
  bufOf(key, dur, fn) {
    this.bc = this.bc || {}; if (this.bc[key]) return this.bc[key];
    const sr = this.ctx.sampleRate, b = this.ctx.createBuffer(1, Math.floor(dur * sr), sr), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = fn(i / sr, i); return this.bc[key] = b;
  },
  render(vol, delay, rate, buf) {
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; if (rate) s.playbackRate.value = rate; g.gain.value = vol;
    s.connect(g); g.connect(this.out); s.start(c.currentTime + delay);
  },
  // sapo: coaxo de 0,12 s = trem de 70 pulsos/s, cada pulso um toque amortecido em ~2,55 kHz (+ um pouco de ruido) — banda 0,7-4,5 kHz
  frogCroak() {
    return this.bufOf('frog', 0.13, t => { const P = 1 / 70, ph = t % P, env = Math.min(1, t / 0.012) * Math.min(1, (0.13 - t) / 0.025);
      return env * Math.exp(-ph / 0.0035) * (Math.sin(6.2832 * 2550 * ph) + 0.35 * Math.sin(6.2832 * 1270 * ph) + 0.3 * (Math.random() * 2 - 1)); });
  },
  // passaro: trinado de 8-16 pulsos (~0,15 s -> 0,11 s entre eles); cada pulso cai ~28% em 45 ms; a altura media desce de ~5,2 kHz a ~2,8 kHz ao longo do trinado
  birdTrill() {
    const sr = this.ctx.sampleRate, n = 8 + Math.floor(Math.random() * 9), k = 0.85 + Math.random() * 0.3, ps = [];
    let t0 = 0; for (let i = 0; i < n; i++) { ps.push([t0, (5200 - 2400 * i / (n - 1)) * k]); t0 += 0.15 - 0.04 * i / (n - 1); }
    const dur = t0 + 0.08, b = this.ctx.createBuffer(1, Math.floor(dur * sr), sr), d = b.getChannelData(0), L = 0.045;
    for (const [a, f0] of ps) for (let j = 0, m = Math.floor(L * sr); j < m; j++) { const t = j / sr, ph = 6.2832 * f0 * (t - 0.28 * t * t / (2 * L)), env = Math.min(1, t / 0.004) * Math.exp(-t / 0.02); d[Math.floor(a * sr) + j] += env * (Math.sin(ph) + 0.35 * Math.sin(2 * ph)); }
    return b;
  },
  // peixe pulando: lavagem de ruido de banda larga (0,3-8 kHz) com ataque rapido, filtro que desce de 5 kHz a 1,2 kHz e cauda de ~0,5 s, mais uma bolha que sobe de tom
  splash(v) {
    const c = this.ctx, t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.nb; f.type = 'bandpass'; f.Q.value = 0.6; f.frequency.setValueAtTime(5000, t); f.frequency.exponentialRampToValueAtTime(1200, t + 0.5);
    g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(0.3 * v, t + 0.015); g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
    s.connect(f); f.connect(g); g.connect(this.out); s.start(t, Math.random() * 0.4); s.stop(t + 0.6);
    this.tone(380 + Math.random() * 120, 0.09, 'sine', 0.09 * v, 900, 0.04);
  },
  // martelada (video de referencia: 1 a cada ~0,375 s): clique de banda larga que cai ~20 dB em 10 ms, depois cauda de ruido 0,2-4 kHz (centroide ~1,3-1,9 kHz) cujo agudo morre primeiro (passa-baixa 6 kHz -> 0,6 kHz em ~50 ms) + madeira: toque 234 Hz e ressonancias 1,6/2,3/3,4 kHz
  hammerHit(k) {
    const sr = this.ctx.sampleRate; let y = 0; const w = 0.95 + 0.05 * k;
    return this.bufOf('hm' + k, 0.3, (t, i) => {
      const a = 1 - Math.exp(-6.2832 * (600 + 5400 * Math.exp(-t / 0.045)) / sr); y += a * ((Math.random() * 2 - 1) - y);
      const e = 0.55 * Math.exp(-t / 0.004) + 0.35 * Math.exp(-t / 0.07), S = 6.2832 * t * w;
      return e * y * Math.sqrt((2 - a) / a) * 0.6 + (i < 3 ? (Math.random() * 2 - 1) * 1.2 : 0) + 0.5 * Math.exp(-t / 0.03) * Math.sin(S * 234) + Math.exp(-t / 0.011) * (0.15 * Math.sin(S * 1600) + 0.12 * Math.sin(S * 2300) + 0.1 * Math.sin(S * 3400));
    });
  },
  // guardar no armazem (video de referencia): 3 baques de caixa de madeira (ruido passa-baixa 900 -> 250 Hz + toque 160 -> 90 Hz) e farfalhar de objetos (estalos esparsos que rareiam ao longo de ~0,5 s)
  storeThud() {
    const sr = this.ctx.sampleRate; let y = 0, cr = 0;
    return this.bufOf('store', 0.55, t => {
      let s = 0; for (const [t0, A] of [[0, 1], [0.17, 0.75], [0.31, 0.55]]) if (t >= t0) { const u = t - t0, a = 1 - Math.exp(-6.2832 * (250 + 650 * Math.exp(-u / 0.04)) / sr); y += a * ((Math.random() * 2 - 1) - y); s += A * Math.exp(-u / 0.05) * (y * Math.sqrt((2 - a) / a) * 0.5 + 0.6 * Math.sin(6.2832 * (90 + 70 * Math.exp(-u / 0.03)) * u)); }
      if (Math.random() < 0.004 * Math.exp(-t / 0.3)) cr = (0.3 + Math.random() * 0.7) * (Math.random() < 0.5 ? -1 : 1); cr *= 0.88;
      return s + cr * (Math.random() * 2 - 1) * 0.9;
    });
  },
  // carro de mao rolando (video de referencia: ruido claro 1-8 kHz, centroide ~2,3 kHz, pulsando ~1 Hz com rangidos de madeira em 300-900 Hz): ruido em laco -> passa-faixa -> AM 1,1 Hz + 1 rangido triangular ~560 Hz com vibrato; liga enquanto o porquinho empurra o carro andando
  cartHum(o, on, wx, wy) {
    const c = this.ctx; if (!c) return;
    if (o.ch && !o.ch.g) o.ch = null;   // v1.55: save carregado trazia um `ch` sem o no de audio (quebrava o porquinho com carrinho)
    const v = on && this.on && c.state === 'running' ? clamp(1.15 - dist(wx, wy, Cam.x, Cam.y) * Cam.z / 900, 0, 1) : 0;
    if (!o.ch && this.AB) {
      if (v <= 0.02) return;
      const L = SFX_ATLAS.carrinho, [s, d] = L[Math.floor(Math.random() * L.length)], src = c.createBufferSource(), g = c.createGain();
      src.buffer = this.AB; src.loop = true; src.loopStart = s; src.loopEnd = s + d; src.playbackRate.value = 0.95 + Math.random() * 0.1; g.gain.value = 0;
      src.connect(g); g.connect(this.out); src.start(0, s + Math.random() * d); o.ch = { g, k: 0.25 };
    }
    if (!o.ch) {
      if (v <= 0.02) return;
      const s = c.createBufferSource(), hp = c.createBiquadFilter(), lp = c.createBiquadFilter(), am = c.createGain(), lf = c.createOscillator(), lg = c.createGain(), g = c.createGain();
      s.buffer = this.nb; s.loop = true; hp.type = 'highpass'; hp.frequency.value = 1000; lp.type = 'lowpass'; lp.frequency.value = 7000;
      am.gain.value = 0.7; lf.frequency.value = 0.9 + Math.random() * 0.4; lg.gain.value = 0.3; g.gain.value = 0;
      const cr = c.createOscillator(), cg = c.createGain(), vb = c.createOscillator(), vg = c.createGain(); cr.type = 'triangle'; cr.frequency.value = 540 + Math.random() * 60; vb.frequency.value = 1.3; vg.gain.value = 45; cg.gain.value = 0.22;
      vb.connect(vg); vg.connect(cr.frequency); cr.connect(cg); lg.connect(cg.gain);
      lf.connect(lg); lg.connect(am.gain); s.connect(hp); hp.connect(lp); lp.connect(am); am.connect(g); cg.connect(g); g.connect(this.out);
      s.start(0, Math.random()); lf.start(); cr.start(); vb.start(); o.ch = { g, k: 0.07 };
    }
    o.ch.g.gain.setTargetAtTime(o.ch.k * v, c.currentTime, 0.1);
  },
  // zumbido continuo da abelha: 1 oscilador (serra -> passa-baixa -> tremolo ~28 Hz) por abelha, ligado enquanto ela voa; volume pela distancia da camera
  hum(o, on, wx, wy) {
    const c = this.ctx; if (!c) return;
    const v = on && this.on && c.state === 'running' ? clamp(1.15 - dist(wx, wy, Cam.x, Cam.y) * Cam.z / 900, 0, 1) : 0;
    if (!o.h && this.AB) {   // v1.18: laco do ElevenLabs (emenda em crossfade), ponto e altura aleatorios por abelha
      if (v <= 0.02) return;
      const L = SFX_ATLAS.abelha, [s, d] = L[Math.floor(Math.random() * L.length)], src = c.createBufferSource(), g = c.createGain();
      src.buffer = this.AB; src.loop = true; src.loopStart = s; src.loopEnd = s + d; src.playbackRate.value = 0.94 + Math.random() * 0.14; g.gain.value = 0;
      src.connect(g); g.connect(this.out); src.start(0, s + Math.random() * d); o.h = { g, k: 0.15 };
    }
    if (!o.h) {
      if (v <= 0.02) return;
      const os = c.createOscillator(), lf = c.createOscillator(), lg = c.createGain(), fl = c.createBiquadFilter(), am = c.createGain(), g = c.createGain();
      os.type = 'sawtooth'; os.frequency.value = 150 + Math.random() * 12; fl.type = 'lowpass'; fl.frequency.value = 1300;
      const o2 = c.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = os.frequency.value * 1.012; o2.connect(fl);   // 2a serra desafinada: batimento
      lf.frequency.value = 3.7; lg.gain.value = 0.25; am.gain.value = 0.75; g.gain.value = 0;
      lf.connect(lg); lg.connect(am.gain); os.connect(fl); fl.connect(am); am.connect(g); g.connect(this.out); os.start(); o2.start(); lf.start();
      o.h = { g, k: 0.03 };
    }
    o.h.g.gain.setTargetAtTime(o.h.k * v, c.currentTime, 0.08);
  },
  play(name, wx, wy, o) {
    if (!this.on || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime; if (this.last[name] && now - this.last[name] < 0.06) return; this.last[name] = now;
    let v = 1;
    if (wx !== undefined) { const d = dist(wx, wy, Cam.x, Cam.y) * Cam.z; v = clamp(1.15 - d / 900, 0, 1); if (v <= 0.02) return; }
    // NIVEIS: acoes (cortar/minerar/construir/regar/guardar) sao as mais altas; sons de ambiente e passos ficam bem abaixo delas (~1/3). Ao mexer, mantenha essa ordem.
    if (name === 'bite' || name === 'howl') v *= 0.5;   // v1.41: sons do lobo (mordida, uivo, grito de dor, passos) a 50%
    const rv = () => 0.85 + Math.random() * 0.3, rr = (a, b) => a + Math.random() * (b - a);   // variacao de volume e de altura, para nao soar igual
    if (name === 'chop' && this.smp('cortar', 0.8 * v * rv(), rr(0.94, 1.06))) return;          // v1.33: ElevenLabs (cortar arvore)
    if (name === 'pick' && this.smp('minerar', 0.8 * v * rv(), rr(0.94, 1.06))) return;         // minerar pedra
    if (name === 'shoot' && this.smp('besta', 0.75 * v * rv(), rr(0.95, 1.05))) return;         // flecha da besta
    if (name === 'throw' && this.smp('catapulta', 0.85 * v * rv(), rr(0.95, 1.05))) return;     // disparo da catapulta
    if (name === 'pighurt') { const cat = { pratico: 'dano_porco_pratico', valente: 'dano_porco_valente', esperto: 'dano_porco_esperto' }[o && o.id]; if (cat && this.smp(cat, 0.7 * v * rv(), rr(0.96, 1.04))) return; }   // v1.39: grito de dor de cada porquinho
    if (name === 'structhit') { const cat = { palha: 'ataque_palha', madeira: 'ataque_madeira', pedra: 'ataque_pedra' }[o && o.m]; if (cat && this.smp(cat, 0.75 * v * rv(), rr(0.95, 1.05))) return; }   // estrutura atacada, por material
    if (name === 'wavewin' && this.smp('vitoria', 0.8, 1)) return;                                 // v1.37: fanfarra ao vencer a onda / o jogo
    if (name === 'wavelose' && this.smp('derrota', 0.8, 1)) return;                                // derrota (fim de jogo)
    if (name === 'wolfhurt') { const cat = { wolf: 'dano_lobo', archer: 'dano_arqueiro', alpha: 'dano_alfa' }[o && o.t]; if (cat && this.smp(cat, 0.3 * v * rv(), rr(0.96, 1.04))) return; }   // grito de dor proprio de cada tipo de lobo
    if (name === 'boom' && this.smp('pedraimpacto', 0.95 * v * rv(), rr(0.93, 1.07))) return;      // v1.36: pedra da catapulta batendo no chao
    if (name === 'bolthit' && this.smp('flechaimpacto', 0.85 * v * rv(), rr(0.94, 1.06))) return;  // v1.36: flecha da besta acertando o lobo
    if (name === 'rooster' && this.smp('galo', 0.55, rr(0.97, 1.03))) return;                   // galo ao amanhecer (sem posicao: toca igual em qualquer lugar)
    if (name === 'hammer' && this.smp('martelada', 0.7 * v * rv(), rr(0.95, 1.1))) return;
    if (name === 'store' && this.smp('armazem', 0.7 * v * rv(), rr(0.92, 1.08))) return;
    if (name === 'step' && this.smp('passos', 0.12 * v * rv(), rr(1.08, 1.25))) return;       // porquinho: 1 passo a cada 0,22 s -> recorte de 0,2 s levemente acelerado
    if (name === 'wstep' && this.smp('passos', 0.05 * v * rv(), rr(1.3, 1.5))) return;         // lobo: 1 passo a cada 0,15 s -> bem acelerado
    if (name === 'frog' && this.smp('sapo', 0.15 * v * rv(), (o && o.rate) || rr(0.9, 1.12))) return;
    if (name === 'splash' && this.smp('peixe', 0.18 * v * rv(), rr(0.92, 1.08))) return;
    if (name === 'bird' && this.smp('passarinho', 0.15 * v * rv(), ((o && o.rate) || 1) * rr(0.96, 1.05))) return;
    if (name === 'wstep') return;
    switch (name) {
      case 'chop': this.noise(0.07, 0.35 * v, 1800); this.tone(210, 0.06, 'triangle', 0.15 * v, 160); break;
      case 'pick': this.tone(1250, 0.05, 'triangle', 0.12 * v, 900); this.noise(0.04, 0.2 * v, 3500, 'highpass'); break;
      case 'hammer': this.render(0.3 * v, 0, 0.93 + Math.random() * 0.17, this.hammerHit(Math.floor(Math.random() * 3))); break;
      case 'store': this.render(0.4 * v, 0, 0.92 + Math.random() * 0.16, this.storeThud()); break;
      case 'farm': this.noise(0.12, 0.18 * v, 900, 'lowpass'); break;
      case 'shoot': this.tone(820, 0.13, 'sawtooth', 0.08 * v, 180); this.noise(0.05, 0.15 * v, 2500); break;
      case 'hit': this.noise(0.08, 0.3 * v, 500, 'lowpass'); this.tone(140, 0.07, 'square', 0.08 * v, 90); break;
      case 'throw': this.tone(150, 0.18, 'triangle', 0.12 * v, 70); this.noise(0.12, 0.2 * v, 600, 'lowpass'); break;
      case 'boom': this.noise(0.35, 0.45 * v, 300, 'lowpass'); this.tone(80, 0.3, 'sine', 0.18 * v, 40); break;
      case 'twang': this.tone(380, 0.12, 'triangle', 0.09 * v, 240); this.noise(0.04, 0.12 * v, 3000, 'highpass'); break;
      case 'bite':this.tone(320, 0.09, 'square', 0.09 * v, 140); this.noise(0.06, 0.2 * v, 1200); break;
      case 'oink': this.tone(520, 0.08, 'square', 0.1 * v, 340); this.tone(480, 0.1, 'square', 0.08 * v, 300, 0.09); break;
      case 'yelp': this.tone(900, 0.22, 'triangle', 0.12 * v, 260); break;
      case 'crumble': this.noise(0.5, 0.4 * v, 400, 'lowpass'); this.tone(90, 0.4, 'sawtooth', 0.08 * v, 40); break;
      case 'build': [523, 659, 784].forEach((f, i) => this.tone(f, 0.14, 'square', 0.07, null, i * 0.07)); break;
      case 'coin': this.tone(660, 0.06, 'square', 0.06 * v, 990); break;
      case 'click': this.tone(880, 0.03, 'square', 0.04); break;
      case 'bad': this.tone(220, 0.15, 'square', 0.07, 160); break;
      case 'alphaentry': this.tone(55, 0.9, 'sine', 0.34, 28); this.tone(72, 1.5, 'sawtooth', 0.16, 36); this.tone(108, 1.2, 'square', 0.08, 54, 0.06); this.tone(233, 0.9, 'sawtooth', 0.06, 165, 0.3); this.tone(220, 0.9, 'sawtooth', 0.06, 156, 0.3); this.noise(0.9, 0.22, 500, 'lowpass'); break;   // v1.54: rugido grave do Alfa (momento clipavel)
      case 'bird': this.render(0.12 * v, 0, null, this.birdTrill()); break;   // trinado de pulsos descendentes (medido de video de referencia)
      case 'frog': { const n = 2 + Math.floor(Math.random() * 2), r = 0.92 + Math.random() * 0.2; for (let i = 0; i < n; i++) this.render(0.28 * v, i * 0.53 / r, r, this.frogCroak()); break; }   // 2-3 coaxos de ~0,12 s a cada 0,53 s
      case 'splash': this.splash(v); break;
      case 'step': this.noise(0.05, 0.14 * v, 420, 'lowpass'); this.tone(95, 0.05, 'sine', 0.08 * v, 60); break;                // passo do porquinho
      case 'bolthit': this.play('hit', wx, wy); break;
      case 'pighurt': this.play('oink', wx, wy); break;        // sem o arquivo: sons sinteticos de antes
      case 'structhit': this.play('bite', wx, wy); break;
      case 'wavewin': this.play('win', wx, wy); break;     // sem o arquivo: sons sinteticos de antes
      case 'wavelose': this.play('lose', wx, wy); break;
      case 'wolfhurt': this.play('yelp', wx, wy); break;   // sem o arquivo: usa o golpe sintetico de antes
      case 'bell': [880, 1320, 1760].forEach((f, i) => this.tone(f, 1.1 - i * 0.25, 'sine', 0.12 / (i + 1))); break;
      case 'howl': {
        const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(300, t); o.frequency.linearRampToValueAtTime(560, t + 0.5); o.frequency.linearRampToValueAtTime(430, t + 1.6);
        lfo.frequency.value = 6; lg.gain.value = 12; lfo.connect(lg); lg.connect(o.frequency);
        g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(0.16, t + 0.3); g.gain.exponentialRampToValueAtTime(0.001, t + 1.8);
        o.connect(g); g.connect(this.out); o.start(t); lfo.start(t); o.stop(t + 1.9); lfo.stop(t + 1.9); break;
      }
      case 'win': [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.3, 'square', 0.07, null, i * 0.15)); break;
      case 'lose': [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.35, 'square', 0.07, null, i * 0.2)); break;
    }
  },
};

/* ============================ 5. MUNDO + PATHFINDING =========================== */
const World = {
  tiles: null, bgrid: null, ngrid: null, noBuild: null, ground: null, entrances: null,
  idx: (x, y) => y * MAP_W + x,
  inb: (x, y) => x >= 0 && y >= 0 && x < MAP_W && y < MAP_H,
  gen(seed) {
    const N = MAP_W * MAP_H, R = mulberry32(seed);
    this.tiles = new Uint8Array(N); this.bgrid = new Int32Array(N); this.ngrid = new Int32Array(N); this.noBuild = new Uint8Array(N);
    const T = this.tiles;

    const brush = (x, y) => { for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const xx = x + i, yy = y + j; if (this.inb(xx, yy) && T[this.idx(xx, yy)] === T_GRASS) T[this.idx(xx, yy)] = T_PATH; } };
    const road = pts => { for (let k = 0; k < pts.length - 1; k++) { const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let s = 0; s <= n; s++) brush(Math.round(x0 + (x1 - x0) * s / n), Math.round(y0 + (y1 - y0) * s / n)); } };
    const W = [], E = [], Nn = [], S = [], ph = [R() * 6.28, R() * 6.28, R() * 6.28, R() * 6.28];
    // trilhas de terra que atravessam a floresta até a clareira (por onde os lobos chegam); a curva muda a cada partida
    for (let x = 0; x <= 23; x++) W.push([x, 21 + Math.round(Math.sin(x * 0.22 + ph[0]) * 2.2 * Math.min(1, (23 - x) / 8))]);
    for (let x = 41; x < MAP_W; x++) E.push([x, 21 + Math.round(Math.sin(x * 0.19 + ph[1]) * 2.2 * Math.min(1, (x - 41) / 8))]);
    for (let y = 0; y <= 13; y++) Nn.push([31 + Math.round(Math.sin(y * 0.26 + ph[2]) * 2 * Math.min(1, (13 - y) / 7)), y]);
    for (let y = MAP_H - 1; y >= 31; y--) S.push([31 + Math.round(Math.sin(y * 0.24 + ph[3]) * 2 * Math.min(1, (y - 31) / 7)), y]);
    // lagos: forma e posição sorteadas a cada partida (desenho em autotile no renderGround)
    this.ponds = placePonds(R, [...W, ...E, ...Nn, ...S]);
    for (const p of this.ponds) p.rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') { const x = p.tx + i, y = p.ty + j; if (this.inb(x, y)) T[this.idx(x, y)] = T_WATER; } });
    road(W); road(E); road(Nn); road(S);
    this.entrances = { W: { x: 0, y: W[0][1] }, E: { x: MAP_W - 1, y: E[E.length - 1][1] }, N: { x: Nn[0][0], y: 0 }, S: { x: S[0][0], y: MAP_H - 1 } };
    for (const e of Object.values(this.entrances)) for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) if (this.inb(e.x + i, e.y + j)) this.noBuild[this.idx(e.x + i, e.y + j)] = 1;
    this.rng = R;
  },
  nearType(x, y, r, type) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const xx = x + i, yy = y + j; if (this.inb(xx, yy) && this.tiles[this.idx(xx, yy)] === type) return true; } return false; },
  // Coloca árvores e pedras (depois das construções iniciais)
  populate() {
    const R = this.rng, so = Math.floor(R() * 1000);
    const ok = (x, y) => this.inb(x, y) && x > 0 && y > 0 && x < MAP_W - 1 && y < MAP_H - 1 && this.tiles[this.idx(x, y)] === T_GRASS && !this.bgrid[this.idx(x, y)] && !this.ngrid[this.idx(x, y)]
      && !this.nearType(x, y, 1, T_PATH) && !this.nearType(x, y, 1, T_WATER) && !this.noBuild[this.idx(x, y)] && !nearPond(x, y);
    // árvores na frente (embaixo) do lago cobririam a água: deixa a área da arte + 2 linhas abaixo livres
    function nearPond(x, y) { return World.ponds.some(p => { const x0 = p.tx - 1, y0 = p.ty - 2, x1 = p.tx + p.rows[0].length, y1 = p.ty + p.rows.length + 2; return x >= x0 && x <= x1 && y >= y0 && y <= y1; }); }
    // clareira elíptica no centro; fora dela, floresta fechada
    const rr = (x, y) => Math.sqrt(((x + 0.5 - 32) / 1.25) ** 2 + (y + 0.5 - 22) ** 2);
    const camp = (x, y) => x >= CAMP.tx - 5 && x < CAMP.tx + CAMP.w + 2 && y >= CAMP.ty - 2 && y < CAMP.ty + CAMP.h + 2;   // fogueira + armazém inicial
    // margem do lago: pedra pode encostar na água (a pedra é baixa, não cobre o lago como as árvores)
    const shore = (x, y) => this.inb(x, y) && x > 0 && y > 0 && x < MAP_W - 1 && y < MAP_H - 1 && this.tiles[this.idx(x, y)] === T_GRASS && !this.bgrid[this.idx(x, y)] && !this.ngrid[this.idx(x, y)]
      && !this.nearType(x, y, 1, T_PATH) && !this.noBuild[this.idx(x, y)];
    const rock = (x, y, lake) => {
      if (!(lake ? shore(x, y) : ok(x, y)) || rr(x, y) <= 6.5 || camp(x, y)) return false;
      const n = addNode('rock', x, y); n.variant = Math.floor(R() * 3); n.max = n.amount = 16 + Math.floor(R() * 9); n.flip = R() < 0.5; return true;
    };
    // pedras: grupos de 3 a 6 em lugares sorteados (os 8 primeiros na borda da clareira) + algumas soltas (v0.44: o dobro da v0.42)
    const nc = 16 + Math.floor(R() * 3);
    for (let c = 0; c < nc; c++) {
      const a = R() * Math.PI * 2, d = 8 + R() * (c < 8 ? 4 : 13), cx = Math.round(32 + Math.cos(a) * d * 1.25), cy = Math.round(22 + Math.sin(a) * d), k = 3 + Math.floor(R() * 4);
      for (let i = 0, put = 0; i < 14 && put < k; i++) if (rock(cx + Math.round(R() * 4 - 2), cy + Math.round(R() * 4 - 2))) put++;
    }
    for (let i = 0; i < 20; i++) rock(1 + Math.floor(R() * (MAP_W - 2)), 1 + Math.floor(R() * (MAP_H - 2)));
    // v0.52: grupos nas bordas do mapa (faixa de 4 casas junto à borda)
    for (let c = 0; c < 22; c++) {
      const side = c % 4, t = R(), d = 1 + Math.floor(R() * 3);
      const cx = side === 0 ? d : side === 1 ? MAP_W - 1 - d : 2 + Math.round(t * (MAP_W - 5)), cy = side === 2 ? d : side === 3 ? MAP_H - 1 - d : 2 + Math.round(t * (MAP_H - 5)), k = 3 + Math.floor(R() * 3);
      for (let i = 0, put = 0; i < 14 && put < k; i++) if (rock(cx + Math.round(R() * 4 - 2), cy + Math.round(R() * 4 - 2))) put++;
    }
    // v0.52: pedras na margem de cada lago (casas de grama que encostam na água)
    for (const p of this.ponds) {
      const rim = [];
      for (let j = -2; j <= p.rows.length + 1; j++) for (let i = -2; i <= p.rows[0].length + 1; i++) { const x = p.tx + i, y = p.ty + j; if (this.inb(x, y) && this.tiles[this.idx(x, y)] === T_GRASS && this.nearType(x, y, 1, T_WATER)) rim.push([x, y]); }
      const want = Math.min(rim.length, 8 + Math.floor(R() * 5));
      for (let i = 0, put = 0; i < 60 && put < want && rim.length; i++) { const [x, y] = rim.splice(Math.floor(R() * rim.length), 1)[0]; if (rock(x, y, true)) put++; }
    }
    // árvores: manchas de carvalho, pinheiro e outono (ruído) + mistura aleatória, quantidade e lado sorteados
    for (let y = 1; y < MAP_H - 1; y++) for (let x = 1; x < MAP_W - 1; x++) {
      if (!ok(x, y) || camp(x, y)) continue;
      const r = rr(x, y), f = vnoise(x * 0.17 + so, y * 0.17, 7);
      const p = r < 7 ? 0.015 : r < 9.5 ? 0.12 : r < 11 ? 0.45 : (f > 0.45 ? 0.9 : 0.7);
      if (R() >= p) continue;
      const sp = vnoise(x * 0.12 + so, y * 0.12, 11); let v = sp < 0.4 ? 0 : sp > 0.6 ? 1 : (R() < 0.5 ? 0 : 1);
      if (vnoise(x * 0.08 + so, y * 0.08, 13) > 0.66) v = 2;
      if (vnoise(x * 0.11 + so, y * 0.11, 17) > 0.7) v = 3;   // manchas de cerejeira
      if (R() < 0.1) v = Math.floor(R() * 4);
      const n = addNode('tree', x, y); n.variant = v; n.max = n.amount = 8 + Math.floor(R() * 5); n.flip = R() < 0.5;
    }
    // v0.62: faixa de 2 casas fechada em toda a borda do mapa (antes a borda ficava livre e os porquinhos davam a volta
    // no mapa por ela). Só as trilhas dos lobos (e 1 casa de cada lado) ficam abertas; perto de lago vira pedra.
    for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
      if (Math.min(x, y, MAP_W - 1 - x, MAP_H - 1 - y) > 1) continue;
      const k = this.idx(x, y);
      if (this.tiles[k] !== T_GRASS || this.ngrid[k] || this.bgrid[k] || this.noBuild[k] || this.nearType(x, y, 1, T_PATH)) continue;
      if (nearPond(x, y)) { const n = addNode('rock', x, y); n.variant = Math.floor(R() * 3); n.max = n.amount = 16 + Math.floor(R() * 9); n.flip = R() < 0.5; continue; }
      const sp = vnoise(x * 0.12 + so, y * 0.12, 11), n = addNode('tree', x, y); n.variant = sp < 0.4 ? 0 : sp > 0.6 ? 1 : (R() < 0.5 ? 0 : 1); n.max = n.amount = 8 + Math.floor(R() * 5); n.flip = R() < 0.5;
    }
  },
  renderGround() {
    const AW = MAP_W * 16, AH = MAP_H * 16, cv = document.createElement('canvas'); cv.width = AW; cv.height = AH;
    const g = cv.getContext('2d'), img = g.createImageData(AW, AH), D = img.data;
    // Chão no estilo das artes do agent-sprite-forge (assets/ground: cores tiradas das amostras geradas):
    // manchas grandes e chapadas de 3 tons com borda ondulada, terra com borda arredondada e decorações em PNG.
    const GR = ['#4e8f35', '#569838', '#66ab40', '#7ebd49'].map(hexRGB);          // sombra da mata, escuro, base, claro
    const PA = ['#b07a46', '#bc8450', '#c58c55', '#d59d61'].map(hexRGB);          // trilha: borda, escuro, base, claro
    const PL = ['#bc8450', '#c58c55', '#d59d61', '#e0ad70'].map(hexRGB);          // praça (terra batida mais clara)
    const PEB = hexRGB('#9a8f84'), PEBD = hexRGB('#7d7168');
    const WA = hexRGB('#3f8fd0'), WL = hexRGB('#8cc8f0'), SAND = hexRGB('#d8c68f');
    // com o autotile da água pronto, o chão embaixo do lago é grama (os ladrilhos de água cobrem por cima); sem ele, água procedural antiga
    const pondArt = imgReady('water');
    const tileAt = (x, y) => { x = clamp(x, 0, MAP_W - 1); y = clamp(y, 0, MAP_H - 1); const t = this.tiles[y * MAP_W + x]; return pondArt && t === T_WATER ? T_GRASS : t; };
    const isDirt = t => t === T_PATH || t === T_PLAZA;
    // campo de terra: interpolação bilinear entre os centros dos ladrilhos + ruído = bordas arredondadas e onduladas
    const dirtField = (px, py) => {
      const fx = px / 16 - 0.5, fy = py / 16 - 0.5, x0 = Math.floor(fx), y0 = Math.floor(fy), ax = fx - x0, ay = fy - y0;
      const a = isDirt(tileAt(x0, y0)) ? 1 : 0, b = isDirt(tileAt(x0 + 1, y0)) ? 1 : 0, c = isDirt(tileAt(x0, y0 + 1)) ? 1 : 0, d = isDirt(tileAt(x0 + 1, y0 + 1)) ? 1 : 0;
      return (a * (1 - ax) + b * ax) * (1 - ay) + (c * (1 - ax) + d * ax) * ay + (vnoise(px / 5, py / 5, 4) - 0.5) * 0.3;
    };
    this.dirtField = dirtField;
    for (let py = 0; py < AH; py++) for (let px = 0; px < AW; px++) {
      const tx = px >> 4, ty = py >> 4, t = tileAt(tx, ty), h = hash2(px, py, 1);
      let c;
      const edgeNb = () => { const lx = px & 15, ly = py & 15; let near = null; if (lx < 2) near = tileAt(tx - 1, ty); else if (lx > 13) near = tileAt(tx + 1, ty); if (near === null || near === t) { if (ly < 2) near = tileAt(tx, ty - 1); else if (ly > 13) near = tileAt(tx, ty + 1); } return near; };
      const f = t === T_WATER ? 0 : dirtField(px, py);
      if (t === T_WATER) { const nb = edgeNb(); c = (nb !== null && nb !== T_WATER) ? SAND : (h < 0.012 ? WL : WA); }
      else if (f > 0.5) {
        // praça ou trilha: o tipo do ladrilho (ou do vizinho de terra, na borda arredondada que entra na grama)
        let tt = t; if (!isDirt(tt)) { const lx = (px & 15) < 8 ? -1 : 1, ly = (py & 15) < 8 ? -1 : 1; tt = [tileAt(tx + lx, ty), tileAt(tx, ty + ly), tileAt(tx + lx, ty + ly)].find(isDirt) || T_PATH; }
        const pal = tt === T_PATH ? PA : PL, n = vnoise(px / 22, py / 22, 3) * 0.7 + vnoise(px / 6, py / 6, 5) * 0.3;
        c = n < 0.37 ? pal[1] : n > 0.63 ? pal[3] : pal[2];
        if (f < 0.6) c = pal[0];                                   // contorno escuro da terra sob a borda da grama
        else { const hl = hash2(px - 1, py, 1), hu = hash2(px, py - 1, 1), hul = hash2(px - 1, py - 1, 1);   // pedrinhas 2x1 com sombra
          if (h > 0.997 || hl > 0.997) c = PEB; else if (hu > 0.997 || hul > 0.997) c = PEBD; }
      } else {
        const edge = Math.min(tx, ty, MAP_W - 1 - tx, MAP_H - 1 - ty);
        const n = vnoise(px / 40, py / 40, 1) * 0.8 + vnoise(px / 10, py / 10, 2) * 0.2 -(edge < 5 ? (5 - edge) * 0.06 : 0);
        c = n < 0.25 ? GR[0] : n < 0.4 ? GR[1] : n > 0.62 ? GR[3] : GR[2];
        if (f > 0.42) c = GR[1];                                   // grama mais escura encostando na terra
      }
      const i = (py * AW + px) * 4; D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    // flores e mato (assets/ground/deco.png: 10 quadros de 18x25, base embaixo no centro):
    // 0-4 flores (branca, amarela, rosa, azul, papoula), 5-8 tufos de capim e mato, 9 pedrinhas com capim
    // (pixel art miúda feita à mão, 5-7 px, no tamanho das flores antigas: tools/tiny_deco.py)
    const R = mulberry32(77), deco = imgReady('deco') ? PROP_IMG.deco : null;
    const grassAt = (px, py) => { const t = tileAt(px >> 4, py >> 4); return t === T_GRASS && dirtField(px, py) < 0.3 && !(this.tiles[(py >> 4) * MAP_W + (px >> 4)] === T_WATER); };
    this.flowers = [];
    if (deco) {
      for (let k = 0; k < 1500; k++) {
        const px = Math.floor(R() * AW), py = Math.floor(R() * AH), r = R();
        if (!grassAt(px, py)) continue;
        // flores em canteiros (onde o ruído é alto), mato espalhado em todo lugar
        const meadow = vnoise(px / 70, py / 70, 9);
        let f;
        if (meadow > 0.58 && r < 0.75) f = Math.floor(vnoise(px / 30, py / 30, 11) * 4.99);   // mesma cor perto uma da outra
        else if (r < 0.06) f = 4; else if (r < 0.1) f = 9; else f = 5 + Math.floor(R() * 4);
        if (f <= 4 && meadow <= 0.58 && R() < 0.5) continue;
        if (f <= 4) this.flowers.push([px, py]);
        g.drawImage(deco, f * 18, 0, 18, 25, px - 9, py - 24, 18, 25);
      }
    } else {
      for (let k = 0; k < 1400; k++) {
        const px = Math.floor(R() * AW), py = Math.floor(R() * AH); if (this.tiles[(py >> 4) * MAP_W + (px >> 4)] !== T_GRASS) continue;
        if (R() < 0.55) { g.fillStyle = '#3f7f33'; g.fillRect(px, py, 1, 2); g.fillRect(px + 2, py, 1, 2); g.fillRect(px + 1, py + 1, 1, 2); }
        else { g.fillStyle = ['#ffffff', '#ffe066', '#ff8fb1', '#9fc8ff'][Math.floor(R() * 4)]; g.fillRect(px, py, 1, 1); g.fillRect(px + 1, py + 1, 1, 1); g.fillRect(px - 1, py + 1, 1, 1); g.fillRect(px, py + 2, 1, 1); g.fillStyle = '#f7c948'; g.fillRect(px, py + 1, 1, 1); }
      }
    }
    if (pondArt) {
      const wat = (x, y) => this.inb(x, y) && this.tiles[y * MAP_W + x] === T_WATER;
      const corner = (x, y) => wat(x - 1, y - 1) && wat(x, y - 1) && wat(x - 1, y) && wat(x, y) ? 0 : 1;   // 0 = água, 1 = grama
      for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
        if (!wat(x, y)) continue;
        const k = 8 * corner(x, y) + 4 * corner(x + 1, y) + 2 * corner(x, y + 1) + corner(x + 1, y + 1);
        if (k === 15) continue;
        g.drawImage(PROP_IMG.water, k * 16, Math.floor(hash2(x, y, 7) * 4) * 16, 16, 16, x * 16, y * 16, 16, 16);
      }
    }
    // v1.33: plantas de margem 8x8 (assets/ground/shore.png, tools/arte/margem_forge.py): 0 taboa 1 junco 2 iris 3 samambaia 4 vitoria-regia 5 mato florido.
    // Na grama colada na agua (8 vizinhos) saem 0-2 por ladrilho; vitoria-regia so na agua rasa (agua com grama ao lado). Iris e mato florido tambem atraem borboletas/abelhas.
    if (imgReady('shore')) {
      const wt = (x, y) => this.inb(x, y) && this.tiles[y * MAP_W + x] === T_WATER, SR = mulberry32(131);
      for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
        if (wt(x, y)) {
          if ((!wt(x - 1, y) || !wt(x + 1, y) || !wt(x, y - 1) || !wt(x, y + 1)) && SR() < 0.14) g.drawImage(PROP_IMG.shore, 32, 0, 8, 8, x * 16 + Math.floor(SR() * 8), y * 16 + 8 + Math.floor(SR() * 8), 8, 8);
          continue;
        }
        if (this.tiles[y * MAP_W + x] !== T_GRASS) continue;
        let near = false; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (wt(x + i, y + j)) near = true;
        if (!near) continue;
        for (let k = 0; k < 2; k++) {
          if (SR() > 0.6) continue;
          const f = [0, 0, 1, 1, 2, 3, 5][Math.floor(SR() * 7)], px = x * 16 + 4 + Math.floor(SR() * 8), py = y * 16 + 8 + Math.floor(SR() * 8);
          g.drawImage(PROP_IMG.shore, f * 8, 0, 8, 8, px - 4, py - 8, 8, 8); if (f === 2 || f === 5) this.flowers.push([px, py]);
        }
      }
    }
    this.ground = cv;
  },
};
function buildingAt(x, y) { if (!World.inb(x, y)) return null; const id = World.bgrid[y * MAP_W + x]; return id ? G.bmap.get(id) || null : null; }
function nodeAt(x, y) { if (!World.inb(x, y)) return null; const n = World.ngrid[y * MAP_W + x]; return n ? G.nodes[n - 1] : null; }
function pigCost(x, y) {
  const i = y * MAP_W + x; if (World.tiles[i] === T_WATER) return Infinity;
  const n = World.ngrid[i]; if (n && G.nodes[n - 1].amount > 0) return Infinity;
  // construções (prontas ou em obra) são sólidas; só o portão deixa os porquinhos passarem
  const id = World.bgrid[i]; if (id) { const b = G.bmap.get(id); if (b && b.bt.blocks && !b.ruined && !b.removed && b.type !== 'gate') return Infinity; }
  const c = G.camp; if (c && x >= c.tx && x < c.tx + c.w && y >= c.ty && y < c.ty + c.h) return Infinity;   // fogueira
  if (id) { const b = G.bmap.get(id); if (b && b.type === 'road' && b.complete) return 1 / ROAD_SPEED[b.lv || 0]; }   // caminho: mais barato (mais rápido)
  return 1;
}
function wolfCost(x, y) {
  const i = y * MAP_W + x; if (World.tiles[i] === T_WATER) return Infinity;
  const n = World.ngrid[i]; if (n && G.nodes[n - 1].amount > 0) return Infinity;
  const id = World.bgrid[i];
  if (id) { const b = G.bmap.get(id); if (b && b.blocksNow()) { if (!b.bt.attackable) return Infinity; return b.type === 'fence' || b.type === 'gate' ? 7 : (b.type === 'tower' ? 12 : 20); } }
  return 1;
}
// A* em grid com 8 direções (sem cortar cantos), arrays reaproveitados.
const PF = (() => {
  const N = MAP_W * MAP_H, g = new Float32Array(N), f = new Float32Array(N), came = new Int32Array(N), seen = new Uint32Array(N), closed = new Uint32Array(N);
  const DIRS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  let stamp = 0; const heap = [];
  function push(i) { heap.push(i); let k = heap.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (f[heap[p]] <= f[i]) break; heap[k] = heap[p]; k = p; } heap[k] = i; }
  function pop() { const top = heap[0], last = heap.pop(), n = heap.length; if (n > 0) { let k = 0; for (;;) { const l = 2 * k + 1; if (l >= n) break; let c = l; if (l + 1 < n && f[heap[l + 1]] < f[heap[l]]) c = l + 1; if (f[heap[c]] >= f[last]) break; heap[k] = heap[c]; k = c; } heap[k] = last; } return top; }
  function find(sx, sy, isGoal, heur, cost, maxExpand = 5000) {
    sx = clamp(sx, 0, MAP_W - 1); sy = clamp(sy, 0, MAP_H - 1);
    if (isGoal(sx, sy)) return [];
    stamp++; heap.length = 0;
    const s = sy * MAP_W + sx; seen[s] = stamp; g[s] = 0; f[s] = heur(sx, sy); came[s] = -1; push(s);
    let exp = 0;
    while (heap.length) {
      const i = pop(); if (closed[i] === stamp) continue; closed[i] = stamp;
      const x = i % MAP_W, y = (i / MAP_W) | 0;
      if (isGoal(x, y)) { const out = []; let k = i; while (k !== s) { out.push([k % MAP_W, (k / MAP_W) | 0]); k = came[k]; } return out.reverse(); }
      if (++exp > maxExpand) break;
      for (const [dx, dy, dc] of DIRS) {
        const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= MAP_W || ny >= MAP_H) continue;
        const c = cost(nx, ny); if (c === Infinity) continue;
        if (dx && dy && (cost(x + dx, y) > 1 || cost(x, y + dy) > 1)) continue;
        const ni = ny * MAP_W + nx; if (closed[ni] === stamp) continue;
        const ng = g[i] + dc * c;
        if (seen[ni] !== stamp || ng < g[ni]) { seen[ni] = stamp; g[ni] = ng; came[ni] = i; f[ni] = ng + heur(nx, ny); push(ni); }
      }
    }
    return null;
  }
  return { find };
})();
function makeGoal(goal, cost) {
  if (goal.rect) {
    const r = goal.rect;
    if (goal.inside) return { isGoal: (x, y) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h && cost(x, y) !== Infinity, heur: (x, y) => octRect(x, y, r) };
    return { isGoal: (x, y) => chebRect(x, y, r) === 1 && cost(x, y) !== Infinity, heur: (x, y) => Math.max(0, octRect(x, y, r) - 1) };
  }
  return { isGoal: (x, y) => x === goal.tx && y === goal.ty, heur: (x, y) => oct(x, y, goal.tx, goal.ty) };
}
function nearestFree(tx, ty, cost = pigCost) {
  for (let r = 0; r < 8; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
    const x = tx + i, y = ty + j; if (World.inb(x, y) && cost(x, y) <= 1) return { x, y };
  }
  return { x: tx, y: ty };
}

/* ================================== 6. ENTIDADES =============================== */
let NEXT_ID = 1;
class Building {
  constructor(type, tx, ty, o = {}) {
    this.id = NEXT_ID++; this.kind = 'building'; this.type = type; this.bt = BTYPES[type]; this.tx = tx; this.ty = ty; this.w = this.bt.w; this.h = this.bt.h;
    this.style = o.style || null;
    if (type === 'farm') this.crop = o.crop === 'straw' ? 'straw' : 'food';   // horta de comida (cenoura) ou de palha (trigo)
    if (type === 'house' && HOUSE_FP[this.style]) [this.w, this.h] = HOUSE_FP[this.style];
    this.name = type === 'house' ? HOUSE_STYLES[this.style].name : this.crop === 'straw' ? BTYPES.strawfarm.name : this.bt.name;
    this.maxHp = type === 'house' ? HOUSE_STYLES[this.style].hp : this.bt.hp;
    this.cost = type === 'house' ? HOUSE_STYLES[this.style].cost : this.bt.cost;
    this.complete = !!o.complete; this.hp = this.complete ? this.maxHp : 1; this.progress = 0; this.work = type === 'house' ? HOUSE_STYLES[this.style].work : this.bt.work;
    this.removed = false; this.ruined = false; this.reservedBy = null; this.urgent = false; this.shake = 0;
    // torre: postos (TowerSlot) = nível + 1; cada posto tem a sua arma e o seu defensor (ver `posts`)
    this._posts = null;
    this.occupants = []; this.owner = null;
    this.lv = 0; this.tier = 0; this.upg = null;   // lv: 0 palha/gravetos, 1 madeira, 2 pedra (tier = 1 quando é de pedra); upg = melhoria em andamento
    this.stage = 'empty'; this.growth = 0; this.dry = false; this.dryT = 0;   // horta
    this.smokeT = Math.random();
  }
  get rect() { return { x: this.tx, y: this.ty, w: this.w, h: this.h }; }
  get cx() { return (this.tx + this.w / 2) * TILE; }
  get cy() { return (this.ty + this.h / 2) * TILE; }
  get bottom() { return (this.ty + this.h) * TILE; }
  get door() { return { x: this.tx + (this.doorDx ?? 1), y: this.ty + this.h }; }   // a porta fica no mesmo quadro quando a casa cresce para a esquerda
  get dmgLvl() { const f = this.hp / this.maxHp; return f > 0.66 ? 0 : f > 0.33 ? 1 : 2; }
  // postos da torre: gravetos 1, madeira 2, pedra 3 (criados quando a torre melhora)
  // v1.33: uma torre = 1 posto = 1 porquinho + 1 arma (antes madeira 2 e pedra 3)
  get posts() { if (this.type !== 'tower') return []; const n = 1; if (!this._posts) this._posts = []; while (this._posts.length < n) this._posts.push(new TowerSlot(this, this._posts.length)); return this._posts; }
  get armedPosts() { return this.posts.filter(s => s.crossbow); }
  get crossbow() { return this.posts.some(s => s.crossbow); }                  // torre com pelo menos uma arma
  get mainPost() { return this.posts.find(s => s.crossbow) || this.posts[0] || null; }
  get weapon() { const s = this.mainPost; return s ? s.weapon : null; }
  get wlv() { const s = this.mainPost; return s ? s.wlv : 0; }
  get operator() { const s = this.posts.find(o => o.operator); return s ? s.operator : null; }
  blocksNow() { return this.bt.blocks && this.complete && !this.ruined && !this.removed; }
  distFrom(x, y) { return rectDist(x, y, this.tx * TILE, this.ty * TILE, this.w * TILE, this.h * TILE); }
  damage(a) {
    if (!this.complete || this.ruined || this.removed || !this.bt.attackable) return;
    this.hp -= a; this.shake = 0.18; floatText(this.cx + rnd(-10, 10), this.ty * TILE - 6, '-' + Math.round(a), '#ffb0a0', 10);
    { const t = G.time || 0; if (t - (this.hsT === undefined ? -9 : this.hsT) >= 0.3) { this.hsT = t; SFX.play('structhit', this.cx, this.bottom - 10, { m: this.material() }); } }   // v1.39: som por material (palha/gravetos, madeira, pedra/tijolo)
    for (let i = 0; i < 3; i++) spark(this.cx + rnd(-this.w * 12, this.w * 12), this.bottom - rnd(4, 30), '#a06a35');
    if (this.hp <= 0) destroyBuilding(this);
  }
  material() { return this.type === 'house' ? { straw: 'palha', wood: 'madeira', brick: 'pedra' }[this.style] || 'madeira' : ['palha', 'madeira', 'pedra'][Math.min(2, this.lv || 0)]; }
  update(dt) {
    this.shake = Math.max(0, this.shake - dt);
    if (this.type === 'tower') this.updateTower(dt);
    else if (this.type === 'farm' && this.complete) {
      // tempo em minutos do relógio do jogo (Clock.dmin); a terra só seca de dia
      const dm = Clock.dmin || 0, day = Clock.phase === 'day';
      if (this.stage === 'growing') {
        if (!this.dry) { this.growth += dm / (FARM_GROW_DAYS * 1440); if (day) { this.dryT -= dm; if (this.dryT <= 0) this.dry = true; } }
        if (this.growth >= 1) { this.stage = 'ripe'; this.dry = false; this.dryT = rnd(600, 900); }
      } else if (this.stage === 'ripe' && !this.dry) { if (day) { this.dryT -= dm; if (this.dryT <= 0) this.dry = true; } }   // só visual: madura esquecida seca
      else if (this.stage === 'empty' && this.everPlanted) this.dry = true;                                       // depois da colheita a terra fica seca
    } else if (this.type === 'house' && this.complete && !this.ruined && this.style === 'brick') {
      this.smokeT -= dt; if (this.smokeT <= 0) { this.smokeT = 0.5; const p = housePngXY(this) || houseArtXY(this, 35, 2); G.particles.push({ x: p.x + rnd(-2, 2), y: p.y, vx: rnd(-4, 6), vy: -18, life: 2.2, max: 2.2, c: '#d9d9e0', s: 4, g: -2, smoke: true }); }
    }
  }
  updateTower(dt) { for (const s of this.posts) s.update(dt); }
}
// Posto de defesa numa torre: 1 arma (besta/catapulta) + 1 porquinho. Fica lado a lado na plataforma.
const POST_DX = [[0], [-13, 13], [-21, 0, 21]];
class TowerSlot {
  constructor(t, i) { this.t = t; this.i = i; this.id = NEXT_ID++; this.kind = 'slot'; this.crossbow = false; this.weapon = null; this.wlv = 0; this.operator = null; this.cool = 0; this.target = null; this.aim = 0; this.firing = 0; this.reservedBy = null; }
  get dx() { const n = this.t.posts.length; return (POST_DX[n - 1] || [0])[this.i] || 0; }
  get cx() { return this.t.cx + this.dx; } get cy() { return this.t.cy; } get bottom() { return this.t.bottom; } get rect() { return this.t.rect; }
  get tx() { return this.t.tx; } get ty() { return this.t.ty; } get w() { return this.t.w; } get h() { return this.t.h; } get lv() { return this.t.lv; }
  get complete() { return this.t.complete; } get removed() { return this.t.removed; } get ruined() { return this.t.ruined; } get name() { return this.t.name; }
  distFrom(x, y) { return this.t.distFrom(x, y); }
  update(dt) {
    this.cool -= dt; this.firing = Math.max(0, this.firing - dt);
    const op = this.operator;
    if (!this.complete || !this.crossbow || !op || op.slot !== this) { this.target = null; return; }
    const range = towerRange(this.t), inR = w => !w.dead && !w.flee && dist(this.cx, this.cy, w.x, w.y) <= range && wolfSeen(w);
    if (this.target && !inR(this.target)) this.target = null;
    if (!this.target) { let bd = Infinity; for (const w of G.wolves) { if (!inR(w)) continue; const d = dist(this.cx, this.cy, w.x, w.y); if (d < bd) { bd = d; this.target = w; } } }
    if (!this.target) return;
    const cata = this.weapon === 'cata', lv = Math.max(1, this.wlv || 1);
    if (cata && this.cool <= 0) {                     // catapulta: mira onde há mais lobos juntos
      const r = CATA.radius[lv - 1]; let bn = -1;
      for (const w of G.wolves) { if (!inR(w)) continue; let n = 0; for (const o of G.wolves) if (!o.dead && !o.flee && dist(w.x, w.y, o.x, o.y) <= r) n++; if (n > bn) { bn = n; this.target = w; } }
    }
    const ox = this.cx + op.dir * 12, oy = this.bottom - platH(this.t) - 18;
    this.aim = Math.atan2(this.target.y - 12 - oy, this.target.x - ox); op.dir = this.target.x < this.cx ? -1 : 1;
    if (this.cool > 0) return;
    if (cata) {
      this.cool = CATA.rate; this.firing = 0.6;
      G.projectiles.push(new CataStone(this.cx + op.dir * 14, oy + 2, this.target, CATA.dmg * op.tr('combat'), CATA.radius[lv - 1], op));
      SFX.play('throw', ox, oy); return;
    }
    // besta: 1, 2 ou 3 flechas por disparo, cada uma num lobo diferente (se houver)
    this.cool = TOWER.rate; this.firing = 0.3;
    const tg = [this.target, ...G.wolves.filter(w => w !== this.target && inR(w)).sort((a, b) => dist(this.cx, this.cy, a.x, a.y) - dist(this.cx, this.cy, b.x, b.y))];
    for (let i = 0; i < lv; i++) {
      const t = tg[i % tg.length], a = Math.atan2(t.y - 12 - oy, t.x - ox);
      G.projectiles.push(new Bolt(ox + Math.cos(a) * 12, oy + Math.sin(a) * 12 + (i - (lv - 1) / 2) * 5, t, TOWER.dmg * op.tr('combat'), op));
    }
    SFX.play('shoot', ox, oy);
  }
}
// boca da chaminé no PNG novo da casa (null se a imagem não carregou ou a casa não tem chaminé)
function housePngXY(b) {
  const n = 'house_' + b.style, c = HOUSE_PNG[b.style] && HOUSE_PNG[b.style].chimney; if (!c || !imgReady(n)) return null;
  const im = PROP_IMG[n]; return { x: b.cx + (c[0] - Math.floor(im.naturalWidth / 2)) * ART, y: b.bottom + (c[1] - (im.naturalHeight - 2)) * ART };
}
function houseArtXY(b, px, py) { const x0 = b.cx - 25 * ART, y0 = b.bottom - 61 * ART; return { x: x0 + (px + 1) * ART, y: y0 + (py + 1) * ART }; }

class ResNode {
  constructor(kind, tx, ty) {
    this.id = NEXT_ID++; this.kind = kind; this.tx = tx; this.ty = ty; this.w = 1; this.h = 1;
    this.max = NODE_AMOUNT[kind]; this.amount = this.max; this.variant = Math.floor(hash2(tx, ty, 9) * 3);
    this.reservedBy = null; this.shake = 0; this.depletedDay = 0;
  }
  get rect() { return { x: this.tx, y: this.ty, w: 1, h: 1 }; }
  get cx() { return tc(this.tx); }
  get cy() { return tc(this.ty); }
  get name() { return this.kind === 'tree' ? 'Árvore' : 'Rocha'; }
}
function addNode(kind, x, y) { const n = new ResNode(kind, x, y); G.nodes.push(n); World.ngrid[World.idx(x, y)] = G.nodes.length; return n; }
// Monte de recurso no chão (madeira ou pedra) esperando alguém levar ao armazém.
class Pile {
  constructor(type, tx, ty, amount) { this.id = NEXT_ID++; this.kind = 'pile'; this.type = type; this.tx = tx; this.ty = ty; this.w = 1; this.h = 1; this.amount = amount; this.reservedBy = null; this.removed = false; this.seed = Math.floor(Math.random() * 3); }
  get rect() { return { x: this.tx, y: this.ty, w: 1, h: 1 }; }
  get cx() { return tc(this.tx); }
  get cy() { return tc(this.ty); }
  get name() { return this.type === 'wood' ? 'Madeira no chão' : this.type === 'stone' ? 'Pedras no chão' : this.type === 'food' ? 'Cenouras no chão' : 'Palha no chão'; }
}
function pileAt(x, y) { return G.piles.find(p => !p.removed && p.tx === x && p.ty === y) || null; }
function removePile(p) { p.removed = true; p.reservedBy = null; G.piles = G.piles.filter(o => o !== p); }
function fellHits(n) { return Math.max(2, Math.ceil(n.amount * FELL_HITS)); }
// Derruba a árvore / quebra a pedra: o nó some e o recurso vira montes no chão (no lugar dele e ao redor).
function fellNode(n) {
  const type = n.kind === 'tree' ? 'wood' : 'stone'; let left = n.amount; n.amount = 0;
  depleteNode(n);
  const spots = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [-2, 0], [0, 2]], out = [];
  for (const [i, j] of spots) {
    if (left <= 0) break;
    const x = n.tx + i, y = n.ty + j;
    if (!World.inb(x, y) || pigCost(x, y) === Infinity || pileAt(x, y)) continue;
    const a = Math.min(PILE_SIZE, left); left -= a;
    const p = new Pile(type, x, y, a); G.piles.push(p); out.push(p);
  }
  if (left > 0 && out.length) out[0].amount += left;   // sem lugar livre: fica tudo no primeiro monte
  return out;
}
// Colheita: cenouras/palha caem em montes no chão da horta (e em volta, se precisar)
function dropCrop(f, type, amount) {
  let left = amount; const out = [], spots = [];
  for (let j = 0; j < f.h; j++) for (let i = 0; i < f.w; i++) spots.push([f.tx + i, f.ty + j]);
  for (let j = -1; j <= f.h; j++) for (let i = -1; i <= f.w; i++) if (i < 0 || j < 0 || i >= f.w || j >= f.h) spots.push([f.tx + i, f.ty + j]);
  for (const [x, y] of spots) {
    if (left <= 0) break;
    if (!World.inb(x, y) || pigCost(x, y) === Infinity) continue;
    const o = pileAt(x, y);
    if (o) { if (o.type !== type || o.amount >= CROP_PILE) continue; const a = Math.min(CROP_PILE - o.amount, left); o.amount += a; left -= a; continue; }
    const a = Math.min(CROP_PILE, left); left -= a; const p = new Pile(type, x, y, a); G.piles.push(p); out.push(p);
  }
  if (left > 0) { const p = out[0] || new Pile(type, f.tx, f.ty, 0); if (!out.length) { G.piles.push(p); out.push(p); } p.amount += left; }
  return out;
}

// ---------- fogueira: um porquinho acende ao anoitecer e apaga com água ao amanhecer ----------
// Só a fogueira (nível 0); o lampião e o farol ficam sempre acesos. Se ninguém puder ir em 1 h de jogo, ela muda sozinha.
const wantFire = () => { const h = Clock.min / 60; return h >= 17.5 || h < 6.25; };   // apaga 6h15: a linha do amanhecer já passou pelo acampamento
const campLit = () => G.camp.lv > 0 || (G.camp.lit ?? wantFire());
const FIRE_ACT = 2.6, FIRE_HIT = { on: 1.8, off: 0.8 };   // duração da cena e o instante em que o fogo muda (s)
const CampFire = {
  update() {
    const c = G.camp; if (!c) return;
    const want = wantFire(); c.lit ??= want;
    if (c.lv > 0 || c.lit === want) { c.due = null; return; }
    c.due ??= Clock.abs;
    if (Clock.abs - c.due > 60) { c.lit = want; return; }
    if (G.pigs.some(p => !p.dead && p.job && p.job.type === 'fire')) return;
    const livre = G.pigs.filter(p => !p.dead && !p.onTower && !(p.stayT > 0) && p.hp >= p.maxHp * 0.35 && !(p.job && (p.job.type === 'flee' || p.job.type === 'order')));
    const p = livre.sort((a, b) => dist(a.x, a.y, c.cx, c.cy) - dist(b.x, b.y, c.cx, c.cy))[0];
    if (p) p.goFire(want);
  },
};
class Pig {
  constructor(def, tx, ty) {
    this.id = NEXT_ID++; this.kind = 'pig'; this.def = def; this.name = def.name; this.home = null;   // casa vem quando for construída
    this.x = tc(tx); this.y = tc(ty);
    this.maxHp = def.hp; this.hp = def.hp; this.speed = def.speed; this.prio = { ...def.prio };
    this.bon = {}; this.carryCap = CARRY_CAP; this.food = FOOD_PER_PIG; this.cards = [];   // melhorias das cartas (roguelike)
    this.state = 'IDLE'; this.job = null; this.path = []; this.goal = null; this.carry = { type: null, amount: 0 };
    this.inHouse = null; this.onTower = null; this.slot = null; this.dir = 1; this.walkT = 0; this.animT = 0; this.movingT = 0; this.fxT = 0;
    this.thinkT = 0.3 + Math.random() * 0.6; this.hurtT = 0; this.blinkT = 2 + Math.random() * 3; this.dead = false;
    this.unreach = new Map(); this.atkCool = 0; this.attackFx = 0; this.repairDebt = 0; this.exitT = 1;
    this.stats = { gathered: 0, built: 0, repaired: 0, kills: 0 };
  }
  tr(k) { return (this.def.trait[k] || 1) * (this.bon[k] || 1) * homeMult(this); }
  tile() { return { x: Math.floor(this.x / TILE), y: Math.floor(this.y / TILE) }; }
  face(x) { if (Math.abs(x - this.x) > 2) this.dir = x < this.x ? -1 : 1; }
  pathTo(goal) {
    const s = this.tile(), m = makeGoal(goal, pigCost), p = PF.find(s.x, s.y, m.isGoal, m.heur, pigCost);
    if (!p) return false; this.path = p; this.goal = goal; return true;
  }
  // 'arrived' | 'moving' | 'fail'
  moveStep(dt) {
    if (!this.path.length) return 'arrived';
    const [tx, ty] = this.path[0];
    if (pigCost(tx, ty) === Infinity) { if (!this.goal || !this.pathTo(this.goal)) { this.path = []; return 'fail'; } if (!this.path.length) return 'arrived'; }
    const [nx, ny] = this.path[0], wx = tc(nx), wy = tc(ny), dx = wx - this.x, dy = wy - this.y, d = Math.hypot(dx, dy);
    const rd = roadAt(Math.floor(this.x / TILE), Math.floor(this.y / TILE));
    const sp = this.speed * (this.bon.speed || 1) * homeMult(this) * dt * (this.hp < this.maxHp * 0.35 ? 0.7 : 1) * (this.carry.amount && !this.cart ? 0.9 : 1) * (rd ? ROAD_SPEED[rd.lv || 0] : 1) * (this.cart ? CART.speed : 1);
    if (Math.abs(dx) > 0.5) this.dir = dx > 0 ? 1 : -1;
    if (d > 0.5) this.back = dy < -Math.abs(dx) * 0.6;        // indo para cima → de costas
    if (d > 0.5) this.view = Math.abs(dy) > Math.abs(dx) ? (dy < 0 ? 'up' : 'down') : 'side';
    this.movingT = 0.08; this.walkT += dt;
    this.dustT = (this.dustT || 0) - dt;
    if (this.dustT <= 0 && d > 0.5) { this.dustT = 0.13; const ux = dx / d, uy = dy / d; puff(this.x - ux * 9 + rnd(-3, 3), this.y + 9 - uy * 4, rnd(5, 7), rnd(0.35, 0.55), -ux * 14, -8); const pf = G.particles[G.particles.length - 1]; if (pf) pf.ground = 1; }
    if (d <= sp) { this.x = wx; this.y = wy; this.path.shift(); } else { this.x += dx / d * sp; this.y += dy / d * sp; }
    return this.path.length ? 'moving' : 'arrived';
  }
  update(dt) {
    if (this.dead) { if (this.ch) SFX.cartHum(this, false); return; }
    this.hurtT = Math.max(0, this.hurtT - dt); this.atkCool -= dt; this.attackFx = Math.max(0, this.attackFx - dt); this.movingT -= dt; this.animT += dt;
    SFX.cartHum(this, !!this.cart && this.movingT > 0 && !this.inHouse && UI.screen !== 'start', this.x, this.y);
    const sk = Math.floor(this.walkT * 4.5); if (this.movingT > 0 && sk !== this.sk) { this.sk = sk; if (!this.inHouse && !this.onTower && UI.screen !== 'start') SFX.play('step', this.x, this.y); }   // 1 passo a cada 2 quadros de perna (a animacao anda a 9 quadros/s)
    this.blinkT -= dt; if (this.blinkT < -0.12) this.blinkT = 2 + Math.random() * 3;
    if (this.cart) { const keep = this.job && (this.job.type === 'wood' || this.job.type === 'stone' || this.job.type === 'deliver' || (this.job.type === 'farm' && this.job.target && this.job.target.kind === 'pile')) && !this.inHouse && !this.onTower; this.cartIdle = keep ? 0 : (this.cartIdle || 0) + dt; if (this.cartIdle > CART.park || this.inHouse || this.onTower) this.parkCart(); }
    if (this.inHouse) return this.updateHouse(dt);
    if (this.onTower) return this.updateTower(dt);
    if (this.hp < this.maxHp * 0.35 && !(this.job && (this.job.type === 'home' || this.job.type === 'camp' || this.job.type === 'flee'))) { this.abortJob(); this.goHome(true); }
    if (!(this.job && this.job.type === 'flee')) {                     // lobo perto: larga tudo e foge (nunca luta corpo a corpo)
      const w = nearestWolf(this.x, this.y, FLEE_R), j = this.job;
      const toTower = j && j.type === 'defend' && j.target && w && dist(this.x, this.y, j.target.cx, j.target.cy) < dist(this.x, this.y, w.x, w.y);
      if (w && !toTower && !wallBetween(this.x, this.y, w.x, w.y)) this.startFlee(w);
    }
    if (this.job) this.runJob(dt);
    else { this.state = 'IDLE'; this.thinkT -= dt; if (this.thinkT <= 0) { this.thinkT = 0.5; this.think(); } }
  }
  // ---------- decisão ----------
  think() {
    if (this.dead || this.inHouse || this.onTower) return;
    const night = Clock.isNight();
    if (this.hp < this.maxHp * 0.35) return this.goHome(true);                 // 1. ferido → casa
    if (this.carry.amount > 0 && !night) { this.startDeliver(); if (this.job) return; } // carga pendente
    const c = Tasks.find(this);                                                  // 2-5. tarefas + prioridades + caminho
    if (c) return this.startJob(c);
    if (night) return this.goHome(false);                                        // noite sem tarefa → abrigo
    this.startIdle();
  }
  capNow(t) { return isCrop(t) ? CROP_CARRY * (this.cart ? 2 : 1) : this.carryCap + (this.cart ? CART.cap - CARRY_CAP : 0); }
  // devolve o carrinho ao armazém (fica parado ao lado dele)
  parkCart() { const c = this.cart; if (!c) return; this.cart = null; c.holder = null; c.res = null; const st = G.buildings.filter(b => b.type === 'storage' && b.complete && !b.removed).sort((a, b) => dist(this.x, this.y, a.cx, a.cy) - dist(this.x, this.y, b.cx, b.cy))[0]; if (st) c.storage = st; }
  // carrinho livre num armazém perto (até 12 ladrilhos), reservado para este porquinho
  freeCart() { let best = null, bd = 12 * TILE; for (const c of G.carts || []) { if (c.holder || (c.res && c.res !== this && !c.res.dead)) continue; const st = homeOfCart(c); if (!st) continue; const d = dist(this.x, this.y, st.cx, st.cy); if (d < bd) { bd = d; best = c; } } return best; }
  startJob(c) {
    this.job = { type: c.type, target: c.target, step: 'go', hitT: 0.6, prog: 0, rethink: 2, post: c.post, chaseT: 0 };
    if ((c.type === 'wood' || c.type === 'stone' || (c.type === 'farm' && c.target && c.target.kind === 'pile')) && !this.cart && !this.carry.amount) { const k = this.freeCart(); if (k) { k.res = this; this.job.cart = k; } }
    if (c.target && c.type !== 'guard') c.target.reservedBy = this;
  }
  release() {
    const j = this.job; if (!j) return;
    if (j.cart && j.cart.res === this) j.cart.res = null;
    if (j.target && j.target.reservedBy === this) j.target.reservedBy = null;
    if (j.type === 'defend' && j.target && j.target.operator === this && this.slot !== j.target) j.target.operator = null;
  }
  goFire(want) {
    if (this.inHouse) this.leaveHouse();
    this.abortJob();
    const c = G.camp;
    for (const [x, y] of [[c.tx - 1, c.ty + 1], [c.tx + c.w, c.ty + 1], [c.tx, c.ty + c.h], [c.tx + 1, c.ty - 1]]) {
      if (World.inb(x, y) && pigCost(x, y) <= 1 && this.pathTo({ tx: x, ty: y })) { this.job = { type: 'fire', step: 'go', want, t: 0, fx: 0 }; return; }
    }
  }
  jobFire(dt, j) {
    const c = G.camp; if (c.lv > 0 || wantFire() !== j.want) return this.finishJob();
    if (!this.walk(dt, j)) return;
    this.state = 'BUILDING'; this.face(c.cx);
    const antes = j.t; j.t += dt; j.fx += dt;
    const fx = this.x + this.dir * 16, fy = this.y - 6, na = (k, v) => G.particles.push(Object.assign({ x: fx, y: fy, vx: 0, vy: 0, life: 0.5, max: 0.5, c: k, s: 2, g: 0 }, v));
    if (j.want && j.t < FIRE_HIT.on && j.fx > 0.22) { j.fx = 0; for (let i = 0; i < 4; i++) na('#ffd23f', { x: fx + rnd(-3, 3), vx: this.dir * rnd(10, 50), vy: rnd(-60, -10), g: 160, life: 0.35, max: 0.35 }); }
    if (antes < FIRE_HIT[j.want ? 'on' : 'off'] && j.t >= FIRE_HIT[j.want ? 'on' : 'off']) {
      c.lit = j.want;
      if (j.want) for (let i = 0; i < 24; i++) na(i % 2 ? '#ff7a1a' : '#ffd23f', { x: c.cx + rnd(-10, 10), y: c.cy - 6, vx: rnd(-40, 40), vy: rnd(-90, -30), g: 90, life: 0.7, max: 0.7, s: 3 });
      else {
        if (UI.screen !== 'start') SFX.play('splash', c.cx, c.cy);
        for (let i = 0; i < 30; i++) na(i % 3 ? '#7fc4ff' : '#e8f6ff', { y: fy - 8, vx: this.dir * rnd(50, 130), vy: rnd(-90, -10), g: 260, life: 0.55, max: 0.55, s: 4 });
        for (let i = 0; i < 12; i++) na('#d9dde2', { x: c.cx + rnd(-14, 14), y: c.cy - rnd(2, 14), vx: rnd(-8, 8), vy: rnd(-36, -16), life: rnd(1.4, 2.6), max: 2.6, s: 6, smoke: true });
      }
    }
    if (j.t >= FIRE_ACT) this.finishJob();
  }
  finishJob() { this.release(); this.job = null; this.path = []; this.thinkT = 0.05; }
  abortJob() { this.release(); this.job = null; this.path = []; this.thinkT = 0.15; }
  runJob(dt) {
    const j = this.job;
    switch (j.type) {
      case 'build': return this.jobBuild(dt, j);
      case 'repair': return this.jobRepair(dt, j);
      case 'defend': return this.jobDefend(dt, j);
      case 'guard': return this.jobGuard(dt, j);
      case 'wood': case 'stone': return this.jobGather(dt, j);
      case 'farm': return j.target && j.target.kind === 'pile' ? this.jobGather(dt, j) : this.jobFarm(dt, j);
      case 'deliver': return this.jobDeliver(dt, j);
      case 'home': return this.jobHome(dt, j);
      case 'camp': return this.jobCamp(dt, j);
      case 'fire': return this.jobFire(dt, j);
      case 'idle': case 'order': return this.jobWander(dt, j);
      case 'flee': return this.jobFlee(dt, j);
    }
  }
  walk(dt, j, label = 'WALKING') {
    if (j.step !== 'go') return true;
    this.state = label;
    const r = this.moveStep(dt);
    if (r === 'fail') { if (j.target && j.target.id) this.unreach.set(j.target.id, G.time + 8); this.abortJob(); return false; }
    if (r === 'arrived') { j.step = 'work'; this.workT = 0; return true; }
    return false;
  }
  tick(dt, every) { this.fxT += dt; if (this.fxT >= every) { this.fxT = 0; return true; } return false; }
  jobBuild(dt, j) {
    const b = j.target; if (b.removed || (b.complete && !b.upg && !b.cartJob) || b.ruined) return this.finishJob();
    if (!this.walk(dt, j)) return;
    this.state = 'BUILDING'; this.face(b.cx);
    if (!b.cartJob) {
      if (!j.dusted) { j.dusted = true; buildDust(b, 34, true); }
      this.puffT = (this.puffT || 0) - dt; if (this.puffT <= 0) { this.puffT = 0.14; buildDust(b, 4, false); }
    }
    if (b.upg) {                                              // melhoria madeira → pedra
      b.upg.progress += dt * this.tr('build');
      if (this.tick(dt, 0.45)) { SFX.play('hammer', b.cx, b.cy); spark(this.x + this.dir * 14, this.y - 4, '#b9bdc6'); }   // v1.33: melhoria tambem usa o som novo de martelo
      if (b.upg.progress >= b.upg.def.work) { applyUpgrade(b); this.stats.built++; this.finishJob(); }
      return;
    }
    if (b.cartJob && b.complete) {                           // montando um carrinho de mão no armazém
      b.cartJob.progress += dt * this.tr('build');
      if (this.tick(dt, 0.45)) { SFX.play('hammer', b.cx, b.cy); dust(this.x + this.dir * 14, this.y + 4); }
      if (b.cartJob.progress >= b.cartJob.work) { b.cartJob = null; G.carts.push({ id: NEXT_ID++, storage: b, holder: null, res: null }); UI.toast(`Carrinho de mão pronto! (${G.carts.length}/${cartLimit()})`, 'good'); SFX.play('build'); this.stats.built++; this.finishJob(); }
      return;
    }
    b.progress += dt * this.tr('build');
    if (this.tick(dt, 0.45)) { SFX.play('hammer', b.cx, b.cy); dust(this.x + this.dir * 14, this.y + 4); }
    if (b.progress >= b.work) { completeBuilding(b); this.stats.built++; this.finishJob(); }
  }
  jobRepair(dt, j) {
    const b = j.target; if (b.removed || !b.complete || b.hp >= b.maxHp) return this.finishJob();
    if (!this.walk(dt, j)) return;
    if (G.res.wood <= 0 && this.repairDebt < 1) { G.msgOnce('nowood', 'Sem madeira para reparar!', 'bad'); return this.finishJob(); }
    this.state = 'REPAIRING'; this.face(b.cx);
    const amt = Math.min(b.maxHp - b.hp, REPAIR_RATE * dt * this.tr('repair')); b.hp += amt; this.stats.repaired += amt;
    this.repairDebt += amt / HP_PER_WOOD; while (this.repairDebt >= 1 && G.res.wood > 0) { G.res.wood--; this.repairDebt--; }
    if (this.tick(dt, 0.5)) { SFX.play('hammer', b.cx, b.cy); spark(this.x + this.dir * 14, this.y - 6, '#ffe08a'); }
    if (b.ruined && b.hp >= b.maxHp * 0.4) restoreHouse(b);
    if (b.hp >= b.maxHp) { b.urgent = false; if (!b.upg) b.prio = false; this.finishJob(); }
  }
  jobDefend(dt, j) {
    const t = j.target;
    if (t.removed || !t.crossbow || !t.complete || (t.operator && t.operator !== this)) return this.abortJob();
    if (!j.forced && !(Clock.isNight() || Waves.alive() > 0)) return this.finishJob();
    if (j.step === 'go') { if (!this.walk(dt, j)) return; j.step = 'climb'; j.climb = 0.6; t.operator = this; }
    this.state = 'DEFENDING'; this.face(t.cx);
    j.climb -= dt; if (j.climb <= 0) this.mount(t);
  }
  // Foge do lobo: casa mais perto que não fique para o lado do lobo; senão corre para
  // longe dele, mas sem sair da vila (até FLEE_HOME ladrilhos da fogueira: na floresta estão os outros lobos).
  startFlee(w) {
    dropCarry(this); this.abortJob();
    const dw = dist(this.x, this.y, w.x, w.y);
    // 1º: torre perto com posto livre (os outros postos podem ter aliados): lá em cima ninguém morde, e se o posto tem arma ele atira
    const tws = G.buildings.filter(t => t.type === 'tower' && t.complete && !t.ruined && !t.removed && freePost(t) && dist(this.x, this.y, t.cx, t.cy) < dist(w.x, w.y, t.cx, t.cy) * 0.8 && dist(this.x, this.y, t.cx, t.cy) < FLEE_TOWER * TILE)   // chega antes do lobo
      .sort((a, b) => dist(this.x, this.y, a.cx, a.cy) - dist(this.x, this.y, b.cx, b.cy));
    for (const t of tws.slice(0, 2)) if (this.pathTo({ rect: t.rect })) { this.job = { type: 'flee', target: t, step: 'go', recheck: 1 }; this.state = 'FLEEING'; return; }
    const hs = G.buildings.filter(h => houseOk(h) && dist(h.cx, h.cy, w.x, w.y) > dw * 0.9).sort((a, b) => dist(this.x, this.y, a.cx, a.cy) - dist(this.x, this.y, b.cx, b.cy));
    for (const h of hs.slice(0, 3)) { const d = h.door; if (this.pathTo({ tx: d.x, ty: d.y }) || this.pathTo({ rect: h.rect })) { this.job = { type: 'flee', target: h, step: 'go', recheck: 1 }; this.state = 'FLEEING'; return; } }
    const a0 = Math.atan2(this.y - w.y, this.x - w.x), t = this.tile(), ccx = CAMP.tx + CAMP.w / 2, ccy = CAMP.ty + CAMP.h / 2;
    for (const k of [6, 4, 3]) for (const da of [0, 0.6, -0.6, 1.2, -1.2, 1.8, -1.8]) {
      const x = Math.round(t.x + Math.cos(a0 + da) * k), y = Math.round(t.y + Math.sin(a0 + da) * k);
      if (Math.hypot(x + 0.5 - ccx, y + 0.5 - ccy) > FLEE_HOME && Math.hypot(x + 0.5 - ccx, y + 0.5 - ccy) > Math.hypot(t.x + 0.5 - ccx, t.y + 0.5 - ccy)) continue;   // não vai mais para a floresta
      if (World.inb(x, y) && pigCost(x, y) <= 1 && this.pathTo({ tx: x, ty: y })) { this.job = { type: 'flee', target: null, step: 'go', recheck: 1 }; this.state = 'FLEEING'; return; }
    }
    this.job = { type: 'flee', target: null, step: 'work', recheck: 0.5 }; this.path = []; this.state = 'FLEEING';
  }
  jobFlee(dt, j) {
    this.state = 'FLEEING';
    const h = j.target, r = j.step === 'go' ? this.moveStep(dt) : 'arrived';
    if (h && (h.ruined || h.removed)) return this.abortJob();
    if (h && r === 'arrived') {
      if (h.type !== 'tower') return this.enterHouse(h);
      const s = freePost(h); if (!s) { this.job = null; return this.startFlee(w0(this) || { x: this.x + 1, y: this.y }); }
      this.release(); this.mount(s); this.refuge = true; this.refugeT = 0; return;
    }
    j.recheck -= dt; if (j.recheck > 0 && r === 'moving') return; j.recheck = 1;
    const w = nearestWolf(this.x, this.y, FLEE_R * 1.3);
    if (w && (r !== 'moving' || !h)) { if (r !== 'moving') this.startFlee(w); return; }
    if (!w && r !== 'moving') this.finishJob();
  }
  mount(s) { this.onTower = s.t; this.slot = s; s.operator = this; this.job = null; this.path = []; this.state = 'DEFENDING'; }
  updateTower(dt) {
    const t = this.onTower, s = this.slot;
    this.x = s ? s.cx : t.cx; this.y = t.cy;
    this.state = s && s.firing > 0 ? 'ATTACKING' : 'DEFENDING';
    if (this.refuge) {                                  // subiu fugindo: fica até não ter lobo perto por 3 s
      if (nearestWolf(t.cx, t.cy, FLEE_R * 1.6)) this.refugeT = 0; else this.refugeT += dt;
      if (this.refugeT > 3 || !s || s.operator !== this) this.dismount();
      return;
    }
    // mandado para a torre pelo jogador: fica até amanhecer (ou até a arma sair)
    if (!s || !s.crossbow || s.operator !== this || (this.forcedTower !== s && (this.prio.defend === 0 || (!Clock.isNight() && Waves.alive() === 0)))) this.dismount();
  }
  dismount(fall = false) {
    const t = this.onTower; if (!t) return;
    const s = this.slot; if (s) { if (s.operator === this) s.operator = null; if (s.reservedBy === this) s.reservedBy = null; } this.forcedTower = null; this.refuge = false;
    this.onTower = null; this.slot = null; this.job = null; this.path = []; this.thinkT = 0.1;
    const spot = safeExit(t); this.x = tc(spot.x); this.y = tc(spot.y);          // desce pelo lado oposto ao lobo mais perto
    if (fall) this.damage(15, null);
  }
  jobGuard(dt, j) {
    if (!(Clock.isNight() || Waves.alive() > 0) || this.prio.defend === 0) return this.finishJob();
    j.rethink -= dt;
    if (j.rethink <= 0) { j.rethink = 2; if (Tasks.freeTower(this)) return this.finishJob(); }
    const post = j.post;
    let w = j.enemy;
    if (!w || w.dead || w.flee || dist(w.x, w.y, tc(post.x), tc(post.y)) > GUARD.leash) { w = nearestWolf(tc(post.x), tc(post.y), GUARD.sight); j.enemy = w; }
    if (w) {
      const d = dist(this.x, this.y, w.x, w.y); this.state = 'ATTACKING'; this.face(w.x);
      if (d <= GUARD.reach) {
        if (this.atkCool <= 0) { this.atkCool = GUARD.rate; this.attackFx = 0.3; w.damage(GUARD.dmg * this.tr('combat'), this); SFX.play('hit', w.x, w.y); }
        return;
      }
      j.chaseT -= dt; if (j.chaseT <= 0 || !this.path.length) { j.chaseT = 0.4; const wt = w.tile(); this.pathTo({ tx: wt.x, ty: wt.y }); }
      this.moveStep(dt); return;
    }
    const pt = this.tile();
    if (pt.x !== post.x || pt.y !== post.y) {
      if (!this.path.length || !this.goal || this.goal.tx !== post.x || this.goal.ty !== post.y) this.pathTo({ tx: post.x, ty: post.y });
      this.state = 'WALKING'; if (this.moveStep(dt) === 'fail') this.path = [];
      return;
    }
    this.state = 'DEFENDING';
  }
  jobGather(dt, j) {
    const n = j.target;
    if (Clock.isNight()) return this.abortJob();
    if (j.cart) {                                           // passa no armazém para pegar o carrinho de mão
      const k = j.cart, st = homeOfCart(k);
      if (k.holder || !st) { if (k.res === this) k.res = null; j.cart = null; if (!this.pathTo(Tasks.goalFor(j))) return this.abortJob(); }
      else {
        if (!j.cartGo) { j.cartGo = true; if (!this.pathTo({ rect: st.rect })) { k.res = null; j.cart = null; if (!this.pathTo(Tasks.goalFor(j))) return this.abortJob(); } }
        if (j.cart) {
          this.state = 'WALKING'; const r = this.moveStep(dt);
          if (r === 'fail') { k.res = null; j.cart = null; if (!this.pathTo(Tasks.goalFor(j))) return this.abortJob(); }
          else if (r !== 'arrived') return;
          else { k.holder = this; k.res = null; this.cart = k; j.cart = null; SFX.play('click', this.x, this.y); if (!this.pathTo(Tasks.goalFor(j))) return this.abortJob(); }
        }
      }
    }
    if (n.kind === 'pile') return this.jobPickup(dt, j);
    if (n.removed || n.amount <= 0) return this.finishJob();
    if (!this.walk(dt, j)) return;
    this.state = 'GATHERING'; this.face(n.cx);
    j.hitT -= dt * this.tr('gather');
    if (j.hitT <= 0) {
      j.hitT = 0.75;
      if (n.hits === undefined) n.hits = fellHits(n);
      n.hits--; n.shake = 0.25;
      for (let i = 0; i < 3; i++) spark(n.cx + rnd(-6, 6), n.cy - rnd(0, 14), j.type === 'wood' ? '#c8904f' : '#b9bdc6');
      if (j.type === 'wood') leaves(n.cx, n.cy - 34, 5); else chips(n.cx, n.cy - 8, 8);   // v1.33: folhas caem da copa / lascas de pedra voam a cada golpe
      SFX.play(j.type === 'wood' ? 'chop' : 'pick', n.cx, n.cy);
      if (n.hits <= 0) {
        // caiu: o recurso fica no chão e quem derrubou já começa a recolher
        if (j.type === 'wood') leaves(n.cx, n.cy - 38, 20); else { chips(n.cx, n.cy - 8, 18); dust(n.cx, n.cy); }   // cai de vez: chuva de folhas / explosao de lascas
        const piles = fellNode(n);
        this.release(); this.job = null; this.path = [];
        floatText(n.cx, n.cy - 20, j.type === 'wood' ? 'Árvore derrubada!' : 'Pedra quebrada!', '#ffe08a', 11);
        const p = piles.sort((a, b) => dist(this.x, this.y, a.cx, a.cy) - dist(this.x, this.y, b.cx, b.cy))[0];
        if (p && this.pathTo({ rect: p.rect, inside: true })) this.startJob({ type: j.type, target: p });
        else this.thinkT = 0.05;
      }
    }
  }
  // recolhe um monte do chão (cabe até carryCap); sobrando espaço, pega outro monte do mesmo tipo ao lado
  jobPickup(dt, j) {
    const p = j.target;
    if (p.removed || p.amount <= 0) { if (this.carry.amount > 0) { this.release(); this.job = null; this.startDeliver(); return; } return this.finishJob(); }
    if (!this.walk(dt, j)) return;
    if (this.carry.amount > 0 && this.carry.type !== p.type) { this.release(); this.job = null; this.startDeliver(); return; }
    this.state = 'GATHERING'; this.face(p.cx);
    j.prog += dt * this.tr('gather'); if (j.prog < 0.5) return;
    const take = Math.min(Math.max(0, this.capNow(p.type) - this.carry.amount), p.amount);
    p.amount -= take; this.carry.type = p.type; this.carry.amount += take;
    SFX.play(p.type === 'wood' ? 'chop' : p.type === 'stone' ? 'pick' : 'farm', p.cx, p.cy); dust(p.cx, p.cy + 6);
    if (p.amount <= 0) removePile(p);
    this.release(); this.job = null; this.path = [];
    if (this.carry.amount < this.capNow(this.carry.type)) {
      const q = G.piles.find(o => o.type === this.carry.type && (!o.reservedBy || o.reservedBy === this || o.reservedBy.dead) && dist(o.cx, o.cy, this.x, this.y) <= 2.6 * TILE);
      if (q && this.pathTo({ rect: q.rect, inside: true })) return this.startJob({ type: j.type, target: q });
    }
    this.startDeliver();
  }
  jobFarm(dt, j) {
    const f = j.target;
    if (f.removed || Clock.isNight()) return this.abortJob();
    const need = farmNeed(f); if (!need) return this.finishJob();
    // regar: primeiro vai ao poço mais perto encher o regador, depois volta para a horta
    if (need === 'water' && !j.water) {
      j.action = 'water';
      if (!j.well) { const w = nearestWell(this.x, this.y); if (!w) return this.finishJob(); j.well = w; if (!this.pathTo({ rect: w.rect })) return this.abortJob(); j.step = 'go'; }
      if (j.well.removed || j.well.ruined || !j.well.complete) return this.abortJob();
      if (j.step === 'go') { this.state = 'WALKING'; const r = this.moveStep(dt); if (r === 'fail') return this.abortJob(); if (r !== 'arrived') return; j.step = 'fill'; j.prog = 0; }
      this.state = 'GATHERING'; this.face(j.well.cx); j.prog += dt;
      if (this.tick(dt, 0.45)) spark(j.well.cx + rnd(-8, 8), j.well.bottom - 22, '#7fc4ff');
      if (j.prog < 1.2) return;
      j.water = true; j.prog = 0;
      if (!this.pathTo({ rect: f.rect, inside: true })) return this.abortJob();
      j.step = 'go'; return;
    }
    if (!this.walk(dt, j)) return;
    this.state = 'GATHERING'; j.action = need; this.face(f.cx);
    j.prog += dt * this.tr('farm');
    if (this.tick(dt, 0.6)) { SFX.play('farm', f.cx, f.cy); dust(this.x + this.dir * 12, this.y + 6); }
    const dur = need === 'plant' ? 3 : need === 'water' ? 2 : 2.5;
    if (j.prog < dur) return;
    if (need === 'plant') { f.stage = 'growing'; f.growth = 0; f.dry = false; f.everPlanted = true; f.dryT = rnd(...FARM_WET_MIN); this.finishJob(); }
    else if (need === 'water') { f.dry = false; f.dryT = rnd(...FARM_WET_MIN); for (let i = 0; i < 6; i++) spark(f.cx + rnd(-20, 20), f.cy + rnd(-20, 20), '#7fc4ff'); this.finishJob(); }
    else {   // colheu: cai no chão em montes e quem colheu já começa a recolher (como a árvore derrubada)
      f.stage = 'empty'; f.growth = 0;
      const type = f.crop === 'straw' ? 'straw' : 'food', piles = dropCrop(f, type, type === 'straw' ? STRAW_HARVEST : FOOD_HARVEST - (f.stolen || 0));
      f.stolen = 0;
      floatText(f.cx, f.ty * TILE - 6, type === 'straw' ? 'Palha colhida!' : 'Cenouras colhidas!', '#ffe08a', 11);
      this.release(); this.job = null; this.path = [];
      const p = piles.sort((a, b) => dist(this.x, this.y, a.cx, a.cy) - dist(this.x, this.y, b.cx, b.cy))[0];
      if (p && this.pathTo({ rect: p.rect, inside: true })) this.startJob({ type: 'farm', target: p }); else this.thinkT = 0.05;
    }
  }
  startDeliver() {
    // leva ao armazém mais perto (sem armazém, continua carregando)
    const pts = dropPoints().sort((a, b) => dist(this.x, this.y, a.cx, a.cy) - dist(this.x, this.y, b.cx, b.cy));
    for (const d of pts) if (this.pathTo({ rect: d.rect })) { this.job = { type: 'deliver', step: 'go', target: d }; return; }
    this.job = null;
  }
  jobDeliver(dt, j) {
    if (Clock.isNight()) return this.abortJob();
    if (!this.walk(dt, j)) return;
    const t = this.carry.type, a = this.carry.amount, d = j.target && !j.target.removed ? j.target : storagesOk()[0];
    if (!d) return this.finishJob();   // o armazém sumiu no caminho: fica com a carga
    if (t && a) { const put = storeRes(t, a, d.cx, d.ty * TILE); this.stats.gathered += put; if (put) floatText(d.cx, d.ty * TILE - 4, `+${put} ${RES_NAMES[t]}`, '#d8ffb0', 12); SFX.play('store', d.cx, d.ty * TILE); }
    if (this.carry.straw) { const put = storeRes('straw', this.carry.straw, d.cx, d.ty * TILE - 14); if (put) floatText(d.cx, d.ty * TILE - 18, `+${put} palha`, '#f6dc86', 12); }
    this.carry = { type: null, amount: 0 }; this.finishJob();
  }
  goHome(injured) {
    // a própria casa primeiro; se não der para chegar, qualquer outra casa de pé; senão, a fogueira
    const list = G.buildings.filter(houseOk).sort((a, b) => (a === this.home ? -1e9 : dist(this.x, this.y, a.cx, a.cy)) - (b === this.home ? -1e9 : dist(this.x, this.y, b.cx, b.cy)));
    for (const h of list) {
      const d = h.door;
      if (this.pathTo({ tx: d.x, ty: d.y }) || this.pathTo({ rect: h.rect })) { this.job = { type: 'home', target: h, step: 'go', injured }; return; }
    }
    this.goCamp(injured);
  }
  // Sem casa: dorme ao relento perto da fogueira (fica exposto aos lobos).
  goCamp(injured) {
    const c = G.camp; this.job = { type: 'camp', step: 'go', injured, wait: 1.5 };
    for (let k = 0; k < 10; k++) {
      const x = c.tx + Math.round(rnd(-2, c.w + 1)), y = c.ty + Math.round(rnd(-1, c.h + 1));
      if (World.inb(x, y) && pigCost(x, y) <= 1 && this.pathTo({ tx: x, ty: y })) return;
    }
    this.path = []; this.job.step = 'work';
  }
  jobCamp(dt, j) {
    if (j.step === 'go') { this.state = j.injured ? 'INJURED' : 'RETURNING_HOME'; const r = this.moveStep(dt); if (r !== 'moving') j.step = 'work'; return; }
    const night = Clock.isNight();
    this.hp = Math.min(this.maxHp, this.hp + 2 * dt);                    // cura devagar perto do fogo
    this.state = this.hp < this.maxHp * 0.35 ? 'INJURED' : (night ? 'SLEEPING' : 'IDLE');
    j.wait -= dt; if (j.wait > 0) return; j.wait = 1.5;
    if (nearestHouse(this.x, this.y)) return this.finishJob();             // uma casa ficou pronta
    if (!night) { if (this.hp >= this.maxHp * 0.7) this.finishJob(); return; }
    if (this.hp < this.maxHp * 0.5 || G.waveCleared || G.quiet) return;
    if ((this.prio.repair > 0 && Tasks.has(this, 'repair')) || (this.prio.defend > 0 && Waves.alive() > 0)) this.finishJob();
  }
  jobHome(dt, j) {
    const h = j.target; if (h.ruined || h.removed) { this.job = null; return this.goHome(j.injured); }
    if (!this.walk(dt, j, j.injured || this.hp < this.maxHp * 0.35 ? 'INJURED' : 'RETURNING_HOME')) return;
    this.enterHouse(h, j.stay);
  }
  // stay: segundos que fica lá dentro antes de voltar ao trabalho (quando o jogador manda o porquinho se abrigar)
  enterHouse(h, stay = 0) { this.release(); this.job = null; this.path = []; this.inHouse = h; h.occupants.push(this); this.exitT = 1; this.stayT = stay; this.state = Clock.isNight() ? 'SLEEPING' : 'IDLE'; }
  leaveHouse() {
    const h = this.inHouse; if (!h) return; h.occupants = h.occupants.filter(p => p !== this); this.inHouse = null; this.stayT = 0;
    const s = safeExit(h); this.x = tc(s.x); this.y = tc(s.y);                   // sai pelo lado oposto ao lobo mais perto
  }
  updateHouse(dt) {
    this.hp = Math.min(this.maxHp, this.hp + 5 * dt);
    const night = Clock.isNight(), f = this.hp / this.maxHp;
    this.state = f < 0.6 ? 'INJURED' : (night ? 'SLEEPING' : 'IDLE');
    if (this.stayT > 0) { this.stayT -= dt; return; }
    this.exitT -= dt; if (this.exitT > 0) return; this.exitT = 1.2;
    if (!night) { if (f >= 0.7) { this.leaveHouse(); this.think(); } return; }
    if (f < 0.5 || G.waveCleared || G.quiet || nearestWolf(this.x, this.y, FLEE_R * 1.6)) return;   // dormindo, ou lobo na porta
    if ((this.prio.repair > 0 && Tasks.has(this, 'repair')) || (this.prio.defend > 0 && Tasks.has(this, 'defend'))) {
      this.leaveHouse(); const c = Tasks.find(this);
      if (c) this.startJob(c); else { const h = nearestHouse(this.x, this.y); if (h) this.enterHouse(h); else this.goCamp(false); }
    }
  }
  startIdle() {
    const h = houseOk(this.home) ? this.home : G.camp, d = h.door || { x: h.tx, y: h.ty + h.h };
    this.job = { type: 'idle', step: 'go', wait: rnd(1.5, 3.5) };
    for (let k = 0; k < 8; k++) { const x = d.x + Math.round(rnd(-3, 3)), y = d.y + Math.round(rnd(0, 3)); if (World.inb(x, y) && pigCost(x, y) <= 1 && this.pathTo({ tx: x, ty: y })) return; }
    this.path = []; this.job.step = 'work';
  }
  jobWander(dt, j) {
    if (j.step === 'go') { this.state = 'WALKING'; const r = this.moveStep(dt); if (r === 'fail' || r === 'arrived') { j.step = 'work'; } return; }
    this.state = 'IDLE'; j.wait -= dt; if (j.wait <= 0) this.finishJob();
  }
  // jogador manda o porquinho para uma torre: quem estava lá desce e vai procurar outra tarefa
  orderTower(t) {
    if (this.dead) return false;
    const tw = t.kind === 'slot' ? t.t : t;
    if (!tw.complete || tw.removed) { UI.toast('A torre ainda não está pronta.', 'bad'); return false; }
    if (!tw.crossbow) { UI.toast('Essa torre não tem arma. Equipe uma besta ou uma catapulta primeiro.', 'bad'); return false; }
    const armed = tw.armedPosts, freeOf = s => (!s.operator || s.operator === this || s.operator.dead) && (!s.reservedBy || s.reservedBy === this || s.reservedBy.dead);
    if (t.kind !== 'slot' && this.slot && armed.includes(this.slot)) { UI.toast(`${this.name} já está nessa torre.`); return false; }
    const s = t.kind === 'slot' ? t : (armed.find(freeOf) || armed[0]);
    if (this.slot === s) { UI.toast(`${this.name} já está nesse posto.`); return false; }
    t = tw;
    if (this.inHouse) this.leaveHouse();
    if (this.onTower) this.dismount();
    this.abortJob();
    if (!this.pathTo({ rect: t.rect })) { UI.toast('Não há caminho até a torre.', 'bad'); return false; }
    for (const o of [s.operator, s.reservedBy]) {
      if (!o || o === this) continue;
      if (o.slot === s) o.dismount(); else o.abortJob();
      o.thinkT = 0.3; UI.toast(`${o.name} desceu da torre para dar lugar a ${this.name}.`);
    }
    s.operator = null; s.reservedBy = this; this.forcedTower = s;
    this.job = { type: 'defend', target: s, step: 'go', hitT: 0, prog: 0, rethink: 2, forced: true, chaseT: 0 };
    return true;
  }
  // jogador manda o porquinho a um ponto (ou para perto de uma construção/recurso: rect). Vale de dia e de noite.
  orderMove(tx, ty, rect) {
    if (this.dead) return false;
    if (this.inHouse) this.leaveHouse();
    if (this.onTower) this.dismount();
    this.abortJob(); this.forcedTower = null;
    if (!this.pathTo(rect ? { rect } : { tx, ty })) { UI.toast('Não há caminho até lá.', 'bad'); return false; }
    this.job = { type: 'order', step: 'go', wait: 4 }; return true;
  }
  // jogador manda o porquinho se abrigar numa casa (fica lá um tempo e depois volta às tarefas)
  orderHouse(h) {
    if (this.dead) return false;
    if (this.inHouse === h) { UI.toast(`${this.name} já está nessa casa.`); return false; }
    if (this.inHouse) this.leaveHouse();
    if (this.onTower) this.dismount();
    this.abortJob(); this.forcedTower = null;
    const d = h.door;
    if (!(this.pathTo({ tx: d.x, ty: d.y }) || this.pathTo({ rect: h.rect }))) { UI.toast('Não há caminho até a casa.', 'bad'); return false; }
    this.job = { type: 'home', target: h, step: 'go', injured: false, stay: 15 }; return true;
  }
  onPrioChanged(task) {
    if (!this.job && !this.onTower) { this.thinkT = 0; return; }
    if (this.prio[task] === 0) {
      if (this.onTower && task === 'defend') return this.dismount();
      if (this.job && (this.job.type === task || (task === 'defend' && this.job.type === 'guard'))) this.abortJob();
    }
    if (this.job && (this.job.type === 'idle')) this.abortJob();
  }
  damage(a, src) {
    if (this.dead || this.inHouse) return;
    if (this.onTower) return;                                             // na torre o porquinho está protegido (nem a flecha do arqueiro alcança)
    const [hx, hy] = pigPos(this);
    this.hp -= a; this.hurtT = 0.3; floatText(hx, hy - 34, '-' + Math.round(a), '#ff6b6b', 12); { const t = G.time || 0; if (t - (this.hsT === undefined ? -9 : this.hsT) >= 0.45) { this.hsT = t; SFX.play('pighurt', hx, hy, { id: this.def.id }); } }
    for (let i = 0; i < 3; i++) spark(hx + rnd(-6, 6), hy - rnd(4, 20), '#ff8fa6');
    if (this.hp <= 0) return this.die();
    if (this.job && this.job.type === 'guard' && src instanceof Wolf) this.job.enemy = src;
  }
  die() {
    this.hp = 0; this.dead = true; this.state = 'DEAD'; this.release(); this.job = null; this.path = []; this.parkCart();
    if (this.onTower) { if (this.slot && this.slot.operator === this) this.slot.operator = null; this.onTower = null; this.slot = null; }
    G.graves.push({ x: this.x, y: this.y, name: this.name });
    UI.toast(`${this.name} foi pego pelos lobos!`, 'bad'); SFX.play('lose'); Juice.hit(0.18); Juice.shake(0.5);
    if (G.selected === this) Actions.deselect();
    Game.checkEnd();
  }
  taskText() {
    if (this.dead) return 'Eliminado';
    if (this.inHouse) return Clock.isNight() ? 'Abrigado dentro de casa' : 'Descansando em casa';
    if (this.job && this.job.type === 'camp') return Clock.isNight() ? 'Dormindo ao relento na fogueira' : 'Descansando na fogueira';
    if (this.onTower) return `Operando a ${this.slot && this.slot.weapon === 'cata' ? 'catapulta' : 'besta'} na torre${this.onTower.posts.length > 1 && this.slot ? ` (posto ${this.slot.i + 1})` : ''}`;
    const j = this.job; if (!j) return 'Procurando trabalho…';
    const t = j.target;
    switch (j.type) {
      case 'build': return t.upg ? `Melhorar ${t.name} → ${t.upg.def.name} (${Math.floor(t.upg.progress / t.upg.def.work * 100)}%)` : `Construir ${t.name} (${Math.floor(t.progress / t.work * 100)}%)`;
      case 'repair': return `Reparar ${t.name} (${Math.floor(t.hp / t.maxHp * 100)}%)`;
      case 'defend': return j.step === 'go' ? 'Indo para a torre' : 'Subindo na torre';
      case 'guard': return j.enemy ? 'Combatendo um lobo' : 'Guardando a praça';
      case 'flee': return j.target ? 'Fugindo do lobo para casa' : 'Fugindo do lobo';
      case 'wood': return t && t.kind === 'pile' ? (j.step === 'go' ? 'Indo buscar madeira no chão' : 'Juntando madeira') : j.step === 'go' ? 'Indo cortar uma árvore' : 'Derrubando a árvore';
      case 'stone': return t && t.kind === 'pile' ? (j.step === 'go' ? 'Indo buscar pedras no chão' : 'Juntando pedras') : j.step === 'go' ? 'Indo quebrar uma pedra' : 'Quebrando a pedra';
      case 'farm': { if (t && t.kind === 'pile') return j.step === 'go' ? `Indo buscar ${t.type === 'food' ? 'cenouras' : 'palha'} no chão` : `Juntando ${t.type === 'food' ? 'cenouras' : 'palha'}`; const a = j.action || farmNeed(t); return j.step === 'go' ? 'Indo para a horta' : (a === 'plant' ? 'Plantando sementes' : a === 'water' ? 'Regando a horta' : 'Colhendo'); }
      case 'deliver': return `Levando ${this.carry.amount} ${RES_NAMES[this.carry.type] || ''} ao armazém`;
      case 'home': return j.injured ? 'Indo se tratar em casa' : 'Voltando para casa';
      case 'idle': return 'Sem tarefas disponíveis';
      case 'order': return 'Indo ao local indicado';
    }
    return '';
  }
}

const WOLF_HP_MULT = 2;   // v1.33: todos os lobos com +100% de vida (combate mais demorado)
class Wolf {
  constructor(type, x, y, mult) {
    const d = ENEMY_TYPES[type];
    this.id = NEXT_ID++; this.kind = 'wolf'; this.type = type; this.def = d; this.name = d.name;
    this.maxHp = Math.round(d.hp * mult.hp * WOLF_HP_MULT); this.hp = this.maxHp; this.dmg = d.dmg * mult.dmg;
    this.speed = d.speed * rnd(0.9, 1.1); this.range = d.range; this.atkInterval = d.atkInterval; this.detect = d.detect;
    this.x = x; this.y = y; this.path = []; this.target = null; this.goal = null; this.repathT = 0; this.scanT = Math.random() * 0.3;
    this.atkT = 0.6; this.dir = 1; this.walkT = 0; this.movingT = 0; this.atkAnim = 0; this.hitT = 0; this.sinceHit = 9; this.hurtT = 0; this.dead = false; this.deadT = 0; this.state = 'ADVANCING';
  }
  tile() { return { x: clamp(Math.floor(this.x / TILE), 0, MAP_W - 1), y: clamp(Math.floor(this.y / TILE), 0, MAP_H - 1) }; }
  distTo(t) { return t instanceof Building ? t.distFrom(this.x, this.y) : dist(this.x, this.y, ...pigPos(t)); }
  // IA do lobo (v0.36):
  //  1. Presa = porquinho exposto mais perto; se todos estão abrigados, a CONSTRUÇÃO ONDE ESTÁ o porquinho mais perto
  //     (casa ou torre). Construção vazia não é alvo: o lobo não para mais na primeira coisa que entra no alcance.
  //  2. Lobo corpo a corpo: segue o caminho até a presa. Se o caminho estiver fechado (cerca, portão, casa…), trava na
  //     PRIMEIRA construção do caminho mais barato e derruba só ela, para abrir passagem.
  //  3. Lobo arqueiro (def.ranged): atira na torre/casa do porquinho assim que ela entra no alcance (não precisa de caminho
  //     livre até lá); porquinho exposto no alcance também leva flecha.
  //  Porquinho exposto que entra no alcance tem preferência sobre a construção travada.
  targetValid(t) {
    if (t instanceof Pig) return !t.dead && !t.inHouse && !t.onTower;
    return !t.removed && t.complete && !t.ruined && t.bt.attackable;
  }
  exposedPig() { return G.pigs.some(p => this.targetValid(p)); }
  firstInRange() {
    const r = this.range + 4; let hunting = false;
    for (const p of G.pigs) { if (!this.targetValid(p)) continue; hunting = true; if (dist(this.x, this.y, ...pigPos(p)) <= r) return p; }
    if (hunting) return null;                       // há porquinho exposto: não perde tempo com construções fora do caminho
    const s = this.def.ranged && this.shelterOf(this.prey());   // arqueiro: abrigo da presa no alcance
    return s && s.distFrom(this.x, this.y) <= this.range ? s : null;
  }
  shelterOf(p) { return p && !p.dead ? (p.inHouse || p.onTower || null) : null; }
  occupied(b) { return G.pigs.some(p => !p.dead && (p.inHouse === b || p.onTower === b)); }
  prey() {                                          // porquinho exposto mais próximo; se todos estão abrigados, o mais próximo
    let best = null, bd = Infinity, cov = null, cd = Infinity;
    for (const p of G.pigs) {
      if (p.dead) continue; const s = p.inHouse || p.onTower, x = s ? s.cx : p.x, y = s ? s.cy : p.y, d = dist(this.x, this.y, x, y);
      if (this.targetValid(p)) { if (d < bd) { bd = d; best = p; } } else if (d < cd) { cd = d; cov = p; }
    }
    return best || cov;
  }
  pathTo(goal) { const s = this.tile(), m = makeGoal(goal, wolfCost), p = PF.find(s.x, s.y, m.isGoal, m.heur, wolfCost, 7000); if (!p) return false; this.path = p; return true; }
  // why: 'range' (entrou no alcance), 'block' (bloqueia o caminho), 'shelter' (abrigo da presa)
  lockOn(t, why = 'range') { this.lockWhy = why; if (this.target !== t) { this.target = t; this.path = []; this.repathT = 0; } }
  update(dt) {
    if (this.dead) { this.deadT += dt; return; }
    if (this.kx || this.ky) {   // v1.33: empurrao de flecha/pedra: desliza e desacelera (exp -8/s); para ao bater em agua, cerca, casa, torre ou arvore
      const free = (x, y) => { const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE); return tx >= 0 && ty >= 0 && tx < MAP_W && ty < MAP_H && wolfCost(tx, ty) < 2; };
      const nx = this.x + this.kx * dt, ny = this.y + this.ky * dt;
      if (free(nx, this.y)) this.x = nx; else this.kx = 0;
      if (free(this.x, ny)) this.y = ny; else this.ky = 0;
      const f = Math.exp(-8 * dt); this.kx *= f; this.ky *= f; if (Math.abs(this.kx) + Math.abs(this.ky) < 4) this.kx = this.ky = 0;
    }
    this.hurtT = Math.max(0, this.hurtT - dt); this.hitT = Math.max(0, this.hitT - dt); this.atkAnim = Math.max(0, this.atkAnim - dt); this.sinceHit += dt; this.atkT -= dt; this.movingT -= dt;
    const sk = Math.floor(this.walkT / 0.15); if (this.movingT > 0 && sk !== this.sk) { this.sk = sk; if (UI.screen !== 'start') SFX.play('wstep', this.x, this.y); }   // 1 passo por quadro da pata (0,15 s)
    if (this.flee) {                                // amanheceu: foge para a floresta e some
      this.fleeT += dt; const a = Math.atan2(this.y - 22 * TILE, this.x - 32 * TILE);
      this.x += Math.cos(a) * this.speed * 1.4 * dt; this.y += Math.sin(a) * this.speed * 1.4 * dt; this.dir = Math.cos(a) < 0 ? -1 : 1; this.back = Math.sin(a) < -Math.abs(Math.cos(a)) * 0.6;
      this.movingT = 0.08; this.walkT += dt; if (this.fleeT > 2.2) { this.dead = true; this.deadT = 99; }
      return;
    }
    if (this.target && !this.targetValid(this.target)) { this.target = null; this.path = []; this.repathT = 0; }
    this.scanT -= dt;
    if (this.scanT <= 0) {
      this.scanT = 0.25;
      const t = this.firstInRange();
      if (t && t !== this.target && (!this.target || this.target instanceof Building)) this.lockOn(t, t instanceof Building ? 'shelter' : 'range');
      // abrigo esvaziou (o porquinho saiu da casa/torre): procura a nova presa
      else if (this.target instanceof Building && this.lockWhy === 'shelter' && !this.occupied(this.target)) { this.target = null; this.path = []; this.repathT = 0; }
      // apareceu porquinho exposto: larga o abrigo/construção (menos o que bloqueia o caminho) e vai caçar
      else if (this.target instanceof Building && this.lockWhy !== 'block' && this.exposedPig()) { this.target = null; this.path = []; this.repathT = 0; }
    }
    // travado em algo: ataca se estiver no alcance, senão vai até ele
    if (this.target) {
      const t = this.target;
      const dT = this.distTo(t);
      if (this.def.ranged && t instanceof Pig && dT < 60 && this.atkT > 0.25 && this.backOff(t, dt)) return;   // porquinho colado: recua e atira de longe
      if (dT <= this.range) {
        this.state = 'ATTACKING'; const tx = t instanceof Building ? clamp(this.x, t.tx * TILE, (t.tx + t.w) * TILE) : t.x; if (Math.abs(tx - this.x) > 2) this.dir = tx < this.x ? -1 : 1;
        const ty = t instanceof Building ? clamp(this.y, t.ty * TILE, (t.ty + t.h) * TILE) : t.y; this.back = ty - this.y < -Math.abs(tx - this.x) * 0.6;
        if (this.atkT <= 0) {
          this.atkT = this.atkInterval * (this.def.ranged ? rnd(0.9, 1.1) : 1); this.atkAnim = 0.3; this.sinceHit = 0;
          if (this.def.ranged) { G.projectiles.push(new WolfArrow(this, t)); SFX.play('twang', this.x, this.y); }
          else { t.damage(this.dmg, this); if (!(t instanceof Building)) SFX.play('bite', this.x, this.y); }   // estrutura atacada ja toca o som por material no proprio damage()
          const k = t.kind === 'pig' ? 'porco' : t.type; G.bites[k] = (G.bites[k] || 0) + 1;
        }
        return;
      }
      this.state = 'HUNTING'; this.repathT -= dt;
      if (!this.path.length || this.repathT <= 0) {
        this.repathT = t instanceof Pig ? 0.5 : 2;
        const ts = t instanceof Pig && t.onTower;
        const ok = t instanceof Pig ? (ts ? this.pathTo({ rect: ts.rect }) : this.pathTo({ tx: t.tile().x, ty: t.tile().y })) : this.pathTo({ rect: t.rect });
        if (!ok) { this.target = null; return; }
      }
      this.step(dt); return;
    }
    // sem trava: anda em direção à presa (porquinho mais próximo)
    this.state = 'ADVANCING';
    const p = this.prey(); if (!p) return;
    this.goal = p;
    this.repathT -= dt;
    if (!this.path.length || this.repathT <= 0) {
      this.repathT = 1;
      const s = p.inHouse || p.onTower;
      if (!(s ? this.pathTo({ rect: s.rect }) : this.pathTo({ tx: p.tile().x, ty: p.tile().y }))) return;
      if (!this.path.length && s) { this.lockOn(s, 'shelter'); return; }
    }
    this.step(dt);
  }
  backOff(t, dt) {                                 // arqueiro anda para longe do porquinho, se o chão atrás estiver livre
    const [px, py] = pigPos(t), a = Math.atan2(this.y - py, this.x - px), sp = this.speed * 0.9 * dt;
    for (const da of [0, 0.6, -0.6, 1.2, -1.2]) {
      const nx = this.x + Math.cos(a + da) * sp, ny = this.y + Math.sin(a + da) * sp, tx = Math.floor(nx / TILE), ty = Math.floor(ny / TILE);
      if (tx < 0 || ty < 0 || tx >= MAP_W || ty >= MAP_H || wolfCost(tx, ty) !== 1) continue;
      this.back = ny - this.y < -Math.abs(nx - this.x) * 0.6; this.x = nx; this.y = ny; this.dir = px < this.x ? -1 : 1; this.movingT = 0.08; this.walkT += dt; this.path = []; this.state = 'HUNTING'; return true;
    }
    return false;
  }
  step(dt) {
    if (!this.path.length) return;
    if (this.def.ranged) {                          // arqueiro: olha o caminho à frente; a 1ª construção que bloqueia, se já está no alcance, leva flecha daqui
      for (let i = 0; i < this.path.length && i < 10; i++) {
        const q = buildingAt(this.path[i][0], this.path[i][1]);
        if (q && q.blocksNow()) { if (q.bt.attackable && q.distFrom(this.x, this.y) <= this.range - 6) { this.lockOn(q, 'block'); return; } break; }
      }
    }
    const [tx, ty] = this.path[0], b = buildingAt(tx, ty);
    if (b && b.blocksNow()) {                       // cerca/torre/casa no caminho até a presa → trava e derruba
      if (b.bt.attackable) this.lockOn(b, 'block'); else { this.path = []; this.repathT = 0; }
      return;
    }
    const wx = tc(tx), wy = tc(ty), dx = wx - this.x, dy = wy - this.y, d = Math.hypot(dx, dy), sp = this.speed * dt;
    if (Math.abs(dx) > 0.5) this.dir = dx > 0 ? 1 : -1;
    if (d > 0.5) this.back = dy < -Math.abs(dx) * 0.6;
    this.movingT = 0.08; this.walkT += dt;
    if (d <= sp) { this.x = wx; this.y = wy; this.path.shift(); } else { this.x += dx / d * sp; this.y += dy / d * sp; }
  }
  // grito de dor do tipo do lobo (v1.37); no maximo 1 a cada 0,45 s por lobo, e sempre no golpe que mata
  hurtSnd(force) { const t = G.time || 0; if (force || t - (this.hsT === undefined ? -9 : this.hsT) >= 0.45) { this.hsT = t; SFX.play('wolfhurt', this.x, this.y, { t: this.type }); } }
  knock(dx, dy, v) { const m = Math.hypot(dx, dy) || 1, k = this.def.boss ? 0.35 : 1; this.kx = dx / m * v * k; this.ky = dy / m * v * k; }   // distancia ~ v/8 px (flecha 150 -> ~19 px, pedra 320 -> ~40 px); chefe/alfa sentem 35%
  damage(a, src) {
    if (this.dead) return;
    const arm = this.def.armor || 0; if (arm) a = Math.max(1, a - arm);   // armadura (Lobo Alfa): tira um tanto de cada golpe
    this.hp -= a; this.hurtT = 0.12; this.hitT = 0.3; this.hurtSnd(false); floatText(this.x, this.y - 34 * (this.def.scale || 1), '-' + Math.round(a), arm ? '#c9ced6' : '#ffffff', 12);
    for (let i = 0; i < 4; i++) spark(this.x + rnd(-8, 8), this.y - rnd(6, 22), arm && i % 2 ? '#e8ecf2' : '#b3122a');
    if (src instanceof Pig && !src.onTower && (!this.target || dist(this.x, this.y, src.x, src.y) < 60)) { this.target = src; this.path = []; }
    if (this.hp <= 0) {
      this.dead = true; this.state = 'DEAD'; G.kills++; Waves.killed++; if (src instanceof Pig) src.stats.kills++;
      for (let i = 0; i < 12; i++) spark(this.x + rnd(-12, 12), this.y - rnd(0, 24), i % 2 ? '#8e93a6' : '#b3122a');
      this.hurtSnd(true);
      if (this.def.boss) { Juice.hit(0.22); Juice.shake(0.7); }   // a queda do Alfa: o jogo para um instante e a tela treme
      if (G.selected === this) Actions.deselect();
    }
  }
}

class Bolt {
  constructor(x, y, target, dmg, owner) { this.x = x; this.y = y; this.target = target; this.dmg = dmg; this.owner = owner; this.tx = target.x; this.ty = target.y - 12; this.speed = 560; this.life = 2; this.ang = 0; this.dead = false; this.px = x; this.py = y; }
  update(dt) {
    this.px = this.x; this.py = this.y;
    if (this.target && !this.target.dead) { this.tx = this.target.x; this.ty = this.target.y - 12; }
    const dx = this.tx - this.x, dy = this.ty - this.y, d = Math.hypot(dx, dy), s = this.speed * dt; this.ang = Math.atan2(dy, dx);
    if (d <= s + 4) {
      this.x = this.tx; this.y = this.ty; this.dead = true;
      if (this.target && !this.target.dead) { this.target.damage(this.dmg, this.owner); if (this.target instanceof Wolf && !this.target.dead) this.target.knock(Math.cos(this.ang), Math.sin(this.ang), 150); SFX.play('bolthit', this.x, this.y); for (let i = 0; i < 5; i++) spark(this.x, this.y, '#ffe08a'); }
      else G.particles.push({ x: this.x, y: this.y + 12, vx: 0, vy: 0, life: 3, max: 3, c: '#8a5a2b', s: 3, g: 0, bolt: this.ang });
      return;
    }
    this.x += dx / d * s; this.y += dy / d * s; this.life -= dt; if (this.life <= 0) this.dead = true;
  }
}

// posição de um porquinho no mundo (em cima da torre fica na plataforma)
// posto livre numa torre (sem ninguém em cima nem a caminho)
function freePost(t) { return t.posts.find(s => (!s.operator || s.operator.dead) && (!s.reservedBy || s.reservedBy.dead)) || null; }
function w0(p) { return nearestWolf(p.x, p.y, FLEE_R * 2); }
function pigPos(p) { return p.onTower ? [p.slot ? p.slot.cx : p.onTower.cx, p.onTower.bottom - platH(p.onTower)] : [p.x, p.y]; }
// Flecha do lobo arqueiro: voa em arco até o alvo; em construção causa metade do dano.
class WolfArrow {
  constructor(w, t) {
    this.owner = w; this.target = t; this.dmg = w.dmg; this.wolf = true;
    this.x = w.x + w.dir * (w.back ? -12 : 12); this.y = w.y - 8;   // de costas o arco está do outro lado this.px = this.x; this.py = this.y;
    const [tx, ty] = this.aim(); this.sx = this.x; this.sy = this.y; this.tx = tx; this.ty = ty;
    this.T = Math.max(0.25, dist(this.x, this.y, tx, ty) / 300); this.t = 0; this.ang = 0; this.dead = false;
  }
  aim() {
    const t = this.target;
    if (t instanceof Building) return [clamp(this.x, t.tx * TILE + 6, (t.tx + t.w) * TILE - 6), t.bottom - 14];
    const [x, y] = pigPos(t); return [x, y - 12];
  }
  update(dt) {
    this.px = this.x; this.py = this.y; this.t += dt;
    if (this.target instanceof Pig && !this.target.dead && !this.target.inHouse && !this.target.onTower) [this.tx, this.ty] = this.aim();
    const k = Math.min(1, this.t / this.T), arc = Math.sin(k * Math.PI) * Math.min(40, this.T * 60);
    this.x = lerp(this.sx, this.tx, k); this.y = lerp(this.sy, this.ty, k) - arc;
    this.ang = Math.atan2(this.y - this.py, this.x - this.px);
    if (k < 1) return;
    this.dead = true; const t = this.target;
    const ok = t instanceof Pig ? !t.dead && !t.inHouse && !t.onTower : !t.removed && !t.ruined && t.complete;
    if (ok) { t.damage(t instanceof Pig ? this.dmg : this.dmg * 0.5, this.owner); SFX.play('hit', this.x, this.y); for (let i = 0; i < 4; i++) spark(this.x, this.y, '#d8c08a'); }
    else G.particles.push({ x: this.x, y: this.y + 12, vx: 0, vy: 0, life: 3, max: 3, c: '#5a3a1e', s: 3, g: 0, bolt: this.ang });
  }
}

// Pedra da catapulta: voa em arco alto e acerta todos os lobos no raio (centro = dano cheio, borda = 65%).
class CataStone {
  constructor(x, y, target, dmg, radius, owner) {
    this.x = x; this.y = y; this.sx = x; this.sy = y; this.px = x; this.py = y; this.target = target; this.dmg = dmg; this.r = radius; this.owner = owner; this.rock = true;
    this.tx = target.x; this.ty = target.y; this.T = clamp(dist(x, y, target.x, target.y) / 330, 0.55, 1.2); this.t = 0; this.dead = false;
    this.gx = x; this.gy = y + TOWER.platform; this.ang = 0;
  }
  update(dt) {
    this.px = this.x; this.py = this.y; this.t += dt; this.ang += dt * 9;
    if (this.target && !this.target.dead && !this.target.flee) { this.tx = this.target.x; this.ty = this.target.y; }
    const k = Math.min(1, this.t / this.T), arc = Math.sin(k * Math.PI) * Math.max(60, this.T * 120);
    this.x = lerp(this.sx, this.tx, k); this.y = lerp(this.sy, this.ty, k) - arc;
    this.gx = this.x; this.gy = lerp(this.sy + TOWER.platform, this.ty, k) + 6;          // sombra no chão
    if (k < 1) return;
    this.dead = true;
    for (const w of G.wolves) { if (w.dead || w.flee) continue; const d = dist(this.tx, this.ty, w.x, w.y); if (d <= this.r) { w.damage(this.dmg * (d <= this.r * 0.5 ? 1 : 0.65), this.owner); if (!w.dead) { let kx = w.x - this.tx, ky = w.y - this.ty; if (Math.hypot(kx, ky) < 6) { kx = this.tx - this.sx; ky = this.ty - this.sy; } w.knock(kx, ky, d <= this.r * 0.5 ? 320 : 200); } } }   // no centro do impacto empurra na direcao do tiro
    SFX.play('boom', this.tx, this.ty); Juice.hit(0.05); Juice.shake(0.25);
    G.particles.push({ x: this.tx, y: this.ty + 6, vx: 0, vy: 0, life: 0.45, max: 0.45, c: '#f3e3b8', s: 0, g: 0, ring: this.r });
    for (let i = 0; i < 10; i++) spark(this.tx + rnd(-this.r * 0.6, this.r * 0.6), this.ty + rnd(-6, 6), i % 2 ? '#9aa0aa' : '#c8a878');
    for (let i = 0; i < 3; i++) dust(this.tx + rnd(-12, 12), this.ty + 6);
  }
}

// ---------- impacto (v1.32): hitstop + tremor de tela ----------
// hitstop: o jogo para por uns milissegundos num golpe forte (morte do Alfa, de um porquinho, pedra da catapulta, construção destruída).
// tremor: "trauma" que sobe nos mesmos golpes e cai sozinho; o deslocamento da câmera é trauma² × 10 px. `shakeLv` (Configurações):
// 1 normal, 0,5 reduzido, 0 desligado — acessibilidade. O hitstop não mexe na tela, então segue sempre ligado.
const Juice = {
  stop: 0, trauma: 0, ox: 0, oy: 0,
  shakeLv: (() => { try { const v = parseFloat(localStorage.getItem('tlp_shake')); return v === 0 || v === 0.5 || v === 1 ? v : 1; } catch (e) { return 1; } })(),
  hit(sec) { this.stop = Math.max(this.stop, sec); },
  shake(t) { this.trauma = Math.min(1, this.trauma + t * this.shakeLv); },
  tick(rdt) {
    this.trauma = Math.max(0, this.trauma - rdt * 1.6);
    const m = this.trauma * this.trauma * 10; this.ox = m ? rnd(-m, m) : 0; this.oy = m ? rnd(-m, m) : 0;
  },
  setShake(v) {
    this.shakeLv = v; if (!v) this.trauma = 0; try { localStorage.setItem('tlp_shake', String(v)); } catch (e) { /* sem armazenamento */ }
    for (const b of document.querySelectorAll('[data-act="shake"]')) b.textContent = 'Tremor de tela: ' + (v ? 'ligado' : 'desligado');
  },
};

// ---------- efeitos ----------
function spark(x, y, c) { if (G.particles.length > 500) return; G.particles.push({ x, y, vx: rnd(-60, 60), vy: rnd(-110, -30), life: rnd(0.35, 0.7), max: 0.7, c, s: rnd(2, 4), g: 320 }); }
// v1.33: folhas caindo (arvore cortada) balancando de um lado para o outro, e lascas de pedra (pedra minerada)
function leaves(x, y, n) { for (let i = 0; i < n; i++) { if (G.particles.length > 500) return; G.particles.push({ x: x + rnd(-16, 16), y: y + rnd(-12, 8), vx: 0, vy: rnd(5, 18), life: rnd(1.1, 2), max: 2, c: ['#4f9a3c', '#86cc5c', '#3a7a30', '#a3d86a'][i % 4], s: 3, g: 12, w: rnd(5, 8), ph: rnd(0, 6.3), leaf: 1 }); } }
function chips(x, y, n) { for (let i = 0; i < n; i++) { if (G.particles.length > 500) return; G.particles.push({ x: x + rnd(-8, 8), y: y + rnd(-6, 4), vx: rnd(-90, 90), vy: rnd(-150, -50), life: rnd(0.4, 0.8), max: 0.8, c: ['#9aa0aa', '#c9ced6', '#6f747e', '#d8dce4'][i % 4], s: rnd(2, 4), g: 420 }); } dust(x + rnd(-6, 6), y + 8); }
function dust(x, y) { for (let i = 0; i < 3; i++) G.particles.push({ x: x + rnd(-4, 4), y, vx: rnd(-20, 20), vy: rnd(-25, -8), life: 0.5, max: 0.5, c: '#d8c08a', s: 3, g: 30 }); }
// v0.91: poeira em pixel (passos e obras). Partícula `puff`: cresce, sobe devagar e some
function puff(x, y, s, life, vx = 0, vy = -10) { if (G.particles.length > 650) return; G.particles.push({ x, y, vx, vy, life, max: life, s, g: -4, puff: 1, c: chance(0.5) ? '#e9d8ae' : '#d8c08a' }); }
// nuvem de obra: baforadas por toda a construção, até a altura dela
function buildDust(b, n, big) {
  const H = b.type === 'house' ? { straw: 76, wood: 110, brick: 148 }[b.style] || 90 : b.type === 'tower' ? [96, 128, 136][b.lv || 0] : b.kind === 'camp' ? 90 : b.type === 'storage' ? 60 : 30;
  const W = b.w * TILE;
  for (let i = 0; i < n; i++) puff(b.cx + rnd(-W / 2 - 6, W / 2 + 6), b.bottom - rnd(0, H) * (big ? 1 : rnd(0.2, 1)), rnd(big ? 12 : 8, big ? 20 : 13), rnd(0.6, big ? 1.3 : 1), rnd(-22, 22), rnd(-22, 2));
}
// ambiente: peixes nos lagos, sombras de nuvens no chão e bandos de pássaros (só visual)
// v0.97: o coelho ladrão. Regras (simulação, não só desenho): sai da mata, rouba cenoura da horta madura e volta.
// Horta cercada não tem caminho → não é roubada. No máximo uma visita por dia.
const RABBIT = { bite: 9, minHarvest: 18, speed: 85, flee: 125 };
function rabbitCost(x, y) {
  if (!World.inb(x, y)) return Infinity;
  const i = World.idx(x, y); if (World.tiles[i] === T_WATER) return Infinity;
  const n = World.ngrid[i]; if (n && G.nodes[n - 1].amount > 0) return Infinity;
  const id = World.bgrid[i]; if (id) { const b = G.bmap.get(id); if (b && b.bt.blocks && !b.removed && !b.ruined) return Infinity; }
  const c = G.camp; if (c && x >= c.tx && x < c.tx + c.w && y >= c.ty && y < c.ty + c.h) return Infinity;
  return 1;
}
const Fauna = {
  t: 0,
  ripe(f) { return f && !f.removed && f.complete && f.type === 'farm' && f.crop !== 'straw' && f.stage === 'ripe'; },
  day() { return Clock.phase === 'day'; },
  // toca na beira da mata: ladrilho livre encostado numa árvore, a 7-14 quadros da horta, com caminho até ela
  visit(f) {
    const trees = G.nodes.filter(n => { const d = Math.hypot(n.tx - f.tx, n.ty - f.ty); return n.kind === 'tree' && n.amount > 0 && d >= 7 && d <= 14; });
    for (let k = 0; k < 8 && trees.length; k++) {
      const n = trees.splice(Math.floor(Math.random() * trees.length), 1)[0];
      for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const sx = n.tx + i, sy = n.ty + j; if (rabbitCost(sx, sy) !== 1) continue;
        const path = PF.find(sx, sy, (x, y) => x >= f.tx && x < f.tx + f.w && y >= f.ty && y < f.ty + f.h,
          (x, y) => Math.hypot(x - f.tx - 0.5, y - f.ty - 0.5), rabbitCost, 3000);
        if (path && path.length) return { x: tc(sx), y: tc(sy), path: path.slice(), back: [[sx, sy], ...path].reverse(), farm: f, state: 'come', wait: 0, d: 1, carry: false, anim: 0, alpha: 0 };
        break;
      }
    }
    return null;
  },
  update(dt) {
    let r = G.rabbit;
    if (!r) {
      this.t -= dt; if (this.t > 0) return; this.t = 3;
      if (!this.day() || G.rabbitDay === Clock.day || G.wolves.some(w => !w.dead && !w.flee)) return;
      for (const f of G.buildings) if (this.ripe(f)) { r = this.visit(f); if (r) { G.rabbit = r; G.rabbitDay = Clock.day; return; } }
      return;
    }
    r.anim += dt;
    r.alpha = Math.min(1, r.alpha + dt * 3);
    if (r.state === 'eat') {
      r.wait -= dt;
      if (r.wait <= 0) {
        if (this.ripe(r.farm)) {
          const f = r.farm; f.stolen = Math.min(FOOD_HARVEST - RABBIT.minHarvest, (f.stolen || 0) + RABBIT.bite); r.carry = true;
          UI.toast(`Um coelho roubou cenouras! (−${RABBIT.bite} na colheita)`, 'bad');
          floatText(f.cx, f.ty * TILE - 6, 'Coelho!', '#ffffff', 12);
        }
        r.state = 'run'; r.path = r.back.slice(1);
      }
      return;
    }
    // dia acabando ou horta colhida antes de ele chegar: volta para a mata
    if (r.state === 'come' && (!this.ripe(r.farm) || !this.day())) { r.state = 'run'; r.path = [...r.back.slice(r.back.findIndex(([x, y]) => x === Math.floor(r.x / TILE) && y === Math.floor(r.y / TILE)) + 1)]; }
    if (!r.path.length) {
      if (r.state === 'come') { r.state = 'eat'; r.wait = 2.2; return; }
      r.alpha -= dt * 6; if (r.alpha <= 0) G.rabbit = null; return;       // sumiu entre as árvores
    }
    const [tx, ty] = r.path[0], dx = tc(tx) - r.x, dy = tc(ty) - r.y, d = Math.hypot(dx, dy), sp = (r.state === 'run' ? RABBIT.flee : RABBIT.speed) * dt;
    if (Math.abs(dx) > 1) r.d = dx < 0 ? -1 : 1;
    if (d <= sp) { r.x = tc(tx); r.y = tc(ty); r.path.shift(); } else { r.x += dx / d * sp; r.y += dy / d * sp; }
  },
  draw(g, r) {
    const andando = r.state !== 'eat' && r.path.length, fase = Math.floor(r.anim * (r.state === 'run' ? 12 : 8)) % 4;
    const quadro = andando ? [1, 2, 2, 0][fase] : (Math.floor(r.anim * 6) % 2 ? 1 : 0), pulo = andando ? [0, 6, 9, 3][fase] : 0;
    g.globalAlpha = r.alpha; g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(Math.round(r.x) - 9, Math.round(r.y) + 8, 18, 4);
    Ambient.frame(g, 'rabbit', quadro + (r.carry ? 3 : 0), 16, 16, r.x, r.y + 12 - pulo, r.d);
    g.globalAlpha = 1;
  },
};

const Ambient = {
  ponds: null, fish: [], birds: [{ id: 0, img: 'bird' }, { id: 1, img: 'bird' }, { id: 2, img: 'bird_red' }, { id: 3, img: 'bird_yellow' }], clouds: null,
  // água COMO DESENHADA (autotile de cantos): um canto é água se os 4 ladrilhos em volta são; a margem passa no meio do quadrado
  water(x, y) {
    const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE), wat = (i, j) => World.inb(i, j) && World.tiles[World.idx(i, j)] === T_WATER;
    if (!wat(tx, ty)) return false;
    const c = (i, j) => wat(i - 1, j - 1) && wat(i, j - 1) && wat(i - 1, j) && wat(i, j) ? 1 : 0, u = x / TILE - tx, v = y / TILE - ty;
    return (c(tx, ty) * (1 - u) + c(tx + 1, ty) * u) * (1 - v) + (c(tx, ty + 1) * (1 - u) + c(tx + 1, ty + 1) * u) * v >= 0.65;
  },
  // o peixe inteiro (até 22 px em qualquer direção) cabe na água
  roomy(x, y) { return [-11, 0, 11].every(dx => [-11, 0, 11].every(dy => this.water(x + dx, y + dy))); },
  setup() {
    this.ponds = World.ponds; this.fish = [];
    for (const p of World.ponds) {
      const spots = [];
      p.rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const x = tc(p.tx + i), y = tc(p.ty + j); if (this.roomy(x, y)) spots.push([x, y]); } });
      for (let i = 0; i < Math.min(5, Math.ceil(spots.length / 2)); i++) { const [x, y] = spots[Math.floor(Math.random() * spots.length)]; this.fish.push({ x, y, a: rnd(0, 6.28), v: rnd(10, 18), jump: rnd(3, 12), j: -1 }); }
    }
  },
  // peixes (camada do chão, por cima da água)
  drawFish(g, dt) {
    if (this.ponds !== World.ponds) this.setup();
    for (const f of this.fish) {
      f.a += rnd(-1.6, 1.6) * dt; const nx = f.x + Math.cos(f.a) * f.v * dt, ny = f.y + Math.sin(f.a) * f.v * 0.6 * dt;
      if (this.roomy(nx, ny)) { f.x = nx; f.y = ny; } else f.a += Math.PI * 0.6;
      const vx = Math.cos(f.a), vy = Math.sin(f.a) * 0.6, d = vx < 0 ? -1 : 1, x = Math.round(f.x), y = Math.round(f.y), q = [0, 1, 0, 2][Math.floor(this.t * 8 + f.v) % 4];
      f.vert = Math.abs(vy) > Math.abs(vx) * (f.vert ? 0.8 : 1.2);   // folga para não piscar entre de lado e cima/baixo
      f.jump -= dt;
      if (f.jump < 0 && f.j < 0) { if (this.roomy(x - 14, y) && this.roomy(x + 14, y) && this.roomy(x, y - 16)) { f.j = 0; if (UI.screen !== 'start') SFX.play('splash', x, y); } else f.jump = 1; }   // só pula onde o arco cabe na água
      if (f.j >= 0) {   // pulo: corpo prateado em arco e anéis na água
        f.j += dt / 0.7; const h = Math.sin(f.j * Math.PI) * 18, jx = x + d * (f.j - 0.5) * 22, up = f.j < 0.5 ? -2 : 2;
        g.fillStyle = 'rgba(225,245,255,.8)'; const r = Math.round(4 + f.j * 14);
        g.fillRect(x - r, y, 4, 2); g.fillRect(x + r - 4, y, 4, 2); g.fillRect(x - 2, y - Math.round(r * 0.4), 4, 2); g.fillRect(x - 2, y + Math.round(r * 0.4), 4, 2);
        this.frame(g, 'fish', f.j < 0.55 ? 1 : 2, 11, 8, jx, y - h + 8, d);
        if (f.j >= 1) { f.j = -1; f.jump = rnd(5, 14); if (UI.screen !== 'start') SFX.play('splash', x, y); }
      } else {   // nadando: meio transparente, abanando a cauda para o lado em que vai
        g.globalAlpha = 0.72;
        if (f.vert) this.frame(g, 'fish_v', q + (vy < 0 ? 0 : 3), 8, 11, x, y + 11, 1); else this.frame(g, 'fish', q, 11, 8, x, y + 8, d);
        g.globalAlpha = 1;
      }
    }
  },
  cloudSprite() {
    const c = document.createElement('canvas'); c.width = 64; c.height = 36; const g = c.getContext('2d'); g.fillStyle = '#0a1a2e';
    for (const [x, y, r] of [[18, 20, 14], [32, 15, 15], [46, 21, 13], [26, 24, 11], [40, 25, 10]]) for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j)); if (y + Math.round(j * 0.7) < 36) g.fillRect(x - w, y + Math.round(j * 0.7), w * 2, 1); }
    return c;
  },
  q: [],   // bichos do quadro, desenhados pela fila de profundidade do render
  critters(g, dt, V, dia) {
    this.q.length = 0;
    this.drawFrogs(g, dt);
    if (dia <= 0) { for (const b of this.bugs) if (b.h) SFX.hum(b, false); return; }   // (drawSky zera aves e insetos de noite)
    for (const b of this.birds) this.bird(g, dt, b, V, dia);
    this.drawBugs(g, dt, V, dia);
  },
  drawSky(g, dt, V, dia) {
    if (dia <= 0) { for (const b of [...this.birds, ...this.bugs]) { b.sumido = true; b.x = undefined; b.to = null; } return; }
    const c = this.clouds || (this.clouds = this.cloudSprite()), passo = 500, vento = this.t * 17;
    g.globalAlpha = 0.24 * dia;
    for (let j = -1; j <= Math.ceil(WORLD_H / passo); j++) for (let i = -1; i <= Math.ceil(WORLD_W / passo) + 1; i++) {
      const h1 = hash2(i + 9, j + 9, 41), h2 = hash2(i + 9, j + 9, 57), s = 4 + Math.floor(h2 * 4);
      const span = WORLD_W + passo * 2, x = ((i * passo + h1 * 260 + vento) % span + span) % span - passo, y = j * passo + h2 * 300 + Math.sin(this.t * 0.05 + h1 * 6) * 20;
      if (x + 64 * s < V.x0 || x > V.x1 || y + 36 * s < V.y0 || y > V.y1) continue;
      g.drawImage(c, Math.round(x), Math.round(y), 64 * s, 36 * s);
    }
    g.globalAlpha = 1;
    this.piar(dt, V);
  },
  // canto: quando há um pássaro no meio da tela, com zoom de perto
  chirp: 0,
  piar(dt, V) {
    this.chirp -= dt;
    if (this.chirp > 0 || Cam.z < 1 || UI.screen === 'start') return;
    const b = this.birds.find(b => b.x !== undefined && Math.abs(b.x - Cam.x) < (V.x1 - V.x0) / 4 && Math.abs(b.y - Cam.y) < (V.y1 - V.y0) / 4);
    if (b) { SFX.play('bird', b.x, b.y, { rate: [1, 1.04, 1.12, 0.92][b.id % 4] }); this.chirp = rnd(3, 9); }
  },
  // v0.96: borboletas e abelhas de flor em flor, sapos na beira dos lagos (só visual)
  bugs: [{ img: 'butterfly', base: 0, v: 26 }, { img: 'butterfly', base: 3, v: 30 }, { img: 'butterfly', base: 0, v: 22 }, { img: 'bee', base: 0, v: 48 }, { img: 'bee', base: 0, v: 56 }],
  frogs: [], frogSpots: [], frogPonds: null,
  sobCopa(x, y) {   // a copa sobe ~96 px acima do pé da árvore e passa 18 px para cada lado
    const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE);
    for (let j = 0; j <= 3; j++) for (let i = -1; i <= 1; i++) {
      if (!World.inb(tx + i, ty + j)) continue;
      const k = World.ngrid[World.idx(tx + i, ty + j)], n = k && G.nodes[k - 1];
      if (n && n.kind === 'tree' && n.amount > 0 && Math.abs(x - n.cx) < 24 && y - 12 > n.ty * TILE + TILE - 100) return true;
    }
    return false;
  },
  // v0.99: antes de anoitecer (17h) os bichos voadores entram na mata; voltam de manhã (6h30)
  recolher() { const h = Clock.min / 60; return h >= 17 || h < 6.5; },
  // árvore mais perto (a clareira não tem árvores, então é a beira da floresta)
  mata(from) {
    let melhor = null, md = 1e9;
    for (const n of G.nodes) if (n.kind === 'tree' && n.amount > 0) { const d = Math.hypot(n.cx - from.x, n.ty * TILE - from.y); if (d < md) { md = d; melhor = n; } }
    return melhor && { x: melhor.cx, y: melhor.ty * TILE + TILE - 56, base: melhor.ty * TILE + TILE - 2 };
  },
  flor(from, V, raio) {
    const list = (World.flowers || []).filter(([x, y]) => x > V.x0 && x < V.x1 && y > V.y0 && y < V.y1 && !this.ocupado(x, y - 6, y) && !this.sobCopa(x, y));
    // 30% das vezes (e sempre que nao ha flor por perto) vai para qualquer flor da tela; antes ficava preso no canteiro mais proximo. Nunca repete a flor onde ja esta.
    const longe = list.filter(([x, y]) => Math.hypot(x - from.x, y - from.y) > 20);
    const perto = longe.filter(([x, y]) => Math.hypot(x - from.x, y - from.y) < raio);
    const src = perto.length && Math.random() > 0.3 ? perto : longe.length ? longe : list;
    return src.length ? src[Math.floor(Math.random() * src.length)] : null;
  },
  drawBugs(g, dt, V, dia) {
    for (let i = 0; i < this.bugs.length; i++) {
      const b = this.bugs[i], bee = b.img === 'bee', noite = this.recolher();
      if (bee && b.sumido) SFX.hum(b, false);
      if (b.sumido) {                                    // na mata até de manhã; depois sai de uma árvore
        if (noite) continue;
        const m = this.mata({ x: rnd(V.x0, V.x1), y: rnd(V.y0, V.y1) }); if (!m) continue;
        b.sumido = false; b.indo = false; b.x = m.x; b.y = m.y; b.to = this.flor(b, V, 400); b.wait = 1; b.d = 1;
      }
      if (noite && !b.indo) {
        const m = b.x !== undefined && this.mata(b);
        if (!m) { b.sumido = true; continue; }
        b.indo = true; b.to = [m.x, m.y + 8];
      }
      if (b.x === undefined || b.x < V.x0 - 300 || b.x > V.x1 + 300 || b.y < V.y0 - 300 || b.y > V.y1 + 300) {
        const p = this.flor({ x: rnd(V.x0, V.x1), y: rnd(V.y0, V.y1) }, V, 200); if (!p) continue;
        b.x = p[0]; b.y = p[1] - 8; b.to = null; b.wait = rnd(0, 2); b.d = 1;
      }
      if (b.to) {   // voa até a flor em zigue-zague (a abelha treme mais)
        const dx = b.to[0] - b.x, dy = b.to[1] - 8 - b.y, d = Math.hypot(dx, dy);
        if (d < 4) { if (b.indo) { b.sumido = true; b.x = undefined; continue; } b.to = null; b.wait = bee ? rnd(0.4, 1.4) : rnd(1, 3.5); }
        else {
          const onda = Math.sin(this.t * (bee ? 17 : 6) + i * 2) * (bee ? 30 : 22);
          const v = b.indo ? b.v * 2.2 : b.v, o = d < 20 ? 0 : onda;
          b.x += (dx / d * v + -dy / d * o) * dt; b.y += (dy / d * v + dx / d * o) * dt; if (Math.abs(dx) > 2) b.d = dx < 0 ? -1 : 1;
        }
      } else { b.wait -= dt; if (b.wait <= 0) b.to = this.flor(b, V, bee ? 120 : 200); }
      if (bee) {   // v1.33: zumbido em janelas curtas (1,2-2,6 s) a cada 14-28 s por abelha e so perto da camera; antes tocava o voo inteiro
        const z = b.hz || (b.hz = { on: false, t: rnd(2, 14) }); z.t -= dt; if (z.t <= 0) { z.on = !z.on; z.t = z.on ? rnd(1.2, 2.6) : rnd(14, 28); }
        SFX.hum(b, !!b.to && z.on && dist(b.x, b.y, Cam.x, Cam.y) < 420 && UI.screen !== 'start', b.x, b.y);
      }
      const voa = !!b.to, bate = Math.floor(this.t * (bee ? 22 : voa ? 9 : 2.5) + i) % (bee ? 2 : 4);
      const x = b.x, y = b.y + (voa ? Math.sin(this.t * 10 + i) * 2 : 3), fr = bee ? bate : b.base + [0, 1, 2, 1][bate], d = bee ? b.d : 1, img = b.img;
      this.q.push({ y: b.y + 8.5, draw: () => { g.globalAlpha = dia; this.frame(g, img, fr, 8, 8, x, y, d); g.globalAlpha = 1; } });   // y do chao (voa 8 px acima da flor)
    }
  },
  // sapos: ficam na margem, coaxam e de vez em quando pulam para outro ponto dela
  setupFrogs() {
    this.frogPonds = World.ponds; this.frogs = []; this.frogSpots = [];
    for (const p of World.ponds) {
      const spots = [];
      for (let y = (p.ty - 1) * TILE; y < (p.ty + p.rows.length + 1) * TILE; y += 8) for (let x = (p.tx - 1) * TILE; x < (p.tx + p.rows[0].length + 1) * TILE; x += 8) {
        if (!this.water(x, y) && !this.water(x, y - 6) && (this.water(x - 11, y - 4) || this.water(x + 11, y - 4) || this.water(x, y - 16) || this.water(x, y + 10))) spots.push([x, y]);
      }
      if (!spots.length) continue;
      this.frogSpots.push(spots);
      for (let i = 0; i < 2; i++) { const [x, y] = spots[Math.floor(Math.random() * spots.length)]; this.frogs.push({ x, y, spots, wait: rnd(1, 6), j: -1, d: chance(0.5) ? 1 : -1 }); }
    }
  },
  drawFrogs(g, dt) {
    if (this.frogPonds !== World.ponds) this.setupFrogs();
    for (const f of this.frogs) {
      if (f.j >= 0) {
        f.j += dt / 0.4; const k = Math.min(1, f.j);
        const x = lerp(f.from[0], f.to[0], k), y = lerp(f.from[1], f.to[1], k) - Math.sin(k * Math.PI) * 14;
        const d = f.d; this.q.push({ y: lerp(f.from[1], f.to[1], k) + 0.5, draw: () => this.frame(g, 'frog', 2, 8, 8, x, y, d) });
        if (k >= 1) { f.j = -1; [f.x, f.y] = f.to; f.wait = rnd(3, 9); }
        continue;
      }
      f.wait -= dt;
      if (f.wait <= 0) {
        const perto = f.spots.filter(([x, y]) => { const d = Math.hypot(x - f.x, y - f.y); return d > 16 && d < 64; });
        if (perto.length) { f.from = [f.x, f.y]; f.to = perto[Math.floor(Math.random() * perto.length)]; f.d = f.to[0] < f.x ? -1 : 1; f.j = 0; }
        else f.wait = 3;
      }
      f.cro = (f.cro === undefined ? rnd(1, 8) : f.cro) - dt; f.cw = Math.max(0, (f.cw || 0) - dt);   // coaxa em intervalos aleatorios (3-11 s), cada sapo com a sua altura
      if (f.cro <= 0) { f.cro = rnd(3, 11); f.cw = 0.8; f.rate = f.rate || rnd(0.88, 1.15); if (UI.screen !== 'start') SFX.play('frog', f.x, f.y, { rate: f.rate }); }
      const coa = f.cw > 0;
      const fx = f.x, fy = f.y, fd = f.d, fr = coa && Math.floor(this.t * 6) % 2 ? 1 : 0;
      this.q.push({ y: fy + 0.5, draw: () => this.frame(g, 'frog', fr, 8, 8, fx, fy, fd) });
    }
  },
  // quadro i (w×h de arte) da tira de um bicho, apoiado em (x, y) e virado para d
  frame(g, img, i, w, h, x, y, d) {
    if (!imgReady(img)) return;
    g.save(); g.translate(Math.round(x), Math.round(y)); if (d < 0) g.scale(-1, 1); g.drawImage(PROP_IMG[img], i * w, 0, w, h, -Math.round(w * ART / 2), -h * ART, w * ART, h * ART); g.restore();
  },
  // tira do pássaro: 0 parado, 1 pisca, 2 cabeça baixa, 3 cauda; 4 asa alta, 5 no meio, 6 asa baixa
  birdIdle(t) { t %= 1.8; for (const [i, s] of [[0, 0.6], [1, 0.12], [0, 0.4], [2, 0.22], [0, 0.3], [3, 0.16]]) if ((t -= s) < 0) return i; return 0; },
  // poleiro proibido: em cima/ao lado da fogueira (ou lampião/farol) ou onde há construção
  ocupado(x, y, gy) {
    const c = G.camp; if (c && Math.abs(x - c.cx) < 48 && y > c.bottom - Math.max(72, CAMP_TIERS[c.lv].hit) - 16 && y < c.bottom + 24) return true;
    return !!buildingAt(Math.floor(x / TILE), Math.floor(gy / TILE));
  },
  // poleiros: copa de árvore ou flor (perto de onde o pássaro está)
  perch(from, V) {
    const list = [];
    for (const n of G.nodes) if (n.kind === 'tree' && n.amount > 0) list.push([n.cx + (hash2(n.tx, n.ty, 3) - 0.5) * 14, n.ty * TILE + TILE - 62, n.ty * TILE + TILE - 2]);
    for (const [x, y] of World.flowers || []) list.push([x, y - 6, y]);
    for (let i = list.length - 1; i >= 0; i--) if (this.ocupado(...list[i])) list.splice(i, 1);
    const perto = list.filter(([x, y]) => { const d = Math.hypot(x - from.x, y - from.y); return d > 70 && d < 420 && x > V.x0 && x < V.x1 && y > V.y0 && y < V.y1; });
    const src = perto.length ? perto : list.filter(([x, y]) => x > V.x0 && x < V.x1 && y > V.y0 && y < V.y1);
    return src.length ? src[Math.floor(Math.random() * src.length)] : null;
  },
  bird(g, dt, b, V, dia) {
    const noite = this.recolher();
    if (b.sumido) {
      if (noite) return;
      const m = this.mata({ x: rnd(V.x0, V.x1), y: rnd(V.y0, V.y1) }); if (!m) return;
      b.sumido = false; b.indo = false; b.to = null; b.x = m.x; b.y = m.y; b.gy = m.base; b.wait = 0.2; b.d = 1;
    }
    if (noite && !b.indo) {
      const m = b.x !== undefined && this.mata(b);
      if (!m) { b.sumido = true; b.x = undefined; return; }
      b.indo = true; b.from = [b.x, b.y, b.gy]; b.to = [m.x, m.y, m.base]; b.k = 0; b.dur = Math.max(0.7, Math.hypot(m.x - b.x, m.y - b.y) / 130); b.d = m.x < b.x ? -1 : 1;
    }
    if (!b.to && b.x === undefined) { const p = this.perch({ x: (V.x0 + V.x1) / 2, y: (V.y0 + V.y1) / 2 }, V); if (!p) return; [b.x, b.y, b.gy] = p; b.wait = rnd(1, 4); b.d = 1; }
    if (b.to) {                                        // voando: arco entre os poleiros
      b.k += dt / b.dur;
      const k = Math.min(1, b.k), arco = Math.sin(k * Math.PI) * Math.min(46, b.dur * 36);
      b.x = lerp(b.from[0], b.to[0], k); b.y = lerp(b.from[1], b.to[1], k) - arco; b.gy = lerp(b.from[2], b.to[2], k);
      if (b.k >= 1) { if (b.indo) { b.sumido = true; b.x = undefined; b.to = null; return; } b.to = null; b.wait = rnd(2, 7); }
    } else {
      b.wait -= dt;
      if (b.wait <= 0 || this.ocupado(b.x, b.y, b.gy)) {   // construíram embaixo dele: levanta voo
        const p = this.perch(b, V);
        if (p) { b.from = [b.x, b.y, b.gy]; b.to = p; b.k = 0; b.dur = Math.max(0.7, Math.hypot(p[0] - b.x, p[1] - b.y) / 95); b.d = p[0] < b.x ? -1 : 1; }
        else b.wait = 1;
      }
    }
    if (b.x < V.x0 - 700 || b.x > V.x1 + 700 || b.y < V.y0 - 600 || b.y > V.y1 + 600) { b.x = undefined; b.to = null; return; }   // ficou longe da câmera: reaparece por perto
    const x = b.x, y = b.y, gy = b.gy, d = b.d, voa = !!b.to, img = b.img || 'bird', fr = voa ? [4, 5, 6, 5][Math.floor(this.t / 0.09 + b.id) % 4] : this.birdIdle(this.t + b.id * 0.7);
    this.q.push({ y: gy + 0.5, draw: () => {   // entra na fila de profundidade (y) junto com pedras, arvores e porquinhos
      g.globalAlpha = dia;
      if (voa) { g.fillStyle = 'rgba(10,30,20,.25)'; g.fillRect(Math.round(x) - 6, Math.round(gy) - 2, 12, 3); }
      this.frame(g, img, fr, 8, 8, x, y + 2, d);
      g.globalAlpha = 1;
    } });
  },
  t: 0,
};
function floatText(x, y, text, color, size = 12) { if (G.texts.length > 60) G.texts.shift(); G.texts.push({ x, y, text, color, size, life: 1.1 }); }

// ---------- regras de construções ----------
function placeBuilding(b) { G.buildings.push(b); G.bmap.set(b.id, b); for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) World.bgrid[World.idx(b.tx + i, b.ty + j)] = b.id; return b; }
function removeBuilding(b) {
  b.removed = true;
  for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) { const k = World.idx(b.tx + i, b.ty + j); if (World.bgrid[k] === b.id) World.bgrid[k] = 0; }
  G.buildings = G.buildings.filter(x => x !== b); G.bmap.delete(b.id);
  for (const s of b.posts) { if (s.operator && s.operator.slot === s) s.operator.dismount(true); s.operator = null; }
  if (b.owner && b.owner.home === b) b.owner.home = null;
  if (G.selected === b) Actions.deselect();
}
function completeBuilding(b) {
  b.complete = true; b.hp = b.maxHp; b.prio = false; if (b.bt.blocks) pushEntitiesOff(b);
  for (let i = 0; i < 10; i++) spark(b.cx + rnd(-b.w * 14, b.w * 14), b.bottom - rnd(0, 30), '#ffe08a');
  SFX.play('build'); UI.toast(`${b.name} concluída!`, 'good');
  if (b.type === 'house') { World.noBuild[World.idx(b.door.x, b.door.y)] = 1; assignHome(b); }
}
function destroyBuilding(b) {
  SFX.play('crumble', b.cx, b.cy); Juice.hit(0.08); Juice.shake(0.3);
  for (let i = 0; i < 18; i++) spark(b.cx + rnd(-b.w * 14, b.w * 14), b.bottom - rnd(0, 40), i % 2 ? '#8a5a2b' : '#6b6f7a');
  if (b.type === 'house') {
    b.hp = 0; b.ruined = true; b.urgent = false;
    UI.toast(`A ${b.name.toLowerCase()} de ${b.owner ? b.owner.name : 'alguém'} foi destruída!`, 'bad');
    for (const p of b.occupants.slice()) { p.leaveHouse(); p.damage(10, null); if (!p.dead) p.think(); }
    b.occupants = [];
    return;
  }
  UI.toast(`${b.name} destruída pelos lobos!`, 'bad');
  removeBuilding(b);
}
function restoreHouse(b) { b.ruined = false; pushEntitiesOff(b); UI.toast(`${b.name} reerguida!`, 'good'); SFX.play('build'); }
// Lado seguro para sair de uma construção (torre ou casa): o ladrilho livre em volta dela mais longe do lobo mais perto.
// Sem lobos por perto: a porta da casa ou o lado da torre virado para a fogueira.
function safeExit(b) {
  const goal = makeGoal({ rect: b.rect }, pigCost), spots = [];
  for (let j = -1; j <= b.h; j++) for (let i = -1; i <= b.w; i++) { const x = b.tx + i, y = b.ty + j; if (World.inb(x, y) && goal.isGoal(x, y)) spots.push({ x, y }); }
  if (!spots.length) return nearestFree(b.door.x, b.door.y);
  const wolves = G.wolves.filter(w => !w.dead && !w.flee && dist(w.x, w.y, b.cx, b.cy) < 700);
  if (!wolves.length) {
    const ref = b.type === 'house' ? b.door : { x: CAMP.tx + 1, y: CAMP.ty + 1 };
    return spots.reduce((a, c) => Math.hypot(c.x - ref.x, c.y - ref.y) < Math.hypot(a.x - ref.x, a.y - ref.y) ? c : a);
  }
  let best = spots[0], bd = -1;
  for (const s of spots) { let d = Infinity; for (const w of wolves) d = Math.min(d, dist(tc(s.x), tc(s.y), w.x, w.y)); if (d > bd) { bd = d; best = s; } }
  return best;
}
function pushEntitiesOff(b) {
  const inside = (x, y) => { const t = { x: Math.floor(x / TILE), y: Math.floor(y / TILE) }; return t.x >= b.tx && t.x < b.tx + b.w && t.y >= b.ty && t.y < b.ty + b.h; };
  if (b.type !== 'gate') for (const p of G.pigs) if (!p.dead && !p.inHouse && !p.onTower && inside(p.x, p.y)) { const s = nearestFree(Math.floor(p.x / TILE), Math.floor(p.y / TILE)); p.x = tc(s.x); p.y = tc(s.y); p.abortJob(); }
  for (const w of G.wolves) if (!w.dead && inside(w.x, w.y)) { const t = w.tile(), s = nearestFree(t.x, t.y, wolfCost); w.x = tc(s.x); w.y = tc(s.y); w.path = []; }
}
// Recurso esgotado some do mapa (não rebrota): o terreno fica livre para andar e construir.
function depleteNode(n) {
  n.reservedBy = null; n.removed = true;
  const k = n.kind === 'tree' ? (n.variant === 2 ? '#e8700f' : n.variant === 3 ? '#f49ab5' : '#3b8a3c') : '#9aa0aa';
  for (let i = 0; i < 10; i++) spark(n.cx + rnd(-10, 10), n.cy - rnd(0, n.kind === 'tree' ? 40 : 10), i % 2 ? k : '#c8904f');
  SFX.play('crumble', n.cx, n.cy);
  reindexNodes(G.nodes.filter(x => x !== n));
  if (G.selected === n) Actions.deselect();
}
function reindexNodes(list) { G.nodes = list; World.ngrid.fill(0); list.forEach((nd, i) => { World.ngrid[World.idx(nd.tx, nd.ty)] = i + 1; }); }
function farmNeed(f) { if (!f.complete || f.removed) return null; if (f.stage === 'empty') return 'plant'; if (f.stage === 'growing' && f.dry && nearestWell(f.cx, f.cy)) return 'water'; if (f.stage === 'ripe') return 'harvest'; return null; }
function towerRange(b) { return BLD_TIERS.tower[b.lv || 0].range; }
// ---------- armazenamento (só armazém guarda; sem nenhum, nada entra no estoque) ----------
function storagesOk() { return G.buildings.filter(b => b.type === 'storage' && b.complete && !b.removed); }
function capOf(k) { let c = 0; for (const s of storagesOk()) c += STORAGE_CAPS[s.lv || 0][k]; return c; }
// custo para construir. Sem armazém (nem obra de um) e sem como pagar, o de palha sai de graça: senão não haveria mais como coletar.
function buildCost(type, k) {
  const c = BLD_TIERS[type] ? tierCost(type, k) : BTYPES[type].cost;
  return type === 'storage' && !k && !G.buildings.some(b => b.type === 'storage' && !b.removed && !b.ruined) && !Build.affordable(c) ? {} : c;
}
function dropPoints() { return storagesOk(); }
// Guarda o que couber; devolve quanto entrou.
function storeRes(k, a, x, y) {
  const room = Math.max(0, capOf(k) - G.res[k]), put = Math.min(room, a);
  G.res[k] += put;
  if (put < a) { floatText(x, y - 14, `Cheio! (−${a - put})`, '#ffb0a0', 11); G.msgOnce('full' + k, `Não cabe mais ${RES_NAMES[k]}: construa ou melhore um armazém.`, 'bad'); }
  return put;
}
// ---------- melhorias: palha/gravetos → madeira → pedra (e casas: palha → madeira → tijolos) ----------
// Casa que vai crescer: área nova (cresce para cima; se ficar mais larga, tenta à direita e depois à esquerda).
function houseGrowRect(b, style) { return growRect(b, ...HOUSE_FP[style]); }
// cresce para cima mantendo a base; mais larga: tenta centralizada, depois para um lado e para o outro
function growRect(b, w, h) {
  if (w === b.w && h === b.h) return { tx: b.tx, ty: b.ty, w, h };
  const extra = w - b.w, ty = b.ty + b.h - h, opts = extra > 0 ? [...new Set([b.tx - (extra >> 1), b.tx, b.tx - extra])] : [b.tx];
  for (const tx of opts) if (houseAreaFree(b, tx, ty, w, h)) return { tx, ty, w, h };
  return null;
}
function houseAreaFree(b, tx, ty, w, h) {
  const c = G.camp;
  for (let y = ty; y < ty + h; y++) for (let x = tx; x < tx + w; x++) {
    if (!World.inb(x, y)) return false; const i = World.idx(x, y);
    if (World.tiles[i] === T_WATER || World.noBuild[i]) return false;
    const n = World.ngrid[i]; if (n && G.nodes[n - 1].amount > 0) return false;
    const o = buildingAt(x, y); if (o && o !== b && o.type !== 'road') return false;   // caminho construído é desfeito
    if (c && x >= c.tx && x < c.tx + c.w && y >= c.ty && y < c.ty + c.h) return false;
  }
  return true;
}
function growHouse(b, r) {
  if (r.tx === b.tx && r.ty === b.ty && r.w === b.w && r.h === b.h) return;
  for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) { const k = World.idx(b.tx + i, b.ty + j); if (World.bgrid[k] === b.id) World.bgrid[k] = 0; }
  for (let y = r.ty; y < r.ty + r.h; y++) for (let x = r.tx; x < r.tx + r.w; x++) { const o = buildingAt(x, y); if (o && o !== b && o.type === 'road') removeBuilding(o); }
  if (b.type === 'house') b.doorDx = (b.doorDx ?? 1) + (b.tx - r.tx); b.tx = r.tx; b.ty = r.ty; b.w = r.w; b.h = r.h;
  for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) World.bgrid[World.idx(b.tx + i, b.ty + j)] = b.id;
  if (b.type === 'house') World.noBuild[World.idx(b.door.x, b.door.y)] = 1;
  pushEntitiesOff(b);   // quem estiver no espaço novo sai; quem passaria por ele refaz o caminho (moveStep)
}
function startUpgrade(b) {
  const d = upgradeOf(b);
  if (!d || !b.complete || b.ruined || b.upg) return false;
  if (!Build.affordable(d.cost)) return false;
  // a casa cresce já no começo da obra (reserva o chão); sem espaço, não dá para melhorar
  if (b.type === 'house') { const r = houseGrowRect(b, d.to); if (!r) { G.upgNoRoom = true; return false; } growHouse(b, r); }
  else if (TIER_FP[b.type]) { const r = growRect(b, ...fpOf(b.type, (b.lv || 0) + 1)); if (!r) { G.upgNoRoom = true; return false; } growHouse(b, r); }
  for (const k in d.cost) G.res[k] -= d.cost[k];
  b.upg = { def: d, progress: 0 }; b.reservedBy = null;
  for (const p of G.pigs) if (p.job && p.job.type === 'idle') p.abortJob();
  return true;
}
function applyUpgrade(b) {
  const d = b.upg.def; b.upg = null;
  if (b.kind === 'camp') {
    b.lv++; b.name = d.name;
    for (let i = 0; i < 14; i++) spark(b.cx + rnd(-28, 28), b.cy + 16 - rnd(0, d.hit), i % 2 ? '#c9ced6' : '#ffe08a');
    SFX.play('build'); UI.toast(`Melhoria pronta: ${b.name}!`, 'good'); UI.dirty(); return;
  }
  if (b.type === 'house') { b.style = d.to; b.name = HOUSE_STYLES[d.to].name; b.maxHp = HOUSE_STYLES[d.to].hp; b.cost = HOUSE_STYLES[d.to].cost; }
  else {
    b.lv = (b.lv || 0) + 1; b.tier = b.lv >= 2 ? 1 : 0; b.name = d.name; b.maxHp = d.hp;
    G.maxTier = G.maxTier || {}; if (b.lv > (G.maxTier[b.type] || 0)) { G.maxTier[b.type] = b.lv; G.msgOnce('tier' + b.type + b.lv, `Agora dá para construir ${d.name.toLowerCase()} direto (menu Construções).`, 'good'); }
  }
  b.hp = b.maxHp; b.urgent = false; b.prio = false;
  for (let i = 0; i < 12; i++) spark(b.cx + rnd(-b.w * 14, b.w * 14), b.bottom - rnd(0, 40), i % 2 ? '#c9ced6' : '#ffe08a');
  SFX.play('build'); UI.toast(`Melhoria pronta: ${b.name}!`, 'good');
}
function homeText(p) { return !p.home ? 'Sem casa (dorme na fogueira)' : p.home.name + (p.home.ruined ? ' (em ruínas)' : ''); }
function houseOk(h) { return !!h && h.type === 'house' && h.complete && !h.ruined && !h.removed; }
// Moradia: sem casa (ou casa em ruínas) = "Sem teto" −10% em tudo; palha = normal; madeira +5%; tijolos/pedra +10%
// (vale para coleta, construção, reparo, agricultura, dano e velocidade de movimento)
const HOME_MULT = { none: 0.90, straw: 1.00, wood: 1.05, brick: 1.10 };
function homeKind(p) { return houseOk(p.home) ? p.home.style : 'none'; }
function homeMult(p) { return HOME_MULT[homeKind(p)] || 1; }
function homeBuffHtml(p) {
  const k = homeKind(p), m = HOME_MULT[k];
  if (k === 'none') return '<span class="hbuff bad" title="Sem casa (ou casa em ruínas): −10% em todas as atividades e na velocidade">Sem teto −10%</span>';
  if (m > 1) return `<span class="hbuff good" title="Bem abrigado: +${Math.round((m - 1) * 100)}% em todas as atividades e na velocidade">${k === 'brick' ? 'Casa de tijolos' : 'Casa de madeira'} +${Math.round((m - 1) * 100)}%</span>`;
  return '<span class="hbuff" title="Casa de palha: sem bônus nem penalidade">Abrigado</span>';
}
// Casa nova vai para um porquinho sem casa (de preferência o que gosta daquele estilo).
function assignHome(b) {
  const free = G.pigs.filter(p => !p.dead && !houseOk(p.home)); if (!free.length) return;
  const p = free.find(q => q.def.house === b.style) || free[0];
  p.home = b; b.owner = p; UI.toast(`${p.name} agora mora na ${b.name.toLowerCase()}!`, 'good');
}
function nearestWell(x, y) { let best = null, bd = Infinity; for (const b of G.buildings) if (b.type === 'well' && b.complete && !b.removed && !b.ruined) { const d = dist(x, y, b.cx, b.cy); if (d < bd) { bd = d; best = b; } } return best; }
function nearestHouse(x, y) { let best = null, bd = Infinity; for (const b of G.buildings) if (houseOk(b)) { const d = dist(x, y, b.cx, b.cy); if (d < bd) { bd = d; best = b; } } return best; }
// Névoa da noite: lobo só é visto dentro de alguma luz de fogo (torre, fogueira, tocha ou casa).
function fogOn() { return Clock.darkness() > 0.3; }
// v1.26: a nevoa cobre o mapa por inteiro quando darkness >= 0.55 (fog = (d - 0.25) / 0.3 chega a 1, ~19:13); os lobos da onda so comecam a aparecer a partir dai
function fogCovered() { return Clock.darkness() >= 0.55; }
function towerLightR(b) { return towerRange(b) * TOWER_LIGHT; }
function wolfSeen(w) {
  if (!fogOn()) return true;
  const T = campTier(); if (G.camp && T.see && dist(G.camp.cx, G.camp.cy, w.x, w.y) <= T.see) return true;
  for (const b of G.buildings) if (b.type === 'tower' && b.complete && dist(b.cx, b.cy, w.x, w.y) <= towerLightR(b)) return true;
  return R.lights().some(l => l.warm && dist(l.x, l.y, w.x, w.y) <= l.r * 0.7);   // onde a névoa abriu, o lobo aparece
}
// Mapa da névoa: quanto se enxerga em cada ladrilho (0 = névoa fechada, 1 = limpo). Dentro da área em que wolfSeen vale é sempre 1;
// a borda cai aos poucos, para o lobo não surgir nem sumir de uma vez.
const FOG_SWEEP = 12;    // segundos para a névoa atravessar o mapa ao anoitecer
const DAWN_BAND = 400;   // meia largura da transição do amanhecer, em px do mapa
const Fog = {
  map: null,
  build() {
    const M = this.map || (this.map = new Float32Array(MAP_W * MAP_H)); M.fill(0);
    const fonte = (x, y, cheio, fim) => {
      for (let j = Math.max(0, Math.floor((y - fim) / TILE)); j <= Math.min(MAP_H - 1, Math.floor((y + fim) / TILE)); j++)
        for (let i = Math.max(0, Math.floor((x - fim) / TILE)); i <= Math.min(MAP_W - 1, Math.floor((x + fim) / TILE)); i++) {
          const v = clamp((fim - dist(x, y, tc(i), tc(j))) / (fim - cheio), 0, 1), k = j * MAP_W + i; if (v > M[k]) M[k] = v;
        }
    };
    for (const l of R.lights()) if (l.warm) fonte(l.x, l.y, l.r * 0.7, l.r * 1.1);
    for (const b of G.buildings) if (b.type === 'tower' && b.complete) fonte(b.cx, b.cy, towerLightR(b), towerLightR(b) * 1.2);
    const T = campTier(); if (G.camp && T.see) fonte(G.camp.cx, G.camp.cy, T.see, T.see + 64);
  },
  // valor no ponto (x, y) do mundo, interpolado entre os centros dos ladrilhos
  at(x, y) {
    const fx = clamp(x / TILE - 0.5, 0, MAP_W - 1.001), fy = clamp(y / TILE - 0.5, 0, MAP_H - 1.001), i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, M = this.map, k = j * MAP_W + i;
    return (M[k] * (1 - u) + M[k + 1] * u) * (1 - v) + (M[k + MAP_W] * (1 - u) + M[k + MAP_W + 1] * u) * v;
  },
  // w.vis persegue o valor do mapa: leva ~1 s para sumir ou aparecer por inteiro
  update(dt) {
    if (!fogOn()) { for (const w of G.wolves) w.vis = 1; return; }
    if (!G.wolves.length) return;
    this.build();
    for (const w of G.wolves) { const alvo = wolfSeen(w) ? 1 : this.at(w.x, w.y); w.vis = w.vis === undefined ? alvo : w.vis + clamp(alvo - w.vis, -dt, dt); }
  },
};
// Textura da névoa (512x512, emenda nas bordas): nuvens claras sobre um véu azulado.
let FOG_TEX = null;
function fogTexture() {
  if (FOG_TEX) return FOG_TEX;
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), R = mulberry32(31);
  g.fillStyle = 'rgba(52,62,92,0.72)'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) {
    const x = R() * 512, y = R() * 512, r = 40 + R() * 110, a = 0.12 + R() * 0.25;
    for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) { const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); gr.addColorStop(0, `rgba(112,124,158,${a})`); gr.addColorStop(1, 'rgba(112,124,158,0)'); g.fillStyle = gr; g.fillRect(x + ox - r, y + oy - r, 2 * r, 2 * r); }
  }
  return FOG_TEX = c;
}
// Larga a carga (madeira/pedra) em montes no chão, perto de onde está (comida continua na mão).
function dropCarry(p) {
  const c = p.carry; if (!c.amount || (c.type !== 'wood' && c.type !== 'stone')) return false;
  const t = p.tile(); let left = c.amount;
  for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    if (left <= 0) break; const x = t.x + i, y = t.y + j;
    if (!World.inb(x, y) || pigCost(x, y) === Infinity) continue;
    const o = pileAt(x, y);
    if (o) { if (o.type !== c.type || o.amount >= PILE_SIZE) continue; const a = Math.min(PILE_SIZE - o.amount, left); o.amount += a; left -= a; continue; }
    const a = Math.min(PILE_SIZE, left); left -= a; G.piles.push(new Pile(c.type, x, y, a));
  }
  if (left > 0) G.piles.push(new Pile(c.type, t.x, t.y, left));
  floatText(p.x, p.y - 30, `Largou ${c.amount} ${RES_NAMES[c.type]}`, '#ffe08a', 11);
  p.carry = { type: null, amount: 0 }; return true;
}
// Há cerca/portão/construção de pé entre os dois pontos? (o lobo teria de derrubar antes de chegar)
function wallBetween(ax, ay, bx, by) {
  const n = Math.ceil(dist(ax, ay, bx, by) / 8), t0 = `${Math.floor(ax / TILE)},${Math.floor(ay / TILE)}`;
  for (let i = 1; i < n; i++) {
    const x = Math.floor((ax + (bx - ax) * i / n) / TILE), y = Math.floor((ay + (by - ay) * i / n) / TILE);
    if (`${x},${y}` === t0) continue;
    const b = buildingAt(x, y); if (b && b.complete && !b.ruined && b.bt.blocks) return true;
  }
  return false;
}
function nearestWolf(x, y, r) { let best = null, bd = r; for (const w of G.wolves) { if (w.dead || w.flee) continue; const d = dist(x, y, w.x, w.y); if (d < bd) { bd = d; best = w; } } return best; }

/* ================================== 7. TAREFAS ================================= */
// Cada porquinho procura trabalho: filtra por período (dia/noite), tarefas ligadas,
// pontua por prioridade (peso dominante) e distância, respeita reservas exclusivas
// e só aceita o trabalho se encontrar um caminho até ele.
const Tasks = {
  targets(type, pig) {
    switch (type) {
      case 'build': return [...G.buildings.filter(b => !b.complete || (b.upg && !b.ruined) || (b.cartJob && !b.ruined && !b.removed)), ...(G.camp && G.camp.upg ? [G.camp] : [])];
      case 'repair': return G.res.wood > 0 ? G.buildings.filter(b => b.complete && b.bt.attackable && b.hp < b.maxHp - 0.5) : [];
      case 'defend': return G.buildings.filter(b => b.type === 'tower' && b.complete && !b.removed).flatMap(b => b.posts.filter(s => s.crossbow && (!s.operator || s.operator === pig || s.operator.dead)));
      // estoque cheio → ninguém coleta (até construírem/melhorarem um armazém ou gastarem)
      // montes no chão primeiro (ver find); depois árvores/pedras inteiras para derrubar
      case 'wood': return G.res.wood >= capOf('wood') ? G.nodes.filter(n => n.kind === 'tree' && n.amount > 0 && n.cut) : [...G.piles.filter(p => p.type === 'wood'), ...G.nodes.filter(n => n.kind === 'tree' && n.amount > 0)];
      case 'stone': return G.res.stone >= capOf('stone') ? G.nodes.filter(n => n.kind === 'rock' && n.amount > 0 && n.cut) : [...G.piles.filter(p => p.type === 'stone'), ...G.nodes.filter(n => n.kind === 'rock' && n.amount > 0)];
      case 'farm': return [...G.piles.filter(p => isCrop(p.type) && G.res[p.type] < capOf(p.type)), ...G.buildings.filter(b => b.type === 'farm' && farmNeed(b) && !(farmNeed(b) === 'harvest' && G.res[b.crop || 'food'] >= capOf(b.crop || 'food')))];
    }
    return [];
  },
  goalFor(c) {
    if (c.type === 'guard') return { tx: c.post.x, ty: c.post.y };
    if (c.type === 'farm' || (c.target && c.target.kind === 'pile')) return { rect: c.target.rect, inside: true };
    return { rect: c.target.rect };
  },
  freeTower(pig) { return this.targets('defend', pig).some(t => !t.reservedBy || t.reservedBy === pig); },
  has(pig, type) {
    if (type === 'defend') return this.freeTower(pig);                  // sem torre livre: fica abrigado (porquinho não luta corpo a corpo)
    return this.targets(type, pig).some(t => !t.reservedBy || t.reservedBy === pig);
  },
  find(pig) {
    const night = Clock.isNight(), wolves = Waves.alive() > 0, cands = [];
    if (night && (G.waveCleared || G.quiet)) return null;                             // onda vencida: hora de dormir
    for (const type of TASK_ORDER) {
      const pr = pig.prio[type]; if (!pr) continue;
      if (night && !TASKS[type].night) continue;
      if (type === 'defend' && !(night || wolves)) continue;
      for (const t of this.targets(type, pig)) {
        if (t.reservedBy && t.reservedBy !== pig && !t.reservedBy.dead) continue;
        if ((pig.unreach.get(t.id) || 0) > G.time) continue;
        let score = pr * 100000 - dist(pig.x, pig.y, t.cx, t.cy);
        if (type === 'repair') score += (t.urgent ? 50000 : 0) + (1 - t.hp / t.maxHp) * 400;
        if ((type === 'build' || type === 'repair') && t.prio) score += 150000;   // obra com Prioridade (botão no painel): passa na frente
        if (type === 'wood' || type === 'stone') score -= G.res[type] * 5 * (type === 'stone' ? 2 : 1);   // prefere o recurso mais escasso
        if ((type === 'wood' || type === 'stone') && t.cut) score += 150000;   // árvore/pedra marcada (botão Cortar/Quebrar ou caminho do robô): vem antes
        if (t.kind === 'pile') score += 250;                                 // monte no chão: um pouco preferido a derrubar outra (sem passar na frente de outras tarefas)
        cands.push({ type, target: t, score });
      }
    }
    cands.sort((a, b) => b.score - a.score);
    // até 4 tentativas de caminho por tipo de tarefa (antes eram 6 no total: 6 pedras atrás das árvores = porquinho parado com madeira para cortar)
    const triesOf = {};
    for (let i = 0, tries = 0; i < cands.length && tries < 14; i++) {
      const c = cands[i]; if ((triesOf[c.type] || 0) >= 4) continue; triesOf[c.type] = (triesOf[c.type] || 0) + 1; tries++;
      if (pig.pathTo(this.goalFor(c))) return c;
      if (c.target) pig.unreach.set(c.target.id, G.time + 8);
    }
    return null;
  },
};

/* ============================== 8. RELÓGIO + ONDAS ============================= */
const Clock = {
  abs: 7 * 60, day: 1, phase: 'day', ff: false, dormir: false,   // dormir: pode acelerar assim que todos estiverem dormindo
  holdT: 0,
  reset() { this.abs = 7 * 60; this.day = 1; this.phase = 'day'; this.ff = false; this.dormir = false; this.holdT = 0; },
  get min() { return ((this.abs % 1440) + 1440) % 1440; },
  phaseOf(m) { if (m >= DAY_START && m < PREP_START) return 'day'; if (m >= PREP_START && m < ATTACK_START) return 'prep'; return 'attack'; },
  update(dt) {
    const m = this.min;
    // a noite só acelera depois que cada porquinho entrou em casa (ou, sem casa, deitou na fogueira)
    if (this.dormir && !this.ff && G.pigs.every(p => p.dead || p.inHouse || (p.job && p.job.type === 'camp' && p.job.step === 'work'))) this.ff = true;
    const hold = this.phase === 'attack' && Waves.active && !this.ff && m >= NIGHT_HOLD && m < DAY_START;
    this.dmin = hold ? 0 : (this.ff ? FF_MIN_PER_SEC : MIN_PER_SEC) * dt;   // minutos de jogo que passaram neste passo (horta usa)
    this.abs += this.dmin;
    if (hold) { this.holdT += dt; if (this.holdT > HOLD_LIMIT) { this.holdT = 0; Waves.retreat(); } }
    const np = this.phaseOf(this.min);
    if (np !== this.phase) { const old = this.phase; this.phase = np; if (np === 'day') this.ff = this.dormir = false; Game.onPhase(old, np); }
  },
  isNight() { return this.phase !== 'day'; },
  period() { const m = this.min; if (m >= DAY_START && m < NOON) return 'Manhã'; if (m >= NOON && m < PREP_START) return 'Tarde'; return 'Noite'; },
  untilAttack() {
    if (this.phase === 'attack' && !G.quiet) return 0;
    let d = ATTACK_START - this.min, dd = this.day; if (this.phase === 'attack') { if (d <= 0) d += 1440; dd++; } else if (d < 0) d += 1440;
    while (!attackDay(dd)) { d += 1440; dd++; }
    return d / MIN_PER_SEC;
  },
  darkness() { const h = this.min / 60, D = 0.62; if (h >= 7 && h < 17) return 0; if (h >= 17 && h < 19.5) return (h - 17) / 2.5 * D; if (h >= 5 && h < 7) return (7 - h) / 2 * D; return D; },
};

const Waves = {
  active: false, started: false, t: 0, queue: [], total: 0, killed: 0, num: 0, mult: { hp: 1, dmg: 1 },
  reset() { this.active = false; this.started = false; this.t = 0; this.queue = []; this.total = 0; this.killed = 0; this.num = 0; },
  sizeOf(n) { const w = waveDef(n); return w ? w.groups.reduce((s, g) => s + g.n, 0) : 0; },
  start(n) {
    const w = waveDef(n); if (!w) return;
    this.num = n; this.active = true; this.started = false; this.t = 0; this.killed = 0; this.mult = { hp: w.hp, dmg: w.dmg }; this.queue = [];
    const byDir = {};
    for (const g of w.groups) { const d = byDir[g.from] || (byDir[g.from] = {}); d[g.type] = (d[g.type] || 0) + g.n; }
    for (const [from, d] of Object.entries(byDir)) {          // intercala os tipos na mesma leva: o ataque chega misturado
      const left = { ...d }; let i = 0;
      while (Object.values(left).some(v => v > 0)) for (const type of ['wolf', 'archer', 'alpha']) if (left[type] > 0) { left[type]--; this.queue.push({ t: i++ * 0.6, from, type }); }
    }
    this.queue.sort((a, b) => a.t - b.t);
    this.total = this.queue.length;
    UI.banner(`Onda ${n}${G.endless ? ' (Infinito)' : ''} — ${this.total} lobos atacam!`, 'red'); SFX.play('howl');
  },
  update(dt) {
    if (!this.active) return;
    if (!this.started) { if (!fogCovered()) return; this.started = true; }   // a onda e anunciada ao anoitecer, mas os lobos so entram com o mapa coberto de nevoa
    this.t += dt;
    while (this.queue.length && this.queue[0].t <= this.t) {
      const s = this.queue.shift(), e = World.entrances[s.from];
      const vert = s.from === 'N' || s.from === 'S';
      G.wolves.push(new Wolf(s.type, tc(e.x) + rnd(-8, 8) + (vert ? 16 : 0), tc(e.y) + rnd(-8, 8) + (vert ? 0 : 16), this.mult));
      if (ENEMY_TYPES[s.type].boss) { UI.toast(`O ${ENEMY_TYPES[s.type].name.toUpperCase()} chegou pelo ${{ W: 'oeste', E: 'leste', N: 'norte', S: 'sul' }[s.from]}! Maior, mais forte e de armadura.`, 'bad'); }
    }
    if (!this.queue.length && this.alive() === 0) { this.active = false; Clock.holdT = 0; Game.onWaveCleared(this.num); }
  },
  retreat() {
    this.queue = [];
    let n = 0; for (const w of G.wolves) if (!w.dead && !w.flee) { w.flee = true; w.fleeT = 0; w.target = null; n++; }
    if (n) UI.toast(`O sol está nascendo: ${n} lobo(s) fugiram para a floresta!`);
  },
  alive() { let n = 0; for (const w of G.wolves) if (!w.dead && !w.flee) n++; return n; },
  remaining() { return this.active ? this.total - this.killed : 0; },
};

// ---------- Roguelike: cartas de melhoria depois de cada onda ----------
// Cada carta tem um nome, um bônus e um custo ligado a ele (trade-off).
// v = fração (0.20 = 20%); carry e food são unidades (food = comida a mais que o porquinho come por dia).
const CARD_STATS = {
  speed:  'velocidade de movimento',
  gather: 'velocidade de coleta',
  build:  'velocidade de construção',
  repair: 'velocidade de reparo',
  farm:   'agricultura',
  combat: 'dano',
  hp:     'vida máxima',
  carry:  'carga por viagem',
  food:   'comida por dia',
};
const CARD_DEFS = [
  { name: 'Velocista faminto', art: 'velocista',     up: ['speed', 0.20],  down: ['food', 1] },
  { name: 'Treinamento militar', art: 'treinamento',   up: ['combat', 0.25], down: ['gather', 0.10] },
  { name: 'Fúria cega', art: 'furia',            up: ['combat', 0.35], down: ['hp', 0.15] },
  { name: 'Pele grossa', art: 'pele_grossa',           up: ['hp', 0.25],     down: ['speed', 0.10] },
  { name: 'Barriga cheia', art: 'barriga',         up: ['hp', 0.35],     down: ['food', 1] },
  { name: 'Adrenalina', art: 'adrenalina',            up: ['speed', 0.15],  down: ['hp', 0.10] },
  { name: 'Braços de lenhador', art: 'lenhador',    up: ['gather', 0.25], down: ['build', 0.10] },
  { name: 'Mestre de obras', art: 'mestre_obras',       up: ['build', 0.25],  down: ['combat', 0.15] },
  { name: 'Pressa na obra', art: 'pressa_obra',        up: ['build', 0.20],  down: ['repair', 0.15] },
  { name: 'Remendo caprichado', art: 'remendo',    up: ['repair', 0.30], down: ['gather', 0.10] },
  { name: 'Jardineiro paciente', art: 'jardineiro',   up: ['farm', 0.30],   down: ['speed', 0.10] },
  { name: 'Mão na terra', art: 'mao_terra',          up: ['farm', 0.25],   down: ['combat', 0.10] },
  { name: 'Mula de carga', art: 'mula',         up: ['carry', 3],     down: ['speed', 0.15] },
  { name: 'Mochila reforçada', art: 'mochila',     up: ['carry', 2],     down: ['food', 1] },
  { name: 'Coleta afobada', art: 'coleta',        up: ['gather', 0.30], down: ['carry', 1] },
];
// raridade: comum (1 porquinho), rara (1 porquinho, bônus ×1.6 com o mesmo custo), épica (todos, bônus ×0.8 e custo ×0.6)
const CARD_RARITY = [
  { r: 'comum', name: 'Comum', w: 70, up: 1,   down: 1 },
  { r: 'rara',  name: 'Rara',  w: 22, up: 1.6, down: 1 },
  { r: 'epica', name: 'Épica', w: 8,  up: 0.8, down: 0.6, all: true },
];
const CARD_FLAT = { carry: 1, food: 1 };
function cardEff(k, v, mult) {
  if (CARD_FLAT[k]) return { k, v: Math.max(1, Math.round(v * mult)) };
  return { k, v: Math.round(v * mult * 100) / 100 };
}
function cardEffText(e, sign) {
  if (e.k === 'food') return sign > 0 ? `come ${e.v} a menos por dia` : `come +${e.v} comida por dia`;
  if (e.k === 'carry') return `${sign > 0 ? '+' : '−'}${e.v} ${CARD_STATS.carry}`;
  return `${sign > 0 ? '+' : '−'}${Math.round(e.v * 100)}% ${CARD_STATS[e.k]}`;
}
// v1.42: so o rosto do porquinho (recorte da cabeca do sprite, 20x13) no selo da carta; cada carta tem a sua ilustracao em assets/cards/<art>.png (SpriteCook)
const FACE_URL = {};
function pigFaceUrl(id) {
  if (FACE_URL[id]) return FACE_URL[id];
  const s = pigSprite(id, { leg: 0, bob: 0, pose: 'stand', tool: null, tp: 0, blink: 0, inj: 0, flash: 0, hurt: 0, sq: 0, ears: 0, shut: 0, lh: 0, streak: 0 }), c = document.createElement('canvas'); c.width = 20; c.height = 13;
  c.getContext('2d').drawImage(s.cv, 2, 1, 20, 13, 0, 0, 20, 13); return FACE_URL[id] = c.toDataURL();
}
const Cards = {
  auto: false, hand: [],
  roll() {
    const alive = G.pigs.filter(p => !p.dead), out = [], used = new Set();
    for (let tries = 0; out.length < 3 && tries < 60; tries++) {
      let x = Math.random() * 100, rar = CARD_RARITY[0];
      for (const r of CARD_RARITY) { if (x < r.w) { rar = r; break; } x -= r.w; }
      const d = CARD_DEFS[Math.floor(Math.random() * CARD_DEFS.length)];
      const pig = rar.all ? null : alive[Math.floor(Math.random() * alive.length)];
      if (used.has(d.name)) continue; used.add(d.name);
      const up = cardEff(d.up[0], d.up[1], rar.up), down = cardEff(d.down[0], d.down[1], rar.down);
      out.push({ rar, name: d.name, art: d.art, pig, up, down, upTxt: cardEffText(up, 1), downTxt: cardEffText(down, -1) });
    }
    return out;
  },
  offer(n) {
    if (G.over || !G.pigs.some(p => !p.dead)) return;
    this.hand = this.roll();
    if (this.auto) return this.pick(Bot.on ? Bot.bestCard(this.hand) : Math.floor(Math.random() * this.hand.length));
    if (Bot.on) return this.pick(Bot.bestCard(this.hand));                    // robô escolhe sozinho
    this.n = n; this.rerolled = false; this.render();
    UI.showScreen('cards'); SFX.play('bell');
  },
  render() {
    UI.el('cards-title').textContent = 'Escolha uma carta';
    UI.el('cards-sub').textContent = `Onda ${this.n} vencida!`;
    const ICON = { speed: '👟', gather: '⛏️', build: '🔨', repair: '🔧', farm: '🌱', combat: '⚔️', hp: '❤️', carry: '🎒', food: '🍗' };
    UI.el('cards-row').innerHTML = this.hand.map((c, i) => {
      const faces = (c.pig ? [c.pig] : G.pigs.filter(p => !p.dead)).map(p => `<img class="rc-face" src="${pigFaceUrl(p.def.id)}" alt="">`).join('');
      return `<div class="cx-wrap ${c.rar.r}"><div class="cx ${c.rar.r}" data-act="card" data-i="${i}">
      <div class="cx-art" style="background-image:url(assets/cards/${c.art}.png)"><div class="cx-badge ${c.pig ? '' : 'multi'}" title="${c.pig ? c.pig.name : 'Todos os porquinhos'}">${faces}</div></div>
      <div class="cx-name${c.name.length > 15 ? ' long' : ''}"><span>${c.name}</span></div>
      <div class="cx-up"><span>${c.upTxt}</span></div>
      <div class="cx-down"><span>${c.downTxt}</span></div>
      <div class="cx-rar">${c.rar.name}</div></div></div>`; }).join('');
    const rb = UI.el('cards-reroll'); rb.disabled = this.rerolled; rb.classList.toggle('used', this.rerolled);
  },
  reroll() { if (this.rerolled || !this.hand.length) return; this.rerolled = true; this.hand = this.roll(); this.render(); SFX.play('bell'); },
  apply(p, e, sign) {
    const k = e.k, v = e.v * sign;
    if (k === 'carry') p.carryCap = Math.max(1, p.carryCap + v);
    else if (k === 'food') p.food = Math.max(0, (p.food ?? FOOD_PER_PIG) - v);   // custo = come mais
    else if (k === 'hp') { const add = Math.round(p.def.hp * v); p.maxHp = Math.max(20, p.maxHp + add); p.hp = Math.min(p.maxHp, Math.max(1, p.hp + add)); }
    else p.bon[k] = Math.max(0.3, (p.bon[k] || 1) + v);
  },
  skip() { this.hand = []; UI.showScreen(null); UI.toast('Você não pegou nenhuma carta', 'good'); },
  pick(i) {
    const c = this.hand[i]; if (!c) return;
    const pigs = c.pig ? [c.pig] : G.pigs.filter(p => !p.dead);
    for (const p of pigs) {
      this.apply(p, c.up, 1); this.apply(p, c.down, -1);
      p.cards.push({ r: c.rar.r, t: c.name, tip: `${c.upTxt} · ${c.downTxt}` });
    }
    this.hand = [];
    if (!this.auto) { UI.showScreen(null); UI.toast(`${c.pig ? c.pig.name : 'Todos'}: ${c.name}! (${c.upTxt}, ${c.downTxt})`, 'good'); UI.dirty(); }
    if (G.selected && G.selected.kind === 'pig') UI.dirty();
  },
};
const endlessBest = () => { try { return +localStorage.getItem('tlp_endless_best') || 0; } catch (e) { return 0; } };
const foodNeed = () => G.pigs.reduce((s, p) => s + (p.dead ? 0 : (p.food ?? FOOD_PER_PIG)), 0);

/* =================================== 9. JOGO =================================== */
const G = {
  running: false, paused: false, speed: 1, over: false, started: false, time: 0,
  res: { ...START_RES }, wstock: { xbow: [1], cata: [] }, maxTier: {}, carts: [], pigs: [], wolves: [], buildings: [], bmap: new Map(), nodes: [], piles: [],
  projectiles: [], particles: [], texts: [], graves: [], torches: [], guardPosts: [],
  diff: 'normal', wave: 1, waveCleared: false, quiet: false, kills: 0, selected: null, camp: null, msgT: {},
  msgOnce(key, msg, kind) { if ((this.msgT[key] || 0) > this.time) return; this.msgT[key] = this.time + 6; UI.toast(msg, kind); },
};
const Game = {
  newGame(endless, diff) {
    NEXT_ID = 1; SPR.forEach((v, k) => { if (k.startsWith('pig|') || k.startsWith('wolf|')) SPR.delete(k); });
    Object.assign(G, {
      running: false, paused: false, speed: 1, over: false, time: 0, res: { ...START_RES }, wstock: { xbow: [1], cata: [] }, maxTier: {}, carts: [],
      pigs: [], wolves: [], buildings: [], bmap: new Map(), nodes: [], piles: [], projectiles: [], particles: [], texts: [], graves: [], torches: [],
      wave: 1, waveCleared: false, quiet: false, kills: 0, selected: null, msgT: {}, bites: {}, endless: !!endless, diff: DIFFS[diff] ? diff : curDiff(), rabbit: null, rabbitDay: 0,
    });
    Clock.reset(); Waves.reset(); Build.cancel(); Tut.disable();
    G.seed = Game.fixedSeed || ((Math.random() * 2147483646) | 0) + 1;   // mapa novo a cada partida (?seed=N fixa o mapa)
    World.gen(G.seed);
    // começo: uma clareira na floresta e a fogueira (não guarda nada); o armazém de palha o jogador constrói (o tutorial ensina)
    G.camp = {
      kind: 'camp', name: 'Fogueira do acampamento', tx: CAMP.tx, ty: CAMP.ty, w: CAMP.w, h: CAMP.h,
      rect: { x: CAMP.tx, y: CAMP.ty, w: CAMP.w, h: CAMP.h }, cx: (CAMP.tx + CAMP.w / 2) * TILE, cy: (CAMP.ty + CAMP.h / 2) * TILE,
      lv: 0, upg: null, complete: true, ruined: false, removed: false, reservedBy: null, prio: false, bottom: (CAMP.ty + CAMP.h) * TILE,
    };
    for (let j = 0; j < CAMP.h; j++) for (let i = 0; i < CAMP.w; i++) World.noBuild[World.idx(CAMP.tx + i, CAMP.ty + j)] = 1;
    World.populate();
    World.renderGround();
    PIG_DEFS.forEach((def, i) => G.pigs.push(new Pig(def, CAMP.tx - 1 + i * 2, CAMP.ty + CAMP.h + 1)));
    G.guardPosts = [{ x: 30, y: 24 }, { x: 34, y: 22 }, { x: 31, y: 19 }];
    G.torches = [];
    Cam.reset();
    G.started = true;
    UI.onNewGame();
  },
  update(dt) {
    G.time += dt;
    Clock.update(dt);
    Waves.update(dt);
    for (const b of G.buildings) b.update(dt);
    for (const n of G.nodes) if (n.shake > 0) n.shake -= dt;
    for (const p of G.pigs) p.update(dt);
    CampFire.update();
    for (const w of G.wolves) w.update(dt);
    Fauna.update(dt);
    // separação entre lobos (não se empilham)
    for (let i = 0; i < G.wolves.length; i++) {
      const a = G.wolves[i]; if (a.dead) continue;
      for (let k = i + 1; k < G.wolves.length; k++) {
        const b = G.wolves[k]; if (b.dead) continue;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01;
        if (d < 16) { const push = (16 - d) * 0.5, ux = dx / d * push, uy = dy / d * push; tryShift(a, -ux, -uy); tryShift(b, ux, uy); }
      }
    }
    G.wolves = G.wolves.filter(w => !w.dead || w.deadT < 1.6);
    for (const pr of G.projectiles) pr.update(dt);
    G.projectiles = G.projectiles.filter(p => !p.dead);
    for (const p of G.particles) { p.life -= dt; if (p.w) p.vx = Math.sin(p.life * p.w + p.ph) * 22; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; if (!p.smoke && !p.bolt && !p.fly && !p.w) p.vx *= 0.96; }
    G.particles = G.particles.filter(p => p.life > 0);
    for (const t of G.texts) { t.life -= dt; t.y -= 26 * dt; }
    G.texts = G.texts.filter(t => t.life > 0);
    if (Bot.on) Bot.update(dt);
    if (Clock.darkness() > 0.3 && G.particles.length < 400 && chance(dt * 3)) {
      const x = Cam.x + rnd(-500, 500), y = Cam.y + rnd(-300, 300); G.particles.push({ x, y, vx: rnd(-10, 10), vy: rnd(-10, 10), life: rnd(2, 4), max: 4, c: '#dfff7a', s: 2, g: 0, fly: true });
    }
  },
  onPhase(old, np) {
    if (np === 'prep') {
      UI.banner('Anoitecer — preparem as defesas!', 'blue'); SFX.play('howl');
      UI.toast('Porquinhos sem Defesa ou Reparação voltam para casa.');
      for (const p of G.pigs) {
        if (p.dead || p.inHouse || p.onTower || !p.job) continue;
        if (!['home', 'repair', 'defend', 'guard'].includes(p.job.type)) { p.abortJob(); p.thinkT = rnd(0, 0.4); }
      }
    } else if (np === 'attack' && !attackDay(Clock.day)) {
      // noite tranquila: sem lobos; todo mundo vai dormir e a noite passa rápido
      G.quiet = true; Clock.dormir = true;
      for (const p of G.pigs) { if (p.dead) continue; p.forcedTower = null; if (p.onTower) p.dismount(); if (!p.inHouse) { dropCarry(p); p.abortJob(); p.goHome(false); } }
      UI.banner('Noite tranquila — os lobos atacam amanhã à noite', 'blue');
    } else if (np === 'attack') {
      // anoiteceu: o ataque começa na hora; quem não tem Defesa nem Reparação vai se abrigar
      UI.toast('Anoiteceu! Porquinhos sem Defesa ou Reparação voltam para casa.');
      for (const p of G.pigs) if (!p.dead && !p.inHouse && !p.onTower && dropCarry(p)) { p.abortJob(); p.thinkT = rnd(0, 0.3); }   // carga no chão e vai defender
      for (const p of G.pigs) {
        if (p.dead || p.inHouse || p.onTower || !p.job) continue;
        if (!['home', 'repair', 'defend', 'guard'].includes(p.job.type)) { p.abortJob(); p.thinkT = rnd(0, 0.4); }
      }
      Waves.start(G.wave); Tut.onNight();
    } else if (np === 'day') {
      Clock.day++; G.quiet = false;
      for (const p of G.pigs) p.forcedTower = null;           // amanheceu: quem foi mandado para a torre está liberado
      if (G.waveCleared) { G.wave++; G.waveCleared = false; }
      if (!G.endless && G.wave > TOTAL_WAVES) return this.end(true);
      const need = foodNeed();
      if (G.res.food >= need) { G.res.food -= need; UI.toast(`Os porquinhos comeram ${need} de comida.`); }
      else { G.res.food = 0; for (const p of G.pigs) if (!p.dead) p.hp = Math.max(10, p.hp - 25); UI.toast('Faltou comida! Os porquinhos acordaram fracos.', 'bad'); }
      UI.banner(`Amanheceu — Dia ${Clock.day}${attackDay(Clock.day) ? ' · ataque hoje à noite!' : ' · noite tranquila'}`, 'gold'); SFX.play('rooster');
      const sem = G.pigs.filter(p => !p.dead && homeKind(p) === 'none'); if (sem.length) UI.toast('Sem teto: ' + sem.map(p => p.name).join(', ') + ' (−10% em tudo). Construa uma casa!', 'bad');
      Save.write();
    }
  },
  onWaveCleared(n) {
    G.waveCleared = true; Clock.dormir = true;
    // onda vencida: todo mundo desce das torres e vai dormir até amanhecer
    for (const p of G.pigs) {
      if (p.dead) continue; p.forcedTower = null;
      if (p.onTower) p.dismount();
      if (!p.inHouse) { p.abortJob(); p.goHome(false); }
    }
    UI.toast(`Onda ${n} vencida! O sol já vai nascer.`, 'good'); SFX.play('wavewin');
    if (G.endless && n > endlessBest()) try { localStorage.setItem('tlp_endless_best', String(n)); } catch (e) { }
    if (G.endless || n < TOTAL_WAVES) Cards.offer(n);
  },
  checkEnd() {
    if (G.over) return;
    if (G.pigs.every(p => p.dead)) return this.end(false, 'Todos os porquinhos foram eliminados.');
  },
  end(win, why) {
    G.over = true; Build.cancel(); if (win) TELEM.win();
    SFX.play(win ? 'wavewin' : 'wavelose');
    UI.showEnd(win, why);
  },
};
function tryShift(w, dx, dy) {
  const nx = w.x + dx, ny = w.y + dy, tx = Math.floor(nx / TILE), ty = Math.floor(ny / TILE);
  if (!World.inb(tx, ty)) return; const c = wolfCost(tx, ty); if (c !== 1) return; w.x = nx; w.y = ny;
}

/* ============================ 10. CONSTRUÇÃO + AÇÕES ============================ */
const Build = {
  type: null, tier: 0, pending: [], line: [], drag: null, hover: null,
  begin(type, tier = 0) { this.type = type; this.tier = BLD_TIERS[type] ? Math.min(tier, maxTierOf(type)) : 0; this.pending = []; this.line = []; this.drag = null; Actions.deselect(); UI.moveMode = false; UI.dirty(); },
  cancel() { this.type = null; this.pending = []; this.line = []; this.drag = null; if (typeof UI !== 'undefined' && UI.ready) UI.dirty(); },
  footprint(type, wx, wy) { const [w, h] = fpOf(type, this.tier); return { tx: Math.floor(wx / TILE - w / 2 + 0.5), ty: Math.floor(wy / TILE - h / 2 + 0.5) }; },
  canPlace(type, tx, ty, ignorePending = false) {
    const [bw, bh] = fpOf(type, type === this.type ? this.tier : 0);
    for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) {
      const x = tx + i, y = ty + j;
      if (x < 1 || y < 1 || x >= MAP_W - 1 || y >= MAP_H - 1) return false;
      const k = World.idx(x, y);
      if (World.tiles[k] === T_WATER || World.bgrid[k] || World.noBuild[k]) return false;
      if (type === 'road' && (World.tiles[k] === T_PATH || World.tiles[k] === T_PLAZA)) return false;   // v0.54: não faz caminho em cima das trilhas
      const n = nodeAt(x, y); if (n && n.amount > 0) return false;
      if (pileAt(x, y)) return false;   // monte de recurso no chão: recolha antes de construir ali
      if (!ignorePending && this.pending.some(p => x >= p.tx && x < p.tx + bw && y >= p.ty && y < p.ty + bh)) return false;
    }
    return true;
  },
  unitCost() { return buildCost(this.type, this.tier || 0); },
  cost() { const c = { wood: 0, stone: 0, food: 0 }, bt = BTYPES[this.type]; if (!bt) return c; const u = this.unitCost(); for (const k in u) c[k] = u[k] * this.pending.length; return c; },
  affordable(c) { return Object.keys(c).every(k => (G.res[k] || 0) >= c[k]); },
  pointerDown(wx, wy) {
    if (!this.type) return;
    const f = this.footprint(this.type, wx, wy);
    if (this.type === 'fence' || this.type === 'road') { this.drag = f; this.updateLine(f); return; }
    if (this.canPlace(this.type, f.tx, f.ty, true)) { this.pending = [f]; SFX.play('click'); } else { const tt = World.inb(f.tx, f.ty) && World.tiles[World.idx(f.tx, f.ty)]; UI.toast(this.type === 'road' && (tt === T_PATH || tt === T_PLAZA) ? 'Aqui já é caminho de terra: não dá para fazer caminho em cima.' : 'Local inválido para construir.', 'bad'); SFX.play('bad'); }
    UI.dirty();
  },
  pointerMove(wx, wy) { this.hover = this.type ? this.footprint(this.type, wx, wy) : null; if (this.drag) this.updateLine(this.hover); },
  pointerUp() { if (this.drag) { this.drag = null; UI.dirty(); } },
  updateLine(to) {
    const a = this.drag, dx = to.tx - a.tx, dy = to.ty - a.ty, n = Math.max(Math.abs(dx), Math.abs(dy)), horiz = Math.abs(dx) >= Math.abs(dy);
    this.line = []; this.pending = [];
    for (let i = 0; i <= Math.min(n, 40); i++) {
      const t = horiz ? { tx: a.tx + Math.sign(dx) * i, ty: a.ty } : { tx: a.tx, ty: a.ty + Math.sign(dy) * i };
      const ok = this.canPlace(this.type, t.tx, t.ty, true); this.line.push({ ...t, ok }); if (ok) this.pending.push(t);
    }
    UI.dirty();
  },
  confirm() {
    if (!this.type) return;
    if (!this.pending.length) { UI.toast('Clique no mapa para marcar onde construir.', 'bad'); return; }
    const c = this.cost(); if (!this.affordable(c)) { UI.toast(`Recursos insuficientes: precisa de ${costText(Object.fromEntries(Object.entries(c).filter(([, v]) => v)))}.`, 'bad'); SFX.play('bad'); return; }
    let n = 0;
    const uc = this.unitCost(), gratis = !Object.keys(uc).length;
    for (const p of this.pending) {
      if (!this.canPlace(this.type, p.tx, p.ty, true)) continue;
      const bt = BTYPES[this.type];
      const [bw, bh] = fpOf(this.type, this.tier); for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) { const nd = nodeAt(p.tx + i, p.ty + j); if (nd) { World.ngrid[World.idx(nd.tx, nd.ty)] = 0; nd.removed = true; } }
      const nb = bt.style ? new Building('house', p.tx, p.ty, { style: bt.style }) : bt.crop ? new Building('farm', p.tx, p.ty, { complete: false, crop: bt.crop }) : new Building(this.type, p.tx, p.ty, { complete: false });
      if (!bt.style && BLD_TIERS[this.type] && this.tier) setTier(nb, this.tier);   // nível já liberado: constrói direto
      placeBuilding(nb);
      if (gratis) nb.cost = {}; for (const k in uc) G.res[k] -= uc[k];
      n++;
    }
    reindexNodes(G.nodes.filter(nd => !nd.removed));
    this.pending = []; this.line = [];
    SFX.play('build');
    const builders = G.pigs.filter(p => !p.dead && p.prio.build > 0).length;
    UI.toast(`${n} obra(s) marcada(s). ${builders ? 'Os porquinhos com Construção vão trabalhar nela.' : 'Ninguém tem a tarefa Construção ligada!'}`, builders ? 'good' : 'bad');
    for (const p of G.pigs) if (p.job && p.job.type === 'idle') p.abortJob();
    UI.dirty();
  },
};

const Actions = {
  select(e) { G.selected = e; UI.moveMode = false; UI.dirty(); },
  deselect() { G.selected = null; if (typeof UI !== 'undefined') { UI.moveMode = false; if (UI.ready) UI.dirty(); } },
  setPrio(pig, task, v) { pig.prio[task] = v; pig.onPrioChanged(task); UI.dirty(); },
  // t = torre (usa o 1º posto vazio, ou o posto i) ou um posto
  equip(t, kind = 'xbow', i) {
    const tw = t.kind === 'slot' ? t.t : t;
    if (!tw.complete) { UI.toast('Termine a construção da torre primeiro.', 'bad'); return; }
    const s = t.kind === 'slot' ? t : (i !== undefined ? tw.posts[i] : tw.posts.find(o => !o.crossbow));
    if (!s) { UI.toast('Esta torre já tem uma arma.', 'bad'); return; }
    if (s.crossbow) return;
    t = s;
    // armas guardadas mantêm o nível: usa a melhor do estoque; sem nenhuma, fabrica uma nova (nível 1)
    const W = WEAPONS[kind], st = G.wstock[kind]; let lv = 1;
    if (st.length) { const i = st.indexOf(Math.max(...st)); lv = st[i]; st.splice(i, 1); }
    else if (Build.affordable(W.cost)) { for (const k in W.cost) G.res[k] -= W.cost[k]; UI.toast(`Uma nova ${W.name.toLowerCase()} foi fabricada.`); }
    else { UI.toast(`Sem ${W.plural} guardadas. Fabricar custa ${costText(W.cost)}.`, 'bad'); SFX.play('bad'); return; }
    t.crossbow = true; t.weapon = kind; t.wlv = lv; t.cool = 0; SFX.play('build');
    for (const p of G.pigs) if (!p.dead && p.job && (p.job.type === 'guard' || p.job.type === 'idle')) p.abortJob();   // posto novo: quem está sem torre pode subir
    if (!G.pigs.some(p => !p.dead && p.prio.defend > 0)) UI.toast(`${W.name} instalada! Ligue a tarefa Defesa em algum porquinho para operá-la.`, 'bad');
    else UI.toast(`${W.name} instalada! O defensor sobe na torre ao anoitecer.`, 'good');
    UI.dirty();
  },
  unequip(t, i) {
    if (t.kind !== 'slot') t = i !== undefined ? t.posts[i] : t.mainPost;
    if (!t || !t.crossbow) return;
    const W = WEAPONS[t.weapon] || WEAPONS.xbow;
    G.wstock[t.weapon || 'xbow'].push(t.wlv || 1); t.crossbow = false; t.weapon = null; t.wlv = 0;
    if (t.operator && t.operator.slot === t) t.operator.dismount(); else if (t.operator) { t.operator.abortJob(); t.operator = null; }
    UI.toast(`${W.name} removida e guardada (mantém o nível).`); UI.dirty();
  },
  // melhoria da arma: na hora (besta: +1 flecha por disparo; catapulta: área maior)
  weaponUp(t, i) {
    if (t.kind !== 'slot') t = i !== undefined ? t.posts[i] : t.mainPost;
    if (!t || !t.crossbow) return false;
    const W = WEAPONS[t.weapon], u = W.ups[t.wlv || 1]; if (!u) return false;
    if (!Build.affordable(u.cost)) { UI.toast(`Recursos insuficientes: precisa de ${costText(u.cost)}.`, 'bad'); SFX.play('bad'); return false; }
    for (const k in u.cost) G.res[k] -= u.cost[k];
    t.wlv = (t.wlv || 1) + 1; SFX.play('build');
    for (let i = 0; i < 8; i++) spark(t.cx + rnd(-12, 12), t.bottom - platH(t.t) - rnd(0, 20), '#ffe08a');
    UI.toast(`${W.name} nível ${t.wlv}: ${weaponEff(t.weapon, t.wlv)}.`, 'good'); UI.dirty();
    return true;
  },
  upgrade(b, all) {
    const d = upgradeOf(b); if (!d) return;
    const list = all ? G.buildings.filter(o => sameLevel(o, b) && o.complete && !o.ruined && !o.upg && upgradeOf(o)) : [b];
    G.upgNoRoom = false; let n = 0; for (const o of list) if (startUpgrade(o)) n++;
    if (!n) { UI.toast(b.upg ? 'Essa melhoria já está em andamento.' : G.upgNoRoom ? 'Não há espaço para crescer: libere os quadros atrás e dos lados (casa de tijolos e armazém de pedra ficam maiores).' : `Recursos insuficientes: precisa de ${costText(d.cost)}.`, 'bad'); SFX.play('bad'); return; }
    SFX.play('build');
    const builders = G.pigs.filter(p => !p.dead && p.prio.build > 0).length;
    UI.toast(`${n} melhoria(s) marcada(s) → ${d.name}. ${builders ? 'Porquinhos com Construção vão fazer.' : 'Ninguém tem a tarefa Construção ligada!'}`, builders ? 'good' : 'bad');
    UI.dirty();
  },
  urgent(b) { b.urgent = !b.urgent; if (b.urgent) UI.toast(`Reparo de ${b.name} marcado como urgente.`, 'good'); UI.dirty(); },
  // Prioridade: quem constrói/repara faz esta obra (construção, melhoria ou reparo) antes das outras
  orderCart(st) {
    st = st && st.type === 'storage' && (st.lv || 0) >= 1 && st.complete ? st : cartStorage();
    if (!st) { UI.toast('Precisa de um armazém de madeira (ou de pedra) para fazer carrinhos de mão.', 'bad'); return false; }
    if (cartsOrdered() >= cartLimit()) { UI.toast(cartLimit() >= 2 ? 'Já tem os 2 carrinhos de mão.' : 'Já tem 1 carrinho. Melhore um armazém para pedra para ter 2.', 'bad'); return false; }
    if (!Build.affordable(CART.cost)) { UI.toast(`Precisa de ${costText(CART.cost)}.`, 'bad'); return false; }
    for (const k in CART.cost) G.res[k] -= CART.cost[k];
    st.cartJob = { progress: 0, work: CART.work }; st.reservedBy = null; UI.toast('Carrinho de mão encomendado: um porquinho com Construção vai montá-lo no armazém.', 'good');
    for (const p of G.pigs) if (p.job && p.job.type === 'idle') p.abortJob();
    UI.dirty(); return true;
  },
  prio(b) { b.prio = !b.prio; UI.toast(b.prio ? `${b.name}: obra com prioridade.` : `${b.name}: prioridade retirada.`, b.prio ? 'good' : ''); UI.dirty(); },
  demolish(b) {
    if (b.occupants.length) { UI.toast('Tem porquinho dentro da casa!', 'bad'); return; }
    const frac = b.complete ? 0.5 : 1; let back = [];
    for (const k in b.cost) { const v = Math.floor(b.cost[k] * frac); G.res[k] += v; if (v) back.push(`${v} ${RES_NAMES[k]}`); }
    for (const s of b.posts) if (s.crossbow) { G.wstock[s.weapon || 'xbow'].push(s.wlv || 1); s.crossbow = false; s.weapon = null; s.wlv = 0; }
    removeBuilding(b);
    UI.toast(`${b.complete ? 'Demolido' : 'Obra cancelada'}. Devolvido: ${back.join(', ') || 'nada'}.`);
  },
};

/* ============================== 11. CÂMERA + ENTRADA ============================ */
const Cam = {
  x: WORLD_W / 2, y: WORLD_H / 2, z: 1.2,
  reset() { this.x = 32 * TILE; this.y = 22 * TILE; this.z = clamp(Math.min(R.W / (24 * TILE), R.H / (15 * TILE)), 0.7, 1.7); this.clampPos(); },
  // v1.26: a camera nunca mostra o que esta fora do mapa: o zoom minimo faz o mapa preencher a tela e a posicao e presa as bordas
  minZ() { return Math.max(0.5, R.W / WORLD_W, R.H / WORLD_H); },
  clampPos() {
    this.z = Math.max(this.z, this.minZ());
    const hw = R.W / 2 / this.z, hh = R.H / 2 / this.z;
    this.x = clamp(this.x, hw, WORLD_W - hw); this.y = clamp(this.y, hh, WORLD_H - hh);
  },
  zoomAt(sx, sy, f) { const a = R.s2w(sx, sy); this.z = clamp(this.z * f, this.minZ(), 2.8); const b = R.s2w(sx, sy); this.x += a.x - b.x; this.y += a.y - b.y; this.clampPos(); },
};
// v1.54: MOMENTO CLIPAVEL — quando o Lobo Alfa entra na tela pela 1a vez em cada onda: camera vai ate ele e aproxima, o tempo
// fica lento, faixas de cinema + vinheta vermelha + titulo "LOBO ALFA", rugido proprio e tremor (respeita a opcao de tremor).
// Dura ~3 s reais. Nao roda no tutorial nem com menu aberto; no maximo uma vez por onda.
const Clip = {
  t: -1, w: null, from: null, wave: -1, DUR: 3.2,
  get on() { return this.t >= 0; },
  scale() { if (!this.on) return 1; const t = this.t; return t < 0.25 ? 1 - 0.8 * (t / 0.25) : t < 1.9 ? 0.2 : Math.min(1, 0.2 + 0.8 * ((t - 1.9) / 1.0)); },
  seen(w) { const p = R.w2s(w.x, w.y); return p.x > 40 && p.x < R.W - 40 && p.y > 60 && p.y < R.H - 60; },
  begin(w) {
    this.t = 0; this.w = w; this.wave = Waves.num; this.from = { x: Cam.x, y: Cam.y, z: Cam.z };
    SFX.play('alphaentry'); Juice.shake(0.8);
    const el = document.getElementById('clip-moment'); if (el) { el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); }
  },
  update(rdt) {
    if (!this.on) {
      if (!Waves.active || this.wave === Waves.num || Tut.frozen || Tut.key) return;
      const w = G.wolves.find(x => x.type === 'alpha' && !x.dead && !x.flee && this.seen(x));
      if (w) this.begin(w);
      return;
    }
    this.t += rdt; const t = this.t, e = k => k * k * (3 - 2 * k);
    const zin = Math.min(2.4, this.from.z * 1.4), k1 = e(Math.min(1, t / 0.9)), k2 = t > 2.0 ? e(Math.min(1, (t - 2.0) / 1.1)) : 0;
    const w = this.w && !this.w.dead ? this.w : null, tx = w ? w.x : Cam.x, ty = w ? w.y - 14 : Cam.y;
    const mx = this.from.x + (tx - this.from.x) * k1, my = this.from.y + (ty - this.from.y) * k1, mz = this.from.z + (zin - this.from.z) * k1;
    Cam.x = mx + (this.from.x - mx) * k2; Cam.y = my + (this.from.y - my) * k2; Cam.z = mz + (this.from.z - mz) * k2; Cam.clampPos();
    if (t >= this.DUR) { this.t = -1; this.w = null; const el = document.getElementById('clip-moment'); if (el) el.classList.remove('on'); }
  },
};
const Input = {
  keys: {}, mouse: { x: 0, y: 0, wx: 0, wy: 0, pan: false, lx: 0, ly: 0 },
  tp: new Map(), tap: null, pinch: null,   // dedos na tela (toque)
  pinchInfo() { const [a, b] = [...this.tp.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)) }; },
  init() {
    const cv = R.cv;
    addEventListener('keydown', e => {
      SFX.init();
      const k = e.key.toLowerCase(); this.keys[k] = true;
      if (k === ' ' || k === 'p') { e.preventDefault(); if (G.started && !G.over && UI.screen === null) UI.togglePause(); }
      else if (k === 'escape') UI.escape();
      else if (k === 'enter') Build.confirm();
      else if (k === 'b') UI.nextTab();
      else if (k === 'm') UI.act('sound', {});
      else if (k === '1' || k === '2' || k === '3') UI.setSpeed(+k);
      else if (k === 'h') Cam.reset();
      else if (k === 'l') { Luz3D.on = !Luz3D.on; UI.toast(Luz3D.on ? 'Luz 3D (protótipo) ligada' : 'Luz 3D desligada'); }
      else if (k === 'f2') { e.preventDefault(); DEV.act('dev'); }
    });
    addEventListener('keyup', e => { this.keys[e.key.toLowerCase()] = false; });
    addEventListener('blur', () => { this.keys = {}; });
    cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('pointerdown', e => {
      SFX.init(); cv.setPointerCapture(e.pointerId);
      const w = R.s2w(e.offsetX, e.offsetY); this.mouse.wx = w.x; this.mouse.wy = w.y;
      if (e.pointerType === 'touch') {   // celular: toque = clique, arrastar = mover o mapa, dois dedos = zoom
        this.tp.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
        if (this.tp.size >= 2) { this.tap = null; this.mouse.pan = false; this.pinch = this.pinchInfo(); Build.pointerUp(); return; }
        if (!Build.type && !DEV.clickSpawn) { this.tap = { x: e.offsetX, y: e.offsetY }; this.mouse.lx = e.offsetX; this.mouse.ly = e.offsetY; return; }
      }
      if (e.button === 1 || e.button === 2) { this.mouse.pan = true; this.mouse.lx = e.offsetX; this.mouse.ly = e.offsetY; if (e.button === 2 && Build.type && !Build.pending.length) Build.cancel(); return; }
      if (!G.started || UI.screen) return;
      if (DEV.clickSpawn) { DEV.spawnAt(w.x, w.y); return; }
      if (Build.type) { Build.pointerDown(w.x, w.y); return; }
      UI.clickWorld(w.x, w.y);
    });
    cv.addEventListener('pointermove', e => {
      this.mouse.x = e.offsetX; this.mouse.y = e.offsetY; const w = R.s2w(e.offsetX, e.offsetY); this.mouse.wx = w.x; this.mouse.wy = w.y;
      if (e.pointerType === 'touch' && this.tp.has(e.pointerId)) {
        this.tp.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
        if (this.pinch && this.tp.size >= 2) {
          const p = this.pinchInfo(); Cam.zoomAt(p.x, p.y, p.d / this.pinch.d);
          Cam.x -= (p.x - this.pinch.x) / Cam.z; Cam.y -= (p.y - this.pinch.y) / Cam.z; Cam.clampPos(); this.pinch = p; return;
        }
        if (this.tap && Math.hypot(e.offsetX - this.tap.x, e.offsetY - this.tap.y) > 10) { this.tap = null; this.mouse.pan = true; }
      }
      if (this.mouse.pan) { Cam.x -= (e.offsetX - this.mouse.lx) / Cam.z; Cam.y -= (e.offsetY - this.mouse.ly) / Cam.z; this.mouse.lx = e.offsetX; this.mouse.ly = e.offsetY; Cam.clampPos(); }
      Build.pointerMove(w.x, w.y);
    });
    const touchEnd = (e, cancel) => {
      this.tp.delete(e.pointerId); if (this.tp.size < 2) this.pinch = null;
      const t = this.tap; this.tap = null;
      if (t && !cancel && G.started && !UI.screen) { const w = R.s2w(t.x, t.y); UI.clickWorld(w.x, w.y); }
      return this.tp.size > 0;
    };
    cv.addEventListener('pointerup', e => { if (e.pointerType === 'touch' && touchEnd(e)) return; this.mouse.pan = false; Build.pointerUp(); });
    cv.addEventListener('pointercancel', e => { if (e.pointerType === 'touch') touchEnd(e, true); this.mouse.pan = false; Build.pointerUp(); });
    cv.addEventListener('wheel', e => { e.preventDefault(); Cam.zoomAt(e.offsetX, e.offsetY, e.deltaY < 0 ? 1.12 : 1 / 1.12); }, { passive: false });
  },
  updateCamera(rdt) {
    const k = this.keys, sp = 650 / Cam.z * rdt; let dx = 0, dy = 0;
    if (k.w || k.arrowup) dy -= sp; if (k.s || k.arrowdown) dy += sp; if (k.a || k.arrowleft) dx -= sp; if (k.d || k.arrowright) dx += sp;
    if (dx || dy) { Cam.x += dx; Cam.y += dy; Cam.clampPos(); }
  },
};
function pickAt(wx, wy) {
  let best = null, by = -Infinity;
  const consider = (e, y) => { if (y > by) { by = y; best = e; } };
  for (const p of G.pigs) {
    if (p.dead || p.inHouse) continue;
    let px = p.x, py = p.y; if (p.onTower) { px = p.slot ? p.slot.cx : p.onTower.cx; py = p.onTower.bottom - platH(p.onTower); }
    if (wx > px - 14 && wx < px + 14 && wy > py - 30 && wy < py + 12) consider(p, py + 1000);
  }
  if (best) return best;
  for (const w of G.wolves) { if (w.dead || !wolfSeen(w)) continue; if (wx > w.x - 22 && wx < w.x + 22 && wy > w.y - (w.def.boss ? 42 : 32) && wy < w.y + 12) consider(w, w.y + 500); }
  if (best) return best;
  const c = G.camp; if (c && wx >= c.tx * TILE && wx < (c.tx + c.w) * TILE && wy >= c.ty * TILE - CAMP_TIERS[c.lv].hit && wy < (c.ty + c.h) * TILE) return c;
  if (best) return best;
  const tall = { house: 56, tower: 64, storage: 34, fence: 12, gate: 12, farm: 0, well: 36 };
  for (const b of G.buildings) {
    const x0 = b.tx * TILE, y0 = b.ty * TILE - (b.ruined ? 0 : tall[b.type] || 0), x1 = (b.tx + b.w) * TILE, y1 = (b.ty + b.h) * TILE;
    if (wx >= x0 && wx < x1 && wy >= y0 && wy < y1) consider(b, b.bottom);
  }
  if (best) return best;
  const tx = Math.floor(wx / TILE), ty = Math.floor(wy / TILE);
  for (let j = 0; j <= 2; j++) { const n = nodeAt(tx, ty + j); if (n && (j === 0 || (n.kind === 'tree' && n.amount > 0 && j <= 1))) return n; }
  return null;
}

/* PROTÓTIPO de luz 3D (tecla L, começa desligada): só o sol, sobre árvores, pedras, porquinhos e lobos.
   Dois mapas em meia resolução do mundo, refeitos a cada quadro:
   - alt: elevação de cada pixel VISÍVEL (R = altura em px do mundo, G = meia largura de quem é dono do pixel, B = 255 não recebe sombra);
   - occ: altura máxima de quem ocupa cada ponto do CHÃO (elipse na base de cada sprite).
   O shader anda no occ na direção do sol; se achar algo mais alto que o raio, o pixel está na sombra. */
const Luz3D = {
  on: false, gl: null, falhou: false,
  program(frag) {
    const gl = this.gl, sh = (tipo, src) => { const o = gl.createShader(tipo); gl.shaderSource(o, src); gl.compileShader(o); return o; }, pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 uv; void main() { uv = vec2(p.x, -p.y) * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, frag)); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr);
    return gl.getProgramParameter(pr, gl.LINK_STATUS) ? pr : null;
  },
  init() {
    if (this.gl || this.falhou) return !!this.gl;
    const cv = document.createElement('canvas'), gl = cv.getContext('webgl');   // um contexto para o sol e para as luzes da noite
    if (!gl) { this.falhou = true; return false; }
    this.gl = gl;
    const pr = this.program(`
      precision mediump float; varying vec2 uv; uniform sampler2D alt, occ; uniform vec2 tam, sol; uniform float forca;
      void main() {
        vec4 a = texture2D(alt, uv); if (a.b > 0.5) discard;
        float z = a.r * 255.0, meia = a.g * 255.0;
        vec2 p0 = uv * tam + vec2(0.0, z);                       // ponto do chão embaixo do pixel (px do mundo)
        for (int i = 1; i <= 48; i++) {
          float h = z + float(i) * 2.5; vec2 q = p0 + (h - z) * sol;
          if (distance(q, p0) <= meia * 2.0) continue;           // não se sombreia com a própria base
          if (texture2D(occ, q / tam).r * 255.0 >= h) { gl_FragColor = vec4(vec3(0.03, 0.07, 0.2) * forca, forca); return; }
        }
        discard;
      }`);
    if (!pr) { this.gl = null; this.falhou = true; return false; }
    this.solPr = pr;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    this.u = {}; for (const n of ['alt', 'occ', 'tam', 'sol', 'forca']) this.u[n] = gl.getUniformLocation(pr, n);
    gl.uniform1i(this.u.alt, 0); gl.uniform1i(this.u.occ, 1);
    this.tex = [0, 1].map(i => {
      const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      return x;
    });
    this.alt = document.createElement('canvas'); this.occ = document.createElement('canvas'); this.cv = cv; this.gl = gl;
    return true;
  },
  // sprite pintado com a própria elevação (guardado no sprite); null quando o navegador não deixa ler os pixels
  elevacao(s, modo) {
    const chave = 'mapa_' + modo, recebe = modo !== 'chapado';
    if (s[chave] !== undefined) return s[chave];
    const W = s.cv.width, H = s.cv.height, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'); g.drawImage(s.cv, 0, 0);
    let img; try { img = g.getImageData(0, 0, W, H); } catch (e) { return s[chave] = null; }
    const d = img.data, meia = modo === 'obra' ? 2 : Math.min(255, Math.round(W * ART * 0.35));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (d[i + 3] < 128) { d[i + 3] = 0; continue; }
      d[i] = recebe ? clamp((s.ay - y) * ART, 0, 255) : 0; d[i + 1] = recebe ? meia : 0; d[i + 2] = recebe ? 0 : 255; d[i + 3] = 255;
    }
    g.putImageData(img, 0, 0); return s[chave] = c;
  },
  // ---------- noite: sombras de fogueira, tochas e casas pelo mesmo heightmap ----------
  // mapas uma vez por quadro; devolve false sem WebGL ou via file:// (ficam as sombras geométricas)
  nightMaps() {
    if (!this.init()) return false;
    if (!this.luzPr) {
      const gl = this.gl;
      this.luzPr = this.program(`
        precision mediump float; varying vec2 uv; uniform sampler2D alt, occ; uniform vec2 tam, luz; uniform float altura, livre;
        void main() {
          vec4 a = texture2D(alt, uv); float z = a.r * 255.0, meia = a.g * 255.0;
          vec2 p0 = uv * tam + vec2(0.0, z);
          for (int i = 1; i <= 40; i++) {
            float f = float(i) / 40.0; vec2 q = mix(p0, luz, f);
            if (distance(q, luz) <= livre) break;
            if (distance(q, p0) <= meia * 2.0) continue;
            if (texture2D(occ, q / tam).r * 255.0 >= mix(z, altura, f)) { gl_FragColor = vec4(0.0, 0.0, 0.0, 0.85); return; }
          }
          discard;
        }`);
      if (!this.luzPr) return false;
      this.lu = {}; for (const n of ['alt', 'occ', 'tam', 'luz', 'altura', 'livre']) this.lu[n] = gl.getUniformLocation(this.luzPr, n);
    }
    const L = [], a = R.s2w(0, 0), b = R.s2w(R.W, R.H), perto = (x, y) => x > a.x - 200 && x < b.x + 200 && y > a.y - 200 && y < b.y + 260;
    for (const n of G.nodes) if (n.amount > 0 && perto(n.cx, n.cy)) L.push([n.ty * TILE + TILE - 2, 0, n]);
    for (const e of G.buildings) if (e.complete && !e.ruined && e.type !== 'road' && e.type !== 'farm' && perto(e.cx, e.cy)) L.push([e.bottom - 1, 1, e]);
    for (const p of G.pigs) if (!p.dead && !p.inHouse && !p.onTower) L.push([p.y + 8, 2, p]);
    for (const w of G.wolves) if (!w.dead && w.vis > 0.02) L.push([w.y + 8, 3, w]);
    L.sort((p, q) => p[0] - q[0]);
    return this.maps(L, true);
  },
  // máscara de sombra de uma luz, no formato de R.shadowOf: cv de lado l_R, 1 pixel = 2 px do mundo, centrada na chama
  lightMask(l, cv, lado) {
    const gl = this.gl, A = this.area, sx = Math.floor((l.x - lado - A.x) / 2), sy = Math.floor((l.y - lado - A.y) / 2), w = A.w / 2, h = A.h / 2;
    gl.useProgram(this.luzPr); gl.viewport(0, 0, w, h);
    gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.max(0, sx), Math.max(0, h - sy - lado), Math.max(0, Math.min(w, sx + lado) - Math.max(0, sx)), Math.max(0, Math.min(h, sy + lado) - Math.max(0, sy)));
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1i(this.lu.alt, 0); gl.uniform1i(this.lu.occ, 1); gl.uniform2f(this.lu.tam, A.w, A.h);
    gl.uniform2f(this.lu.luz, l.bx - A.x, l.by - A.y); gl.uniform1f(this.lu.altura, l.altura); gl.uniform1f(this.lu.livre, l.livre);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST);
    cv.getContext('2d').drawImage(this.cv, sx, sy, lado, lado, 0, 0, lado, lado);
  },
  // L = objetos visíveis já em ordem de profundidade. Devolve false se não deu para desenhar (aí ficam as sombras antigas).
  draw(L) {
    const sol = R.sun(); if (!this.on || sol.alpha <= 0.01 || !this.init() || !this.maps(L, false)) return false;
    const gl = this.gl, A = this.area;
    gl.useProgram(this.solPr); gl.viewport(0, 0, A.w / 2, A.h / 2); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(this.u.tam, A.w, A.h); gl.uniform2f(this.u.sol, sol.c, sol.d); gl.uniform1f(this.u.forca, sol.alpha * 1.4);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return true;
  },
  // desenha os dois mapas e manda para a placa de vídeo. De noite as construções também fazem e recebem sombra.
  maps(L, noite) {
    const gl = this.gl, M = 160, a = R.s2w(0, 0), b = R.s2w(R.W, R.H);
    const x0 = Math.floor((a.x - M) / 2) * 2, y0 = Math.floor((a.y - M) / 2) * 2, w = Math.ceil((b.x - x0 + M) / 2), h = Math.ceil((b.y - y0 + M) / 2);
    for (const c of [this.alt, this.occ, this.cv]) if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const A = this.alt.getContext('2d'), O = this.occ.getContext('2d');
    for (const [c, g] of [[this.alt, A], [this.occ, O]]) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.setTransform(0.5, 0, 0, 0.5, -x0 / 2, -y0 / 2); g.imageSmoothingEnabled = false; }
    O.globalCompositeOperation = 'lighten';
    for (const [, k, e] of L) {
      const muro = k === 1 && (e.type === 'fence' || e.type === 'gate'), obra = k === 1 && !muro;
      const o = obra ? { s: R.buildingSprite(e), x: e.cx, y: e.bottom, flip: false } : R.casterSprite(k, e);
      if (muro && noite) { O.fillStyle = 'rgb(22,0,0)'; O.fillRect(e.tx * TILE + 9, e.ty * TILE + 9, e.w * TILE - 18, e.h * TILE - 18); }
      if (!o || !o.s) continue;
      const img = this.elevacao(o.s, obra ? (noite ? 'obra' : 'chapado') : 'vivo'); if (!img) return false;
      A.save(); A.translate(Math.round(o.x), Math.round(o.y)); if (o.flip) A.scale(-1, 1);
      A.drawImage(img, -o.s.ax * ART, -o.s.ay * ART, img.width * ART, img.height * ART); A.restore();
      const alt = Math.min(255, Math.round(o.s.ay * ART * 0.8));
      O.fillStyle = `rgb(${alt},0,0)`;
      if (obra) { if (noite) O.fillRect(e.tx * TILE + 4, e.ty * TILE + 4, e.w * TILE - 8, e.h * TILE - 8); continue; }
      const rx = o.s.cv.width * ART * 0.3, ry = rx * 0.5; O.beginPath(); O.ellipse(o.x, o.y - ry * 0.6, rx, ry, 0, 0, 7); O.fill();
    }
    [this.alt, this.occ].forEach((c, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, this.tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); });
    this.area = { x: x0, y: y0, w: w * 2, h: h * 2 };
    return true;
  },
};
/* ================================ 12. RENDERIZAÇÃO =============================== */
const R = {
  cv: null, g: null, light: null, lg: null, dpr: 1, W: 800, H: 600, t: 0,
  init() {
    this.cv = document.getElementById('game'); this.g = this.cv.getContext('2d');
    this.light = document.createElement('canvas'); this.lg = this.light.getContext('2d');
    this.resize(); addEventListener('resize', () => { this.resize(); Cam.clampPos(); UI.layout(); try { this.draw(0); } catch (e) { ERRORS.push(e.message); } });
  },
  resize() {
    this.dpr = Math.min(2, window.devicePixelRatio || 1); this.W = innerWidth || 800; this.H = innerHeight || 600;
    for (const c of [this.cv, this.light]) { c.width = Math.round(this.W * this.dpr); c.height = Math.round(this.H * this.dpr); }
  },
  w2s(x, y) { return { x: (x - Cam.x) * Cam.z + this.W / 2, y: (y - Cam.y) * Cam.z + this.H / 2 }; },
  s2w(sx, sy) { return { x: (sx - this.W / 2) / Cam.z + Cam.x, y: (sy - this.H / 2) / Cam.z + Cam.y }; },
  worldXf() { const z = Cam.z * this.dpr; this.g.setTransform(z, 0, 0, z, this.dpr * (this.W / 2 - Cam.x * Cam.z), this.dpr * (this.H / 2 - Cam.y * Cam.z)); this.g.imageSmoothingEnabled = false; },
  drawPuff(g, p, al) {   // baforada redonda em degraus: cresce enquanto some, com sombra embaixo
    const r = Math.max(4, Math.round(p.s * (0.55 + 0.45 * (1 - al)) / 2) * 2), x = Math.round(p.x / 2) * 2, y = Math.round(p.y / 2) * 2;
    const bola = (dy, cor) => { g.fillStyle = cor; for (let j = -r; j < r; j += 2) { const m = Math.floor(Math.sqrt(Math.max(0, r * r - (j + 1) * (j + 1))) / 2) * 2; g.fillRect(x - m, y + j + dy, m * 2, 2); } };
    g.globalAlpha = Math.min(1, al * 1.4) * 0.9; bola(2, '#b89a68'); bola(0, p.c);
    g.fillStyle = '#f8efd6'; g.fillRect(x - Math.round(r / 4) * 2, y - Math.round(r / 4) * 2, Math.round(r / 4) * 2, 2); g.globalAlpha = 1;
  },
  draw(rdt) {
    this.t += rdt;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#1f3319'; g.fillRect(0, 0, this.cv.width, this.cv.height);
    if (!World.ground) return;
    Cam.clampPos();
    const cx0 = Cam.x, cy0 = Cam.y; Cam.x += Juice.ox / Cam.z; Cam.y += Juice.oy / Cam.z;   // tremor: a câmera sai do lugar só durante o desenho
    this.worldXf();
    const a = this.s2w(0, 0), b = this.s2w(this.W, this.H), V = { x0: a.x - 80, y0: a.y - 60, x1: b.x + 80, y1: b.y + 160 };
    const inV = (x, y) => x > V.x0 && x < V.x1 && y > V.y0 && y < V.y1;
    g.drawImage(World.ground, 0, 0, WORLD_W, WORLD_H);
    Ambient.t = this.t; Ambient.drawFish(g, rdt);
    // camada plana
    for (const bd of G.buildings) if (bd.type === 'road' && inV(bd.cx, bd.cy)) this.drawRoad(bd);
    for (const bd of G.buildings) if (bd.type === 'farm') this.drawFarm(bd);
    for (const bd of G.buildings) if (!bd.complete) { g.fillStyle = 'rgba(110,70,30,.35)'; g.fillRect(bd.tx * TILE, bd.ty * TILE, bd.w * TILE, bd.h * TILE); }
    // ordenação por profundidade (y)
    const L = [];
    for (const n of G.nodes) if (inV(n.cx, n.cy)) L.push([n.ty * TILE + TILE - (n.kind === 'tree' ? 2 : 4), 0, n]);
    for (const p of G.piles) if (inV(p.cx, p.cy)) L.push([p.ty * TILE + 20, 7, p]);
    for (const bd of G.buildings) if (bd.type !== 'farm' && bd.type !== 'road' && inV(bd.cx, bd.cy)) L.push([bd.bottom - 1, 1, bd]);
    for (const p of G.pigs) if (!p.dead && !p.inHouse && !p.onTower) L.push([p.y + 8, 2, p]);
    Fog.update(rdt);
    for (const w of G.wolves) if (w.vis > 0.02) L.push([w.y + 8, 3, w]);
    for (const gr of G.graves) L.push([gr.y + 6, 4, gr]);
    for (const t of G.torches) L.push([t.y, 5, t]);
    if (G.camp) L.push([G.camp.bottom - 6, 6, G.camp]);
    if (G.rabbit) L.push([G.rabbit.y + 8, 8, G.rabbit]);
    Ambient.critters(g, rdt, V, clamp(1 - Clock.darkness() / 0.3, 0, 1));
    for (const c of Ambient.q) L.push([c.y, 9, c]);
    L.sort((p, q) => p[0] - q[0]);
    this.drawWater(L, V);
    const tresD = Luz3D.draw(L);
    this.drawCastShadows(L, tresD);
    for (const p of G.particles) if (p.ground) this.drawPuff(g, p, clamp(p.life / p.max, 0, 1));
    for (const [, k, e] of L) {
      if (k === 0) this.drawNode(e); else if (k === 1) this.drawBuilding(e); else if (k === 2) this.drawPig(e, e.x, e.y + 10);
      else if (k === 3) this.drawWolf(e); else if (k === 4) drawSpr(g, sprite('grave', () => mk(artGrave(), 6, 13)), e.x, e.y + 8);
      else if (k === 6) this.drawCamp(e);
      else if (k === 7) this.drawPile(e);
      else if (k === 8) Fauna.draw(g, e);
      else if (k === 9) e.draw();
      else this.drawTorch(e);
    }
    if (tresD) { const a = Luz3D.area; g.imageSmoothingEnabled = false; g.drawImage(Luz3D.cv, a.x, a.y, a.w, a.h); }
    // projéteis
    for (const pr of G.projectiles) {
      if (pr.rock) {   // pedra da catapulta: sombra no chão + pedra girando
        g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(pr.gx, pr.gy, 7, 3, 0, 0, 7); g.fill();
        g.save(); g.translate(pr.x, pr.y); g.rotate(pr.ang); g.fillStyle = '#24151c'; g.fillRect(-6, -5, 12, 10); g.fillStyle = '#8f949f'; g.fillRect(-5, -4, 10, 8); g.fillStyle = '#c9ced6'; g.fillRect(-4, -4, 4, 3); g.fillStyle = '#6e727d'; g.fillRect(1, 1, 4, 3); g.restore();
        continue;
      }
      if (pr.wolf) {   // flecha do lobo: madeira escura, ponta de pedra, penas verdes
        g.save(); g.translate(pr.x, pr.y); g.rotate(pr.ang); g.fillStyle = '#5a3a1e'; g.fillRect(-11, -1, 11, 2); g.fillStyle = '#9aa0aa'; g.fillRect(0, -2, 3, 4); g.fillStyle = '#4f7a3a'; g.fillRect(-12, -3, 3, 2); g.fillRect(-12, 1, 3, 2); g.restore();
        continue;
      }
      g.strokeStyle = 'rgba(255,240,200,.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(pr.px - Math.cos(pr.ang) * 10, pr.py - Math.sin(pr.ang) * 10); g.lineTo(pr.x, pr.y); g.stroke();
      g.save(); g.translate(pr.x, pr.y); g.rotate(pr.ang); g.fillStyle = '#6b4220'; g.fillRect(-12, -1, 12, 2); g.fillStyle = '#e8ecf0'; g.fillRect(0, -2, 4, 4); g.fillStyle = '#e04a3a'; g.fillRect(-13, -3, 3, 2); g.fillRect(-13, 1, 3, 2); g.restore();
    }
    // partículas
    for (const p of G.particles) {
      if (p.fly) continue;
      const al = clamp(p.life / p.max, 0, 1);
      if (p.puff) { if (!p.ground) this.drawPuff(g, p, al); continue; }
      if (p.ring) { const k = 1 - al; g.globalAlpha = al; g.strokeStyle = p.c; g.lineWidth = 3; g.beginPath(); g.ellipse(p.x, p.y, p.ring * (0.45 + 0.55 * k), p.ring * (0.45 + 0.55 * k) * 0.42, 0, 0, 7); g.stroke(); continue; }
      if (p.bolt !== undefined) { g.save(); g.globalAlpha = al; g.translate(p.x, p.y); g.rotate(p.bolt); g.fillStyle = '#6b4220'; g.fillRect(-10, -1, 10, 2); g.restore(); continue; }
      g.globalAlpha = p.smoke ? al * 0.5 : al; g.fillStyle = p.c; const s = p.smoke ? p.s + (1 - al) * 8 : p.s; if (p.leaf) g.fillRect(Math.round(p.x - 2), Math.round(p.y - 1), 4, 2); else g.fillRect(Math.round(p.x - s / 2), Math.round(p.y - s / 2), s, s);
    }
    g.globalAlpha = 1;
    // iluminação noturna
    const d = Clock.darkness();
    Ambient.drawSky(g, rdt, V, clamp(1 - d / 0.3, 0, 1));
    // névoa do anoitecer: avança em tempo real (não pula quando o relógio acelera); abrir o jogo já de noite começa com ela inteira
    const noiteFechada = Clock.min >= 18 * 60 || Clock.min < 5 * 60;
    this.fogP = !noiteFechada ? 0 : this.fogP === undefined ? 1 : Math.min(1, this.fogP + rdt / FOG_SWEEP);
    const frente = this.dawnX();
    if (frente !== null) { this.drawSunLight(); this.drawLighting(0.62, frente); }   // amanhecendo: a escuridão cobre também a cor do sol no lado ainda escuro
    else { if (d > 0.01) this.drawLighting(d); this.drawSunLight(); }
    this.worldXf();
    if (d > 0.2) for (const p of G.particles) if (p.fly) { const al = Math.sin(clamp(p.life / p.max, 0, 1) * Math.PI) * (d / 0.62); g.globalAlpha = al * 0.35; g.fillStyle = '#dfff7a'; g.fillRect(p.x - 3, p.y - 3, 6, 6); g.globalAlpha = al; g.fillRect(p.x - 1, p.y - 1, 2, 2); }
    g.globalAlpha = 1;
    this.drawOverlays();
    Cam.x = cx0; Cam.y = cy0;
  },
  silhouette(s) {
    if (!s.sil) { const c = document.createElement('canvas'); c.width = s.cv.width; c.height = s.cv.height; const q = c.getContext('2d'); q.drawImage(s.cv, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#000'; q.fillRect(0, 0, c.width, c.height); s.sil = c; }
    return s.sil;
  },
  // sprite, base (x, y) e lado de quem projeta sombra e reflexo; null para quem não projeta (cercas têm sombra própria)
  casterSprite(k, e) {
    let s = null, x = 0, y = 0, flip = false;
    if (k === 0 && e.amount > 0) { const t = e.kind === 'tree'; s = t ? propSpr('tree' + e.variant) : propSpr('rock' + e.variant + (e.amount > e.max * 0.5 ? '' : 's')); x = e.cx; y = e.ty * TILE + TILE - (t ? 1 : 2); flip = !!e.flip; }
    else if (k === 1 && e.complete && e.type !== 'fence' && e.type !== 'gate') { s = this.buildingSprite(e); x = e.cx; y = e.bottom; }
    else if (k === 2) { s = pigSprite(e.def.id, this.pigFrame(e)); x = e.x; y = e.y + 10; flip = e.dir < 0; }
    else if (k === 3 && !e.dead) { const W = WOLF_SHEET[e.def.look]; if (W && imgReady('wolf_' + e.def.look)) { s = wolfSheetSprite(e.def.look, wolfFrame(e, W), 0); x = e.x; y = e.y + 10; flip = e.dir < 0; } }
    return s ? { s, x, y, flip } : null;
  },
  // área de água de cada lago (recorte dos reflexos) e pontos onde a água cintila; calculado uma vez por mapa
  waterCache() {
    if (this.wc && this.wc.ground === World.ground) return this.wc;
    const clip = new Path2D(), glints = [], r = mulberry32(977);
    for (const p of World.ponds) {
      const x0 = p.tx * TILE, y0 = p.ty * TILE, x1 = x0 + p.rows[0].length * TILE, y1 = y0 + p.rows.length * TILE;
      for (let y = y0; y < y1; y += 4) for (let x = x0, ini = null; x <= x1; x += 4) {
        const w = x < x1 && Ambient.water(x + 2, y + 2);
        if (w && ini === null) ini = x; else if (!w && ini !== null) { clip.rect(ini, y, x - ini, 4); ini = null; }
      }
      for (let n = 0, k = 0; n < 40 && k < 600; k++) {
        const x = x0 + Math.floor(r() * (x1 - x0) / 2) * 2, y = y0 + Math.floor(r() * (y1 - y0) / 2) * 2;
        if (Ambient.water(x - 6, y) && Ambient.water(x + 10, y) && Ambient.water(x, y - 6) && Ambient.water(x, y + 8)) { glints.push({ x, y, fase: r() * 6.28, vel: 1.2 + r() * 1.6 }); n++; }
      }
    }
    return this.wc = { ground: World.ground, clip, glints };
  },
  // reflexo de quem está na margem (sprite de cabeça para baixo, só dentro da água) e cintilação
  drawWater(L, V) {
    const g = this.g, wc = this.waterCache();
    g.save(); g.clip(wc.clip); g.globalAlpha = 0.28;
    const perto = (x, y) => World.ponds.some(p => x > p.tx * TILE - 96 && x < (p.tx + p.rows[0].length) * TILE + 96 && y > p.ty * TILE - 96 && y < (p.ty + p.rows.length) * TILE + 96);
    for (const [, k, e] of L) {
      const px = e.cx ?? e.x, py = e.bottom ?? e.cy ?? e.y; if (!perto(px, py)) continue;
      const o = this.casterSprite(k, e); if (!o) continue;
      const { s, x, y, flip } = o, balanco = Math.round(Math.sin(this.t * 2 + x * 0.05)) * 2;
      g.save(); g.translate(Math.round(x) + balanco, Math.round(y)); g.scale(flip ? -1 : 1, -1);
      g.drawImage(s.cv, -s.ax * ART, -s.ay * ART, s.cv.width * ART, s.cv.height * ART); g.restore();
    }
    g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = '#f8fdfe';
    const forca = 1 - Clock.darkness();
    for (const p of wc.glints) {
      if (p.x < V.x0 || p.x > V.x1 || p.y < V.y0 || p.y > V.y1) continue;
      const a = Math.sin(this.t * p.vel + p.fase); if (a < 0.6) continue;
      g.globalAlpha = (a - 0.6) / 0.4 * 0.8 * forca; g.fillRect(p.x, p.y, a > 0.9 ? 6 : 4, 2);
    }
    g.restore();
  },
  // Sombras projetadas no chão (luz vinda da direita): a silhueta do próprio sprite, achatada e inclinada para a esquerda.
  // Todas vão numa camada só, desenhada antes dos objetos, para sombras sobrepostas não escurecerem em dobro.
  // sol nasce à esquerda (manhã: sombra para a direita, comprida), passa pelo alto ao meio-dia e se põe à direita
  sun() {
    const frac = clamp((Clock.min - DAY_START) / (PREP_START - DAY_START), 0, 1), baixo = Math.abs(1 - 2 * frac);
    return { c: lerp(-1.1, 1.1, frac), d: 0.26 + 0.2 * baixo, alpha: 0.27 * (1 - clamp(Clock.darkness() / 0.45, 0, 1)) };
  },
  // v0.98: cor da luz — rosada e dourada ao amanhecer (sol à esquerda), laranja e roxa ao entardecer (sol à direita)
  drawSunLight() {
    const h = Clock.min / 60, forca = (ini, pico, fim) => h <= ini || h >= fim ? 0 : h < pico ? (h - ini) / (pico - ini) : (fim - h) / (fim - pico);
    const manha = forca(5, 6.8, 9.5), tarde = forca(15.5, 17.8, 20);
    if (manha <= 0 && tarde <= 0) return;
    const g = this.g, W = g.canvas.width, H = g.canvas.height;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    const tingir = (modo, x0, x1, cores) => {
      const gr = g.createLinearGradient(x0, 0, x1, H * 0.35); cores.forEach(([p, c]) => gr.addColorStop(p, c));
      g.globalCompositeOperation = modo; g.fillStyle = gr; g.fillRect(0, 0, W, H);
    };
    if (manha > 0) {
      const a = v => (v * manha).toFixed(3);
      tingir('multiply', 0, W, [[0, `rgba(255,206,160,${a(0.6)})`], [1, `rgba(198,176,232,${a(0.6)})`]]);       // dourado → lilás
      tingir('screen', 0, W * 0.8, [[0, `rgba(255,190,140,${a(0.42)})`], [0.55, `rgba(255,150,170,${a(0.14)})`], [1, 'rgba(255,150,170,0)']]);
    }
    if (tarde > 0) {
      const a = v => (v * tarde).toFixed(3);
      tingir('multiply', W, 0, [[0, `rgba(255,152,84,${a(0.68)})`], [1, `rgba(150,108,190,${a(0.68)})`]]);      // laranja → roxo
      tingir('screen', W, W * 0.2, [[0, `rgba(255,140,50,${a(0.45)})`], [0.5, `rgba(235,80,80,${a(0.16)})`], [1, 'rgba(235,80,80,0)']]);
    }
    g.restore();
  },
  drawCastShadows(L, soConstrucoes = false) {
    const g = this.g, cv = g.canvas, sol = this.sun();
    if (sol.alpha <= 0.01) return;
    if (!this.shCv || this.shCv.width !== cv.width || this.shCv.height !== cv.height) { this.shCv = document.createElement('canvas'); this.shCv.width = cv.width; this.shCv.height = cv.height; }
    const S = this.shCv.getContext('2d'); S.setTransform(1, 0, 0, 1, 0, 0); S.clearRect(0, 0, cv.width, cv.height); S.setTransform(g.getTransform()); S.imageSmoothingEnabled = false;
    let any = false;
    for (const [, k, e] of L) {
      if (k === 1 && e.complete && (e.type === 'fence' || e.type === 'gate')) { wallShadow(S, e, sol); any = true; continue; }
      if (soConstrucoes && k !== 1) continue;
      const o = this.casterSprite(k, e); if (!o) continue;
      const { s, x, y, flip } = o;
      S.save(); S.translate(Math.round(x), Math.round(y)); S.transform(1, 0, sol.c, sol.d, 0, 0); if (flip) S.scale(-1, 1);
      S.drawImage(this.silhouette(s), -s.ax * ART, -s.ay * ART, s.cv.width * ART, s.cv.height * ART); S.restore(); any = true;
    }
    if (!any) return;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = sol.alpha; g.drawImage(this.shCv, 0, 0); g.restore();
  },
  drawNode(n) {
    const g = this.g, x = n.cx + (n.shake > 0 ? Math.sin(n.shake * 60) * 2 : 0);
    if (n.kind === 'tree') {
      if (n.amount > 0) { if (!imgReady('tree' + n.variant)) { g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(n.cx, n.ty * TILE + 28, 18, 6, 0, 0, 7); g.fill(); } const a = propSpr('tree' + n.variant) || sprite('tree' + n.variant, () => mk(artTree(n.variant % 3), 15, 39)), ay = n.ty * TILE + TILE - 1; drawSpr(g, a, x, ay, !!n.flip); this.sunOn(a, x, ay, !!n.flip); }
      else drawSpr(g, sprite('stump', () => mk(artStump(), 7, 9)), n.cx, n.ty * TILE + 26, !!n.flip);
    } else {
      const big = n.amount > n.max * 0.5;
      if (n.amount > 0) { const r = propSpr('rock' + n.variant + (big ? '' : 's')) || sprite('rock' + (big ? 1 : 0), () => mk(artRock(big), 11, 15)), ry = n.ty * TILE + TILE - 2; drawSpr(g, r, x, ry, !!n.flip); this.sunOn(r, x, ry, !!n.flip); }
      else { g.fillStyle = '#8f949f'; g.fillRect(n.cx - 6, n.cy + 6, 4, 3); g.fillRect(n.cx + 3, n.cy + 8, 3, 2); }
    }
  },
  drawPile(p) {
    const g = this.g, n = p.amount >= 5 ? 3 : p.amount >= 3 ? 2 : 1;
    g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(p.cx, p.cy + 12, 13, 4, 0, 0, 7); g.fill();
    if (isCrop(p.type)) {   // colheita no chão: cenouras (ícone) ou feixes de palha, 1 a 3 conforme o tamanho do monte
      const k = p.amount >= 8 ? 3 : p.amount >= 4 ? 2 : 1, off = [[0, 0], [-8, -3], [8, -2]];
      for (let i = k - 1; i >= 0; i--) {
        const [ox, oy] = off[i], x = p.cx + ox, y = p.cy + 13 + oy;
        if (p.type === 'straw' && imgReady('sheaf')) drawSpr(g, sprite('sheaf', () => ({ cv: PROP_IMG.sheaf, ax: PROP_IMG.sheaf.naturalWidth / 2, ay: PROP_IMG.sheaf.naturalHeight - 1 })), x, y, (i + p.seed) % 2 === 1);
        else drawSpr(g, iconSpr(p.type), x, y - 3, false, 1.2);
      }
      return;
    }
    drawSpr(g, sprite(`pile|${p.type}|${n}|${p.seed}`, () => p.type === 'wood' ? mk(artGroundLogs(n, p.seed), 9, 11) : mk(artGroundStones(n, p.seed), 8, 9)), p.cx, p.cy + 13);
  },
  drawFarm(b) {
    const g = this.g, stage = b.stage === 'growing' ? (b.growth < 0.4 ? 'sprout' : 'mid') : b.stage;
    if (!b.complete) { g.globalAlpha = 0.45; }
    drawFarmArt(g, stage, b.dry, b.tx * TILE, b.ty * TILE, b.crop); g.globalAlpha = 1;
    if (b.complete && b.dry && b.stage === 'growing') this.bubble(b.cx, b.ty * TILE - 4, '💧', '#7fc4ff');
    if (b.complete && b.stage === 'ripe') this.bubble(b.cx, b.ty * TILE - 4, '!', '#ffd23f');
    if (!b.complete) this.drawSiteBits(b);
  },
  // Caminho (1 ladrilho, plano no chão): borda só nos lados sem caminho vizinho. Terra = chão batido com pedrinhas;
  // madeira = tábuas atravessadas; pedra = calçamento. Pixel de arte = 2 px do mundo.
  drawRoad(b) {
    const g = this.g, X = b.tx * TILE, Y = b.ty * TILE, lv = b.lv || 0, nb = (dx, dy) => { const o = buildingAt(b.tx + dx, b.ty + dy); return !!(o && o.type === 'road' && !o.removed); };
    const N = nb(0, -1), S = nb(0, 1), W = nb(-1, 0), E = nb(1, 0), vert = (N || S) && !(W || E);
    const sheet = lv === 0 ? 'road_dirt' : lv === 2 ? 'road_stone' : (vert ? 'road_wood_v' : 'road_wood_h');
    if (imgReady(sheet)) {                          // autotile: cada quarto escolhe canto externo, borda, canto interno ou miolo
      const im = PROP_IMG[sheet], vo = 32 * Math.floor(hash2(b.tx, b.ty, 5) * 4);
      if (!b.complete) g.globalAlpha = 0.5;
      for (let qy = 0; qy < 2; qy++) for (let qx = 0; qx < 2; qx++) {
        const hN = qx ? E : W, vN = qy ? S : N, dN = nb(qx ? 1 : -1, qy ? 1 : -1);
        let sx, sy;
        if (!hN && !vN) { sx = qx * 24; sy = 16 + qy * 24; }                       // canto externo
        else if (hN && !vN) { sx = qx ? 8 : 16; sy = 16 + qy * 24; }               // borda de cima/baixo
        else if (!hN && vN) { sx = qx * 24; sy = 16 + (qy ? 8 : 16); }             // borda dos lados
        else if (!dN) { sx = 16 + qx * 8; sy = qy * 8; }                           // canto interno
        else { sx = qx ? 8 : 16; sy = 16 + (qy ? 8 : 16); }                        // miolo
        g.drawImage(im, vo + sx, sy, 8, 8, X + qx * 16, Y + qy * 16, 16, 16);
      }
      g.globalAlpha = 1; return;
    }
    const PAL = [{ edge: '#6e4a2a', base: '#a8794a', a: '#8c6238', b: '#c49562' }, { edge: '#4e3018', base: '#b5814a', a: '#6b4423', b: '#d3a26a' }, { edge: '#363840', base: '#575a66', a: '#a1a2ab', b: '#d4d4d7' }][lv];
    const x0 = X + (W ? 0 : 4), x1 = X + TILE - (E ? 0 : 4), y0 = Y + (N ? 0 : 4), y1 = Y + TILE - (S ? 0 : 4);
    if (!b.complete) g.globalAlpha = 0.5;
    g.fillStyle = PAL.edge; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    const i0 = x0 + (W ? 0 : 2), i1 = x1 - (E ? 0 : 2), j0 = y0 + (N ? 0 : 2), j1 = y1 - (S ? 0 : 2);
    g.fillStyle = PAL.base; g.fillRect(i0, j0, i1 - i0, j1 - j0);
    g.save(); g.beginPath(); g.rect(i0, j0, i1 - i0, j1 - j0); g.clip();
    if (lv === 0) {
      for (let k = 0; k < 7; k++) { const px = X + 2 * Math.floor(hash2(b.tx, b.ty, 11 + k) * 16), py = Y + 2 * Math.floor(hash2(b.tx, b.ty, 31 + k) * 16); g.fillStyle = k < 4 ? PAL.a : PAL.b; g.fillRect(px, py, 2, 2); }
    } else if (lv === 1) {
      g.fillStyle = PAL.a; for (let k = 0; k <= 32; k += 8) { if (vert) g.fillRect(X, Y + k, TILE, 2); else g.fillRect(X + k, Y, 2, TILE); }
      g.fillStyle = PAL.b; for (let k = 2; k < 32; k += 8) { if (vert) { g.fillRect(X + 4, Y + k + 2, 2, 2); g.fillRect(X + 26, Y + k + 2, 2, 2); } else { g.fillRect(X + k + 2, Y + 4, 2, 2); g.fillRect(X + k + 2, Y + 26, 2, 2); } }
    } else {
      for (let r = 0; r < 3; r++) for (let c = -1; c < 3; c++) { const sx = X + c * 12 + (r % 2 ? 6 : 0) + 2, sy = Y + r * 11 + 1; g.fillStyle = PAL.a; g.fillRect(sx, sy, 10, 9); g.fillStyle = PAL.b; g.fillRect(sx, sy, 4, 2); }
    }
    g.restore(); g.globalAlpha = 1;
  },
  bubble(x, y, txt, col) {
    const g = this.g, bob = Math.sin(this.t * 4) * 2, ic = { '\u{1F4A7}': 'ind_drop', '!': 'ind_bang', '\u2605': 'ind_star' }[txt];
    if (ic && imgReady(ic)) { const im = PROP_IMG[ic], s = 2; g.drawImage(im, Math.round(x - im.naturalWidth * s / 2), Math.round(y - 2 + bob - im.naturalHeight * s), im.naturalWidth * s, im.naturalHeight * s); return; }   // v1.13: pixel art (assets/props/ind_*.png); o desenho abaixo e so reserva g.fillStyle = '#24151c'; g.fillRect(x - 8, y - 16 + bob, 16, 14); g.fillStyle = col; g.fillRect(x - 6, y - 14 + bob, 12, 10);
    g.font = '14px "Jersey 15"'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#000'; g.strokeText(txt === '💧' ? '~' : txt, x, y - 6 + bob); g.fillStyle = '#fff'; g.fillText(txt === '💧' ? '~' : txt, x, y - 6 + bob); g.textAlign = 'start';
  },
  houseSprite(b) { const dl = b.complete ? b.dmgLvl : 0; return b.ruined ? sprite('ruins' + b.style, () => mk(artRuins(b.style), 24, 30)) : (bldSpr('house_' + b.style, dl) || sprite(`house|${b.style}|${dl}`, () => mk(artHouse(b.style, dl), 24, 60))); },
  buildingSprite(b) {
    if (b.type === 'house') return this.houseSprite(b);
    const dl = b.complete ? b.dmgLvl : 0, lv = b.lv || 0;   // nível: 0 palha/gravetos, 1 madeira, 2 pedra (PNG; sem PNG, desenho procedural)
    if (b.type === 'well') return bldSpr('well', dl) || sprite(`well|${dl}`, () => mk(artWell(dl), 15, 35));
    if (b.type === 'tower') return bldSpr('tower' + lv, dl) || sprite(`tower|${lv}|${dl}`, () => mk([artTwigTower, artTower, artStoneTower][lv](dl), 17, 64));
    if (b.type === 'storage') return bldSpr('storage' + lv, dl) || (lv === 0 ? sprite(`storage0|${dl}`, () => mk(artStorageSmall(dl), 16, 34)) : sprite(`storage|${lv}|${dl}`, () => mk(artStorage(lv === 2, dl), 18, 46)));
    if (b.type === 'gate') { const m = b.complete ? gateMask(b) : 0; return stripSpr(['gate_sticks', 'gate', 'gate_stone'][lv], m, dl) || sprite(`gate|${lv}|${m}|${dl}`, () => mk([artTwigGate, artGate, artStoneGate][lv](m, dl), 8, 22)); }
    if (b.type === 'fence') { const m = b.complete ? fenceMask(b) : 0; return stripSpr('fence_' + ['sticks', 'wood', 'stone'][lv], m, dl) || sprite(`fence|${lv}|${m}|${dl}`, () => mk([artTwigFence, artFence, artStoneWall][lv](m, dl), 8, 22)); }
    return null;
  },
  drawBuilding(b) {
    const g = this.g, s = this.buildingSprite(b); if (!s) return;
    const sx = b.cx + (b.shake > 0 ? Math.sin(b.shake * 70) * 2 : 0), sy = b.bottom;
    if (!b.complete) {
      g.globalAlpha = 0.33; drawSpr(g, s, sx, sy); g.globalAlpha = 1;
      const h = s.cv.height * ART, top = sy - s.ay * ART, frac = clamp(b.progress / b.work, 0, 1), cut = sy - (sy - top) * frac;
      g.save(); g.beginPath(); g.rect(sx - s.ax * ART, cut, s.cv.width * ART, sy - cut + 2); g.clip(); drawSpr(g, s, sx, sy); g.restore();
      this.drawSiteBits(b); return;
    }
    // (sombra no chão: drawCastShadows)
    drawSpr(g, s, sx, sy);
    if (b.type === 'house' && !b.ruined) {
      const d = Clock.darkness();
      if (d > 0.1) {
        g.fillStyle = `rgba(255,214,110,${0.55 + 0.35 * (b.occupants.length ? 1 : 0.4)})`;
        if (imgReady('house_' + b.style)) for (const [wx, wy, ww, wh] of HOUSE_PNG[b.style].win) g.fillRect(sx + (wx - s.ax) * ART, sy + (wy - s.ay) * ART, ww * ART, wh * ART);
        else for (const wx of [7, 32]) { const p = houseArtXY(b, wx + 1, 36); g.fillRect(p.x, p.y, 14, 12); }
      }
      if (b.occupants.length && Clock.isNight()) { g.fillStyle = '#ffffff'; g.font = '15px "Jersey 15"'; const k = (this.t * 0.8) % 1; g.globalAlpha = 1 - k; g.fillText('z', b.cx + 30 + k * 10, b.ty * TILE - 40 - k * 20); g.globalAlpha = 1; }
    }
    if (b.type === 'tower') this.drawTowerTop(b);
    if (b.type === 'storage') (G.carts || []).filter(c => !c.holder && c.storage === b).forEach((c, i) => this.drawCart(b.tx * TILE - 30 - i * 6, b.bottom - 2 - i * 14, 1, null, 0));   // estacionado à esquerda (à direita fica a fogueira)
  },
  // carrinho de mão: roda gira e a caçamba quica 1 px enquanto anda
  drawCart(x, y, dir, load, wt, view = 'side') {
    const fr = Math.floor((wt || 0) * 9) % 2;
    this.g.fillStyle = 'rgba(0,0,0,.22)'; this.g.beginPath(); this.g.ellipse(x, y - 1, view === 'side' ? 14 : 11, 3, 0, 0, 7); this.g.fill();
    drawSpr(this.g, sprite(`cart|${view}|${load}|${fr}`, () => mk(artCart(view, load, fr), 7, 13)), x, y - (fr ? ART : 0), view === 'side' && dir < 0);
  },
  drawTowerTop(b) { for (const s of b.posts) this.drawTowerSlot(b, s); },
  drawTowerSlot(b, s) {
    const g = this.g, platY = b.bottom - platH(b), op = s.operator && s.operator.slot === s ? s.operator : null, cx = s.cx;
    if (s.crossbow && s.weapon === 'cata') {        // catapulta: o porquinho fica atrás dela
      const dir = op ? op.dir : 1, fired = s.firing > 0.25;
      if (op) this.drawPig(op, cx - dir * 12, platY);
      drawSpr(g, sprite('cata|' + (fired ? 1 : 0), () => mk(artCatapult(fired), 10, 15)), cx + dir * 8, platY + 2, dir < 0);
      return;
    }
    // besta no mesmo estilo da catapulta: cavalete de madeira fixo + besta que gira para mirar (1, 2 ou 3 virotes)
    const dir = op ? op.dir : 1, bx = cx + dir * 12;
    if (s.crossbow) drawSpr(g, sprite('xstand', () => mk(artXbowStand(), 6, 9)), bx, platY + 2);
    if (op) this.drawPig(op, cx - dir * 2, platY);
    if (s.crossbow) {
      const n = clamp(s.wlv || 1, 1, 3), fired = s.firing > 0.12, sp = sprite(`txbow|${n}|${fired ? 1 : 0}`, () => mk(artTowerXbow(n, fired), 6, 7)), sc = ART;
      const y = platY - 18, ang = op && s.target ? s.aim : (dir < 0 ? Math.PI : 0);
      g.save(); g.translate(bx, y); g.rotate(ang); if (Math.cos(ang) < 0) g.scale(1, -1); g.drawImage(sp.cv, -sp.ax * sc, -sp.ay * sc, sp.cv.width * sc, sp.cv.height * sc); g.restore();
      if (s.firing > 0.2) { g.fillStyle = '#fff3c0'; g.fillRect(bx + Math.cos(ang) * 30 - 2, y + Math.sin(ang) * 30 - 2, 4, 4); }
    }
  },
  drawSiteBits(b) {
    const g = this.g, x0 = b.tx * TILE, y0 = b.ty * TILE, w = b.w * TILE, h = b.h * TILE;
    g.strokeStyle = '#ffe2a8'; g.setLineDash([4, 3]); g.lineWidth = 1.5; g.strokeRect(x0 + 1, y0 + 1, w - 2, h - 2); g.setLineDash([]);
    g.fillStyle = '#8a5a2b'; g.fillRect(x0 + 2, y0 + h - 18, 3, 16); g.fillRect(x0 + w - 5, y0 + h - 18, 3, 16);
    const fr = clamp(b.progress / b.work, 0, 1); this.bar(b.cx, y0 - 6, Math.max(26, w - 8), fr, '#5aa0e6');
  },
  // Fogueira do acampamento (não guarda nada: o estoque fica no armazém)
  drawCamp(c) {
    const g = this.g, x = c.cx, y = c.cy + 6;
    g.fillStyle = 'rgba(60,40,20,.35)'; if (c.lv) g.fillRect(c.tx * TILE + 2, c.bottom - 4, c.w * TILE - 4, 7); else { g.beginPath(); g.ellipse(c.cx, c.cy + 3, 31, 20, 0, 0, 7); g.fill(); }
    const big = Clock.darkness() > 0.35 ? 1 : 0, fr = Math.floor(this.t * 8) % 3, lv = c.lv || 0;
    const acesa = campLit();
    if (lv === 0) drawSpr(g, acesa ? sprite(`fire|${fr}|${big}`, () => mk(artCampfire(fr, big), 16, 25, '#23171a')) : sprite('fire|out', () => mk(artCampfire(0, 0, true), 16, 25, '#23171a')), x, c.cy);
    else if (lv === 1 && imgReady('lamp')) {                     // v0.76: torre-lampião do agent-sprite-forge, com o vidro tremeluzindo
      drawSpr(g, sprite('lamp', () => ({ cv: PROP_IMG.lamp, ax: PROP_IMG.lamp.naturalWidth / 2, ay: PROP_IMG.lamp.naturalHeight - 1 })), x, c.bottom);
      g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,190,80,${0.1 + 0.08 * fr})`; g.beginPath(); g.ellipse(x, c.bottom - CAMP_TIERS[1].glow, 13, 10, 0, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over';
    } else if (lv === 2 && imgReady('lighthouse')) {             // v0.82: farol do agent-sprite-forge, lâmpada pulsando
      drawSpr(g, sprite('lighthouse', () => ({ cv: PROP_IMG.lighthouse, ax: PROP_IMG.lighthouse.naturalWidth / 2, ay: PROP_IMG.lighthouse.naturalHeight - 1 })), x, c.bottom);
      g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,220,120,${0.1 + 0.08 * fr})`; g.beginPath(); g.ellipse(x, c.bottom - CAMP_TIERS[2].glow, 14, 12, 0, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over';
    }
    if (c.upg) this.bar(c.cx, c.bottom - (lv ? CAMP_TIERS[lv].top || CAMP_TIERS[lv].hit : 52), 54, c.upg.progress / c.upg.def.work, '#9aa3ad');
    if (lv === 0 && acesa && chance(0.15)) G.particles.push({ x: x + rnd(-4, 4), y: c.cy - (big ? 34 : 24), vx: rnd(-6, 6), vy: -30, life: 0.8, max: 0.8, c: '#ffb43f', s: 2, g: -5 });
  },
  drawTorch(t) {
    const g = this.g; if (t.house && t.house.ruined) return;
    g.fillStyle = '#4a2c14'; g.fillRect(t.x - 2, t.y - 24, 4, 24); g.fillStyle = '#6b4220'; g.fillRect(t.x - 4, t.y - 28, 8, 5);
    const f = Math.sin(this.t * 13 + t.x) * 1.5;
    g.fillStyle = '#ff7a1a'; g.fillRect(t.x - 4, t.y - 38 + f * 0.5, 8, 10); g.fillStyle = '#ffd23f'; g.fillRect(t.x - 2, t.y - 35 + f * 0.5, 4, 6); g.fillStyle = '#fff6c0'; g.fillRect(t.x - 1, t.y - 32, 2, 3);
  },
  pigFrame(p) {
    const moving = p.movingT > 0, f = { leg: 0, bob: 0, sq: 0, ears: 0, shut: 0, lh: 0, streak: 0, load: 0, pose: 'stand', tool: null, tp: 0, blink: p.blinkT < 0 ? 1 : 0, inj: p.hp < p.maxHp * 0.5 ? 1 : 0, flash: p.hurtT > 0.18 ? 1 : 0, hurt: p.hurtT > 0 ? 1 : 0 };
    if (moving) {
      f.leg = Math.floor(p.walkT * 9) % 4; f.bob = (f.leg % 2) ? -1 : 0; if (p.back) f.back = 1;
      f.sq = f.leg === 2 ? 1 : 0; f.ears = f.leg === 1 ? 1 : f.leg === 3 ? -1 : 0;
      if (p.carry.amount > 0 && !p.cart) {   // peso: orelhas caídas, careta no afundar e a carga chega um quadro atrasada
        f.pose = 'carry'; f.ears = 1; f.shut = f.leg === 2 ? 1 : 0; f.load = [-1, 0, -1, 1][f.leg] * ART;
      }
    }
    const j = p.job, act = seq => { const s = pigStep(seq, p.animT); for (const k in s) if (k !== 'ms') f[k] = s[k]; };
    if (!moving && j && j.type === 'fire') {   // acendendo (agacha e levanta) ou jogando o balde
      if (j.step === 'work') { const q = pigStep(j.want ? PIG_SWING : PIG_WATER, p.animT); f.sq = q.sq || 0; f.ears = q.ears || 0; }
    } else if (!moving) {
      if (p.state === 'BUILDING' || p.state === 'REPAIRING') { f.tool = 'hammer'; act(PIG_SWING); }
      else if (p.state === 'GATHERING' && j) {
        if (j.type === 'wood') { f.tool = 'axe'; act(PIG_SWING); } else if (j.type === 'stone') { f.tool = 'pick'; act(PIG_SWING); }
        else if (j.type === 'farm') { if (j.action === 'water') { f.tool = 'can'; act(PIG_WATER); } else { f.tool = 'hoe'; act(PIG_SWING); } }
      }
      else if (p.onTower) { f.tool = null; }
      else if (p.state === 'ATTACKING' || p.state === 'DEFENDING') {   // porrete: levanta, desce, achata no golpe
        f.tool = 'club'; const s = PIG_SWING[p.attackFx > 0.2 ? 1 : p.attackFx > 0.16 ? 2 : p.attackFx > 0.04 ? 3 : p.attackFx > 0 ? 4 : 5];
        for (const k in s) if (k !== 'ms') f[k] = s[k];
      }
    } else if (j && j.type === 'guard') { f.tool = 'club'; f.tp = 1; }
    return f;
  },
  // na mão de quem vai cuidar da fogueira: o graveto em brasa (acender) ou o balde d'água (apagar)
  drawFireTool(p, x, y) {
    const g = this.g, j = p.job; if (!j || j.type !== 'fire') return;
    const d = p.dir < 0 ? -1 : 1, b = (px, py, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x + (d > 0 ? px : -px - w)), Math.round(y + py), w, h); };
    if (j.want) {
      b(8, -14, 4, 4, '#7a4a22'); b(12, -12, 4, 4, '#7a4a22'); b(16, -10, 4, 4, '#a8703a');
      const f = Math.floor(this.t * 12) % 2; b(18, -16 - f * 2, 6, 6 + f * 2, '#ff7a1a'); b(20, -12, 2, 2, '#ffd23f');
    } else {
      const jogou = j.step === 'work' && j.t >= FIRE_HIT.off, px = jogou ? 14 : 8, py = jogou ? -22 : -16;
      b(px, py, 12, 12, '#24151c'); b(px + 2, py + 2, 8, 8, '#a8703a'); b(px + 2, py + 4, 8, 2, '#808fa2'); if (!jogou) b(px + 2, py, 8, 2, '#7fc4ff');
    }
  },
  drawPig(p, x, y) {
    const g = this.g, f = this.pigFrame(p);
    // carrinho: na frente do porquinho conforme o rumo (para cima ele fica atrás no desenho, mais longe)
    const view = p.view || 'side', cart = () => this.drawCart(x + (view === 'side' ? (p.dir < 0 ? -26 : 26) : 0), y + (view === 'up' ? -22 : view === 'down' ? 16 : 0), p.dir < 0 ? -1 : 1, p.carry.amount > 0 ? p.carry.type : null, p.movingT > 0 ? p.walkT : 0, view);
    if (p.cart && view === 'up') cart();
    const hs = p.hurtT > 0 && !p.dead ? (() => { const el = 0.3 - p.hurtT; return el < 0.24 ? pigHitSprite(p.def.id, el < 0.08 ? 1 : 0, el < 0.04 ? 1 : 0) : null; })() : null;   // levando golpe: susto e depois gemido
    drawSpr(g, hs || pigSprite(p.def.id, f), x, y, p.dir < 0);
    if (p.cart && view !== 'up') cart();
    this.drawFireTool(p, x, y);
    if (p.carry.amount > 0 && p.carry.type && !p.cart) {   // com carrinho de mão a carga vai na caçamba, não na cabeça
      g.save(); g.translate(0, f.load);
      const t = p.carry.type;
      if (t === 'wood' || t === 'stone') drawSpr(g, sprite(`carry|${t}`, () => t === 'wood' ? mk(artGroundLogs(1, 0), 9, 11) : mk(artGroundStones(1, 0), 5, 9)), x, y - 32, p.dir < 0);
      else if (t === 'straw' && imgReady('sheaf')) drawSpr(g, sprite('sheaf', () => ({ cv: PROP_IMG.sheaf, ax: PROP_IMG.sheaf.naturalWidth / 2, ay: PROP_IMG.sheaf.naturalHeight - 1 })), x, y - 30, p.dir < 0);   // colheita do trigo: feixe de palha
      else drawSpr(g, iconSpr(t), x, y - 40, false, 1.2);
      g.restore();
    }
    if (p.job && p.job.type === 'camp' && p.state === 'SLEEPING') { g.fillStyle = '#ffffff'; g.font = '12px "Jersey 15"'; const k = (this.t * 0.8 + p.id * 0.3) % 1; g.globalAlpha = 1 - k; g.fillText('z', x + 8 + k * 6, y - 30 - k * 14); g.globalAlpha = 1; }
  },
  drawWolf(w) {
    const g = this.g, moving = w.movingT > 0;
    const f = { leg: moving ? Math.floor(w.walkT * 10) % 4 : 0, atk: w.atkAnim > 0 ? 1 : 0, flash: w.hurtT > 0 ? 1 : 0 };
    g.globalAlpha = (w.dead ? clamp(1 - w.deadT / 1.6, 0, 1) : 1) * (w.vis ?? 1);
    const look = w.def.look, S = imgReady('wolf_' + look) && WOLF_SHEET[look];
    const sc = S ? ART : ART * (w.def.scale || 1);   // o Alfa em PNG já é maior na própria arte
    const spr = dead => S ? wolfSheetSprite(look, dead ? 0 : wolfFrame(w, S), dead ? 0 : f.flash) : wolfSprite(look, dead ? { leg: 0, atk: 0, flash: 0 } : f);
    if (w.dead) { g.save(); g.translate(w.x, w.y + 8); g.scale(1, -1); drawSpr(g, spr(true), 0, 10, w.dir < 0, sc); g.restore(); }
    else drawSpr(g, spr(false), w.x, w.y + 10, w.dir < 0, sc);
    g.globalAlpha = 1;
  },
  bar(x, y, w, frac, col) {
    const g = this.g; g.fillStyle = '#24151c'; g.fillRect(Math.round(x - w / 2) - 1, Math.round(y) - 1, w + 2, 6);
    g.fillStyle = '#4a2a2a'; g.fillRect(Math.round(x - w / 2), Math.round(y), w, 4);
    g.fillStyle = col || (frac > 0.6 ? '#6fcf4a' : frac > 0.3 ? '#e7c13a' : '#e0473a'); g.fillRect(Math.round(x - w / 2), Math.round(y), Math.round(w * clamp(frac, 0, 1)), 4);
  },
  // normal map gerado da própria arte: volume arredondado a partir do contorno + um relevo do claro-escuro. x à direita, y para cima, z para a câmera.
  normalMap(s) {
    if (s.nrm !== undefined) return s.nrm;
    const W = s.cv.width, H = s.cv.height, c = document.createElement('canvas'); c.width = W; c.height = H;
    const q = c.getContext('2d'); q.drawImage(s.cv, 0, 0);
    let px; try { px = q.getImageData(0, 0, W, H).data; } catch (e) { return s.nrm = null; }   // aberto via file:// o navegador não deixa ler os pixels
    const d = new Float32Array(W * H), at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : d[y * W + x];
    for (let i = 0; i < W * H; i++) d[i] = px[i * 4 + 3] > 127 ? 99 : 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[y * W + x]) d[y * W + x] = Math.min(d[y * W + x], at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.4, at(x + 1, y - 1) + 1.4);
    for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) if (d[y * W + x]) d[y * W + x] = Math.min(d[y * W + x], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.4, at(x - 1, y + 1) + 1.4);
    const alt = new Float32Array(W * H);
    for (let i = 0; i < W * H; i++) if (d[i]) alt[i] = Math.sqrt(Math.min(d[i], 7) / 7) * 5 + (px[i * 4] * 0.3 + px[i * 4 + 1] * 0.6 + px[i * 4 + 2] * 0.1) / 255 * 1.5;
    const h = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : alt[y * W + x], n = new Float32Array(W * H * 3);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const nx = (h(x - 1, y) - h(x + 1, y)) / 2, ny = (h(x, y + 1) - h(x, y - 1)) / 2, m = Math.hypot(nx, ny, 1), i = (y * W + x) * 3;
      n[i] = nx / m; n[i + 1] = ny / m; n[i + 2] = 1 / m;
    }
    return s.nrm = { n, dentro: d };
  },
  // sombra do próprio sprite para uma luz vinda de (lx, ly, lz); direções arredondadas e guardadas em cache
  shaded(s, lx, ly, lz) {
    const N = this.normalMap(s); if (!N) return null;
    const qx = Math.round(lx * 6), qy = Math.round(ly * 6), qz = Math.round(lz * 6), key = `${qx},${qy},${qz}`, cache = s.shade || (s.shade = new Map());
    if (cache.has(key)) return cache.get(key);
    const c = document.createElement('canvas'); c.width = s.cv.width; c.height = s.cv.height;
    const q = c.getContext('2d'), img = q.createImageData(c.width, c.height), m = Math.hypot(qx, qy, qz) || 1;
    for (let i = 0; i < N.dentro.length; i++) if (N.dentro[i]) {
      const luz = (N.n[i * 3] * qx + N.n[i * 3 + 1] * qy + N.n[i * 3 + 2] * qz) / m;
      img.data[i * 4 + 3] = 215 * (1 - clamp(luz * 1.6 + 0.2, 0, 1));
    }
    q.putImageData(img, 0, 0); cache.set(key, c); return c;
  },
  // sol no normal map (árvores e pedras). Fora: construções (ficariam almofadadas) e porquinhos/lobos (o relevo borrava o rosto).
  // Desenhar logo depois do sprite: pixel virado para o sol ganha luz quente, o virado para o outro lado, sombra fria; o plano fica igual.
  sunOn(s, x, y, flip = false, scale = ART) {
    const sol = this.sun(); if (sol.alpha <= 0.01) return;
    const N = this.normalMap(s); if (!N) return;
    const q = Math.round(sol.c * (flip ? -1 : 1) * 5), cache = s.solar || (s.solar = new Map());
    let c = cache.get(q);
    if (!c) {
      c = document.createElement('canvas'); c.width = s.cv.width; c.height = s.cv.height;
      const g = c.getContext('2d'), img = g.createImageData(c.width, c.height), lx = q / 5, ly = 0.8, lz = 0.6, m = Math.hypot(lx, ly, lz);
      for (let i = 0; i < N.dentro.length; i++) if (N.dentro[i]) {
        const v = (N.n[i * 3] * lx + N.n[i * 3 + 1] * ly + N.n[i * 3 + 2] * lz - lz) / m;   // diferença para um pixel plano
        img.data.set(v > 0 ? [254, 246, 147, 110 * Math.min(1, v * 1.5)] : [20, 28, 70, 130 * Math.min(1, -v * 1.3)], i * 4);
      }
      g.putImageData(img, 0, 0); cache.set(q, c);
    }
    const g = this.g; g.save(); g.globalAlpha *= sol.alpha / 0.27; g.translate(Math.round(x), Math.round(y)); if (flip) g.scale(-1, 1);
    g.drawImage(c, -s.ax * scale, -s.ay * scale, c.width * scale, c.height * scale); g.restore();
  },
  // Sombra de uma chama aberta, em coordenadas do mundo (meia resolução, borda em pixel art). A luz sai do pé da chama (bx, by):
  // cada obstáculo apaga o que está atrás dele; o lado virado para a chama continua aceso.
  shadowOf(l, cv) {
    const R = Math.ceil(Math.max(l.r, l.fog || 0) * 1.15), bx = l.bx, by = l.by, S = cv.getContext('2d'), obst = [];
    if (cv.width !== R) { cv.width = cv.height = R; } else S.clearRect(0, 0, R, R);
    cv.R = R; cv.v = (cv.v || 0) + 1;   // avisa as imagens de luz guardadas que a sombra mudou
    const add = (k, e, x, y, hw, hh) => {   // (x, y) = centro da base; hw, hh = meia largura e meia altura
      const d = dist(bx, by, x, y);
      if (d < R && !(Math.abs(bx - x) <= hw + 4 && Math.abs(by - y) <= hh + 4)) obst.push({ d, k, e, x, y, hw, hh });
    };
    for (const n of G.nodes) if (n.amount > 0) add(0, n, n.cx, n.ty * TILE + TILE - 7, n.kind === 'tree' ? 9 : 12, 5);
    for (const b of G.buildings) if (b.complete && !b.ruined && b.type !== 'road' && b.type !== 'farm' && b !== l.casa) {
      const fino = b.type === 'fence' || b.type === 'gate' ? 9 : 2;
      add(1, b, b.cx, b.cy, b.w * TILE / 2 - fino, b.h * TILE / 2 - fino);
    }
    for (const p of G.pigs) if (!p.dead && !p.inHouse && !p.onTower) add(2, p, p.x, p.y + 7, 7, 4);
    for (const w of G.wolves) if (!w.dead) add(3, w, w.x, w.y + 7, 11, 4);
    S.setTransform(1, 0, 0, 1, 0, 0); if (this.gpu) Luz3D.lightMask(l, cv, R);   // sombra pelo heightmap; abaixo, o normal map de cada sprite
    S.setTransform(0.5, 0, 0, 0.5, R / 2 - l.x * 0.5, R / 2 - l.y * 0.5); S.imageSmoothingEnabled = false; S.fillStyle = '#000';
    // do mais longe para o mais perto: quem está atrás da chama (mais acima) mostra o lado aceso; quem está na frente, o lado escuro
    for (const o of obst.sort((p, q) => q.d - p.d)) {
      const spr = this.casterSprite(o.k, o.e);
      if (spr) {   // o sprite troca a sombra do chão pela própria: clara nos pixels virados para a chama (normal map), escura nos outros
        const alto = spr.s.cv.height * ART, lx = (bx - spr.x) * (spr.flip ? -1 : 1), ly = 42 - alto / 2, lz = by - o.y + 24, m = Math.hypot(lx, ly, lz) || 1;
        const sombreado = this.shaded(spr.s, lx / m, ly / m, lz / m) || (o.y > by + 8 ? this.silhouette(spr.s) : null);
        const desenhar = cv => S.drawImage(cv, -spr.s.ax * ART, -spr.s.ay * ART, spr.s.cv.width * ART, spr.s.cv.height * ART);
        S.save(); S.translate(Math.round(spr.x), Math.round(spr.y)); if (spr.flip) S.scale(-1, 1);
        if (!this.gpu) { S.globalCompositeOperation = 'destination-out'; desenhar(spr.s.cv); S.globalCompositeOperation = 'source-over'; }
        if (sombreado) desenhar(sombreado);
        S.restore();
      }
      if (this.gpu) continue;   // a sombra no chão já veio do heightmap
      const c = [[o.x - o.hw, o.y - o.hh], [o.x + o.hw, o.y - o.hh], [o.x + o.hw, o.y + o.hh], [o.x - o.hw, o.y + o.hh]], f = 3 * R / Math.max(8, o.d);
      for (let i = 0; i < 4; i++) {
        const [ax, ay] = c[i], [cx, cy] = c[(i + 1) % 4], nx = cy - ay, ny = ax - cx;
        if (nx * ((ax + cx) / 2 - bx) + ny * ((ay + cy) / 2 - by) <= 0) continue;   // só as arestas de costas para a chama
        S.beginPath(); S.moveTo(ax, ay); S.lineTo(cx, cy); S.lineTo(cx + (cx - bx) * f, cy + (cy - by) * f); S.lineTo(ax + (ax - bx) * f, ay + (ay - by) * f); S.fill();
      }
    }
    return cv;
  },
  // mancha de luz redonda de raio r (pixels da tela) no contexto ctx. A imagem é montada uma vez e depois só copiada: criar degradê
  // e recortar sombra a cada quadro era o maior custo da noite. Chama aberta (l.sombra) guarda a sua, refeita quando a sombra muda.
  glow(ctx, l, sx, sy, r, stops, alfa = 1) {
    const z = Cam.z * this.dpr, S = l.sombra, chave = stops.join();
    const pintar = (c, raio) => {
      const g = c.getContext('2d'), m = c.width / 2, gr = g.createRadialGradient(m, m, 0, m, m, raio); for (const [p, cor] of stops) gr.addColorStop(p, cor);
      g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, c.width, c.height); g.fillStyle = gr; g.fillRect(m - raio, m - raio, raio * 2, raio * 2);
      return g;
    };
    let img, meio = r;
    if (S) {
      const marcas = S.marcas || (S.marcas = new Map());
      let m = marcas.get(chave);
      if (!m) marcas.set(chave, m = { c: document.createElement('canvas'), v: -1 });
      if (m.v !== S.v) {
        if (m.c.width !== S.width) m.c.width = m.c.height = S.width;
        const g = pintar(m.c, l.r / 2); g.globalCompositeOperation = 'destination-out'; g.drawImage(S, 0, 0); m.v = S.v;
      }
      img = m.c; meio = S.R * z;   // tamanho fixo (a sombra não treme); o fogo oscila na intensidade
      alfa *= Math.min(1, (r / (l.r * z)) ** 2);
    } else {
      const cache = this.glowCache || (this.glowCache = new Map());
      img = cache.get(chave);
      if (!img) { img = document.createElement('canvas'); img.width = img.height = 128; pintar(img, 64); cache.set(chave, img); }
    }
    ctx.imageSmoothingEnabled = !S; ctx.globalAlpha = alfa; ctx.drawImage(img, sx - meio, sy - meio, meio * 2, meio * 2); ctx.globalAlpha = 1;
  },
  // amanhecer (5h-7h): posição, no mapa, da linha em que o sol está chegando (entra pela esquerda); null fora desse horário
  dawnX() {
    const h = Clock.min / 60;
    return h >= 5 && h < 7 ? lerp(-DAWN_BAND, WORLD_W + DAWN_BAND, (h - 5) / 2) : null;
  },
  // degradê horizontal (em pixels da tela) centrado na linha do amanhecer
  dawnGradient(ctx, frente, stops) {
    const x = wx => this.w2s(wx, 0).x * this.dpr, gr = ctx.createLinearGradient(x(frente - DAWN_BAND), 0, x(frente + DAWN_BAND), 0);
    for (const [p, c] of stops) gr.addColorStop(p, c);
    return gr;
  },
  // apaga de um contexto o que já amanheceu
  clearLit(ctx, frente) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = this.dawnGradient(ctx, frente, [[0, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore();
  },
  drawLighting(d, frente = null) {
    const lg = this.lg, L = this.light, z = Cam.z * this.dpr;
    lg.setTransform(1, 0, 0, 1, 0, 0); lg.globalCompositeOperation = 'source-over'; lg.clearRect(0, 0, L.width, L.height);
    lg.fillStyle = `rgba(8,12,40,${d})`; lg.fillRect(0, 0, L.width, L.height);
    lg.globalCompositeOperation = 'destination-out';
    const lights = this.lights();
    // tremular do fogo: f = quanto a luz oscila (1 = chama aberta, menor = lampião ou janela)
    const pisca = l => 1 + (l.warm ? l.f || 0.4 : 0.2) * (0.07 * Math.sin(this.t * 11 + l.x) + 0.05 * Math.sin(this.t * 23 + l.y));
    // sombras custam caro: os mapas e cada máscara são refeitos a cada 4 quadros, em rodízio
    const cache = this.shadowCache || (this.shadowCache = new WeakMap()), quadro = this.quadro = (this.quadro || 0) + 1; let n = 0;
    if (quadro % 4 === 0 || !this.gpu) this.gpu = Luz3D.nightMaps();
    for (const l of lights) {
      const s = this.w2s(l.x, l.y), sx = s.x * this.dpr, sy = s.y * this.dpr, r = l.r * z * pisca(l), alcance = Math.max(r, (l.fog || 0) * z);
      if (sx < -alcance || sy < -alcance || sx > L.width + alcance || sy > L.height + alcance) continue;
      if (l.chama) {
        let cv = cache.get(l.fonte); const nova = !cv; if (nova) cache.set(l.fonte, cv = document.createElement('canvas'));
        if (nova || (quadro + n) % 4 === 0) this.shadowOf(l, cv);
        l.sombra = cv; n++;
      }
      this.glow(lg, l, sx, sy, r, [[0, `rgba(0,0,0,${l.a})`], [0.55, `rgba(0,0,0,${l.a * 0.55})`], [1, 'rgba(0,0,0,0)']]);
    }
    const fog = frente !== null || this.fogP > 0 ? 1 : 0;
    if (fog > 0) {
      // névoa: textura de nuvens presa ao mundo, andando devagar; só a luz das torres abre buraco nela
      const F = this.fogLayer || (this.fogLayer = document.createElement('canvas')), fg = F.getContext('2d');
      if (F.width !== L.width || F.height !== L.height) { F.width = L.width; F.height = L.height; }
      fg.setTransform(1, 0, 0, 1, 0, 0); fg.globalCompositeOperation = 'source-over'; fg.clearRect(0, 0, F.width, F.height);
      const o = this.w2s(0, 0), drift = this.t * 7;
      fg.setTransform(z, 0, 0, z, o.x * this.dpr, o.y * this.dpr); fg.translate(drift % 512, (drift * 0.4) % 512);
      fg.globalAlpha = 0.85 * fog; fg.fillStyle = fg.createPattern(fogTexture(), 'repeat');
      const a0 = this.s2w(0, 0), a1 = this.s2w(this.W, this.H); fg.fillRect(a0.x - drift % 512 - 520, a0.y - (drift * 0.4) % 512 - 520, a1.x - a0.x + 1100, a1.y - a0.y + 1100);
      fg.globalAlpha = 1; fg.setTransform(1, 0, 0, 1, 0, 0); fg.globalCompositeOperation = 'destination-out';
      const abrir = (l, raio, k) => {
        const s = this.w2s(l.x, l.y), sx = s.x * this.dpr, sy = s.y * this.dpr, r = raio * z;
        this.glow(fg, { ...l, sombra: null }, sx, sy, r, [[0, `rgba(0,0,0,${k})`], [0.7, `rgba(0,0,0,${0.92 * k})`], [1, 'rgba(0,0,0,0)']]);
      };
      // toda luz de fogo tira a névoa (sem recorte de sombra: névoa na sombra pareceria um facho claro); a clareira ainda deixa a névoa mais rala num anel maior
      for (const l of lights) { if (!l.warm) continue; abrir(l, l.r, 1); if (l.camp) abrir(l, l.fog, l.k); }
      if (frente === null && this.fogP < 1) {   // ainda chegando: apaga o que está à direita da frente
        fg.setTransform(1, 0, 0, 1, 0, 0); fg.globalCompositeOperation = 'destination-out';
        fg.fillStyle = this.dawnGradient(fg, lerp(-DAWN_BAND, WORLD_W + DAWN_BAND, this.fogP), [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]); fg.fillRect(0, 0, F.width, F.height);
      }
      lg.globalCompositeOperation = 'source-over'; lg.drawImage(F, 0, 0);
    }
    if (frente !== null) this.clearLit(lg, frente);   // tira escuridão e névoa de onde já é dia
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(L, 0, 0);
    // luz de fogo: âmbar, diferente da luz do dia. Primeiro tinge (numa camada só, para luzes juntas não saturarem), depois o miolo brilha
    const W = this.warmLayer || (this.warmLayer = document.createElement('canvas')), wg = W.getContext('2d');
    if (W.width !== L.width || W.height !== L.height) { W.width = L.width; W.height = L.height; }
    wg.clearRect(0, 0, W.width, W.height);
    const k = Math.min(1, d / 0.62), brilhos = [];
    for (const l of lights) {
      if (!l.warm) continue;
      const s = this.w2s(l.x, l.y), sx = s.x * this.dpr, sy = s.y * this.dpr, p = pisca(l), r = l.r * z * p;
      if (sx < -r || sy < -r || sx > L.width + r || sy > L.height + r) continue;
      this.glow(wg, l, sx, sy, r, [[0, 'rgba(255,184,92,.9)'], [0.55, 'rgba(255,128,48,.6)'], [1, 'rgba(200,70,40,0)']]);
      const noite = frente === null ? 1 : clamp((l.x - frente + DAWN_BAND) / (2 * DAWN_BAND), 0, 1);
      brilhos.push([l, sx, sy, r * 0.62, 0.48 * k * p * p * noite]);
    }
    if (frente !== null) this.clearLit(wg, frente);
    g.globalCompositeOperation = 'multiply'; g.globalAlpha = k; g.drawImage(W, 0, 0); g.globalAlpha = 1;
    g.globalCompositeOperation = 'lighter';
    for (const [l, sx, sy, r, a] of brilhos) this.glow(g, l, sx, sy, r, [[0, 'rgba(255,160,50,1)'], [1, 'rgba(255,120,30,0)']], a);
    if (G.camp && G.camp.lv === 2 && d > 0.15) {
      const s = this.w2s(G.camp.cx, G.camp.bottom - CAMP_TIERS[2].glow), sx = s.x * this.dpr, sy = s.y * this.dpr, len = 300 * z, a0 = this.t * 0.9;
      const gr = g.createRadialGradient(sx, sy, 0, sx, sy, len); gr.addColorStop(0, `rgba(255,236,160,${0.34 * d / 0.62})`); gr.addColorStop(1, 'rgba(255,236,160,0)');
      g.fillStyle = gr;
      for (const a of [a0, a0 + Math.PI]) { g.beginPath(); g.moveTo(sx, sy); g.arc(sx, sy, len, a - 0.16, a + 0.16); g.closePath(); g.fill(); }
    }
    if (frente !== null) {   // faixa dourada em cima da linha: é o sol chegando
      g.globalCompositeOperation = 'lighter'; g.fillStyle = this.dawnGradient(g, frente, [[0, 'rgba(255,190,110,0)'], [0.5, 'rgba(255,190,110,0.22)'], [1, 'rgba(255,190,110,0)']]);
      g.fillRect(0, 0, g.canvas.width, g.canvas.height);
    }
    g.globalCompositeOperation = 'source-over';
  },
  lights() {
    const out = [];
    for (const t of G.torches) if (!(t.house && t.house.ruined)) out.push({ x: t.x, y: t.y - 32, r: 125, a: 0.95, warm: true, f: 1, chama: true, bx: t.x, by: t.y, casa: t.house, altura: 40, livre: 6, fonte: t });
    for (const b of G.buildings) {
      if (b.type === 'tower' && b.complete) out.push({ x: b.cx, y: b.cy, r: towerLightR(b) * 1.15, a: 0.9, warm: true, tower: true });
      if (b.type === 'house' && b.complete && !b.ruined) out.push({ x: b.cx, y: b.bottom - 30, r: b.occupants.length ? 150 : 120, a: 0.9, warm: true, chama: true, bx: b.cx, by: b.cy, casa: b, fonte: b, altura: 40, livre: Math.max(b.w, b.h) * TILE * 0.6 });
    }
    if (G.camp && campLit()) {
      const T = campTier();
      out.push({ x: G.camp.cx, y: G.camp.cy - 4, r: T.light, a: 0.95, warm: true, camp: true, fog: T.fog, k: T.k, f: G.camp.lv ? 0.4 : 1, chama: true, bx: G.camp.cx, by: G.camp.cy, altura: [32, 80, 110][G.camp.lv || 0], livre: 24, fonte: G.camp });
      if (T.glow) out.push({ x: G.camp.cx, y: G.camp.bottom - T.glow, r: 70, a: 0.9, warm: true });   // a própria lâmpada
    }
    for (const p of G.projectiles) out.push({ x: p.x, y: p.y, r: 30, a: 0.7 });
    // o brilho próprio do porquinho some perto de uma chama: senão apagaria a sombra que ele faz
    const chamas = out.filter(l => l.chama);
    for (const p of G.pigs) if (!p.dead && !p.inHouse && !p.onTower && !chamas.some(l => dist(l.bx, l.by, p.x, p.y) < l.r)) out.push({ x: p.x, y: p.y - 10, r: 45, a: 0.45 });
    return out;
  },
  drawOverlays() {
    const g = this.g, sel = G.selected;
    // anel e caminho do selecionado
    if (sel && sel.kind === 'pig' && !sel.dead && !sel.inHouse) {
      const x = sel.onTower ? (sel.slot ? sel.slot.cx : sel.onTower.cx) : sel.x, y = sel.onTower ? sel.onTower.bottom - platH(sel.onTower) : sel.y + 9;
      g.strokeStyle = '#ffd55a'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 16, 6, 0, 0, 7); g.stroke();
      if (sel.path.length) { g.strokeStyle = 'rgba(255,213,90,.7)'; g.setLineDash([4, 6]); g.beginPath(); g.moveTo(sel.x, sel.y + 6); for (const [tx, ty] of sel.path) g.lineTo(tc(tx), tc(ty) + 6); g.stroke(); g.setLineDash([]); const [lx, ly] = sel.path[sel.path.length - 1]; g.strokeRect(lx * TILE + 6, ly * TILE + 6, 20, 20); }
    } else if (sel && sel.kind === 'building') {
      g.strokeStyle = '#ffd55a'; g.lineWidth = 2; g.strokeRect(sel.tx * TILE + 1, sel.ty * TILE + 1, sel.w * TILE - 2, sel.h * TILE - 2);
      if (sel.type === 'tower') { g.strokeStyle = 'rgba(255,213,90,.5)'; g.setLineDash([6, 6]); g.beginPath(); g.arc(sel.cx, sel.cy, towerRange(sel), 0, 7); g.stroke(); g.setLineDash([]); }
    } else if (sel && sel.kind === 'wolf' && !sel.dead) { g.strokeStyle = '#ff6b6b'; g.lineWidth = 2; g.beginPath(); g.ellipse(sel.x, sel.y + 9, 22, 7, 0, 0, 7); g.stroke(); }
    else if (sel && sel.kind === 'camp') { g.strokeStyle = '#ffd55a'; g.lineWidth = 2; g.strokeRect(sel.tx * TILE - 1, sel.ty * TILE - 1, sel.w * TILE + 2, sel.h * TILE + 2); }
    else if (sel && (sel.kind === 'tree' || sel.kind === 'rock')) { g.strokeStyle = '#ffd55a'; g.lineWidth = 2; g.strokeRect(sel.tx * TILE + 1, sel.ty * TILE + 1, TILE - 2, TILE - 2); }
    for (const n of G.nodes) if (n.cut && n.amount > 0) drawSpr(g, iconSpr(n.kind === 'tree' ? 'axe' : 'pick'), n.cx, n.ty * TILE - (n.kind === 'tree' ? 30 : 2), false, 1.1);   // marcada para cortar/quebrar
    // barras de vida
    for (const b of G.buildings) if (b.complete && b.bt.attackable && (b.hp < b.maxHp || b === sel)) { const top = b.ty * TILE - ({ house: 60, tower: 70, fence: 16, gate: 16 }[b.type] || 0); this.bar(b.cx, top, Math.min(60, b.w * 26), b.hp / b.maxHp); if (b.urgent) this.bubble(b.cx + 36, top + 8, '!', '#ff8a5a'); }
    for (const b of G.buildings) if (b.prio && !b.removed) { const top = b.ty * TILE - ({ house: 60, tower: 70, fence: 16, gate: 16, storage: 36 }[b.type] || 0); this.bubble(b.cx - 36, top + 8, '★', '#ffd34a'); }
    for (const b of G.buildings) if (b.upg) {
      const top = b.ty * TILE - ({ house: 60, tower: 70, fence: 16, gate: 16, storage: 36 }[b.type] || 0) - 10;
      g.strokeStyle = '#c9ced6'; g.setLineDash([4, 3]); g.lineWidth = 1.5; g.strokeRect(b.tx * TILE + 1, b.ty * TILE + 1, b.w * TILE - 2, b.h * TILE - 2); g.setLineDash([]);
      this.bar(b.cx, top, Math.min(60, Math.max(26, b.w * 26)), b.upg.progress / b.upg.def.work, '#9aa3ad');
    }
    for (const w of G.wolves) if (!w.dead && (w.hp < w.maxHp || w === sel || w.def.boss)) { const s = w.def.scale || 1; const S = WOLF_SHEET[w.def.look]; this.bar(w.x, S ? w.y + 4 - S.rows * ART : w.y - 26 * s - (s > 1 ? 6 : 0), 30 * s, w.hp / w.maxHp, w.def.boss ? '#b04ae0' : '#e0473a'); }
    // nomes
    g.font = '14px "Jersey 15"'; g.textAlign = 'center';
    for (const p of G.pigs) {
      if (p.dead || p.inHouse) continue;
      const x = p.onTower ? (p.slot ? p.slot.cx : p.onTower.cx) : p.x, y = p.onTower ? p.onTower.bottom - platH(p.onTower) - 40 : p.y - 38;
      if (p.hp < p.maxHp || p === sel) this.bar(x, y + 4, 28, p.hp / p.maxHp);
      g.lineWidth = 3; g.strokeStyle = '#000'; g.strokeText(p.name, x, y); g.fillStyle = '#ffffff'; g.fillText(p.name, x, y);
    }
    for (const gr of G.graves) { g.lineWidth = 3; g.strokeStyle = '#000'; g.strokeText(gr.name, gr.x, gr.y - 26); g.fillStyle = '#ffffff'; g.fillText(gr.name, gr.x, gr.y - 26); }
    // textos flutuantes
    for (const t of G.texts) { g.globalAlpha = clamp(t.life / 0.5, 0, 1); g.font = `${Math.round(t.size * 1.25)}px "Jersey 15"`; g.lineWidth = 3; g.strokeStyle = '#000'; g.strokeText(t.text, t.x, t.y); g.fillStyle = '#ffffff'; g.fillText(t.text, t.x, t.y); }
    g.globalAlpha = 1; g.textAlign = 'start';
    // fantasma de construção
    if (Build.type) this.drawGhost();
  },
  drawGhost() {
    const g = this.g, type = Build.type, bt = BTYPES[type], fake = (tx, ty, ok, alpha) => {
      g.fillStyle = ok ? 'rgba(80,220,90,.35)' : 'rgba(230,60,50,.4)'; const [bw, bh] = fpOf(type, Build.tier); g.fillRect(tx * TILE, ty * TILE, bw * TILE, bh * TILE);
      g.strokeStyle = ok ? '#7dff8a' : '#ff6a5a'; g.lineWidth = 2; g.strokeRect(tx * TILE + 1, ty * TILE + 1, bw * TILE - 2, bh * TILE - 2);
      g.globalAlpha = alpha;
      if (bt.crop) drawFarmArt(g, 'empty', false, tx * TILE, ty * TILE, bt.crop);
      else { const b = { type: bt.style ? 'house' : type, style: bt.style, ruined: false, dmgLvl: 0, lv: Build.tier || 0, tx, ty, w: bw, h: bh, complete: false, hp: 1, maxHp: 1, get cx() { return (tx + bw / 2) * TILE; } }; const s = this.buildingSprite(b); if (s) drawSpr(g, s, (tx + bw / 2) * TILE, (ty + bh) * TILE); }
      g.globalAlpha = 1;
      if (type === 'tower') { g.strokeStyle = 'rgba(255,255,255,.35)'; g.setLineDash([6, 6]); g.beginPath(); g.arc((tx + 1) * TILE, (ty + 1) * TILE, BLD_TIERS.tower[0].range, 0, 7); g.stroke(); g.setLineDash([]); }
    };
    if ((type === 'fence' || type === 'road') && Build.line.length) for (const t of Build.line) fake(t.tx, t.ty, t.ok, 0.75);
    else for (const p of Build.pending) fake(p.tx, p.ty, true, 0.8);
    if (Build.hover && !Build.drag && !(Build.pending.length && Build.pending[0].tx === Build.hover.tx && Build.pending[0].ty === Build.hover.ty)) fake(Build.hover.tx, Build.hover.ty, Build.canPlace(type, Build.hover.tx, Build.hover.ty), 0.45);
  },
};
function fenceMask(b) {
  const f = (x, y) => { const o = buildingAt(x, y); return o && (o.type === 'fence' || o.type === 'gate') && o.complete ? 1 : 0; };
  return f(b.tx, b.ty - 1) | (f(b.tx + 1, b.ty) << 1) | (f(b.tx, b.ty + 1) << 2) | (f(b.tx - 1, b.ty) << 3);
}

// v1.06: o portão segue o lado em que o muro é mais comprido. Num muro em pé (norte-sul) ele fica em pé,
// mesmo que tenha outro portão ou muro grudado do lado (muro de duas fileiras).
function gateMask(b) {
  const m = fenceMask(b), muro = (x, y) => { const o = buildingAt(x, y); return o && (o.type === 'fence' || o.type === 'gate') && o.complete; };
  const corre = (dx, dy) => { let n = 0; while (n < 8 && muro(b.tx + dx * (n + 1), b.ty + dy * (n + 1))) n++; return n; };
  const emPe = corre(0, -1) + corre(0, 1), deitado = corre(-1, 0) + corre(1, 0);
  return emPe > deitado ? m & 5 : m;   // 1 = norte, 4 = sul: só eles → arte do portão em pé
}

// v1.09: muro e portão projetam a área que ocupam no chão (não a silhueta de cada bloco), para a sombra emendar de um trecho no outro.
// Por nível [x0, y0, y1 dentro do ladrilho, altura, quanto o desenho já cobre acima de y0]
const WALL_SH = [[12, 20, 30, 18, 12], [10, 18, 31, 22, 18], [4, 8, 31, 26, 22]];
function wallShadow(S, b, sol) {
  const [x0, y0, y1, h, coberto] = WALL_SH[b.lv || 0], x1 = TILE - x0, m = fenceMask(b), X = b.tx * TILE, Y = b.ty * TILE;
  const ox = -sol.c * h, oy = -(coberto + sol.d * h);
  const varrer = (a, t, c, d) => {   // retângulo arrastado até o deslocamento do sol
    const p = ox >= 0 ? [[a, d], [c, d], [c + ox, d + oy], [c + ox, t + oy], [a + ox, t + oy], [a, t]] : [[a, d], [c, d], [c, t], [c + ox, t + oy], [a + ox, t + oy], [a + ox, d + oy]];
    S.beginPath(); p.forEach(([x, y], i) => S[i ? 'lineTo' : 'moveTo'](X + x, Y + y)); S.fill();
  };
  S.fillStyle = '#000'; varrer(x0, y0, x1, y1);
  if (m & 1) varrer(x0, -1, x1, y1);          // cada braço passa 1 px do ladrilho para não sobrar fresta
  if (m & 2) varrer(x0, y0, TILE + 1, y1);
  if (m & 4) varrer(x0, y0, x1, TILE + 1);
  if (m & 8) varrer(-1, y0, x1, y1);
}
/* ================================= 13. INTERFACE ================================ */
// Links e textos do menu e da tela final (os mesmos do HealerHero). Para mudar: edite só aqui.
// v1.33: redes com logo (caminhos SVG de 24x24). TikTok fica sem link ate o perfil existir: preencha `href` e ele aparece sozinho.
const SOC_SVG = {
  yt: 'M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8zM9.6 15.6V8.4l6.2 3.6z',
  x: 'M18.2 2.25h3.3l-7.2 8.26 8.5 11.24h-6.65l-5.2-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.82l4.7 6.23zm-1.16 17.52h1.83L7.08 4.13H5.12z',
  tt: 'M12.5.02c1.3-.02 2.6-.01 3.9-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z',
};
const LINKS = [
  { t: 'Feedback e bugs', href: 'https://github.com/johnathangomesdev/3littlepigs/issues/new', tip: 'Conte o que achou ou reporte um problema (precisa de conta no GitHub)' },
  { ic: 'yt', t: 'YouTube', href: 'https://www.youtube.com/@JohnDev1', tip: 'Siga o projeto no YouTube' },
  { ic: 'x', t: 'Twitter / X', href: 'https://x.com/JohnGameDev01', tip: 'Siga o projeto no X' },
  { ic: 'tt', t: 'TikTok', href: 'https://www.tiktok.com/@johngamedev1', tip: 'Siga o projeto no TikTok' },
].filter(l => l.href);
const linksHtml = () => LINKS.map(l => `<a class="btn sm${l.ic ? ' soc' : ''}" href="${l.href}" target="_blank" rel="noopener" title="${l.tip}" aria-label="${l.t}">${l.ic ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SOC_SVG[l.ic]}"/></svg>` : ''}${l.t}</a>`).join('');
// Prévia do jogo completo e gancho da vitória (lobos veloz e forte já existem em ENEMY_TYPES com future: true)
const ENDING = {
  hook: 'Mas a floresta ainda não está em paz… Ao amanhecer, uivos mais fortes e velozes ecoam ao longe.',
  preview: ['Lobos velozes e lobos fortes, que exigem outras defesas', 'Mais noites e mais surpresas na floresta'],
};

const UI = {
  ready: false, panel: null, screen: 'start', moveMode: false, t: 0, lastMain: '', lastSel: '', lastBar: '', lastDock: '', _dirty: true, tab: 0, hoverType: null, lastMedal: '',
  init() {
    this.el = id => document.getElementById(id);
    document.querySelectorAll('img[data-icon]').forEach(img => { img.src = ICON[img.dataset.icon]; });
    // passar o mouse num quadrado da doca mostra o cartão da construção (canto de baixo à direita)
    document.addEventListener('pointerover', e => { const h = e.target.closest && e.target.closest('[data-hover]'), v = h ? h.dataset.hover : null; if (v !== this.hoverType) { this.hoverType = v; this.dirty(); } });
    document.addEventListener('pointerdown', e => {
      const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
      e.preventDefault(); SFX.init(); this.act(b.dataset.act, b.dataset); SFX.play('click');
    });
    this.el('menu-social').innerHTML = linksHtml();
    this.ready = true; this.showAvatar(); this.layout();
  },
  layout() {
    // topo: medalhão (esquerda), faixa (centro), velocidade (direita); embaixo: doca de construção
    const tl = this.el('hud-tl'), tb = this.el('topbar'); if (!tl || !tb) return;
    // escala da HUD (CSS zoom em --ui): 1 em 1500x850, acompanha a menor proporção da tela
    // celular (lado menor < 600 px): base menor (900x520) e piso maior, para o texto continuar legível
    const W = window.innerWidth || 800, H = window.innerHeight || 600, mob = Math.min(W, H) < 600;
    const s = mob ? Math.max(0.62, Math.min(1, W / 900, H / 520)) : Math.max(0.5, Math.min(1.8, W / 1500, H / 850));
    const narrow = W / s < 1150, de = document.documentElement;   // não cabe tudo numa linha: a faixa desce para baixo do medalhão
    de.style.setProperty('--ui', s.toFixed(3)); de.classList.toggle('narrow', narrow); de.classList.toggle('mobile', mob); this.uiScale = s;
    // medidas em px da tela (getBoundingClientRect); os elementos têm zoom, então os px aplicados são divididos por s
    const px = v => (v / s) + 'px';
    tb.style.maxWidth = narrow ? '' : px(W - 500 * s);
    this.el('dock').style.maxWidth = px(W - 8 * s);
    for (const id of ['panel-main', 'panel-select']) this.el(id).style.maxWidth = px(W - 16 * s);
    // faixa de recursos colada no topo; em tela estreita ela ocupa a largura toda e o medalhão/velocidade ficam logo abaixo
    const rTb = tb.getBoundingClientRect(), below = narrow ? px(rTb.bottom + 4 * s) : '';
    tl.style.top = below; this.el('speedbox').style.top = below;
    this.el('game-version').style.top = mob ? px(this.el('speedbox').getBoundingClientRect().bottom + 4 * s) : '';   // celular: embaixo dos botões de velocidade
    const rTl = tl.getBoundingClientRect(), dock = this.el('dock'), rD = dock.getBoundingClientRect();
    const top = Math.max(rTl.bottom, rTb.bottom) + 8 * s, topR = Math.max(this.el('speedbox').getBoundingClientRect().bottom, rTb.bottom) + 8 * s, bot = (rD.height ? H - rD.top : 0) + 8 * s;
    const tb2 = this.el('toasts'); tb2.style.top = 'auto';   // eventos: canto inferior esquerdo (acima da doca se ela ocupar o canto)
    tb2.style.bottom = px((rD.height ? rD.left : 1e9) > 316 * s ? 8 * s : bot);
    this.el('panel-main').style.top = px(topR); this.el('panel-main').style.maxHeight = px(Math.max(80, H - topR - bot));
    const sel = this.el('panel-select'), sb = ((rD.height ? rD.left : 1e9) > 340 * s ? 8 * s : bot) + (mob ? 96 : 124) * s;   // cartões: canto de baixo à esquerda
    sel.style.bottom = px(sb); sel.style.maxHeight = px(Math.max(80, H - top - sb));
    this.el('buildbar').style.bottom = px(bot);
  },
  dirty() { this._dirty = true; },
  renderDiff() {
    const cur = curDiff(), row = this.el('diff-row'); if (!row) return;
    row.classList.toggle('hidden', !!(G.started && G.running && !G.over));
    row.querySelectorAll('[data-diff]').forEach(b => b.classList.toggle('on', b.dataset.diff === cur));
    this.el('diff-hint').textContent = DIFFS[cur].hint;
  },
  onNewGame() { this.panel = null; this.moveMode = false; this.dockShut = true; this.lastMain = this.lastSel = this.lastBar = ''; this.dirty(); this.el('toasts').innerHTML = ''; },
  act(a, d) {
    switch (a) {
      case 'panel': this.openPanel(this.panel === d.p ? null : d.p); break;
      case 'close-panel': this.openPanel(null); break;
      case 'setcursor': Cursor.set(d.c); break;
      case 'menu-play': SFX.init(); this.menuView('menu-modes'); break;
      case 'menu-config': this.menuView('menu-config'); break;
      case 'menu-back': this.menuView('menu-main'); break;
      case 'menu-exit': window.close(); this.menuView('menu-bye'); break;   // o navegador só fecha abas abertas por script
      case 'fps': FPS.set(!FPS.on); break;
      case 'shake': Juice.setShake(Juice.shakeLv ? 0 : 1); break;   // v1.35: so liga/desliga (saves antigos com 0,5 contam como ligado)
case 'pause-cfg': this.el('pause-main').classList.add('hidden'); this.el('pause-cfg').classList.remove('hidden'); break;
case 'pause-back': this.el('pause-cfg').classList.add('hidden'); this.el('pause-main').classList.remove('hidden'); break;
      case 'tut-reset': Tut.resetSaved(); { const b = document.querySelector('[data-act="tut-reset"]'); if (b) b.textContent = 'Tutorial volta no próximo jogo ✓'; } break;
      case 'menu-load': SFX.init(); if (Save.load()) { Tut.disable(); this.showScreen(null); G.running = true; G.paused = false; this.toast('Jogo carregado.', 'good'); } break;
      case 'fullscreen': if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); break;
      case 'avatar': this.el('avatar-pick').classList.toggle('hidden'); break;
      case 'setavatar': AVATAR = d.id; try { localStorage.setItem('tlp_avatar', d.id); } catch (e) { /* sem armazenamento */ } this.showAvatar(); this.el('avatar-pick').classList.add('hidden'); break;
      case 'close-sel': Actions.deselect(); break;
      case 'tab': {
        const pTab = this.panel === 'pigs' || this.panel === 'prio';
        this.dockShut = !pTab && !this.dockShut && this.tab === +d.i;   // mesma aba aberta = esconde; outra aba = abre
        this.tab = +d.i; if (pTab) this.panel = null; break;
      }
      case 'build': { const k = +(d.tier || 0); if (Build.type === d.type && (Build.tier || 0) === k) Build.cancel(); else Build.begin(d.type, k); break; }
      case 'build-confirm': Build.confirm(); break;
      case 'build-cancel': Build.cancel(); break;
      case 'selpig': { const p = G.pigs.find(q => q.id === +d.id); if (p) { Actions.select(p); const x = p.inHouse ? p.inHouse.cx : p.x, y = p.inHouse ? p.inHouse.cy : p.y; Cam.x = x; Cam.y = y; Cam.clampPos(); } break; }
      case 'prio': { const p = G.pigs.find(q => q.id === +d.id); if (p) Actions.setPrio(p, d.task, +d.v); break; }
      case 'prio-cycle': { const p = G.pigs.find(q => q.id === +d.id); if (p) Actions.setPrio(p, d.task, (p.prio[d.task] + 1) % 4); break; }
      case 'equip': if (G.selected) Actions.equip(G.selected, d.w || 'xbow', d.slot !== undefined ? +d.slot : undefined); break;
      case 'wup': if (G.selected) Actions.weaponUp(G.selected, d.slot !== undefined ? +d.slot : undefined); break;
      case 'unequip': if (G.selected) Actions.unequip(G.selected, d.slot !== undefined ? +d.slot : undefined); break;

      case 'urgent': if (G.selected) Actions.urgent(G.selected); break;
      case 'bprio': if (G.selected) Actions.prio(G.selected); break;
      case 'cut': { const n = G.selected; if (n && (n.kind === 'tree' || n.kind === 'rock') && n.amount > 0) { n.cut = !n.cut; SFX.play('click'); if (n.cut) this.toast(n.kind === 'tree' ? 'Árvore marcada: quem tem Coleta de madeira vai cortá-la primeiro.' : 'Pedra marcada: quem tem Coleta de pedra vai quebrá-la primeiro.'); this.dirty(); } break; }
      case 'cart': Actions.orderCart(G.selected); break;
      case 'upgrade': if (G.selected) Actions.upgrade(G.selected, d.all === '1'); break;
      case 'demolish': if (G.selected) Actions.demolish(G.selected); break;

      case 'center': { const s = G.selected; if (s) { Cam.x = s.onTower ? s.onTower.cx : (s.inHouse ? s.inHouse.cx : (s.cx !== undefined ? s.cx : s.x)); Cam.y = s.onTower ? s.onTower.cy : (s.inHouse ? s.inHouse.cy : (s.cy !== undefined ? s.cy : s.y)); Cam.clampPos(); } break; }
      case 'speed': this.setSpeed(+d.v); break;
      case 'sound': SFX.on = !SFX.on; this.el('btn-sound').classList.toggle('on', !SFX.on); this.el('btn-sound').querySelector('img').src = ICON[SFX.on ? 'sound' : 'mute']; { const cs = this.el('cfg-sound'); if (cs) cs.textContent = 'Som: ' + (SFX.on ? 'ligado' : 'desligado'); } break;
      case 'menu': if (G.started && !G.over) this.showScreen('pause'); break;
      case 'play': { SFX.init(); const fresh = !G.running || G.over || (d.mode === 'endless') !== !!G.endless; if (!G.started || G.over || (d.mode === 'endless') !== !!G.endless) Game.newGame(d.mode === 'endless', curDiff()); this.showScreen(null); G.running = true; G.paused = false; if (fresh) { this.introBanner(); Tut.begin(); } break; }
      case 'setdiff': try { localStorage.setItem('tlp_diff', d.diff); } catch (e) { /* sem armazenamento */ } this.renderDiff(); break;
      case 'restart': SFX.init(); Game.newGame(G.endless, G.diff); this.showScreen(null); G.running = true; G.paused = false; this.introBanner(); Tut.begin(); break;
      case 'resume': this.showScreen(null); G.paused = false; break;
      case 'card': Cards.pick(+d.i); break;
      case 'card-skip': Cards.skip(); break;
      case 'card-reroll': Cards.reroll(); break;
      case 'tomenu': Save.write(); this.showScreen('start'); G.paused = true; break;
      default: if (a.startsWith('dev')) DEV.act(a);
    }
    this.dirty();
  },
  introBanner() {
    this.banner(G.endless ? 'Modo Infinito — sobreviva o máximo de noites!' : 'Dia 1 — uma clareira na floresta', 'gold');
    this.toast('Os porquinhos vão coletar madeira. Escolha uma construção na barra de baixo e faça as primeiras casas.');
  },
  setSpeed(v) { if (v === 0) { G.paused = !G.paused; } else { G.speed = v; G.paused = false; } this.dirty(); },
  togglePause() { G.paused = !G.paused; this.dirty(); },
  escape() {
    if (DEV.clickSpawn) { DEV.clickSpawn = false; return DEV.render(); }
    if (this.screen === 'pause') return this.act(this.el('pause-cfg').classList.contains('hidden') ? 'resume' : 'pause-back', {});
    if (this.screen) return;
    if (Build.type) return Build.cancel();
    if (this.moveMode) { this.moveMode = false; return this.dirty(); }
    if (G.selected) return Actions.deselect();
    if (this.panel) return this.openPanel(null);
    this.showScreen('pause');
  },
  showScreen(s) {
    this.screen = s;
    document.getElementById('app').classList.toggle('menu', s === 'start');
    if (s === 'start') { this.menuView('menu-main'); this.el('menu-normal').textContent = G.started && G.running && !G.over ? 'Continuar' : 'Novo jogo'; const l = this.el('menu-load'); l.disabled = !Save.has(); l.title = l.disabled ? 'Ainda não há jogo salvo' : 'Carregar o jogo salvo'; }
    if (s === 'start') this.renderDiff();
    for (const k of ['start', 'pause', 'end', 'cards']) this.el('screen-' + k).classList.toggle('hidden', s !== k);
    if (s === 'pause') { G.paused = true; this.act('pause-back', {}); }   // a pausa sempre abre no menu de 3 botoes
    if (!s && this.ready) this.layout();
  },
  menuView(id) { for (const k of ['menu-main', 'menu-modes', 'menu-config', 'menu-bye']) this.el(k).classList.toggle('hidden', k !== id); this.el('menu-hang').classList.toggle('hidden', id === 'menu-config' || id === 'menu-bye'); },
  showEnd(win, why) {
    this.el('end-title').textContent = win ? 'Vitória!' : 'Derrota…';
    const alive = G.pigs.filter(p => !p.dead).length;
    this.el('end-text').innerHTML = win
      ? `Os três porquinhos sobreviveram às ${TOTAL_WAVES} noites!<br>Lobos derrotados: <b>${G.kills}</b> · Porquinhos vivos: <b>${alive}/3</b> · Dias: <b>${Clock.day}</b>`
      : G.endless
        ? `${why || ''}<br>Modo Infinito: sobreviveu a <b>${G.wave - 1 + (G.waveCleared ? 1 : 0)}</b> noites e derrotou <b>${G.kills}</b> lobos.<br>Recorde: <b>${endlessBest()}</b> noites.`
        : `${why || ''}<br>Você chegou à onda <b>${G.wave}</b> e derrotou <b>${G.kills}</b> lobos.`;
    // agradecimento, gancho e prévia (só na vitória do modo normal) e links para seguir o projeto / mandar feedback
    this.el('end-extra').innerHTML = `${win ? `<p class="ending">${ENDING.hook}</p><p class="preview"><b>No jogo completo:</b></p><ul class="preview">${ENDING.preview.map(s => `<li>${s}</li>`).join('')}</ul>` : ''}
      <p class="thanks">Obrigado por jogar Piglets Must Live!</p><div class="btnrow links">${linksHtml()}</div>`;
    this.showScreen('end');
  },
  openPanel(p) { if (p === 'build') p = null; this.panel = p; if (Build.type && p) Build.cancel(); this.dirty(); },
  nextTab() { if (this.panel === 'pigs' || this.panel === 'prio') this.panel = null; else if (this.dockShut) this.dockShut = false; else this.tab = (this.tab + 1) % DOCK_TABS.length; this.dirty(); },
  // Clique no mapa. Com um porquinho selecionado, o clique já é a ordem de movimento:
  //  torre armada → sobe nela · casa → se abriga · outra construção, árvore, pedra ou fogueira → vai até lá · chão → vai até o ponto.
  //  Clicar em outro porquinho troca a seleção; clicar no mesmo solta.
  clickWorld(wx, wy) {
    const s = G.selected, e = pickAt(wx, wy);
    if (s && s.kind === 'pig' && !s.dead) {
      if (e && e.kind === 'pig') { if (e === s) Actions.deselect(); else Actions.select(e); return; }
      if (e && e.kind === 'wolf') return Actions.select(e);
      if (e && e.kind === 'building' && e.type === 'tower' && e.complete && e.crossbow) { if (s.orderTower(e)) { this.toast(`${s.name} está indo para a torre.`, 'good'); SFX.play('click'); } this.dirty(); return; }
      if (e && e.kind === 'building' && houseOk(e)) { if (s.orderHouse(e)) { this.toast(`${s.name} vai se abrigar na ${e.name.toLowerCase()}.`, 'good'); SFX.play('click'); } this.dirty(); return; }
      if (e && (e.kind === 'building' || e.kind === 'camp' || e.kind === 'tree' || e.kind === 'rock')) { if (s.orderMove(0, 0, e.rect)) { this.toast(`${s.name} está indo até ${e.name.toLowerCase()}.`); SFX.play('click'); } this.dirty(); return; }
      const tx = clamp(Math.floor(wx / TILE), 0, MAP_W - 1), ty = clamp(Math.floor(wy / TILE), 0, MAP_H - 1), f = pigCost(tx, ty) === 1 ? { x: tx, y: ty } : nearestFree(tx, ty);
      if (s.orderMove(f.x, f.y)) { this.toast(`${s.name} está indo até lá.`); SFX.play('click'); }
      this.dirty(); return;
    }
    if (e) Actions.select(e); else Actions.deselect();
  },
  toast(msg, kind) {
    if (!this.ready) return;
    const box = this.el('toasts'), d = document.createElement('div'); d.className = 'toast ' + (kind || ''); d.textContent = msg; box.appendChild(d);
    while (box.children.length > 40) box.firstChild.remove();
    box.scrollTop = box.scrollHeight;
  },
  banner(text, color) {
    if (!this.ready) return; const b = this.el('banner'); b.textContent = text; b.className = 'show ' + (color || '');
    clearTimeout(this._bt); this._bt = setTimeout(() => { b.className = color || ''; }, 2600);
  },
  // ---------- atualização periódica ----------
  tick(rdt) {
    this.t += rdt; if (!this.ready) return;
    if (this.t < 0.15 && !this._dirty) return; this.t = 0; this._dirty = false;
    this.updateTop(); this.drawSky();
    this.render('panel-main', this.mainHtml(), 'lastMain');
    this.render('panel-select', this.selHtml(), 'lastSel');
    this.render('buildbar', this.barHtml(), 'lastBar');
    this.render('dock', this.dockHtml(), 'lastDock');
    if (AVATAR !== this.lastMedal) this.showAvatar();
    document.querySelectorAll('[data-act=panel]').forEach(b => b.classList.toggle('on', b.dataset.p === this.panel));
    if (this.el('dock').offsetHeight !== this._dockH) { this._dockH = this.el('dock').offsetHeight; this.layout(); }
    document.querySelectorAll('#speedbox [data-act=speed]').forEach(b => b.classList.toggle('on', +b.dataset.v === 0 ? G.paused : (!G.paused && +b.dataset.v === G.speed)));
    document.documentElement.dataset.cur = Build.type ? 'cross' : (G.selected && G.selected.kind === 'pig' && !G.selected.dead ? 'hand' : 'arrow');
  },
  render(id, html, key) { const el = this.el(id); if (!html) { el.classList.add('hidden'); this[key] = ''; return; } el.classList.remove('hidden'); if (html !== this[key]) { el.innerHTML = html; this[key] = html; } },
  updateTop() {
    const s = (id, v) => { const e = this.el(id); if (e.textContent !== String(v)) e.textContent = v; };
    for (const k of ['wood', 'stone', 'food', 'straw']) { const c = capOf(k), v = Math.floor(G.res[k] || 0); s('r-' + k, c ? `${v}/${c}` : `${v}`); this.el('r-' + k).classList.toggle('full', c > 0 && v >= c); }
    s('r-pigs', `${G.pigs.filter(p => !p.dead).length}/3`); const armas = k => G.wstock[k].length + G.buildings.reduce((n, b) => n + (b.type === 'tower' ? b.posts.filter(p => p.crossbow && (p.weapon || 'xbow') === k).length : 0), 0);
    s('r-xbow', armas('xbow')); s('r-cata', armas('cata'));
    s('c-time', fmtClock(Clock.min)); s('c-day', Clock.day);
    s('w-num', G.endless ? G.wave : Math.min(G.wave, TOTAL_WAVES)); s('w-total', G.endless ? '∞' : TOTAL_WAVES);
    // barra de cima: só a onda e se está em ataque ou pacífico
    const st = this.el('w-state'), ataque = Clock.phase === 'attack' && !G.quiet, lbl = ataque ? 'Ataque' : 'Pacífico';
    if (st.textContent !== lbl) { st.textContent = lbl; st.className = 'badge ' + (ataque ? 'attack' : 'day'); }
  },
  showAvatar() {
    this.lastMedal = AVATAR; this.el('medal-img').innerHTML = avatarHtml(AVATAR);
    document.querySelectorAll('.avatar-grid').forEach(g => { g.innerHTML = AVATARS.map(a => `<button class="slot av-slot ${a.id === AVATAR ? 'on' : ''}" data-act="setavatar" data-id="${a.id}">${avatarHtml(a.id, 2)}</button>`).join(''); });
  },
  // janela redonda do céu (52x52 px de arte): aro de madeira, sol/lua no arco, nuvens, estrelas e o mato embaixo
  drawSky() {
    const c = this.el('sky'), g = c.getContext('2d'), m = Clock.min, h = m / 60, d = Clock.darkness() / 0.62;
    const mix = (a, b, t) => a.map((v, i) => Math.round(lerp(v, b[i], clamp(t, 0, 1))));
    const tom = (day, dusk, night) => (h >= 17 && h < 20 ? (d < 0.5 ? mix(day, dusk, d * 2) : mix(dusk, night, (d - 0.5) * 2)) : mix(day, night, d));
    const bands = [tom([92, 160, 226], [122, 90, 160], [14, 18, 52]), tom([134, 196, 244], [224, 120, 110], [24, 30, 70]), tom([184, 224, 250], [250, 172, 90], [40, 48, 92])];
    const cloud = tom([255, 255, 255], [255, 214, 170], [86, 96, 140]), css = v => `rgb(${v.join(',')})`;
    const isDay = m >= DAY_START && m < PREP_START, frac = isDay ? (m - DAY_START) / 720 : ((m - PREP_START + 1440) % 1440) / 720;
    const sx = Math.round(10 + frac * 32), sy = Math.round(34 - Math.sin(frac * Math.PI) * 20), drift = Math.floor(R.t * 1.5);
    const clouds = [[6, 30, 9], [30, 24, 7], [18, 37, 12], [44, 33, 8]];
    g.clearRect(0, 0, 52, 52);
    for (let y = 0; y < 52; y++) for (let x = 0; x < 52; x++) {
      const dx = x - 25.5, dy = y - 25.5, r = Math.hypot(dx, dy);
      if (r > 26) continue;
      let col;
      if (r > 24.6 || (r > 20 && r <= 21.3)) col = '#24151c';
      else if (r > 21.3) col = dx + dy < -14 ? '#f9a94a' : dx + dy > 14 ? '#7a4a22' : '#b46529';
      else {
        col = css(bands[y < 20 ? 0 : y < 31 ? 1 : 2]);
        if (d > 0.45 && (x * 37 + y * 101) % 89 === 0 && (drift + x) % 7) col = '#fff6c0';
        const ds = Math.hypot(x - sx, y - sy);
        if (isDay) { if (ds <= 4.5) col = ds <= 2.5 ? '#fff6c0' : '#ffd23f'; else if (ds <= 5.8) col = css(mix(bands[1], [255, 236, 150], 0.55)); }
        else if (ds <= 4.5 && Math.hypot(x - sx - 2.5, y - sy + 1.5) > 3.6) col = '#f3efc8';
        for (const [cx, cy, w] of clouds) { const px = ((cx + drift) % 66) - 8, ex = (x - px) / w, ey = (y - cy) / (w * 0.42); if (ex * ex + ey * ey <= 1 && y <= cy + 1) col = css(y === cy + 1 ? mix(cloud, bands[2], 0.4) : cloud); }
        const hill = 41 + Math.round(Math.sin(x * 0.35) * 2);
        if (y >= hill) col = css(tom(y === hill ? [116, 190, 84] : [63, 127, 51], [90, 96, 60], [22, 44, 48]));
      }
      g.fillStyle = col; g.fillRect(x, y, 1, 1);
    }
  },
  costHtml(cost, mult = 1) { return `<span class="cost">${Object.entries(cost).map(([k, v]) => `<span class="${G.res[k] < v * mult ? 'bad' : ''}"><img src="${ICON[k]}" alt="">${v * mult}</span>`).join('')}</span>`; },
  hpBar(frac, cls = '') { const c = cls || (frac > 0.6 ? '' : frac > 0.3 ? 'mid' : 'low'); return `<div class="bar ${c}"><i style="width:${Math.round(clamp(frac, 0, 1) * 100)}%"></i></div>`; },
  prioRow(p, task) {
    const v = p.prio[task];
    return `<div class="prio-row"><img src="${ICON[TASKS[task].icon]}" alt=""><span>${TASKS[task].label}${TASKS[task].night ? ' <small class="muted">(noite também)</small>' : ''}</span><div class="seg">${
      [0, 1, 2, 3].map(k => `<button class="seg-b p${k} ${v === k ? 'on' : ''}" data-act="prio" data-id="${p.id}" data-task="${task}" data-v="${k}" title="${PRIO[k].label}">${PRIO[k].short}</button>`).join('')}</div></div>`;
  },
  // barra de cada área: a marca do meio é o porquinho normal (100%); cheia = o dobro
  pigStats(p) {
    const areas = [['Construção', p.tr('build')], ['Reparo', p.tr('repair')], ['Coleta', p.tr('gather')], ['Agricultura', p.tr('farm')], ['Combate', p.tr('combat')],
      ['Velocidade', p.speed * (p.bon.speed || 1) * homeMult(p) / 74], ['Vida', p.maxHp / 100], ['Carga', p.carryCap / CARRY_CAP]];
    return `<div class="pig-stats">${areas.map(([n, v]) => { const pc = Math.round((v - 1) * 100), cls = pc > 0 ? 'up' : pc < 0 ? 'down' : '';
      return `<span>${n}</span><div class="sbar ${cls}"><i style="width:${clamp(v / 2, 0, 1) * 100}%"></i></div><em class="${cls}">${pc > 0 ? '+' : ''}${pc}%</em>`; }).join('')}</div>`;
  },
  mainHtml() {
    if (!this.panel || this.screen) return '';
    const head = (t, ic) => `<h2><img src="${ICON[ic]}" width="26" height="26" alt="">${t}<button class="btn sm x" data-act="close-panel"><img src="${ICON.no}" alt=""></button></h2>`;
    if (this.panel === 'pigs') {
      // só quem é cada um: força em cada área (casa, jeito próprio e cartas) e as cartas que já tem
      return head('Porquinhos', 'pig') + G.pigs.map(p => `<div class="pig-card stats ${G.selected === p ? 'on' : ''}" data-act="selpig" data-id="${p.id}">
        <div class="pig-top"><img class="portrait" src="${portraitOf(p.def.id)}" alt=""><div class="info"><b>${p.name}${p.dead ? ' †' : ''}</b> ${homeBuffHtml(p)}${this.hpBar(p.hp / p.maxHp)}</div></div>
        ${this.pigStats(p)}
        <div class="pig-cards">${p.cards.length ? p.cards.map(c => `<div class="chip ${c.r}"><b>${esc(c.t)}</b> ${esc(c.tip || '')}</div>`).join('') : '<span class="muted">Sem cartas ainda</span>'}</div></div>`).join('');
    }
    if (this.panel === 'prio') {
      return head('Prioridades', 'list') + `<table class="matrix"><tr><th></th>${TASK_ORDER.map(t => `<th title="${TASKS[t].label}"><img src="${ICON[TASKS[t].icon]}" alt=""></th>`).join('')}</tr>
        ${G.pigs.map(p => `<tr><td class="name">${p.name}${p.dead ? ' †' : ''}</td>${TASK_ORDER.map(t => `<td><button class="pchip p${p.prio[t]}" data-act="prio-cycle" data-id="${p.id}" data-task="${t}" title="${TASKS[t].label}: ${PRIO[p.prio[t]].label}">${PRIO[p.prio[t]].short}</button></td>`).join('')}</tr>`).join('')}</table>
        <div class="inset muted">Clique numa célula para alternar: — → Baixa → Normal → Alta.<br>
        <b>Alta</b> é sempre escolhida antes de Normal e Baixa; no mesmo nível, o trabalho mais perto vence. Trabalhos exclusivos (uma árvore, uma obra, uma torre) só aceitam um porquinho por vez.<br>
        À noite só valem <b>Reparação</b> e <b>Defesa</b>; quem não tem nenhuma das duas se abriga em casa (ou na fogueira, se não tiver casa).</div>
        <div class="muted">${TASK_ORDER.map(t => `<div><img src="${ICON[TASKS[t].icon]}" width="16" height="16" alt=""> ${TASKS[t].label}</div>`).join('')}</div>`;
    }
    if (this.panel === 'village') {
      const cnt = t => G.buildings.filter(b => b.type === t && b.complete).length, sites = G.buildings.filter(b => !b.complete).length;
      const dmg = G.buildings.filter(b => b.complete && b.bt.attackable && b.hp < b.maxHp).length, alive = G.pigs.filter(p => !p.dead).length;
      return head('Informações da vila', 'house') + `<div class="inset">
        <div class="kv"><span>Dia</span><b>${Clock.day} · ${fmtClock(Clock.min)} (${Clock.period()})</b></div>
        <div class="kv"><span>Dificuldade</span><b>${(DIFFS[G.diff] || DIFFS.normal).name}</b></div>
      <div class="kv"><span>Onda</span><b>${G.endless ? `${G.wave} (Infinito · recorde ${endlessBest()})` : `${Math.min(G.wave, TOTAL_WAVES)} de ${TOTAL_WAVES}`}</b></div>
        <div class="kv"><span>Lobos derrotados</span><b>${G.kills}</b></div>
        <div class="kv"><span>Porquinhos vivos</span><b>${alive}/3</b></div>
        <div class="kv"><span>Consumo diário de comida</span><b>${foodNeed()} (ao amanhecer)</b></div></div>
        <h3>Construções</h3><div class="inset">
        <div class="kv"><span>Casas de pé</span><b>${G.buildings.filter(houseOk).length}</b></div>
        <div class="kv"><span>Armazéns</span><b>${storagesOk().length}</b></div>
        <div class="kv"><span>Capacidade (mad / ped / com)</span><b>${capOf('wood')} / ${capOf('stone')} / ${capOf('food')}</b></div>
        <div class="kv"><span>Árvores / pedras restantes</span><b>${G.nodes.filter(n => n.kind === 'tree').length} / ${G.nodes.filter(n => n.kind === 'rock').length}</b></div>
        <div class="kv"><span>Torres (armadas)</span><b>${cnt('tower')} (${G.buildings.filter(b => b.type === 'tower' && b.crossbow).length})</b></div>
        <div class="kv"><span>Cercas</span><b>${cnt('fence')}</b></div><div class="kv"><span>Hortas</span><b>${cnt('farm')}</b></div>
        <div class="kv"><span>Obras pendentes</span><b>${sites}</b></div><div class="kv"><span>Estruturas danificadas</span><b class="${dmg ? 'warn' : 'ok'}">${dmg}</b></div></div>
        <h3>Como sobreviver</h3><p class="muted">Vocês começam só com uma fogueira numa clareira. Árvores e pedras acabam: o que é cortado some do mapa. Construam casas antes da noite ${FIRST_WAVE_NIGHT}, quando os lobos começam a vir pelas trilhas. Ao anoitecer (18:00) quem não defende nem repara se abriga em casa — quem não tem casa dorme ao relento na fogueira. Os lobos caçam o porquinho mais próximo e atacam a primeira coisa no alcance: cercas no caminho precisam ser derrubadas antes. Torres com besta só atiram com um porquinho de <b>Defesa</b> em cima. Se todos os porquinhos forem pegos, o jogo acaba.</p>
        <p class="muted">Atalhos: WASD mover · roda zoom · B construções · Espaço pausa · 1/2/3 velocidade · H centralizar · M som.</p>`;
    }
    return '';
  },
  selHtml() {
    if (this.screen) return '';
    const bk = this.hoverType || (Build.type ? `${Build.type}|${Build.tier || 0}` : null); if (bk && (bk === 'cart' || BTYPES[this.bkey(bk).t])) return this.buildCard(bk);
    const s = G.selected; if (!s) return '';
    const close = `<button class="btn sm x" data-act="close-sel"><img src="${ICON.no}" alt=""></button>`;
    if (s.kind === 'pig') {
      return `<h2>${s.name} ${close}</h2><div style="display:flex;gap:10px;align-items:center"><img class="portrait big" src="${portraitOf(s.def.id)}" alt="">
        <div style="flex:1"><div><span class="state ${s.state}">${STATE_LABEL[s.state] || s.state}</span> <small class="muted">${s.state}</small></div>
        ${this.hpBar(s.hp / s.maxHp)}<div class="muted">Vida ${Math.ceil(s.hp)}/${s.maxHp} · Velocidade ${Math.round(s.speed * (s.bon.speed || 1) * homeMult(s))} · Come ${s.food ?? FOOD_PER_PIG}/dia</div><div class="muted">${homeText(s)} ${homeBuffHtml(s)}</div></div></div>
        <div class="inset"><div class="kv"><span>Tarefa atual</span><b>${esc(s.taskText())}</b></div>
        ${s.carry.amount ? `<div class="kv"><span>Carregando</span><b>${s.carry.amount} ${RES_NAMES[s.carry.type]}</b></div>` : ''}
        <div class="muted">${s.def.desc}</div>
        ${s.cards.length ? `<div class="pig-cards"><b>Cartas:</b> ${s.cards.map(c => `<span class="chip ${c.r}" title="${esc(c.tip || '')}">${esc(c.t)}</span>`).join(' ')}</div>` : ''}</div>
        <h3>Tarefas e prioridades</h3>${TASK_ORDER.map(t => this.prioRow(s, t)).join('')}
        <div class="btnrow"><button class="btn sm" data-act="center">Centralizar</button></div>
        ${s.dead ? '' : '<p class="muted">Para mover: clique no chão, numa construção, árvore ou pedra. Torre armada = sobe nela · casa = se abriga. Clique nele de novo (ou Esc) para soltar.</p>'}
        <p class="muted">Coletou ${s.stats.gathered} · construiu ${s.stats.built} · reparou ${Math.floor(s.stats.repaired)} · lobos ${s.stats.kills}</p>`;
    }
    if (s.kind === 'building') {
      const b = s, frac = b.complete ? b.hp / b.maxHp : b.progress / b.work;
      let state = !b.complete ? `Em construção (${Math.floor(frac * 100)}%)` : b.ruined ? 'Em ruínas — repare para reerguer' : b.hp >= b.maxHp ? 'Intacta' : (b.dmgLvl === 2 ? 'Muito danificada' : 'Danificada');
      let extra = '';
      if (b.type === 'tower') {
        const stock = k => k === 'cata' ? G.wstock.cata.length : G.wstock.xbow.length, PS = b.posts, nA = b.armedPosts.length;
        const eqBtn = (k, i) => `<button class="btn sm green" data-act="equip" data-w="${k}" data-slot="${i}" ${b.complete ? '' : 'disabled'}>${WEAPONS[k].name} ${stock(k) > 0 ? `(guardadas: ${stock(k)})` : `(${costText(WEAPONS[k].cost)})`}</button>`;
        extra = `<div class="inset"><div class="kv"><span>Arma</span><b>${nA ? 'equipada' : 'nenhuma'}</b></div>
          <div class="kv"><span>Alcance</span><b>${Math.round(towerRange(b) / TILE)} quadros</b></div>
          ${b.crossbow && !G.pigs.some(p => !p.dead && p.prio.defend > 0) ? '<p class="warn">Ninguém tem a tarefa Defesa ligada.</p>' : ''}
          <p class="muted">Cada posto leva 1 porquinho e 1 arma. O defensor sobe ao anoitecer ou quando houver lobos; posto sem defensor não dispara.${PS.length < 3 ? ' Melhore a torre para ganhar mais um posto.' : ''}</p>
          ${!nA ? '<p class="muted">Equipar: <b>Besta</b> (tiro rápido; níveis com 2 e 3 flechas) ou <b>Catapulta</b> (pedra com dano em área; níveis aumentam a área).</p>' : ''}</div>`
          + PS.map((s, i) => {
            const op = s.operator && s.operator.slot === s ? s.operator : null, W = s.crossbow ? WEAPONS[s.weapon] : null, wl = s.wlv || 1, nx = W ? W.ups[wl] : null;
            return `<div class="inset"><div class="kv"><span>Posto ${i + 1}</span><b class="${W ? 'ok' : 'warn'}">${W ? `${W.name} nível ${wl}/3` : 'Sem arma'}</b></div>
              ${W ? `<div class="muted">${weaponEff(s.weapon, wl)}</div><div class="kv"><span>Defensor</span><b>${op ? op.name : (s.operator ? s.operator.name + ' (a caminho)' : '—')}</b></div>` : ''}
              ${W && nx ? `<p class="muted">Nível ${wl + 1}: ${weaponEff(s.weapon, wl + 1)}. Custo: ${this.costHtml(nx.cost)}</p>` : (W ? '<p class="muted">Arma no nível máximo.</p>' : '')}
              <div class="btnrow">${W ? `${nx ? `<button class="btn sm green" data-act="wup" data-slot="${i}" ${Build.affordable(nx.cost) ? '' : 'disabled'}>Melhorar ${W.name.toLowerCase()}</button>` : ''}<button class="btn sm" data-act="unequip" data-slot="${i}">Remover</button>` : eqBtn('xbow', i) + eqBtn('cata', i)}</div></div>`;
          }).join('');
      } else if (b.type === 'storage') {
        extra = `<div class="inset"><div class="kv"><span>Guarda</span><b>${STORAGE_CAPS[b.lv || 0].wood} madeira · ${STORAGE_CAPS[b.lv || 0].stone} pedra · ${STORAGE_CAPS[b.lv || 0].food} comida · ${STORAGE_CAPS[b.lv || 0].straw} palha</b></div>
          <div class="kv"><span>Estoque total</span><b>${G.res.wood}/${capOf('wood')} mad · ${G.res.stone}/${capOf('stone')} ped · ${G.res.food}/${capOf('food')} com</b></div>
          <p class="muted">Os porquinhos entregam no armazém mais perto. A fogueira não guarda nada.</p></div>
          <div class="inset"><div class="kv"><span>Carrinhos de mão</span><b>${G.carts.length}/${cartLimit()}${b.cartJob ? ` · montando (${Math.floor(b.cartJob.progress / b.cartJob.work * 100)}%)` : ''}</b></div>
          <p class="muted">Quem vai coletar madeira ou pedra pega um carrinho aqui: carrega ${CART.cap} em vez de ${CARRY_CAP} e anda ${Math.round((CART.speed - 1) * 100)}% mais rápido. Armazém de madeira: 1 carrinho · de pedra: 2.</p>
          ${(b.lv || 0) >= 1 && b.complete && cartsOrdered() < cartLimit() ? `<div class="btnrow"><button class="btn sm green" data-act="cart" ${Build.affordable(CART.cost) ? '' : 'disabled'}>Fazer carrinho de mão ${this.costHtml(CART.cost)}</button></div>` : ''}</div>`;
      } else if (b.type === 'farm') {
        const hrs = Math.ceil((1 - b.growth) * FARM_GROW_DAYS * 24), well = nearestWell(b.cx, b.cy);
        const st = { empty: 'Vazia — precisa plantar', growing: b.dry ? (well ? 'Seca — precisa regar!' : 'Seca — construa um poço!') : `Crescendo (${Math.floor(b.growth * 100)}% · pronta em ~${hrs} h)`, ripe: 'Pronta para colher!' }[b.stage];
        extra = `<div class="inset"><div class="kv"><span>Plantação</span><b>${st}</b></div>${b.stage === 'growing' ? this.hpBar(b.growth, 'prog') : ''}<p class="muted">Porquinhos com Agricultura plantam, regam e colhem (${b.crop === 'straw' ? `${STRAW_HARVEST} de palha` : `${FOOD_HARVEST} de comida`} por colheita). Leva <b>${FARM_GROW_DAYS} dias</b> para ficar pronta; seca ela para de crescer. Para regar, buscam água no <b>Poço</b>${well ? '' : ' (não há nenhum!)'}.</p></div>`;
      } else if (b.type === 'well') {
        extra = `<div class="inset"><p class="muted">Quem tem Agricultura vem aqui encher o regador antes de regar as hortas. Sem poço, a horta seca e para de crescer.</p></div>`;
      } else if (b.type === 'house') {
        extra = `<div class="inset"><div class="kv"><span>Dono</span><b>${b.owner ? b.owner.name : '—'}</b></div><div class="kv"><span>Dentro agora</span><b>${b.occupants.map(p => p.name).join(', ') || 'ninguém'}</b></div><p class="muted">Porquinhos dentro de casa ficam protegidos e se curam.</p></div>`;
      }
      const canRepair = b.complete && b.bt.attackable && b.hp < b.maxHp;
      // melhoria madeira → pedra
      const up = upgradeOf(b);
      let upHtml = '';
      if (b.upg) upHtml = `<div class="inset"><div class="kv"><span>Melhoria em andamento</span><b>→ ${b.upg.def.name}</b></div>${this.hpBar(b.upg.progress / b.upg.def.work, 'prog')}<p class="muted">Um porquinho com Construção está trabalhando nisso (só de dia).</p></div>`;
      else if (up && b.complete && !b.ruined) {
        const same = b.type === 'house' ? [] : G.buildings.filter(o => o !== b && sameLevel(o, b) && o.complete && !o.ruined && !o.upg && upgradeOf(o));
        upHtml = `<div class="inset"><div class="kv"><span>Melhoria</span><b>→ ${up.name}</b></div><p class="muted">${up.desc} Custo: ${this.costHtml(up.cost)}</p>
          <div class="btnrow"><button class="btn sm green" data-act="upgrade" ${Build.affordable(up.cost) ? '' : 'disabled'}>Melhorar</button>${same.length ? `<button class="btn sm" data-act="upgrade" data-all="1">Melhorar todas (${same.length + 1})</button>` : ''}</div></div>`;
      } else if (b.complete && BLD_TIERS[b.type]) upHtml = `<p class="muted">Nível máximo: já é de pedra.</p>`;
      return `<h2><img src="${ICON[b.bt.icon]}" width="26" height="26" alt="">${b.name} ${close}</h2>
        ${b.complete && b.bt.attackable ? this.hpBar(frac) + `<div class="muted">Vida ${Math.ceil(b.hp)}/${b.maxHp}</div>` : (!b.complete ? this.hpBar(frac, 'prog') : '')}
        <div class="kv"><span>Estado</span><b>${state}</b></div>${BLD_TIERS[b.type] ? `<div class="kv"><span>Nível</span><b>${(b.lv || 0) + 1}/3 · ${(b.type === 'road' ? ROAD_MAT : TIER_MAT)[b.lv || 0]}</b></div>` : ''}${extra}${upHtml}
        <div class="btnrow">${!b.complete || b.upg || canRepair ? `<button class="btn sm ${b.prio ? 'on' : ''}" data-act="bprio" title="Porquinhos com Construção/Reparação fazem esta obra antes das outras">${b.prio ? '★ Prioridade ✓' : '☆ Prioridade'}</button>` : ''}
        <button class="btn sm red" data-act="demolish">${b.complete ? 'Demolir' : 'Cancelar obra'}</button></div>
        ${canRepair ? `<p class="muted">Reparar gasta 1 madeira a cada ${HP_PER_WOOD} de vida. Porquinhos com <b>Reparação</b> cuidam disso, inclusive à noite.</p>` : ''}`;
    }
    if (s.kind === 'wolf') {
      const tgt = s.target ? (s.target.name || '') : '';
      return `<h2><img src="${ICON.wolf}" width="26" height="26" alt="">${s.name} ${close}</h2>${this.hpBar(s.hp / s.maxHp, 'low')}
        <div class="inset"><div class="kv"><span>Vida</span><b>${Math.ceil(s.hp)}/${s.maxHp}</b></div><div class="kv"><span>Dano</span><b>${s.dmg.toFixed(1)} a cada ${s.atkInterval}s</b></div>
        <div class="kv"><span>Velocidade</span><b>${Math.round(s.speed)}</b></div><div class="kv"><span>Estado</span><b>${{ ADVANCING: 'Avançando', HUNTING: 'Indo atacar', ATTACKING: 'Atacando', DEAD: 'Derrotado' }[s.state]}${tgt ? ' · ' + tgt : ''}</b></div></div>`;
    }
    if (s.kind === 'tree' || s.kind === 'rock') {
      const tree = s.kind === 'tree';
      return `<h2><img src="${ICON[tree ? 'wood' : 'stone']}" width="26" height="26" alt="">${s.name} ${close}</h2>
        ${s.hits !== undefined ? this.hpBar(s.hits / fellHits(s), 'prog') : ''}<div class="kv"><span>Rende</span><b>${s.amount} de ${tree ? 'madeira' : 'pedra'}</b></div>
        <div class="btnrow"><button class="btn sm ${s.cut ? 'on' : ''}" data-act="cut" title="Porquinhos com ${tree ? 'Coleta de madeira' : 'Coleta de pedra'} vão ${tree ? 'cortar esta árvore' : 'quebrar esta pedra'} antes das outras (mesmo com o armazém cheio)">${s.cut ? (tree ? '✓ Marcada para cortar' : '✓ Marcada para quebrar') : (tree ? 'Cortar' : 'Quebrar')}</button></div>
        <div class="muted">${s.reservedBy ? `${s.reservedBy.name} está ${tree ? 'derrubando' : 'quebrando'}.` : `Porquinhos com ${tree ? 'Coleta de madeira' : 'Coleta de pedra'} vêm aqui durante o dia.`} ${tree ? 'A árvore cai' : 'A pedra se quebra'} de uma vez e ${tree ? 'a madeira' : 'as pedras'} ficam no chão até um porquinho levar ao armazém.</div>`;
    }
    if (s.kind === 'camp') {
      const up = upgradeOf(s);
      const upHtml = s.upg ? `<div class="inset"><div class="kv"><span>Melhoria em andamento</span><b>→ ${s.upg.def.name}</b></div>${this.hpBar(s.upg.progress / s.upg.def.work, 'prog')}<p class="muted">Um porquinho com Construção está trabalhando nisso (só de dia).</p></div>`
        : up ? `<div class="inset"><div class="kv"><span>Melhoria</span><b>→ ${up.name}</b></div><p class="muted">${up.desc} Custo: ${this.costHtml(up.cost)}</p><div class="btnrow"><button class="btn sm green" data-act="upgrade" ${Build.affordable(up.cost) ? '' : 'disabled'}>Melhorar</button></div></div>`
          : '<p class="muted">Nível máximo: o farol da vila.</p>';
      return `<h2><img src="${ICON.storage}" width="26" height="26" alt="">${s.name} ${close}</h2>
        <div class="kv"><span>Nível</span><b>${s.lv + 1}/3</b></div>${upHtml}
        <div class="inset"><div class="kv"><span>Madeira</span><b>${G.res.wood}/${capOf('wood')}</b></div><div class="kv"><span>Pedra</span><b>${G.res.stone}/${capOf('stone')}</b></div><div class="kv"><span>Comida</span><b>${G.res.food}/${capOf('food')}</b></div><div class="kv"><span>Bestas / catapultas</span><b>${G.wstock.xbow.length} / ${G.wstock.cata.length}</b></div></div>
        <p class="muted">A fogueira não guarda nada: os porquinhos entregam no <b>Armazém</b> mais perto (o de palha fica ao lado). Sem nenhum armazém de pé, nada entra no estoque: construa outro. Quem não tem casa dorme ao relento perto do fogo — e fica exposto aos lobos.</p>`;
    }
    return '';
  },
  // ---------- doca de construção (embaixo) ----------
  // chave de um quadrado: 'tipo' ou 'tipo|nível' (cada nível liberado tem o seu quadrado)
  bkey(k) { const [t, l] = String(k).split('|'); return { t, k: +(l || 0) }; },
  // miniatura = a arte da construção naquele nível (PNG; cerca/portão = quadro da tira ligado dos dois lados; horta = madura)
  thumbHtml(t, k = 0) {
    const bt = BTYPES[t], span = (src, x, y, w, h, sc) => `<span class="thumb strip" style="width:${w}px;height:${h}px;transform:scale(${sc});background-image:url(${src});background-position:-${x}px -${y}px"></span>`;
    if (t === 'fence') return span(`assets/buildings/${['fence_sticks', 'fence_wood', 'fence_stone'][k]}.png`, 180, 0, 18, 24, 1.6);
    if (t === 'gate') return span(`assets/buildings/${['gate_sticks', 'gate', 'gate_stone'][k]}.png`, 180, 0, 18, 24, 1.6);
    if (t === 'farm' || t === 'strawfarm') return span(`assets/buildings/${t === 'farm' ? 'farm' : 'farm_straw'}.png`, 96, 0, 32, 32, 1.15);
    if (t === 'road') return span(`assets/ground/${['road_dirt', 'road_wood_h', 'road_stone'][k]}.png`, 8, 24, 16, 16, 2.2);
    const f = bt.style ? 'house_' + bt.style : { tower: 'tower' + k, storage: 'storage' + k, well: 'well' }[t];
    return f ? `<img class="thumb" src="assets/buildings/${f}.png" alt="">` : `<img src="${ICON[bt.icon]}" alt="">`;
  },
  dockHtml() {
    if (this.screen || !G.started) return '';
    const T = DOCK_TABS[this.tab] || DOCK_TABS[0];
    const slot1 = (t, k) => {
      const bt = BTYPES[t], name = BLD_TIERS[t] ? BLD_TIERS[t][k].name : bt.name, key = BLD_TIERS[t] ? `${t}|${k}` : t;
      return `<button class="slot ${Build.type === t && (Build.tier || 0) === k ? 'on' : ''} ${Build.affordable(buildCost(t, k)) ? '' : 'off'}" data-act="build" data-type="${t}" data-tier="${k}" data-hover="${key}" title="${name}">${this.thumbHtml(t, k)}</button>`;
    };
    const slot = t => {
      if (t === 'cart') { const ok = cartsOrdered() < cartLimit() && Build.affordable(CART.cost) && cartStorage(); return `<button class="slot ${ok ? '' : 'off'}" data-act="cart" data-hover="cart" title="Carrinho de mão"><img src="${ICON.cart}" alt=""><i>${G.carts.length}/${cartLimit()}</i></button>`; }
      return [...Array(maxTierOf(t) + 1).keys()].map(k => slot1(t, k)).join('');
    };
    // abas Porquinhos/Prioridades: abrem o painel e a doca mostra os retratos (clique = seleciona o porquinho)
    const PT = [['pigs', 'pig', 'Porquinhos'], ['prio', 'list', 'Prioridades']], pTab = PT.some(([p]) => p === this.panel);
    const pigSlot = p => `<button class="slot pig ${G.selected === p ? 'on' : ''} ${p.dead ? 'off' : ''}" data-act="selpig" data-id="${p.id}" title="${p.name}"><img src="${portraitOf(p.def.id)}" alt=""></button>`;
    const shut = this.dockShut && !pTab;   // clicar de novo na aba aberta esconde os quadrados (só ficam as abas)
    return `${shut ? '' : `<div class="dock-main parch"><div class="dock-slots">${pTab ? G.pigs.map(pigSlot).join('') : T.items.map(slot).join('')}</div></div>`}
      <div class="dock-tabs parch ${shut ? 'solo' : ''}">${DOCK_TABS.map((d, i) => `<button class="dtab ${i === this.tab && !pTab && !shut ? 'on' : ''}" data-act="tab" data-i="${i}" title="${d.name}" aria-label="${d.name}"><img src="${ICON[d.icon]}" alt=""></button>`).join('')}${
        PT.map(([p, ic, n]) => `<button class="dtab ${this.panel === p ? 'on' : ''}" data-act="panel" data-p="${p}" title="${n}" aria-label="${n}"><img src="${ICON[ic]}" alt=""></button>`).join('')}</div>`;
  },
  buildCard(key) {
    const row = (k, v) => `<div class="kv"><span>${k}</span><b>${v}</b></div>`;
    if (key === 'cart') return `<div class="card-head"><span class="ch-ic"><img src="${ICON.cart}" alt=""></span><div><b>Carrinho de mão</b><small>Ferramenta do armazém</small></div></div>
      <p class="desc">Quem coleta madeira ou pedra pega um antes: carrega ${CART.cap} em vez de ${CARRY_CAP} e anda ${Math.round((CART.speed - 1) * 100)}% mais rápido.</p>
      ${row('Custo', this.costHtml(CART.cost))}${row('Carrinhos', `${G.carts.length}/${cartLimit()}`)}
      <p class="muted">Precisa de armazém de madeira (1 carrinho) ou de pedra (2). Clique no quadrado para mandar fazer.</p>`;
    const { t, k } = this.bkey(key), bt = BTYPES[t], T = BLD_TIERS[t] ? BLD_TIERS[t][k] : null, house = !!bt.style;
    const kind = house ? 'Moradia' : t === 'road' ? 'Caminho' : ['fence', 'gate', 'tower'].includes(t) ? 'Defesa' : 'Produção';
    const mats = t === 'road' ? ['terra', 'madeira', 'pedra'] : ['gravetos', 'madeira', 'pedra'];
    const extra = t === 'tower' ? `${row('Alcance', `${Math.round(T.range / TILE)} quadros`)}${row('Posto', '1 porquinho + 1 arma')}<p class="muted"><b>Besta</b> (${costText(WEAPONS.xbow.cost)}): tiro rápido. <b>Catapulta</b> (${costText(WEAPONS.cata.cost)}): pedra lenta com dano em área. Guardadas: ${G.wstock.xbow.length} / ${G.wstock.cata.length}.</p>` : '';
    const effect = t === 'road' ? `+${Math.round((ROAD_SPEED[k] - 1) * 100)}% de velocidade` : null;
    return `<div class="card-head"><span class="ch-ic">${this.thumbHtml(t, k)}</span><div><b>${T ? T.name : bt.name}</b><small>${kind}${T ? ` · nível ${k + 1} (${mats[k]})` : ''}</small></div></div>
      <p class="desc">${k && T.desc ? T.desc + ' ' : ''}${bt.desc}</p>
      ${row('Custo', this.costHtml(buildCost(t, k)))}${row(effect ? 'Efeito' : 'Vida', effect || (T ? T.hp : bt.hp))}${extra}
      <p class="muted">${Build.type === t && (Build.tier || 0) === k ? (t === 'fence' || t === 'road' ? 'Arraste no mapa para fazer uma linha.' : 'Clique no mapa para marcar o local.') : 'Clique no quadrado para escolher o local.'}</p>`;
  },
  barHtml() {
    if (!Build.type || this.screen) return '';
    const bt = BTYPES[Build.type], c = Build.cost(), n = Build.pending.length, ok = n && Build.affordable(c);
    return `<button class="rbtn ok" data-act="build-confirm" ${ok ? '' : 'disabled'} title="Confirmar (Enter)"><img src="${ICON.ok}" alt=""></button><button class="rbtn no" data-act="build-cancel" title="Cancelar (Esc)"><img src="${ICON.no}" alt=""></button>
      <img src="${ICON[bt.icon]}" alt=""><b>${bt.name}</b>
      <span>${n ? `${n} local(is) · ${this.costHtml(Object.fromEntries(Object.entries(c).filter(([, v]) => v)))}` : (Build.type === 'fence' ? 'Arraste no mapa' : 'Clique no mapa')}</span>`;
  },
};

/* ============================ 13b. MODO DEV + ROBÔ ============================== */
// Modo DEV (botão "DEV" no canto ou tecla F2): spawnar lobos de qualquer tipo, atalhos de teste e o Robô,
// que joga sozinho: define prioridades, constrói na ordem certa, equipa torres, melhora casas e escolhe cartas.
const DEV = {
  open: false, clickSpawn: false,
  wolfType: 'wolf', count: 1, from: 'W',
  mult() { const w = (G.endless ? waveDef(G.wave) : WAVES[Math.min(G.wave, TOTAL_WAVES) - 1]) || WAVES[0]; return { hp: w.hp, dmg: w.dmg }; },
  spawnAt(x, y, type, n) {
    type = type || this.wolfType; n = n || this.count;
    for (let i = 0; i < n; i++) G.wolves.push(new Wolf(type, x + rnd(-14, 14), y + rnd(-14, 14), this.mult()));
    if (Waves.active) Waves.total += n;
    UI.toast(`DEV: ${n}× ${ENEMY_TYPES[type].name}`, 'bad');
  },
  spawn() {
    const keys = Object.keys(World.entrances);
    for (let i = 0; i < this.count; i++) {
      const f = this.from === 'R' ? keys[Math.floor(Math.random() * keys.length)] : this.from, e = World.entrances[f];
      G.wolves.push(new Wolf(this.wolfType, tc(e.x) + rnd(-8, 8) + (f === 'N' || f === 'S' ? 16 : 0), tc(e.y) + rnd(-8, 8) + (f === 'N' || f === 'S' ? 0 : 16), this.mult()));
    }
    if (Waves.active) Waves.total += this.count;
    UI.toast(`DEV: ${this.count}× ${ENEMY_TYPES[this.wolfType].name} (${{ W: 'oeste', E: 'leste', N: 'norte', R: 'entradas aleatórias' }[this.from]})`, 'bad');
  },
  resources() { for (const k of ['wood', 'stone', 'food', 'straw']) G.res[k] = Math.max(G.res[k], Math.min(capOf(k), G.res[k] + 100)); UI.toast('DEV: +100 de cada recurso (até o limite do estoque)', 'good'); },
  toNight() { if (Clock.phase === 'attack') return UI.toast('Já é noite.'); Clock.abs = Math.floor(Clock.abs / 1440) * 1440 + ATTACK_START - 0.5; },
  killAll() { let n = 0; for (const w of G.wolves) if (!w.dead && !w.flee) { w.damage(99999, null); n++; } UI.toast(`DEV: ${n} lobo(s) eliminados`); },
  render() {
    const el = UI.el('dev-panel'); if (!el) return;
    el.classList.toggle('hidden', !this.open); UI.el('dev-btn').classList.toggle('on', this.open);
    if (!this.open) return;
    const opt = (v, t, cur) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${t}</option>`;
    el.innerHTML = `<div class="dev-title">Modo DEV</div>
      <div class="dev-sec"><b>Spawnar lobos</b>
        <label>Tipo <select id="dev-type">${Object.entries(ENEMY_TYPES).map(([k, d]) => opt(k, d.name, this.wolfType)).join('')}</select></label>
        <label>Quantos <select id="dev-count">${[1, 3, 5, 10, 20].map(n => opt(String(n), n, String(this.count))).join('')}</select></label>
        <label>De onde <select id="dev-from">${opt('W', 'Oeste', this.from)}${opt('E', 'Leste', this.from)}${opt('N', 'Norte', this.from)}${opt('S', 'Sul', this.from)}${opt('R', 'Aleatório', this.from)}</select></label>
        <div class="dev-row"><button class="btn sm red" data-act="dev-spawn">Spawnar</button>
        <button class="btn sm ${this.clickSpawn ? 'green' : ''}" data-act="dev-click">${this.clickSpawn ? 'Clique no mapa…' : 'No clique do mapa'}</button></div>
        <div class="muted">Força dos lobos = onda atual (${G.endless ? G.wave : Math.min(G.wave, TOTAL_WAVES)}).</div></div>
      <div class="dev-sec"><b>Robô</b>
        <button class="btn sm ${Bot.on ? 'green' : ''}" data-act="dev-bot">${Bot.on ? 'Robô LIGADO' : 'Ligar robô'}</button>
        <div id="dev-bot-status" class="muted">${esc(Bot.status)}</div></div>
      <div class="dev-sec"><b>Atalhos</b><div class="dev-row">
        <button class="btn sm" data-act="dev-res">+100 recursos</button>
        <button class="btn sm" data-act="dev-night">Pular p/ noite</button>
        <button class="btn sm" data-act="dev-kill">Matar lobos</button></div>
        <div class="dev-row"><button class="btn sm" data-act="speed" data-v="5">5x</button><button class="btn sm" data-act="speed" data-v="10">10x</button><button class="btn sm" data-act="speed" data-v="1">1x</button></div></div>`;
    UI.el('dev-type').onchange = e => { this.wolfType = e.target.value; };
    UI.el('dev-count').onchange = e => { this.count = +e.target.value; };
    UI.el('dev-from').onchange = e => { this.from = e.target.value; };
  },
  act(a) {
    if (window.NO_DEV) return; // jogar.html: sem modo DEV
    if (a === 'dev') { this.open = !this.open; if (!this.open) this.clickSpawn = false; }
    else if (!G.started) return;
    else if (a === 'dev-spawn') this.spawn();
    else if (a === 'dev-click') { this.clickSpawn = !this.clickSpawn; if (this.clickSpawn) UI.toast('Clique no mapa para soltar os lobos (Esc cancela).'); }
    else if (a === 'dev-bot') Bot.toggle();
    else if (a === 'dev-res') this.resources();
    else if (a === 'dev-night') this.toNight();
    else if (a === 'dev-kill') this.killAll();
    this.render();
  },
};

const Bot = {
  on: false, t: 0, status: 'Desligado.', prioSet: {},
  toggle() {
    this.on = !this.on; this.t = 0; this.prioSet = {};
    this.status = this.on ? 'Pensando…' : 'Desligado.';
    UI.toast(this.on ? 'Robô ligado: ele joga sozinho (você ainda pode mexer).' : 'Robô desligado.', this.on ? 'good' : '');
  },
  setStatus(s) { if (s === this.status) return; this.status = s; const e = document.getElementById('dev-bot-status'); if (e) e.textContent = s; },
  update(dt) {
    if (!this.on || G.over) return;
    if (Clock.phase === 'day') {                       // por onde os porquinhos andam de dia (para planejar os caminhos)
      if (!this.heat || this.heatSeed !== G.seed) { this.heat = new Float32Array(MAP_W * MAP_H); this.heatSeed = G.seed; this.heatDay = Clock.day; }
      if (this.heatDay !== Clock.day) { this.heatDay = Clock.day; for (let i = 0; i < this.heat.length; i++) this.heat[i] *= 0.6; }   // rotas antigas valem menos
      for (const p of G.pigs) if (!p.dead && !p.inHouse && !p.onTower && p.movingT > 0) { const t = p.tile(); if (World.inb(t.x, t.y)) this.heat[World.idx(t.x, t.y)] += dt; }
    }
    this.t -= dt; if (this.t > 0) return; this.t = 1;
    try { this.think(); } catch (e) { this.setStatus('Erro: ' + e.message); ERRORS.push('Bot: ' + e.message); }
  },
  alive() { return G.pigs.filter(p => !p.dead); },
  role(p) { return { pratico: 'builder', valente: 'fighter', esperto: 'farmer' }[p.def.id] || 'builder'; },
  list(type) { return G.buildings.filter(b => b.type === type && !b.removed); },
  // ---------- prioridades ----------
  prio(p, task, v) { if (p.prio[task] !== v) Actions.setPrio(p, task, v); },
  setPrios() {
    const pigs = this.alive(), armed = this.list('tower').filter(t => t.complete && t.crossbow).length;
    const hungry = G.res.food < foodNeed() * 2 + 2, farms = this.list('farm').filter(f => f.complete).length;
    const wantStone = this.wantRes() === 'stone';
    const full = k => G.res[k] >= capOf(k) - 3, foodFull = G.res.food >= capOf('food') * 0.8 && (G.res.straw || 0) >= 12;   // 80% de comida e palha guardada: chega de colher   // 80% do armazém de comida: chega de colher
    // quantos defensores: um por torre armada (pelo menos o Valente)
    const defenders = Math.max(1, Math.min(pigs.length, armed));
    const order = [...pigs].sort((a, b) => ({ fighter: 0, builder: 1, farmer: 2 }[this.role(a)] - { fighter: 0, builder: 1, farmer: 2 }[this.role(b)]));
    order.forEach((p, i) => {
      const r = this.role(p), def = i < defenders ? (i === 0 ? 3 : 2) : 0;
      const P = r === 'builder' ? { build: 3, repair: 3, wood: 2, stone: 2, farm: 1 }
              : r === 'fighter' ? { build: 1, repair: 2, wood: 2, stone: 2, farm: 0 }
              : { build: 1, repair: 1, wood: 2, stone: 2, farm: farms ? 3 : 0 };
      if (wantStone) { P.stone = 3; P.wood = 1; } else if (!wantStone && r !== 'farmer') { P.wood = 3; }
      if (hungry && farms) { P.farm = r === 'farmer' ? 3 : 2; }
      // gerenciamento de recursos: estoque cheio (ou quase) → ninguém insiste nele; o Esperto vai buscar o que falta
      if (foodFull && !hungry) { P.farm = r === 'farmer' && farms ? 1 : 0; if (r === 'farmer') { P[wantStone ? 'stone' : 'wood'] = 3; P.build = 2; } }
      if (full('wood')) { P.wood = 0; if (!full('stone')) P.stone = Math.max(P.stone, 3); }
      if (full('stone')) { P.stone = 0; if (!full('wood')) P.wood = Math.max(P.wood, 3); }
      if (pigs.length === 1) Object.assign(P, { build: 3, repair: 3, wood: 2, stone: 2, farm: farms ? 2 : 0 });
      P.defend = def;
      if (this.cutting && r !== 'farmer') P.wood = 3;                                   // abrindo caminho até as pedras
      if (Clock.phase !== 'day') {                                                     // à noite: só repara quem está inteiro e não está numa torre
        if (p.hp < p.maxHp * 0.7 || def) P.repair = 0; else P.repair = Math.min(P.repair, 2);
        if (p.hp < p.maxHp * 0.4) P.defend = 0;                                        // ferido: vai se curar em casa
      }
      for (const k of TASK_ORDER) this.prio(p, k, P[k] ?? 0);
    });
  },
  // recurso que falta para o próximo objetivo
  wantRes() { const g = this.nextGoal(); if (!g) return 'wood'; const c = g.cost || {}; const lw = (c.wood || 0) - G.res.wood, ls = (c.stone || 0) - G.res.stone; return ls > lw ? 'stone' : 'wood'; },
  // ---------- lugar para construir ----------
  free(x, y) { if (x < 1 || y < 1 || x >= MAP_W - 1 || y >= MAP_H - 1) return false; const k = World.idx(x, y), b = World.bgrid[k] && G.bmap.get(World.bgrid[k]); return (!World.bgrid[k] || (b && b.type === 'road')) && !World.noBuild[k] && World.tiles[k] !== T_WATER; },
  spot(type, cx, cy, gap = 1, anywhere = false) {
    const bt = BTYPES[type], walled = !anywhere && this.wall && type !== 'fence' && type !== 'gate';
    for (let r = 0; r < 14; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
      const tx = cx + i, ty = cy + j; if (!Build.canPlace(type, tx, ty, true)) continue;
      let ok = true;
      for (let y = ty - gap; y < ty + bt.h + gap && ok; y++) for (let x = tx - gap; x < tx + bt.w + gap; x++) {
        if (x >= tx && x < tx + bt.w && y >= ty && y < ty + bt.h) continue;
        if (!this.free(x, y)) { ok = false; break; }
      }
      if (type === 'hstraw' && ok && !this.free(tx + 1, ty + 2)) ok = false;   // porta livre
      if (ok && walled && !this.inWall(tx, ty, bt.w, bt.h, type === 'tower' ? 0 : 1)) ok = false;         // com muralha planejada: constrói do lado de dentro
      if (ok && type !== 'tower' && this.onTowerSpot(tx, ty, bt.w, bt.h)) ok = false;   // lugar reservado para uma torre de entrada
      if (ok) return { tx, ty };
    }
    return walled ? this.spot(type, cx, cy, gap, true) : null;
  },
  place(type, cx, cy) {
    const s = this.spot(type, cx, cy); if (!s) return false;
    const sel = G.selected, pan = UI.panel;
    Build.begin(type); Build.pending = [s]; Build.confirm(); Build.cancel();
    if (sel && !sel.dead && !sel.removed) G.selected = sel; UI.panel = pan; UI.dirty();
    return true;
  },
  // próxima torre: a 1ª entrada (W, E, N, S) sem torre perto do lugar dela; depois das 4, as extras mais perto do centro
  placeTower() {
    const towers = this.list('tower'), near = (x, y) => towers.some(t => Math.abs(t.tx - x) <= 3 && Math.abs(t.ty - y) <= 3), has = i => near(...this.towerSpot(i));
    const i = [0, 1, 2, 3].find(k => !has(k));
    let s = null;
    if (i !== undefined) { const [x, y] = this.towerSpot(i); s = this.spot('tower', x, y, 0); }   // sem folga: fica bem no lugar, mesmo encostada na trilha
    else {   // torres externas: fora da muralha, espalhadas pelas diagonais (cobrem os lados entre os portões)
      for (let k = 0; k < EXT_TOWERS && !s; k++) { const e = this.extSpot(k); if (!e || near(e[0], e[1]) || (this.extFail || {})[k] > G.time) continue; s = this.extPlace(e[0], e[1]); if (!s) (this.extFail = this.extFail || {})[k] = G.time + 60; }
      if (!s) { const [x, y] = this.towerSpot(4 + towers.length % 2); s = this.spot('tower', x, y, 0); }   // sem lugar fora: dentro, como antes
    }
    if (!s) return false;
    const sel = G.selected, pan = UI.panel;
    Build.begin('tower'); Build.pending = [s]; Build.confirm(); Build.cancel();
    const nb = G.buildings.find(b => b.type === 'tower' && !b.removed && b.tx === s.tx && b.ty === s.ty); if (nb && !nb.complete) nb.prio = true;
    if (sel && !sel.dead && !sel.removed) G.selected = sel; UI.panel = pan; UI.dirty();
    return true;
  },
  // as 4 torres de entrada (uma diante de cada portão) têm lugar reservado: nada mais é construído ali
  onTowerSpot(tx, ty, w, h) {
    for (let i = 0; i < 4; i++) {
      const [x, y] = this.towerSpot(i); if (this.list('tower').some(t => Math.abs(t.tx - x) <= 3 && Math.abs(t.ty - y) <= 3)) continue;
      if (tx < x + 3 && tx + w > x - 1 && ty < y + 3 && ty + h > y - 1) return true;
    }
    return false;
  },
  // lugar da k-ésima torre externa: 2–3 ladrilhos fora do anel da muralha, no ângulo da diagonal k
  extSpot(k) {
    if (!this.wall || !this.wall.ring.length) return null;
    const A = [-Math.PI * 3 / 4, Math.PI / 4, -Math.PI / 4, Math.PI * 3 / 4, -Math.PI * 7 / 8, Math.PI / 8, -Math.PI / 8, Math.PI * 7 / 8][k], ccx = CAMP.tx + 1, ccy = CAMP.ty + 1;
    let best = null, bd = 9;
    for (const r of this.wall.ring) { let d = Math.abs(r.a - A); if (d > Math.PI) d = Math.PI * 2 - d; if (d < bd) { bd = d; best = r; } }
    if (!best) return null;
    const dx = best.tx + 0.5 - ccx, dy = best.ty + 0.5 - ccy, L = Math.hypot(dx, dy) || 1;
    return [Math.round(best.tx + dx / L * 3 - 0.5), Math.round(best.ty + dy / L * 3 - 0.5)];
  },
  // procura perto do ponto um lugar de torre fora da muralha (com 1 ladrilho livre em volta, para não colar na cerca)
  extPlace(cx, cy) {
    const W = this.wall;
    for (let r = 0; r < 4; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
      const tx = cx + i, ty = cy + j; if (!Build.canPlace('tower', tx, ty, true)) continue;
      let ok = true;
      for (let y = ty - 1; y < ty + 3 && ok; y++) for (let x = tx - 1; x < tx + 3; x++) { if (!World.inb(x, y) || W.inside[World.idx(x, y)] || (!(x >= tx && x < tx + 2 && y >= ty && y < ty + 2) && !this.free(x, y))) { ok = false; break; } }
      if (ok) return { tx, ty };
    }
    return null;
  },
  towerSpot(i) {
    const keys = ['W', 'E', 'N', 'S', 'W', 'E'], e = World.entrances[keys[i % keys.length]];
    const cx = CAMP.tx + 1, cy = CAMP.ty + 1, dx = e.x - cx, dy = e.y - cy, d = Math.hypot(dx, dy) || 1, k = i < 4 ? 6 : 4;
    return [Math.round(cx + dx / d * k), Math.round(cy + dy / d * k)];
  },
  // ---------- objetivos, em ordem de importância ----------
  goals() {
    const pigs = this.alive(), day = Clock.day, houses = this.list('house'), farms = this.list('farm'), towers = this.list('tower'), stor = this.list('storage');
    const cx = CAMP.tx, cy = CAMP.ty, G0 = [];
    if (!stor.length) G0.push({ name: 'armazém', cost: buildCost('storage', 0), run: () => this.place('storage', cx + 4, cy - 3) });   // sem ele nada é guardado
    const nearCap = k => G.res[k] >= capOf(k) - 6;
    if (houses.length < pigs.length) G0.push({ name: 'casa de palha', cost: BTYPES.hstraw.cost, run: () => this.place('hstraw', cx - 1 + (houses.length % 3 - 1) * 4, cy + 4 + Math.floor(houses.length / 3) * 3) });
    const foodF = farms.filter(f => f.crop !== 'straw'), strawF = farms.filter(f => f.crop === 'straw');
    if (!foodF.length) G0.push({ name: 'horta', cost: BTYPES.farm.cost, run: () => this.place('farm', cx + 5, cy + 3) });
    if (!strawF.length) G0.push({ name: 'horta de palha', cost: BTYPES.strawfarm.cost, run: () => this.place('strawfarm', cx + 5, cy + 6) });
    if (farms.length && !this.list('well').length) G0.push({ name: 'poço', cost: BTYPES.well.cost, run: () => this.place('well', cx - 6, cy + 1) });
    if (!towers.length) G0.push({ name: 'torre 1', cost: BTYPES.tower.cost, run: () => this.placeTower() });
    if (foodF.length < 2 && day >= 2) G0.push({ name: 'horta 2', cost: BTYPES.farm.cost, run: () => this.place('farm', cx + 7, cy + 3) });
    // torres no ritmo de antes (uma a cada 2 dias, até uma por entrada): elas seguram as mordidas enquanto a muralha sobe
    if (towers.length < Math.min(4, 1 + Math.floor(day / 2))) G0.push({ name: `torre ${towers.length + 1}`, cost: BTYPES.tower.cost, run: () => this.placeTower() });
    // 1º FOCO: muralha em volta de TODAS as construções (com um portão por lado). Fechada, os porquinhos trocam de torre
    // por dentro sem cruzar com os lobos. Começa assim que há uma torre pronta; até 14 peças a cada 20 s, de dia (até 16:00).
    const miss = towers.some(t => t.complete) ? this.wallMissing() : -1;
    this.wallDone = miss === 0; if (this.wallDone) this.wallClosed = G.seed;   // fechou uma vez: segue para a 2ª fase (o que cair é refeito antes)
    if (miss > 0 && Clock.min < 16 * 60 && (this.wallT || 0) <= G.time) G0.push({ name: `muralha (faltam ${miss} peças)`, cost: { wood: 14 }, run: () => { this.wallT = G.time + 20; return this.buildWall(); } });
    // armazém cheio trava tudo: melhora quando encostar no limite
    for (const s of stor) if (s.complete && !s.upg && upgradeOf(s) && (nearCap('wood') || nearCap('stone') || nearCap('straw'))) G0.push({ name: upgradeOf(s).name, cost: upgradeOf(s).cost, run: () => startUpgrade(s) });
    // madeira ou palha cheia: mais um armazém (até 3), além de melhorar o que já existe
    if (stor.length && stor.length < 3 && stor.every(s => s.complete) && (nearCap('wood') || nearCap('straw'))) G0.push({ name: `armazém ${stor.length + 1}`, cost: BTYPES.storage.cost, run: () => this.place('storage', stor.length === 1 ? cx - 4 : cx + 4, stor.length === 1 ? cy - 3 : cy + 6) });
    // carrinhos de mão: mais carga por viagem (precisa de armazém de madeira; 2 com o de pedra)
    if (cartsOrdered() < cartLimit()) G0.push({ name: 'carrinho de mão', cost: CART.cost, run: () => Actions.orderCart() });
    const cl = cartLimit(); if (cl < 2 && day >= (cl ? 6 : 3)) for (const s of stor) if (s.complete && !s.upg && (s.lv || 0) === cl && upgradeOf(s)) G0.push({ name: upgradeOf(s).name + ' (para o carrinho)', cost: upgradeOf(s).cost, run: () => startUpgrade(s) });
    // 2º FOCO (vila fechada): uma torre por entrada e melhorar as torres e as armas
    if (this.wallClosed === G.seed) {
      const wantTowers = Math.min(6, 4 + Math.floor(Math.max(0, day - 6) / 3));
      if (towers.length < 4) G0.push({ name: `torre ${towers.length + 1}`, cost: BTYPES.tower.cost, run: () => this.placeTower() });
      // torre e arma intercaladas: primeiro o que está mais atrasado (nível da torre + nível da arma)
      const ups = [];
      for (const t of towers) {
        if (!t.complete || t.upg) continue;
        const u = upgradeOf(t), w = t.crossbow && WEAPONS[t.weapon].ups[t.wlv || 1], k = (t.lv || 0) + (t.wlv || 1);
        if (u) ups.push({ k: k + 0.1, name: u.name.toLowerCase(), cost: u.cost, run: () => startUpgrade(t) });
        if (w && (t.wlv || 1) <= (t.lv || 0)) ups.push({ k, now: true, name: `${WEAPONS[t.weapon].name.toLowerCase()} nível ${(t.wlv || 1) + 1}`, cost: w.cost, run: () => Actions.weaponUp(t) });
      }
      ups.sort((a, b) => a.k - b.k).forEach(u => G0.push(u));
      if (towers.length >= 4 && towers.length < wantTowers) G0.push({ name: `torre ${towers.length + 1}`, cost: BTYPES.tower.cost, run: () => this.placeTower() });
      for (const type of ['fence', 'gate']) { const f = this.list(type).find(o => o.complete && !o.upg && !o.ruined && upgradeOf(o) && (o.lv || 0) < (day >= 7 ? 2 : 1)); if (f && day >= 4) G0.push({ name: upgradeOf(f).name.toLowerCase() + ' (todas)', cost: upgradeOf(f).cost, run: () => { Actions.upgrade(f, true); return true; } }); }
    }
    // depois: casas e armazém melhores, mais horta
    for (const h of houses) if (h.complete && !h.ruined && !h.upg && h.style === 'straw') G0.push({ name: 'casa de madeira', cost: UPGRADES.straw.cost, run: () => startUpgrade(h) });
    for (const s of stor) if (s.complete && !s.upg && upgradeOf(s) && day >= 4 && !(nearCap('wood') || nearCap('stone'))) G0.push({ name: upgradeOf(s).name, cost: upgradeOf(s).cost, run: () => startUpgrade(s) });
    if (farms.length >= 3 && farms.length < 4 && day >= 6 && (G.res.straw || 0) < 8) G0.push({ name: 'horta 4 (palha)', cost: BTYPES.farm.cost, run: () => this.place('farm', cx + 7, cy + 6) });
    if (farms.length < 3 && day >= 5) G0.push({ name: 'horta 3', cost: BTYPES.farm.cost, run: () => this.place('farm', cx + 5, cy + 6) });
    for (const h of houses) if (h.complete && !h.ruined && !h.upg && h.style === 'wood') G0.push({ name: 'casa de tijolos', cost: UPGRADES.wood.cost, run: () => startUpgrade(h) });
    // caminhos de terra → madeira (todos de uma vez), quando sobra madeira
    const dirt = this.list('road').filter(r => r.complete && !r.upg && (r.lv || 0) === 0);
    // madeira sobrando (perto do limite): mais torres (só madeira; a arma entra quando houver pedra)
    if (this.wallClosed === G.seed && towers.length >= 4 && towers.length < 4 + EXT_TOWERS && (G.res.wood >= Math.min(200, capOf('wood') * 0.6) || G.res.stone < 10)) G0.push({ name: `torre externa ${towers.length + 1}`, cost: BTYPES.tower.cost, run: () => this.placeTower() });   // torre é só madeira: sem pedra, faz torre
    if (dirt.length >= 6 && day >= 5) G0.push({ name: `caminho de madeira (${dirt.length})`, cost: { wood: BLD_TIERS.road[1].cost.wood * dirt.length + 30 }, run: () => { Actions.upgrade(dirt[0], true); return true; } });
    return G0;
  },
  nextGoal() { return this.goals()[0] || null; },
  // ---------- muralha ----------
  // Planejada uma vez (a partir do 3º dia): casco convexo de todas as construções + lugares das torres, hortas e poço que
  // o robô ainda vai fazer, com 2 ladrilhos de folga. A muralha é o anel de ladrilhos logo fora do casco; um portão por lado
  // (oeste, leste, norte, sul) para os porquinhos saírem para cortar árvore e quebrar pedra. Árvore ou pedra no anel já barra o lobo:
  // fica como parte da muralha (quando alguém a cortar, a peça de cerca entra no lugar).
  planWall() {
    if (this.wall && this.wall.seed === G.seed && this.wall.t <= G.time) return this.wall;
    const pts = [], cx = CAMP.tx, cy = CAMP.ty;
    const add = (x0, y0, w, h, m = 1) => pts.push([x0 - m, y0 - m], [x0 + w + m, y0 - m], [x0 - m, y0 + h + m], [x0 + w + m, y0 + h + m]);
    for (const b of G.buildings) if (!b.removed && b.type !== 'fence' && b.type !== 'gate' && b.type !== 'road') add(b.tx, b.ty, b.w, b.h, b.type === 'tower' ? 0 : 1);
    // a cerca encosta nas torres (folga 0): uma por entrada, no lugar onde já está ou no reservado para ela
    for (let i = 0; i < 4; i++) { const [x, y] = this.towerSpot(i), t = this.list('tower').find(o => Math.abs(o.tx - x) <= 3 && Math.abs(o.ty - y) <= 3); add(t ? t.tx : x, t ? t.ty : y, 2, 2, 0); }
    for (const [x, y] of [[cx + 5, cy + 3], [cx + 7, cy + 3], [cx + 5, cy + 6], [cx - 6, cy + 1]]) add(x, y, 2, 2);
    add(cx, cy, CAMP.w, CAMP.h);
    const P = pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (const p of [...P].reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    const H = lo.slice(0, -1).concat(up.slice(0, -1));
    const inside = new Uint8Array(MAP_W * MAP_H);
    for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) { const p = [x + 0.5, y + 0.5]; if (H.every((h, i) => cr(h, H[(i + 1) % H.length], p) >= 0)) inside[World.idx(x, y)] = 1; }
    const ring = [], ccx = cx + CAMP.w / 2, ccy = cy + CAMP.h / 2;
    for (let y = 1; y < MAP_H - 1; y++) for (let x = 1; x < MAP_W - 1; x++) {
      if (inside[World.idx(x, y)] || World.tiles[World.idx(x, y)] === T_WATER) continue;
      let nb = false; for (let j = -1; j <= 1 && !nb; j++) for (let i = -1; i <= 1; i++) if (World.inb(x + i, y + j) && inside[World.idx(x + i, y + j)]) { nb = true; break; }
      if (nb) ring.push({ tx: x, ty: y, a: Math.atan2(y + 0.5 - ccy, x + 0.5 - ccx) });
    }
    ring.sort((a, b) => a.a - b.a);
    // portões: o ladrilho do anel mais alinhado com o centro em cada direção
    const gates = [];
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      let best = null, bs = Infinity;
      for (const r of ring) { const vx = r.tx + 0.5 - ccx, vy = r.ty + 0.5 - ccy, along = vx * dx + vy * dy; if (along <= 0) continue; const s = Math.abs(vx * dy - vy * dx) * 4 - along * 0.1; if (s < bs) { bs = s; best = r; } }
      if (best) gates.push(best);
    }
    this.wall = { seed: G.seed, t: G.time, inside, ring, gates };
    return this.wall;
  },
  isGateTile(p) { return this.wall.gates.some(q => q.tx === p.tx && q.ty === p.ty); },
  // construção toda do lado de dentro, com 1 ladrilho de corredor até a muralha (torre: encostada, sem corredor)
  inWall(tx, ty, w, h, folga = 1) { for (let y = ty - folga; y < ty + h + folga; y++) for (let x = tx - folga; x < tx + w + folga; x++) if (!World.inb(x, y) || !this.wall.inside[World.idx(x, y)]) return false; return true; },
  wallMissing() {
    const W = this.planWall(); let n = 0;
    for (const p of W.ring) {
      if (Build.canPlace(this.isGateTile(p) ? 'gate' : 'fence', p.tx, p.ty, true)) n++;
    }
    return n;
  },
  buildWall() {
    const W = this.planWall(), sel = G.selected, pan = UI.panel; let n = 0;
    for (const gt of W.gates) if (Build.canPlace('gate', gt.tx, gt.ty, true) && Build.affordable(BTYPES.gate.cost)) { Build.begin('gate'); Build.pending = [{ tx: gt.tx, ty: gt.ty }]; Build.confirm(); Build.cancel(); n++; }
    const can = Math.floor((G.res.wood - 10) / BTYPES.fence.cost.wood);   // deixa 10 de madeira para reparos
    const list = W.ring.filter(p => !this.isGateTile(p) && Build.canPlace('fence', p.tx, p.ty, true)).slice(0, Math.min(can, 14)).map(p => ({ tx: p.tx, ty: p.ty }));
    if (list.length) { Build.begin('fence'); Build.pending = list; Build.confirm(); Build.cancel(); n += list.length; }
    if (sel && !sel.dead && !sel.removed) G.selected = sel; UI.panel = pan; UI.dirty();
    return n > 0;
  },
  // ---------- combate: troca os defensores de torre conforme o lado do ataque ----------
  // Ameaça de cada torre armada = lobos no alcance (1) ou chegando perto (0,4); o Alfa vale 3. Uma torre ameaçada e vazia
  // recebe o defensor mais perto que está numa torre sem ameaça (ou bem menos ameaçada). Cada porquinho espera 8 s entre trocas.
  // nenhum lobo a menos de 110 px da linha entre as duas torres (o porquinho atravessa por ali)
  pathClear(a, b, wolves) {
    const ax = a.cx, ay = a.bottom, bx = b.cx, by = b.bottom, vx = bx - ax, vy = by - ay, L2 = vx * vx + vy * vy || 1;
    return !wolves.some(w => { const k = clamp(((w.x - ax) * vx + (w.y - ay) * vy) / L2, 0, 1); return dist(w.x, w.y, ax + vx * k, ay + vy * k) < 110; });
  },
  shiftDefenders() {
    const wolves = G.wolves.filter(w => !w.dead && !w.flee); if (!wolves.length) return 0;
    const towers = this.list('tower').filter(t => t.complete && t.crossbow && !t.ruined); if (towers.length < 2) return 0;
    const threat = t => wolves.reduce((s, w) => { const d = dist(t.cx, t.cy, w.x, w.y), r = towerRange(t); return s + (d <= r ? 1 : d <= r + 140 ? 0.4 : 0) * (w.def.boss ? 3 : 1); }, 0);
    const T = towers.map(t => ({ t, th: threat(t), op: t.operator && t.operator.onTower === t ? t.operator : null, coming: t.posts.some(s => s.reservedBy && !s.reservedBy.dead && s.reservedBy.job && s.reservedBy.job.target === s) }));
    this.moveT = this.moveT || {}; let moved = 0;
    // quem o robô trocou de torre já subiu: solta a "ordem" (assim, ferido, ele desce para se curar como os outros)
    for (const p of this.alive()) if (p.botForced && p.onTower) { p.botForced = false; p.forcedTower = null; }
    // destino seguro: nenhum lobo de mordida colado na base da torre (senão o porquinho é pego ao chegar)
    const safe = t => !wolves.some(w => !w.def.ranged && t.distFrom(w.x, w.y) < 70 && !(walled(t) && !inWall(w)));
    // muralha fechada: torre e lobo de lados diferentes = o lobo não alcança o porquinho
    const inWall = w => { const t = w.tile(); return !!(this.wall && World.inb(t.x, t.y) && this.wall.inside[World.idx(t.x, t.y)]); };
    const walled = t => !!(this.wallClosed === G.seed && this.wall && this.wall.inside[World.idx(t.tx, t.ty)]);
    const inner = wolves.filter(inWall);
    for (const hot of T.filter(o => o.th >= 1 && !o.op && !o.coming && safe(o.t)).sort((a, b) => b.th - a.th)) {
      let best = null, bd = Infinity;
      for (const o of T) {
        const p = o.op; if (!p || p.dead || (this.moveT[p.id] || 0) > G.time || p.hp < p.maxHp * 0.4) continue;
        if (o.th > 0.5 && o.th * 2 > hot.th) continue;                     // a torre dele também está apanhando
        const d = dist(o.t.cx, o.t.cy, hot.t.cx, hot.t.cy), safeWay = walled(o.t) && walled(hot.t);
        if (d < bd && d <= (safeWay ? 16 : 8) * TILE && this.pathClear(o.t, hot.t, safeWay ? inner : wolves)) { bd = d; best = o; }   // vila fechada: caminho por dentro
      }
      if (!best) continue;
      const p = best.op;
      if (p.orderTower(hot.t)) { p.botForced = true; this.moveT[p.id] = G.time + 8; best.op = null; hot.coming = true; moved++; G.botShifts = (G.botShifts || 0) + 1; }
    }
    return moved;
  },
  // caminhos de terra (grátis) nos ladrilhos mais pisados; nunca no anel da muralha nem no lugar de uma torre
  placeRoads(max) {
    if (!this.heat || !this.wall) return 0;
    if (!this.ringSet || this.ringSet.seed !== G.seed) { this.ringSet = new Set(this.wall.ring.map(p => World.idx(p.tx, p.ty))); this.ringSet.seed = G.seed; }
    const cand = [];
    for (let k = 0; k < this.heat.length; k++) if (this.heat[k] >= ROAD_HEAT) cand.push(k);
    cand.sort((a, b) => this.heat[b] - this.heat[a]);
    const list = [];
    for (const k of cand) {
      if (list.length >= max) break;
      const x = k % MAP_W, y = (k - x) / MAP_W;
      if (this.ringSet.has(k)) continue;
      if (!Build.canPlace('road', x, y, true) || this.onTowerSpot(x, y, 1, 1) || Math.abs(x - CAMP.tx - 0.5) < 2 && Math.abs(y - CAMP.ty - 0.5) < 2) continue;
      list.push({ tx: x, ty: y });
    }
    if (!list.length) return 0;
    const sel = G.selected, pan = UI.panel;
    Build.begin('road', 0); Build.pending = list; Build.confirm(); Build.cancel();
    if (sel && !sel.dead && !sel.removed) G.selected = sel; UI.panel = pan; UI.dirty();
    G.botRoads = (G.botRoads || 0) + list.length;
    return list.length;
  },
  busy() {   // obras em andamento (o robô não empilha obra nova enquanto há muita coisa por fazer)
    return G.buildings.filter(b => !b.removed && ((!b.complete && b.type !== 'fence' && b.type !== 'road') || (b.upg && b.type !== 'road'))).length;
  },
  // pedras todas cercadas de árvores? marca as árvores no caminho mais curto até a pedra mais perto
  // ladrilhos onde um porquinho chega a pé saindo da fogueira (busca em largura)
  reachMap() {
    const s = nearestFree(CAMP.tx, CAMP.ty + CAMP.h), R = new Uint8Array(MAP_W * MAP_H), q = [World.idx(s.x, s.y)]; R[q[0]] = 1;
    for (let h = 0; h < q.length; h++) { const k = q[h], x = k % MAP_W, y = (k - x) / MAP_W;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (!World.inb(nx, ny)) continue; const nk = World.idx(nx, ny); if (R[nk] || pigCost(nx, ny) === Infinity) continue; R[nk] = 1; q.push(nk); } }
    return R;
  },
  rockOk(n, R) { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const x = n.tx + i, y = n.ty + j; if (World.inb(x, y) && R[World.idx(x, y)]) return true; } return false; },
  // quantas pedras dá para quebrar sem cortar árvore
  rocksReachable(R = this.reachMap()) { return G.nodes.filter(n => n.kind === 'rock' && n.amount > 0 && this.rockOk(n, R)).length + G.piles.filter(p => p.type === 'stone' && this.rockOk(p, R)).length; },
  // acabou a pedra do mapa (nenhuma rocha e nenhum monte que dê para buscar): não adianta esperar por pedra
  // a pedra não chega mais (rochas acabaram ou ficaram presas): querendo pedra e o estoque sem subir por 90 s de dia → não espera mais por ela
  noStone() { return (this.stoneStall || 0) > 90; },
  // marca as árvores no caminho mais curto até a pedra (ainda fechada) mais perto
  markPath(R = this.reachMap()) {
    const s = nearestFree(CAMP.tx, CAMP.ty + CAMP.h);
    const cost = (x, y) => { const c = pigCost(x, y); if (c !== Infinity) return c; const n = nodeAt(x, y); return n && n.kind === 'tree' && n.amount > 0 ? 6 : Infinity; };
    const closed = new Set([...G.nodes.filter(n => n.kind === 'rock' && n.amount > 0 && !this.rockOk(n, R)), ...G.piles.filter(p => p.type === 'stone' && !this.rockOk(p, R))]);
    const near = (x, y) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const n = nodeAt(x + i, y + j) || pileAt(x + i, y + j); if (n && closed.has(n)) return true; } return false; };
    if (!closed.size) return 0;
    const path = PF.find(s.x, s.y, (x, y) => cost(x, y) !== Infinity && near(x, y), () => 0, cost, 12000); if (!path) return 0;
    let k = 0; for (const [x, y] of path) { const n = nodeAt(x, y); if (n && n.kind === 'tree' && n.amount > 0 && !n.cut) { n.cut = true; k++; } }
    return k;
  },
  think() {
    if (!this.alive().length) return this.setStatus('Todos os porquinhos caíram.');
    this.cutT = (this.cutT || 0) - 1;
    if (this.cutT <= 0 && Clock.phase === 'day') {
      this.cutT = 10;
      const marked = G.nodes.some(n => n.cut && n.amount > 0), R = marked ? null : this.reachMap();
      this.cutting = !marked && this.rocksReachable(R) < 3 ? this.markPath(R) > 0 : marked;   // menos de 3 pedras abertas: abre caminho até outra
    }
    this.setPrios();
    // bestas: toda torre pronta recebe uma besta
    // armas: torres alternam besta e catapulta (a 2ª, 4ª… torre recebe catapulta)
    this.list('tower').forEach((t, i) => {
      if (!t.complete || t.crossbow) return;
      const k = i % 2 ? 'cata' : 'xbow', stock = k === 'cata' ? G.wstock.cata.length : G.wstock.xbow.length;
      if (stock > 0 || Build.affordable(WEAPONS[k].cost)) Actions.equip(t, k);
      else if (k === 'cata' && (G.wstock.xbow.length > 0 || Build.affordable(CROSSBOW_COST)) && Clock.phase !== 'day') Actions.equip(t, 'xbow');   // anoiteceu sem catapulta: vai de besta
    });
    // à noite: reparo urgente no que está apanhando
    for (const b of G.buildings) if (b.complete && !b.removed && b.bt.attackable && !b.ruined) { const low = b.hp < b.maxHp * 0.5; if (low !== !!b.urgent && (low || Clock.phase === 'day')) b.urgent = low; }
    if (Clock.phase !== 'day') { this.shiftDefenders(); return this.setStatus(`Noite: defendendo (${Waves.alive()} lobo(s) vivos; trocas de torre: ${G.botShifts || 0}).`); }
    // caminhos: com a muralha fechada, a cada 25 s de dia, até 6 ladrilhos novos (terra é grátis e rápido de fazer)
    if (this.wallClosed === G.seed && (this.roadT || 0) <= G.time && Clock.min < 16 * 60 && this.busy() < 3) { this.roadT = G.time + 25; this.placeRoads(6); }
    this.noSpot = this.noSpot || {};
    if (this.lastStone === undefined || G.res.stone > this.lastStone || this.wantRes() !== 'stone') this.stoneStall = 0; else this.stoneStall = (this.stoneStall || 0) + 1;
    this.lastStone = G.res.stone;
    let goals = this.goals().filter(o => (this.noSpot[o.name] || 0) <= G.time);   // obra sem lugar fica 30 s de lado
    if (this.noStone()) goals = goals.filter(o => !((o.cost || {}).stone > G.res.stone));   // sem pedra no mapa: só o que dá para pagar
    if (!goals.length) return this.setStatus('Tudo construído; juntando recursos.');
    let g = goals[0];
    const gc = g.cost || {};
    const lack = k => (gc[k] || 0) > (G.res[k] || 0);
    if (!Build.affordable(gc) && !lack('wood')) {   // falta pedra ou palha: não fica parado, gasta a madeira que sobra numa obra que não pede o que falta
      const spare = G.res.wood - (gc.wood || 0), alt = goals.find(o => o !== g && !Object.keys(o.cost || {}).some(k => k !== 'wood' && o.cost[k] > 0 && lack(k)) && ((o.cost || {}).wood || 0) <= spare && Build.affordable(o.cost));
      if (alt) g = alt;
    }
    if (!Build.affordable(g.cost)) { this.waitT = (this.waitT || 0) + 1; if (this.waitT > 40) { const alt = goals.find(o => Build.affordable(o.cost)); if (alt) g = alt; } } else this.waitT = 0;
    if (!g.now && this.busy() >= (G.res.wood > 60 ? 3 : 2)) return this.setStatus(`Esperando a obra terminar. Próximo: ${g.name}.`);
    if (!Build.affordable(g.cost)) return this.setStatus(`Juntando ${costText(g.cost)} para: ${g.name}.`);
    if (g.run()) { this.waitT = 0; this.setStatus(`Mandou fazer: ${g.name}.`); }
    else { this.noSpot[g.name] = G.time + 30; this.setStatus(`Sem lugar para: ${g.name} (tenta outra obra).`); }
  },
  // ---------- cartas: escolhe a que mais ajuda o papel do porquinho ----------
  W: {
    builder: { build: 3, repair: 2, gather: 1.6, speed: 1.6, carry: 1.2, hp: 1, combat: 0.6, farm: 0.6 },
    fighter: { combat: 3, hp: 2.6, speed: 1.6, repair: 1, gather: 1.2, carry: 0.8, build: 0.6, farm: 0.2 },
    farmer:  { farm: 3, gather: 2, speed: 1.6, carry: 1.2, hp: 1, build: 0.6, repair: 0.6, combat: 0.3 },
  },
  effVal(p, e) {
    const w = this.W[this.role(p)];
    if (e.k === 'food') return e.v * (G.res.food > foodNeed() * 4 ? 8 : 25);
    if (e.k === 'carry') return e.v * 8 * w.carry;
    return e.v * 100 * (w[e.k] || 1);
  },
  cardScore(c) {
    const pigs = c.pig ? [c.pig] : this.alive();
    return pigs.reduce((s, p) => s + this.effVal(p, c.up) - this.effVal(p, c.down), 0);
  },
  bestCard(hand) { let bi = 0, bs = -Infinity; hand.forEach((c, i) => { const s = this.cardScore(c); if (s > bs) { bs = s; bi = i; } }); return bi; },
};

/* =================================== 14. BOOT =================================== */
const ERRORS = [];
addEventListener('error', e => ERRORS.push(String(e.message || e)));
function showVersion() {
  const v = document.getElementById('game-version'); if (v) { v.textContent = GAME_VERSION; v.title = 'Novidades: ' + CHANGELOG[0].items.join(' · '); }
  const c = document.getElementById('changelog'); if (!c) return;
  c.innerHTML = `<b>Novidades da ${CHANGELOG[0].v}</b><ul>${CHANGELOG[0].items.map(t => `<li>${t}</li>`).join('')}</ul>`;
}
// v0.88: salvar e carregar (um espaço, no navegador). Só salva de dia e sem lobos: os lobos não são guardados.
// Referências entre objetos viram id; trabalhos e caminhos são refeitos pelos porquinhos ao carregar.
const Save = {
  KEY: 'pml_save_v1', t: 0,
  // só dados simples (instâncias de classe, Map etc. ficam de fora e são remontados)
  data(v) {
    if (v === null || typeof v !== 'object') return typeof v === 'function' ? undefined : v;
    if (Array.isArray(v)) return v.map(x => this.data(x));
    if (v.constructor !== Object) return undefined;
    const o = {}; for (const k of Object.keys(v)) { const d = this.data(v[k]); if (d !== undefined) o[k] = d; } return o;
  },
  pick(obj, skip = []) { const o = {}; for (const k of Object.keys(obj)) { if (skip.includes(k) || k[0] === '_') continue; const d = this.data(obj[k]); if (d !== undefined) o[k] = d; } return o; },
  can() { return G.started && G.running && !G.over && Clock.phase === 'day' && !G.wolves.some(w => !w.dead && !w.flee); },
  has() { try { return !!localStorage.getItem(this.KEY); } catch (e) { return false; } },
  snapshot() {
    return {
      v: 1, seed: G.seed, endless: !!G.endless, diff: G.diff,
      clock: { abs: Clock.abs, day: Clock.day, phase: Clock.phase },
      g: this.data({ res: G.res, wstock: G.wstock, maxTier: G.maxTier, wave: G.wave, waveCleared: G.waveCleared, quiet: G.quiet, kills: G.kills, time: G.time, bites: G.bites || {}, graves: G.graves }),
      camp: { lv: G.camp.lv, name: G.camp.name, upg: this.data(G.camp.upg), lit: G.camp.lit },
      buildings: G.buildings.map(b => ({ ...this.pick(b, ['bt', 'occupants', 'owner', 'reservedBy']), posts: b.type === 'tower' ? b.posts.map(s => ({ crossbow: s.crossbow, weapon: s.weapon, wlv: s.wlv })) : undefined })),
      pigs: G.pigs.map(p => {
        const inside = p.inHouse || p.onTower;   // quem está dentro de casa ou na torre volta ao lado dela
        return { ...this.pick(p, ['def', 'job', 'path', 'goal', 'home', 'inHouse', 'onTower', 'slot', 'cart', 'forcedTower', 'ch']), defId: p.def.id, homeId: p.home ? p.home.id : 0, state: p.dead ? p.state : 'IDLE',
          x: inside ? inside.cx : p.x, y: inside ? inside.bottom + 8 : p.y };
      }),
      nodes: G.nodes.map(n => this.pick(n, ['reservedBy'])),
      piles: G.piles.filter(p => !p.removed).map(p => this.pick(p, ['reservedBy'])),
      carts: (G.carts || []).map(c => ({ id: c.id, storageId: c.storage ? c.storage.id : 0 })),
    };
  },
  write() {
    if (!this.can() || G.time < 60) return false;   // partida recém-começada não apaga a salva
    try { localStorage.setItem(this.KEY, JSON.stringify(this.snapshot())); return true; } catch (e) { return false; }
  },
  tick(dt) { this.t += dt; if (this.t > 30) { this.t = 0; this.write(); } },
  load() {
    let d; try { d = JSON.parse(localStorage.getItem(this.KEY)); } catch (e) { d = null; }
    if (!d || d.v !== 1) return false;
    const fixed = Game.fixedSeed; Game.fixedSeed = d.seed; Game.newGame(d.endless, d.diff || 'easy'); Game.fixedSeed = fixed;
    for (const b of [...G.buildings]) removeBuilding(b);
    Object.assign(Clock, d.clock); Object.assign(G, d.g);
    const byId = new Map();
    for (const s of d.buildings) {
      const b = new Building(s.type, s.tx, s.ty, { style: s.style, crop: s.crop, complete: s.complete }), { posts, ...rest } = s;
      Object.assign(b, rest); byId.set(b.id, b); placeBuilding(b);
      if (s.type === 'house' && s.complete) World.noBuild[World.idx(b.door.x, b.door.y)] = 1;
      if (posts) posts.forEach((q, i) => { if (b.posts[i]) Object.assign(b.posts[i], q); else if (q.crossbow) (G.wstock[q.weapon || 'xbow'] = G.wstock[q.weapon || 'xbow'] || []).push(q.wlv || 1); });   // saves antigos com 2-3 postos: a arma extra volta ao estoque
    }
    reindexNodes(d.nodes.map(s => Object.assign(new ResNode(s.kind, s.tx, s.ty), s)));
    G.piles = d.piles.map(s => Object.assign(new Pile(s.type, s.tx, s.ty, s.amount), s));
    G.pigs = d.pigs.map(s => {
      const def = PIG_DEFS.find(q => q.id === s.defId) || PIG_DEFS[0], p = new Pig(def, 0, 0), { defId, homeId, ...rest } = s;
      Object.assign(p, rest); p.home = byId.get(homeId) || null; if (p.home) p.home.owner = p;
      return p;
    });
    G.carts = d.carts.map(c => ({ id: c.id, storage: byId.get(c.storageId) || null, holder: null, res: null }));
    Object.assign(G.camp, { lv: d.camp.lv, name: d.camp.name, upg: d.camp.upg, lit: d.camp.lit });
    let max = 0; for (const o of [...G.buildings, ...G.buildings.flatMap(b => b.posts), ...G.pigs, ...G.nodes, ...G.piles, ...G.carts]) max = Math.max(max, o.id);
    NEXT_ID = max + 1;
    for (const b of G.buildings) if (TIER_FP[b.type]) { const [w, h] = fpOf(b.type, b.lv); if (b.w !== w || b.h !== h) { const r = growRect(b, w, h); if (r) growHouse(b, r); } }
    for (const b of G.buildings) if (b.blocksNow()) pushEntitiesOff(b);
    this.t = 0; UI.onNewGame();
    return true;
  },
};

// marcos da historinha do menu (s)
const MENU_IMG = {};
for (const n of ['sky', 'sun', 'cloud0', 'cloud1', 'cloud2', 'hills_far', 'hills_near', 'grass', 'grass_edge', 'path']) { const im = new Image(); im.src = 'assets/menu/' + n + '.png'; MENU_IMG[n] = im; }
const CINE = { pronto: 8, susto: 9.6, lobos: 9.6, golpe: 12.4, fuga: 13.6, volta: 17.6, fim: 21.5 };
// v0.87: fundo do menu — os três porquinhos construindo as casas (desenhado em px de arte, ampliado por inteiro)
const Menu = {
  t: 0,
  draw(dt) {
    const cv = document.getElementById('menu-bg'); if (!cv) return;
    this.t += dt;
    cv.style.transform = this.t % CINE.fim > CINE.golpe && this.t % CINE.fim < CINE.golpe + 1.6 ? `translate(${Math.floor(this.t * 30) % 2 ? 3 : -3}px, 0)` : '';   // tremor nos golpes
    const W = window.innerWidth, H = window.innerHeight, k = Math.max(2, Math.round(H / 250));
    const w = Math.ceil(W / k), h = Math.ceil(H / k);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.width = w * k + 'px'; cv.style.height = h * k + 'px'; }
    const g = cv.getContext('2d'), t = this.t; g.imageSmoothingEnabled = false;
    const hor = Math.round(h * 0.5), base = Math.round(h * 0.84);
    // v0.95: cenário todo em pixel art (assets/menu, gerado por tools/arte/menu_forge.py). faixa() repete a peça na largura
    const faixa = (n, y, desl = 0) => { const im = MENU_IMG[n]; if (!im.complete || !im.naturalWidth) return; for (let x = -(desl % im.naturalWidth); x < w; x += im.naturalWidth) g.drawImage(im, Math.round(x), y); };
    const peca = (n, x, y) => { const im = MENU_IMG[n]; if (im.complete && im.naturalWidth) g.drawImage(im, Math.round(x), Math.round(y)); };
    g.fillStyle = '#4a8fd8'; g.fillRect(0, 0, w, h); faixa('sky', hor + 26 - 128);
    peca('sun', w * 0.14, h * 0.07);
    for (const [cx, cy, n] of [[0.1, 0.24, 0], [0.38, 0.3, 1], [0.66, 0.05, 2], [0.88, 0.3, 1]]) peca('cloud' + n, ((cx * w + t * 4) % (w + 80)) - 62, h * cy);
    faixa('hills_far', hor - 24); faixa('hills_near', hor - 4, 90);
    const tree = (n, x, y) => { if (imgReady(n)) { const im = PROP_IMG[n]; g.drawImage(im, Math.round(x - im.naturalWidth / 2), Math.round(y - im.naturalHeight)); } };
    for (let x = 8, i = 0; x < w + 20; x += 23, i++) tree('tree' + (i * 7 % 4), x, hor + 26 + (i % 2) * 5);
    for (let y = hor + 24; y < h; y += 96) faixa('grass', y);
    faixa('grass_edge', hor + 20);
    faixa('path', base + 3);
    // v0.90: a historinha, em ciclo. Tempos em segundos: construir, admirar, lobos chegam, derrubam, fuga, volta
    const T = this.t % CINE.fim, free = Math.max(200, w - Math.ceil(300 * (UI.uiScale || 1) / k));
    const lerpT = (a, b) => clamp((T - a) / (b - a), 0, 1);
    const casas = [['house_straw', 'pratico', 'grey', 0.17], ['house_wood', 'esperto', 'archer', 0.47], ['house_brick', 'valente', 'alpha', 0.8]];
    const frame = o => Object.assign({ leg: 0, bob: 0, pose: 'stand', tool: null, tp: 0, sq: 0, ears: 0, shut: 0, lh: 0, streak: 0, blink: 0, inj: 0, flash: 0, hurt: 0 }, o);
    const passo = (tt, vel) => { const leg = Math.floor(tt * vel) % 4; return { leg, bob: leg % 2 ? -1 : 0, sq: leg === 2 ? 1 : 0, ears: leg === 1 ? 1 : leg === 3 ? -1 : 0 }; };
    const actors = [];
    casas.forEach(([n, pig, look, fx], i) => {
      if (!imgReady(n)) return;
      const im = PROP_IMG[n], hw = im.naturalWidth, hh = im.naturalHeight, x = Math.round(free * fx - hw / 2), meio = x + hw / 2;
      const cai = CINE.golpe + 0.5 + i * 0.25, q = T < cai ? 0 : clamp((T - cai) / 0.9, 0, 1), some = lerpT(CINE.volta + 1.2, CINE.fim - 0.2);
      // ---- casa: sobe com andaime, treme com os golpes, desmonta em pedaços e vira entulho ----
      if (q === 0) {
        const p = Math.min(1, 0.06 + lerpT(0.4 + i * 0.3, CINE.pronto - 0.6 + i * 0.2)), rows = Math.round(hh * p);
        const treme = T > CINE.golpe && T < cai ? (Math.floor(T * 30) % 2 ? 2 : -2) : 0;
        g.fillStyle = 'rgba(40,24,10,.3)'; g.fillRect(x - 2, base - 3, hw + 4, 5);
        if (rows > 0) g.drawImage(im, 0, hh - rows, hw, rows, x + treme, base - rows, hw, rows);
        if (p < 1) {
          g.fillStyle = '#4a2217'; g.fillRect(x - 3, base - hh, 3, hh); g.fillRect(x + hw, base - hh, 3, hh); g.fillRect(x - 3, base - rows - 3, hw + 6, 3);
          g.fillStyle = '#b46529'; g.fillRect(x - 2, base - hh, 1, hh); g.fillRect(x + hw + 1, base - hh, 1, hh); g.fillRect(x - 2, base - rows - 2, hw + 4, 1);
        }
        if (T < CINE.pronto + 1.5) {   // v1.33: fumaca de obra — quadrados cinza-claros que sobem da construcao enquanto martelam; somem logo depois de pronta
          const amp = T < CINE.pronto ? 1 : clamp(1 - (T - CINE.pronto) / 1.5, 0, 1), alt = Math.max(rows, 14);
          for (let k = 0; k < 14; k++) {
            const ph = (T * 0.8 + hash2(k, i, 41)) % 1, sz = Math.round(7 + ph * 14);
            g.globalAlpha = Math.min(1, 0.95 * amp * (1 - ph)); g.fillStyle = k % 3 ? '#f1ece0' : '#cfc8b6';
            g.fillRect(Math.round(x + hw * (0.05 + 0.9 * hash2(k, i, 43)) - sz / 2 + Math.sin(ph * 6 + k) * 3), Math.round(base - alt * (0.25 + 0.5 * hash2(k, i, 47)) - ph * 30 - sz / 2), sz, sz);
          }
          g.globalAlpha = 1;
        }
      } else {
        g.globalAlpha = 1 - some;
        for (let py = 0, a = 0; py < hh; py += 10) for (let px = 0; px < hw; px += 10, a++) {
          const r1 = hash2(a, i, 11), r2 = hash2(a, i, 23), pw = Math.min(10, hw - px), ph = Math.min(10, hh - py);
          const dx = (px + pw / 2 - hw / 2) * 0.9 * q + (r1 - 0.5) * 30 * q, chao = base - 2 - r2 * 9;
          const y = Math.min(chao, base - hh + py - 40 * r2 * q + (hh - py + 30) * q * q);
          g.drawImage(im, px, py, pw, ph, Math.round(x + px + dx), Math.round(y), pw, ph);
        }
        g.globalAlpha = 1;
        if (q < 1) { g.fillStyle = `rgba(220,200,170,${0.8 * (1 - q)})`; for (let j = 0; j < 14; j++) { const s = 4 + 8 * hash2(j, i, 5) * (1 - q * 0.5); g.fillRect(Math.round(meio + (hash2(j, i, 7) - 0.5) * (hw + 40 * q) - s / 2), Math.round(base - 6 - hash2(j, i, 9) * 30 * q - s / 2), Math.round(s), Math.round(s)); } }
      }
      // ---- porquinho: martela, comemora, foge para a direita e depois volta ----
      const casa = x + hw + 13, fora = w + 30 + i * 8, porta = x + hw - 12;
      const tIn = CINE.susto + 0.35 + i * 0.12, tOut = cai + 0.25;   // v1.33: ao ver os lobos o porquinho corre para dentro da casa e so sai quando ela e destruida
      let px = casa, flip = true, f, oculto = false;
      if (T < CINE.pronto) {
        const s = pigStep(PIG_SWING, T + i * 0.23); f = frame({ tool: 'hammer' });
        for (const key in s) if (key !== 'ms') f[key] = s[key];
      } else if (T < CINE.susto) f = frame(Math.floor(T * 4 + i) % 2 ? { sq: -1, ears: -1, bob: -1 } : { sq: 1, ears: 1, shut: 1 });   // pulinhos de alegria
      else if (T < CINE.susto + 0.35) f = frame({ sq: -1, ears: -1 });                                                               // susto ("!")
      else if (T < tIn + 0.5) { px = casa + (porta - casa) * lerpT(CINE.susto + 0.35, tIn + 0.5); f = frame(passo(T + i, 16)); }       // corre para a porta
      else if (T < tOut) oculto = true;                                                                                              // dentro da casa
      else if (T < CINE.volta) { px = porta + (fora - porta) * lerpT(tOut, tOut + 2.4); flip = false; f = frame(passo(T + i, 16)); }   // sai da casa destruida e foge
      else { const v = lerpT(CINE.volta + i * 0.2, CINE.fim - 0.4); px = fora + (casa - fora) * v; f = frame(v < 1 ? passo(T + i, 9) : {}); }
      if (!oculto) actors.push({ y: base + 6, draw: () => { drawSpr(g, pigSprite(pig, f), px, base + 6, flip, 1); if (T >= CINE.susto && T < CINE.susto + 0.45) { g.fillStyle = '#000'; g.fillRect(Math.round(px) - 2, base - 27, 5, 9); g.fillRect(Math.round(px) - 2, base - 16, 5, 5); g.fillStyle = '#fff'; g.fillRect(Math.round(px) - 1, base - 26, 3, 7); g.fillRect(Math.round(px) - 1, base - 15, 3, 3); } if (f.shut && f.tool) { g.fillStyle = '#fff6c0'; for (let j = 0; j < 4; j++) g.fillRect(x + hw - 2 + ((j * 7 + Math.floor(T * 30)) % 9) - 4, base - 4 - j * 3, 2, 2); } } });
      // ---- lobo: entra pela esquerda, derruba a casa e persegue ----
      const S = WOLF_SHEET[look];
      if (!imgReady('wolf_' + look) || T < CINE.lobos + i * 0.2 || T >= CINE.volta) return;
      const alvo = x - 7, ini = -30 - (2 - i) * 26, chega = lerpT(CINE.lobos + i * 0.2, CINE.golpe), sai = lerpT(CINE.fuga + 0.9 + i * 0.1, CINE.volta - 0.2);
      let wx = ini + (alvo - ini) * chega, fr = S.ms.length + 2 + Math.floor((T + i * 0.3) * 8) % 4;
      if (T >= CINE.golpe && T < CINE.fuga + 0.9 + i * 0.1) {                       // golpes repetidos na parede
        let ms = ((T - CINE.golpe) * 1000) % S.ms.reduce((a, b) => a + b, 0); fr = 1;
        for (let j = 0; j < S.ms.length; j++) { ms -= S.ms[j]; if (ms < 0) { fr = j + 1; break; } }
      } else if (sai > 0) wx = alvo + (w + 40 - alvo) * sai;
      actors.push({ y: base + 8, draw: () => { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(Math.round(wx) - 7, base + 6, 15, 3); drawSpr(g, wolfSheetSprite(look, fr, 0), wx, base + 8, false, 1); } });
    });
    actors.sort((a, b) => a.y - b.y).forEach(a => a.draw());
  },
};

// v1.03: cursor em pixel art (16x16 desenhado, mostrado em 2x = 32 px) com a cor escolhida pelo jogador.
// X = cor, o = contorno, h = brilho. O ponto de clique é [x, y] da grade.
const CURSOR_ART = {
  arrow: { hot: [0, 0], g: ['o...............', 'oo..............', 'oho.............', 'ohXo............', 'ohXXo...........', 'ohXXXo..........', 'ohXXXXo.........', 'ohXXXXXo........', 'ohXXXXXXo.......', 'ohXXXXXXXo......', 'ohXXXXXooooo....', 'ohXXoXXo........', 'ohXo.oXXo.......', 'ooo..oXXo.......', 'o.....oXXo......', '......oooo......'] },
  hand: { hot: [5, 0], g: ['....oo..........', '...ohXo.........', '...ohXo.........', '...ohXo.........', '...ohXooo.......', '...ohXoXXooo....', '...ohXoXXoXXoo..', 'oo.ohXoXXoXXoXo.', 'oXoohXXXXXXXXXo.', 'oXXohXXXXXXXXXo.', '.oXXhXXXXXXXXXo.', '..oXXXXXXXXXXXo.', '..oXXXXXXXXXXo..', '...oXXXXXXXXXo..', '....oXXXXXXXo...', '....ooooooooo...'] },
  cross: { hot: [7, 7], g: ['......oooo......', '......ohXo......', '......ohXo......', '......ohXo......', '......ohXo......', '......oooo......', 'ooooooo..ooooooo', 'ohhhhho..ohhhhho', 'oXXXXXo..oXXXXXo', 'ooooooo..ooooooo', '......oooo......', '......ohXo......', '......ohXo......', '......ohXo......', '......ohXo......', '......oooo......'] },
};
const CURSOR_COLORS = ['#ffffff', '#ffd23f', '#f07a22', '#e0473a', '#ff8fb1', '#b04ae0', '#5aa0e6', '#6fcf4a', '#2b2b33'];
const Cursor = {
  color: '#ffffff',
  init() {
    try { const c = localStorage.getItem('tlp_cursor'); if (/^#[0-9a-f]{6}$/i.test(c)) this.color = c; } catch (e) { /* sem armazenamento */ }
    this.apply();
    document.querySelectorAll('.cur-free').forEach(i => i.addEventListener('input', () => this.set(i.value)));
  },
  set(c) { this.color = c; try { localStorage.setItem('tlp_cursor', c); } catch (e) { /* sem armazenamento */ } this.apply(); },
  image(name, s = 2) {
    const a = CURSOR_ART[name], cv = document.createElement('canvas'); cv.width = cv.height = 16 * s; const g = cv.getContext('2d');
    const n = parseInt(this.color.slice(1), 16), r = n >> 16, v = (n >> 8) & 255, b = n & 255;
    const clara = `rgb(${[r, v, b].map(k => Math.round(k + (255 - k) * 0.55)).join(',')})`, escuro = r * 0.3 + v * 0.6 + b * 0.1 < 80;
    const cor = { X: this.color, h: clara, o: escuro ? '#ffffff' : '#24151c' };       // cor escura ganha contorno branco
    a.g.forEach((row, y) => [...row].forEach((c, x) => { if (cor[c]) { g.fillStyle = cor[c]; g.fillRect(x * s, y * s, s, s); } }));
    return cv.toDataURL();
  },
  apply() {
    const root = document.documentElement.style;
    for (const n in CURSOR_ART) { const [x, y] = CURSOR_ART[n].hot; root.setProperty('--cur-' + n, `url("${this.image(n)}") ${x * 2} ${y * 2}`); }
    const lista = CURSOR_COLORS.map(c => `<button class="cur-dot ${c === this.color ? 'on' : ''}" data-act="setcursor" data-c="${c}" style="background:${c}" title="${c}"></button>`).join('');
    document.querySelectorAll('.cur-grid').forEach(e => { e.innerHTML = `<img src="${this.image('arrow')}" alt="">${lista}`; });
    document.querySelectorAll('.cur-free').forEach(i => { i.value = this.color; });
  },
};

/* ============================ TUTORIAL GUIADO (v1.30) ============================ */
// Na 1ª partida: o jogo congela, a tela escurece e só o botão certo fica aceso e piscando, com uma explicação num
// pergaminho. Dia 1: armazém de palha nível 1 → prioridade de um porquinho → prioridade da obra → torre nível 1 → besta.
// Na 1ª noite com lobo (onda 1): prioridade de Defesa para o Valente. Todo passo tem "Próximo" (quem já sabe pula) e
// o guia inteiro pode ser pulado. Modos do passo: modal (escurece + congela + trava o resto), clear (congela, sem escurecer,
// o mapa fica livre) e wait (o jogo anda, nada é travado). Passo com `done` termina sozinho; `needs` falso = passo pulado.
const Tut = {
  KEY: 'tlp_tut_v1', off: false, enabled: false, nightDone: false, key: null, idx: 0, ctx: {}, frozen: false, flows: null,
  el(id) { return document.getElementById(id); },
  isDone() { try { return localStorage.getItem(this.KEY) === '1'; } catch (e) { return false; } },
  markDone() { try { localStorage.setItem(this.KEY, '1'); } catch (e) { /* sem armazenamento */ } },
  resetSaved() { try { localStorage.removeItem(this.KEY); } catch (e) { /* sem armazenamento */ } },
  begin() { this.stop(); this.nightDone = false; this.enabled = !this.off && !G.endless && !this.isDone(); if (this.enabled) this.start('day'); },
  stop() { this.key = null; this.frozen = false; this.hide(); },
  disable() { this.stop(); this.enabled = false; },
  start(key) { this.key = key; this.idx = 0; this.ctx = { seen: new Set(G.buildings.map(b => b.id)) }; this.enter(); },
  onNight() { if (this.enabled && !this.nightDone && G.wave === 1 && !G.endless) { this.nightDone = true; this.start('night'); } },
  // ---------- ajudantes dos passos ----------
  q: sel => document.querySelector(sel),
  pig: id => G.pigs.find(p => p.def.id === id),
  newB(type) { return G.buildings.find(b => b.type === type && !b.removed && !this.ctx.seen.has(b.id)); },
  chip(pigId, task) { const p = this.pig(pigId); return p && this.q(`#panel-main [data-act="prio-cycle"][data-id="${p.id}"][data-task="${task}"]`); },
  gift(res) {   // começo humilde (0 de madeira): a aula empresta só o que falta
    const got = []; for (const k in res) if ((G.res[k] || 0) < res[k]) { G.res[k] = res[k]; got.push(`${res[k]} ${RES_NAMES[k]}`); }
    if (got.length) UI.toast(`Para a aula, você ganhou: ${got.join(' e ')}.`, 'good');
  },
  spot(type, near) {   // um lugar livre perto de `near` para o quadrado-sugestão
    const [w, h] = fpOf(type, Build.tier);
    for (let r = 0; r < 14; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      const tx = near.tx + dx, ty = near.ty + dy; if (Build.canPlace(type, tx, ty, true)) return { tx, ty, w, h };
    }
    return null;
  },
  spotRing() { const s = this.ctx.spot; return s ? [{ world: { x: s.tx * TILE, y: s.ty * TILE, w: s.w * TILE, h: s.h * TILE } }] : []; },
  bRing(b) { const tall = { storage: 34, tower: 64 }[b.type] || 0; return [{ world: { x: b.tx * TILE, y: b.ty * TILE - tall, w: b.w * TILE, h: b.h * TILE + tall } }]; },
  // ---------- os passos ----------
  build() {
    const T = this, tabBtn = i => T.q(`#dock .dtab[data-act="tab"][data-i="${i}"]`), slotBtn = (t, k) => T.q(`#dock .slot[data-act="build"][data-type="${t}"][data-tier="${k}"]`);
    const confirmBtn = () => T.q('#buildbar [data-act="build-confirm"]'), prioTab = () => T.q('#dock .dtab[data-act="panel"][data-p="prio"]');
    const tabOpen = i => () => UI.tab === i && !UI.dockShut && UI.panel !== 'pigs' && UI.panel !== 'prio';
    const placeStep = (type, title, text) => ({ title, text, mode: 'clear', map: true, keepBuild: true, needs: () => Build.type === type, onEnter() { T.ctx.spot = T.spot(type, { tx: CAMP.tx + (type === 'tower' ? 6 : 3), ty: CAMP.ty + (type === 'tower' ? -1 : 4) }); }, targets: () => T.spotRing(), done: () => Build.pending.length > 0 });
    const confirmStep = type => ({ title: 'Confirmar', mode: 'modal', map: true, keepBuild: true, keys: ['enter'], text: 'Gostou do lugar? Aperte o <b>✔</b> (ou a tecla Enter) para marcar a obra. Quer mudar? Clique em outro ponto do mapa.', needs: () => Build.pending.length > 0 || !!T.newB(type), targets: () => [confirmBtn()], done: () => !!T.newB(type) });
    return [
      { title: 'Bem-vindo à vila!', mode: 'modal', text: 'Três porquinhos, uma clareira e muitos lobos famintos.<br>Vou mostrar o essencial: <b>construir</b>, <b>dar prioridades</b> e <b>defender a vila</b>.<br>Se já sabe tudo isso, toque em <b>Próximo</b> quando quiser.' },
      { title: 'Construir', mode: 'modal', text: 'Tudo o que você constrói fica na <b>barra de baixo</b>. Abra a aba <b>Produção</b>.', targets: () => [tabBtn(1)], done: tabOpen(1) },
      { title: 'Armazém de palha', mode: 'modal', keepBuild: true, text: 'Este é o <b>Armazém de palha (nível 1)</b>: ele guarda a madeira, a pedra e a comida da vila. Clique nele para escolher.', onEnter() { Build.cancel(); T.gift({ wood: 12, straw: 4 }); }, targets: () => [slotBtn('storage', 0)], done: () => Build.type === 'storage' && Build.tier === 0 },
      placeStep('storage', 'Escolha o lugar', 'Agora <b>clique no mapa</b> onde quer o armazém. O quadrado piscando é uma sugestão.'),
      confirmStep('storage'),
      { title: 'Obra marcada!', mode: 'modal', text: 'A obra apareceu no mapa. Quem constrói é quem tem a tarefa <b>Construção</b> ligada.<br>Agora você vai escolher <b>quem faz o quê</b>.', needs: () => !!T.newB('storage') },
      { title: 'Prioridades', mode: 'modal', text: 'Abra a aba <b>Prioridades</b>.', targets: () => [prioTab()], done: () => UI.panel === 'prio' },
      { title: 'A tabela', mode: 'modal', text: 'Cada linha é um porquinho e cada coluna é uma tarefa. Clicar num quadradinho troca o nível: <b>Desligada, Baixa, Normal, Alta</b>.<br>Quanto mais alta, mais cedo ele faz aquela tarefa.', ensure() { if (UI.panel !== 'prio') UI.openPanel('prio'); }, targets: () => [T.q('#panel-main')] },
      { title: 'Escolha o porquinho', mode: 'modal', text: 'O <b>Esperto</b> prefere a horta e quase não constrói. Clique no quadrado de <b>Construção</b> dele (o martelo) até ficar <b>Alta</b>.', ensure() { if (UI.panel !== 'prio') UI.openPanel('prio'); }, targets: () => [T.chip('esperto', 'build')], done: () => !T.pig('esperto') || T.pig('esperto').prio.build >= 3 },
      { title: 'Selecione a obra', mode: 'clear', map: true, text: 'Agora clique na <b>obra no mapa</b> para selecioná-la.', needs: () => { const b = T.newB('storage'); return !!b && !b.complete; }, onEnter() { UI.openPanel(null); }, targets: () => { const b = T.newB('storage'); return b ? T.bRing(b) : []; }, done: () => G.selected === T.newB('storage') },
      { title: 'Obra com prioridade', mode: 'modal', text: 'Clique em <b>☆ Prioridade</b>. Quem constrói vai fazer <b>esta obra antes de todas as outras</b>. Útil quando a noite está chegando!', needs: () => { const b = T.newB('storage'); return !!b && !b.complete && G.selected === b; }, targets: () => [T.q('#panel-select [data-act="bprio"]')], done: () => { const b = T.newB('storage'); return !b || b.prio || b.complete; } },
      { title: 'Mão na massa!', mode: 'wait', text: 'O jogo voltou a andar: veja os porquinhos construindo o armazém (uma <b>★</b> aparece sobre a obra). Quando ele ficar pronto, seguimos.', needs: () => { const b = T.newB('storage'); return !!b && !b.complete; }, done: () => { const b = T.newB('storage'); return !b || b.complete; } },
      { title: 'Defesa', mode: 'modal', text: 'À noite os lobos atacam! Vamos construir uma <b>torre</b> para defender a vila.', onEnter() { Build.cancel(); Actions.deselect(); } },
      { title: 'Defesa', mode: 'modal', text: 'Abra a aba <b>Defesa</b>.', targets: () => [tabBtn(2)], done: tabOpen(2) },
      { title: 'Torre de gravetos', mode: 'modal', keepBuild: true, text: 'Esta é a <b>Torre de gravetos (nível 1)</b>. Clique nela para escolher.', onEnter() { T.gift({ wood: 18, straw: 3 }); }, targets: () => [slotBtn('tower', 0)], done: () => Build.type === 'tower' && Build.tier === 0 },
      placeStep('tower', 'Escolha o lugar', 'Clique no mapa onde quer a torre. Perto da fogueira é um bom lugar: os lobos vêm de todos os lados.'),
      confirmStep('tower'),
      { title: 'Montando a torre', mode: 'wait', text: 'Os porquinhos estão montando a torre. Quando ela ficar pronta, seguimos.', needs: () => { const b = T.newB('tower'); return !!b && !b.complete; }, done: () => { const b = T.newB('tower'); return !b || b.complete; } },
      { title: 'Selecione a torre', mode: 'clear', map: true, text: 'A torre ficou pronta! Clique nela para selecioná-la.', needs: () => { const b = T.newB('tower'); return !!b && b.complete; }, onEnter() { UI.openPanel(null); }, targets: () => { const b = T.newB('tower'); return b ? T.bRing(b) : []; }, done: () => G.selected === T.newB('tower') },
      { title: 'Instale a besta', mode: 'modal', text: 'Uma torre sem arma não atira. Clique em <b>Besta</b> para instalar a que você já tem guardada.', needs: () => { const b = T.newB('tower'); return !!b && b.complete && G.selected === b && !b.posts.some(p => p.crossbow); }, targets: () => [T.q('#panel-select [data-act="equip"]')], done: () => { const b = T.newB('tower'); return !b || b.posts.some(p => p.crossbow); } },
      { title: 'Muito bem!', mode: 'modal', text: 'Agora é esperar a noite. Quando o primeiro lobo vier, eu volto para ensinar <b>quem defende a torre</b>.', onEnter() { Build.cancel(); } },
    ];
  },
  night() {
    const T = this;
    return [
      { title: 'Anoiteceu!', mode: 'modal', text: 'Um <b>lobo</b> vem aí! Só quem tem a tarefa <b>Defesa</b> sobe na torre e atira com a besta.<br>Para a aula, desliguei a Defesa do <b>Valente</b>: vamos ligá-la.', onEnter() { Build.cancel(); const v = T.pig('valente'); if (v && v.prio.defend > 0) Actions.setPrio(v, 'defend', 0); } },
      { title: 'Prioridades', mode: 'modal', text: 'Abra a aba <b>Prioridades</b>.', targets: () => [T.q('#dock .dtab[data-act="panel"][data-p="prio"]')], done: () => UI.panel === 'prio' },
      { title: 'Defesa para o Valente', mode: 'modal', text: 'Clique no quadrado de <b>Defesa</b> do <b>Valente</b> (o escudo) até ficar <b>Alta</b>. Ele é o mais corajoso: tem +30% de dano com a besta.', ensure() { if (UI.panel !== 'prio') UI.openPanel('prio'); }, targets: () => [T.chip('valente', 'defend')], done: () => !T.pig('valente') || T.pig('valente').prio.defend >= 3 },
      { title: 'Pronto!', mode: 'modal', onEnter() { UI.openPanel(null); }, text: () => G.buildings.some(b => b.type === 'tower' && b.complete && b.posts.some(p => p.crossbow)) ? 'O <b>Valente</b> vai subir na torre e disparar contra o lobo. Boa sorte, e que a vila sobreviva!' : 'O <b>Valente</b> está pronto para defender, mas falta uma <b>torre com besta</b>. Construa uma depressa!' },
    ];
  },
  // ---------- motor ----------
  step() { return this.flows[this.key][this.idx]; },
  enter() {
    this.flows = { day: this.build(), night: this.night() };
    const f = this.flows[this.key];
    while (this.idx < f.length) { const s = f[this.idx]; if ((s.needs && !s.needs()) || (s.done && s.done())) { this.idx++; continue; } break; }
    if (this.idx >= f.length) return this.finish();
    const s = f[this.idx];
    if (!s.keepBuild) Build.cancel();   // sair do modo de construção: senão o clique no mapa marcaria outra obra em vez de selecionar
    this.frozen = s.mode !== 'wait';
    if (s.onEnter) s.onEnter();
    const box = this.el('guide-box'), txt = box.querySelector('.g-text');
    box.querySelector('.g-title').textContent = s.title;
    txt.innerHTML = typeof s.text === 'function' ? s.text() : s.text;
    txt.classList.remove('ink'); void txt.offsetWidth; txt.classList.add('ink');   // o texto "se escreve" a cada passo
    box.querySelector('.g-step').textContent = `Passo ${this.idx + 1} de ${f.length}`;
    box.style.animation = 'none'; void box.offsetWidth; box.style.animation = '';
    box.style.display = 'block'; this.place(s);
  },
  next() { if (!this.key) return; this.idx++; this.enter(); },
  finish() { const k = this.key; Build.cancel(); this.stop(); if (k === 'night') { this.markDone(); this.enabled = false; } },
  skipAll() { this.disable(); this.markDone(); UI.toast('Tutorial pulado. Para rever: Configurações → Rever tutorial.'); },
  hide() { const b = this.el('guide-box'), r = this.el('guide-ring'); if (b) b.style.display = 'none'; if (r) r.style.display = 'none'; },
  rectOf(t) {
    if (t.world) { const a = R.w2s(t.world.x, t.world.y); return { l: a.x, t: a.y, r: a.x + t.world.w * Cam.z, b: a.y + t.world.h * Cam.z }; }
    if (!t.getClientRects || !t.getClientRects().length) return null;
    const q = t.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom };
  },
  place(s) {
    const box = this.el('guide-box'), ring = this.el('guide-ring'), rs = (s.targets ? s.targets() : []).filter(Boolean).map(t => this.rectOf(t)).filter(Boolean);
    const dim = s.mode === 'modal';
    ring.classList.toggle('dim', dim); ring.classList.toggle('no-target', !rs.length);
    ring.style.display = (rs.length || dim) ? 'block' : 'none';
    const H = innerHeight, h = box.offsetHeight;
    box.style.left = '50%'; box.style.translate = '-50% 0';
    if (s.map && !dim) return this.placeAside(s, box, rs, h);   // passos que usam o mapa: o pergaminho sai da frente do que é para clicar
    if (!rs.length) {
      Object.assign(ring.style, { left: '50%', top: '50%', width: '0px', height: '0px' });
      box.style.translate = '-50% 0'; box.style.top = (s.mode === 'wait' ? 70 : Math.max(8, (H - h) / 2)) + 'px';
      return;
    }
    const l = Math.min(...rs.map(r => r.l)), t = Math.min(...rs.map(r => r.t)), r = Math.max(...rs.map(r => r.r)), b = Math.max(...rs.map(r => r.b)), pad = 5;
    Object.assign(ring.style, { left: (l - pad) + 'px', top: (t - pad) + 'px', width: (r - l + pad * 2) + 'px', height: (b - t + pad * 2) + 'px' });
    box.style.translate = '-50% 0';
    box.style.top = ((t + b) / 2 > H / 2 ? Math.max(4, t - pad - h - 8) : Math.min(H - h - 4, b + pad + 8)) + 'px';   // acima do destaque se ele está embaixo, senão abaixo
  },
  // v1.52: pergaminho nos cantos, longe do alvo (obra, quadrado-sugestão ou botão) e do lugar escolhido no mapa
  placeAside(s, box, rs, h) {
    const W = innerWidth, H = innerHeight, w = box.offsetWidth, m = 10, pad = 28, dock = this.q('#dock'), top0 = this.q('#topbar');
    const floor = dock && dock.getClientRects().length ? dock.getBoundingClientRect().top - 8 : H - 8, ceil = top0 && top0.getClientRects().length ? top0.getBoundingClientRect().bottom + 8 : 8;
    const avoid = rs.slice(); if (this.ctx.spot && s.keepBuild) { const q = this.rectOf({ world: { x: this.ctx.spot.tx * TILE, y: this.ctx.spot.ty * TILE, w: this.ctx.spot.w * TILE, h: this.ctx.spot.h * TILE } }); if (q) avoid.push(q); }
    const cands = [[m, ceil], [W - w - m, ceil], [m, floor - h], [W - w - m, floor - h]];
    const hit = (c, r) => c[0] < r.r + pad && c[0] + w > r.l - pad && c[1] < r.b + pad && c[1] + h > r.t - pad;
    const dist = c => Math.min(...avoid.map(r => Math.hypot(Math.max(r.l - (c[0] + w), c[0] - r.r, 0), Math.max(r.t - (c[1] + h), c[1] - r.b, 0))), 1e9);
    const best = cands.find(c => !avoid.some(r => hit(c, r))) || cands.sort((a, b) => dist(b) - dist(a))[0];
    box.style.left = Math.max(m, Math.min(W - w - m, best[0])) + 'px'; box.style.top = Math.max(4, best[1]) + 'px'; box.style.translate = '0 0';
  },
  tick() {
    if (!this.key) return;
    const box = this.el('guide-box'), ring = this.el('guide-ring');
    if (UI.screen || !G.running || G.over) { box.style.display = 'none'; ring.style.display = 'none'; return; }   // menu aberto: o guia espera
    const s = this.step(); if (!s) return;
    if (s.ensure) s.ensure();
    if (s.done && s.done()) { this.idx++; this.enter(); return; }
    if (typeof s.text === 'function') { const h = s.text(), t = box.querySelector('.g-text'); if (t.innerHTML !== h) t.innerHTML = h; }
    box.style.display = 'block'; this.place(s);
  },
  // trava tudo o que não é o destaque (e o mapa, nos passos que usam o mapa); passo "wait" não trava nada
  block(e) {
    if (!this.key || UI.screen) return; const s = this.step(); if (!s || s.mode === 'wait') return;
    const allowed = [this.el('guide-box'), ...((s.allow ? s.allow() : (s.targets ? s.targets() : [])) || [])].filter(x => x instanceof Element);
    if (allowed.some(a => a.contains(e.target)) || (s.map && e.target === R.cv)) return;
    e.preventDefault(); e.stopPropagation();
  },
  init() {
    for (const ev of ['pointerdown', 'mousedown', 'touchstart', 'click', 'dblclick', 'contextmenu']) window.addEventListener(ev, e => this.block(e), { capture: true, passive: false });
    window.addEventListener('keydown', e => {
      if (!this.key || UI.screen) return; const s = this.step(); if (!s || s.mode === 'wait' || (s.keys && s.keys.includes(e.key.toLowerCase()))) return;
      e.preventDefault(); e.stopPropagation();
    }, { capture: true });
    this.el('guide-box').querySelector('.g-next').onclick = () => this.next();
    this.el('guide-box').querySelector('.g-skip').onclick = () => this.skipAll();
  },
};

function boot() {
  showVersion();
  document.addEventListener('input', e => { if (e.target.classList && e.target.classList.contains('vol-slider')) SFX.setVol(e.target.value / 100); });
  document.addEventListener('input', e => { if (e.target.classList && e.target.classList.contains('mus-slider')) MUS.setVol(e.target.value / 100); });
  document.addEventListener('input', e => { if (e.target.classList && e.target.classList.contains('sfx-slider')) SFX.setSfxVol(e.target.value / 100); });
  Juice.setShake(Juice.shakeLv); SFX.setVol(SFX.vol); SFX.setSfxVol(SFX.sfxVol); MUS.setVol(MUS.vol);   // poe o valor salvo nos controles de volume
  setInterval(() => MUS.tick(), 50);   // musica em loop (so toca no jogo, nao no menu inicial)
  buildIcons();
  R.init(); UI.init(); Input.init(); Cursor.init(); Tut.init();
  const qs = new URLSearchParams(location.search);
  Tut.off = qs.has('autotest') || qs.has('bottest') || qs.has('wolftest') || qs.has('notut');   // testes automáticos e ?notut não têm tutorial
  if (qs.has('seed')) Game.fixedSeed = +qs.get('seed') || 1;
  Game.newGame();
  UI.showScreen('start');
  if (window.NO_DEV) { /* jogar.html: sem testes/robô */ } else if (qs.has('autotest')) return runAutotest(+qs.get('autotest') || 1500, qs.has('shot'));
  else if (qs.has('bottest')) return runBotTest((qs.get('bottest') || '1,2,3').split(',').map(Number));
  else if (qs.has('wolftest')) return runWolfTest();
  let last = performance.now();
  FPS.set(FPS.on);
  function frame(now) {
    FPS.tick(now);
    const rdt = Math.min(0.1, (now - last) / 1000); last = now;
    const ts = Clip.scale();
    Input.updateCamera(Clip.on ? 0 : rdt);
    Juice.tick(rdt);
    if (Juice.stop > 0) Juice.stop = Math.max(0, Juice.stop - rdt);   // hitstop: o jogo congela por um instante (a tela e o tremor seguem)
    else if (G.running && !G.paused && !G.over && !UI.screen && !Tut.frozen) { for (let i = 0; i < G.speed; i++) Game.update(Math.min(rdt * ts, 0.05)); Save.tick(rdt); Clip.update(rdt); }
    R.draw(rdt); UI.tick(rdt); Tut.tick();
    if (UI.screen === 'start') Menu.draw(rdt);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.addEventListener('pagehide', () => Save.write());
}

// Contador de FPS (Configurações): quadros realmente desenhados por segundo, atualizado 2x por segundo
const FPS = {
  on: (() => { try { return localStorage.getItem('tlp_fps') === '1'; } catch (e) { return false; } })(), el: null, n: 0, t: 0,
  label() { return 'Contador de FPS: ' + (this.on ? 'ligado' : 'desligado'); },
  set(v) {
    this.on = v; this.n = this.t = 0; try { localStorage.setItem('tlp_fps', v ? '1' : '0'); } catch (e) { /* sem armazenamento */ }
    for (const b of document.querySelectorAll('[data-act="fps"]')) b.textContent = this.label();
    if (v && !this.el) { this.el = document.createElement('div'); this.el.id = 'fps'; this.el.style.cssText = 'position:fixed;left:6px;bottom:6px;z-index:999;padding:2px 8px;background:rgba(0,0,0,.6);color:#fff;font:16px "Jersey 15",monospace;pointer-events:none'; document.body.appendChild(this.el); }
    if (this.el) { this.el.hidden = !v; this.el.textContent = 'FPS --'; }
  },
  tick(now) {
    if (!this.on) return;
    if (!this.t) { this.t = now; return; }
    this.n++; if (now - this.t >= 500) { this.el.textContent = 'FPS ' + Math.round(this.n * 1000 / (now - this.t)); this.n = 0; this.t = now; }
  },
};
// Teste do robô (sem timers): ?bottest=1,2,3 — uma partida inteira por semente com o Robô ligado; resultado na página.
function runBotTest(seeds) {
  const out = [], log = document.getElementById('testlog');
  for (const seed of seeds) {
    try {
      Game.fixedSeed = seed; Game.newGame(); UI.showScreen(null); G.running = true; G.paused = false;
      Bot.on = false; Bot.toggle(); Bot.wall = null; Bot.wallDone = false; Bot.wallClosed = null; Bot.wallT = 0; Bot.noSpot = {}; Cards.auto = true;
      let wallDay = 0, lastDay = 0, flee = 0; const notes = [];
      for (let i = 0; i < 250000 && !G.over; i++) {
        Game.update(0.05);
        if (!wallDay && Bot.wallDone) wallDay = Clock.day + Clock.min / 1440;
        for (const p of G.pigs) { const f = p.job && p.job.type === 'flee'; if (f && !p._f) flee++; p._f = f; }
        if (Clock.day !== lastDay && Clock.phase === 'day') { lastDay = Clock.day; notes.push(`d${Clock.day}: torres ${Bot.list('tower').map(t => (t.lv || 0) + '/' + (t.wlv || 1) + (t.weapon === 'cata' ? 'c' : 'b')).join(' ')} muro-falta ${Bot.wall ? Bot.wallMissing() : '-'} mad ${Math.floor(G.res.wood)} ped ${Math.floor(G.res.stone)} vivos ${G.pigs.filter(p => !p.dead).length}`); }
      }
      out.push(`SEED ${seed}: ${G.over ? (G.pigs.some(p => !p.dead) ? 'VITORIA' : 'DERROTA') : 'tempo'} onda ${G.wave} dia ${Clock.day} vivos ${G.pigs.filter(p => !p.dead).length} kills ${G.kills} muralha fechada no dia ${wallDay ? wallDay.toFixed(2) : 'nunca'} fugas ${flee} trocas ${G.botShifts || 0} mordidas ${JSON.stringify(G.bites)} estradas ${G.buildings.filter(b => b.type === 'road').length} (madeira ${G.buildings.filter(b => b.type === 'road' && b.lv >= 1).length}) erros ${ERRORS.length}`);
      out.push('   ' + notes.join('\n   '));
    } catch (e) { out.push(`SEED ${seed} EXCEPTION ${e.message}\n${e.stack}`); }
  }
  log.textContent = out.join('\n'); document.title = 'TEST DONE';
}// Teste automático (sem timers): ?autotest=SEGUNDOS[&shot] — simula o jogo e registra o resultado na página.
function runAutotest(secs, shot) {
  const log = [], out = document.getElementById('testlog');
  const snap = tag => {
    const houses = G.buildings.filter(b => b.type === 'house').map(h => `${h.style}:${Math.round(h.hp)}${h.ruined ? 'R' : ''}`).join(' ');
    const pigs = G.pigs.map(p => `${p.name}:${p.state}/${p.job ? p.job.type : '-'}${p.inHouse ? '@casa' : ''}${p.onTower ? '@torre' : ''} hp${Math.round(p.hp)}`).join(' | ');
    const locks = {}; for (const w of G.wolves) if (!w.dead && !w.flee) { const k = w.target ? (w.target.kind === 'pig' ? 'porco' : w.target.type) : 'andando'; locks[k] = (locks[k] || 0) + 1; }
    log.push(`[${tag} t=${G.time.toFixed(0)}s] dia ${Clock.day} ${fmtClock(Clock.min)} ${Clock.phase} onda ${G.wave} lobos ${Waves.alive()}/${Waves.remaining()} ${JSON.stringify(locks)} kills ${G.kills} | mad ${G.res.wood} ped ${G.res.stone} com ${G.res.food} | árvores ${G.nodes.filter(n => n.kind === 'tree').length} pedras ${G.nodes.filter(n => n.kind === 'rock').length} | ${houses} | cap ${capOf('wood')}/${capOf('stone')} | obras ${G.buildings.map(b => (b.tier ? b.type[0].toUpperCase() : b.type[0]) + (b.complete ? '' : '*') + (b.upg ? '^' : '')).join('')}\n    ${pigs}`);
  };
  try {
    UI.act('play', new URLSearchParams(location.search).has('endless') ? { mode: 'endless' } : {}); Cards.auto = true;
    // "jogador" de teste: procura um lugar livre perto do ponto pedido e marca a obra quando tiver recursos
    const spot = (type, cx, cy) => { for (let r = 0; r < 8; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.max(Math.abs(i), Math.abs(j)) === r && Build.canPlace(type, cx + i, cy + j)) return { tx: cx + i, ty: cy + j }; return null; };
    const place = (type, cx, cy) => { if (!Build.affordable(BTYPES[type].cost)) return false; const s = spot(type, cx, cy); if (!s) return false; Build.begin(type); Build.pending = [s]; Build.confirm(); Build.cancel(); return true; };
    const equipAll = () => { let ok = false; for (const t of G.buildings) if (t.type === 'tower' && t.complete && !t.crossbow) { Actions.equip(t); ok = true; } return ok; };
    const fenceRing = h => { const x0 = h.tx - 1, y0 = h.ty - 1, x1 = h.tx + h.w, y1 = h.ty + h.h + 1; let n = 0; if (Build.canPlace('gate', h.door.x, y1)) { Build.begin('gate'); Build.pending = [{ tx: h.door.x, ty: y1 }]; if (Build.affordable(Build.cost())) { Build.confirm(); n++; } Build.cancel(); } for (let x = x0; x <= x1; x++) for (const y of [y0, y1]) if (Build.canPlace('fence', x, y)) { Build.begin('fence'); Build.pending = [{ tx: x, ty: y }]; if (Build.affordable(Build.cost())) { Build.confirm(); n++; } Build.cancel(); } for (let y = y0 + 1; y < y1; y++) for (const x of [x0, x1]) if (Build.canPlace('fence', x, y)) { Build.begin('fence'); Build.pending = [{ tx: x, ty: y }]; if (Build.affordable(Build.cost())) { Build.confirm(); n++; } Build.cancel(); } return n > 0; };
    const plan = [
      { at: 1,   f: () => place('storage', 35, 20) },   // primeiro: sem armazém nada é guardado
      { at: 5,   f: () => place('hstraw', 26, 17) },
      { at: 20,  f: () => place('farm', 27, 25) },
      { at: 45,  f: () => place('well', 24, 23) },
      { at: 40,  f: () => place('hwood', 36, 17) },
      { at: 60,  f: () => place('hstraw', 35, 25) },
      // torre e cerca começam de gravetos: primeiro para madeira, depois para pedra (como faria um jogador)
      { at: 300, f: () => { const t = G.buildings.find(b => b.type === 'tower' && b.complete && !b.lv && !b.upg); return t ? startUpgrade(t) : false; } },
      { at: 540, f: () => { let n = 0; for (const b of G.buildings) if (b.type === 'fence' && b.complete && !b.lv && !b.upg && startUpgrade(b)) n++; return n > 0; } },
      { at: 680, f: () => { const t = G.buildings.find(b => b.type === 'tower' && b.complete && !b.lv && !b.upg); return t ? startUpgrade(t) : false; } },
      { at: 450, f: () => { const t = G.buildings.find(b => b.type === 'tower' && b.complete && !b.tier && !b.upg); return t ? startUpgrade(t) : false; } },
      { at: 620, f: () => { const fs = G.buildings.filter(b => b.type === 'fence' && b.complete); if (fs.some(b => !b.lv || b.upg)) return false; let n = 0; for (const b of fs) if (b.lv === 1 && startUpgrade(b)) n++; return n > 0; } },
      { at: 600, f: () => { const h = G.buildings.find(b => b.type === 'house' && b.style === 'straw' && b.complete); return h ? startUpgrade(h) : false; } },
      { at: 700, f: () => { const s = G.buildings.find(b => b.type === 'storage' && b.complete && !b.tier); return s ? startUpgrade(s) : false; } },
      { at: 200, f: () => place('farm', 37, 21) },
      { at: 260, f: () => place('tower', 31, 17) },
      { at: 300, f: () => equipAll() },
      { at: 320, f: () => { Actions.setPrio(G.pigs[1], 'defend', 3); return true; } },
      { at: 400, f: () => place('hbrick', 26, 26) },
      { at: 500, f: () => { const h = G.buildings.find(b => b.type === 'house' && b.style === 'straw' && b.complete); return h ? fenceRing(h) : false; } },
      { at: 620, f: () => place('tower', 38, 21) },
      { at: 700, f: () => { if (!equipAll()) return false; Actions.setPrio(G.pigs[0], 'defend', 1); return true; } },
    ];
    const dt = 0.05; let lastPhase = '', nextLog = 0, frames = 0, backFrames = 0;
    for (let i = 0; i < secs / dt && !G.over; i++) {
      Game.update(dt);
      for (const p of G.pigs) if (!p.dead && p.movingT > 0 && R.pigFrame(p).back) backFrames++;
      for (const p of plan) if (!p.done && G.time >= p.at && G.time >= (p.next || 0)) { p.next = G.time + 3; p.done = p.f() !== false; }
      if (Clock.phase !== lastPhase) { snap('fase'); lastPhase = Clock.phase; }
      if (G.time >= nextLog) { snap('log'); nextLog += 60; }
      if (++frames % 200 === 0) { R.draw(0.05); UI.dirty(); UI.tick(0.2); }
    }
    snap('fim');
    log.push(`mordidas por alvo: ${JSON.stringify(G.bites)} | quadros de porquinho andando de costas: ${backFrames}`);
    log.push(`casas: ${G.buildings.filter(b => b.type === 'house').map(b => b.name).join(', ')} | pedra: ${G.buildings.filter(b => b.tier).map(b => b.name).join(', ')}`);
    log.push(`plano pendente: ${plan.filter(p => !p.done).map(p => p.at).join(',') || 'nenhum'}`);
    log.push(`over=${G.over} wave=${G.wave} day=${Clock.day} kills=${G.kills} buildings=${G.buildings.length} nodes=${G.nodes.length} errors=${ERRORS.length}`);
  } catch (e) { log.push('EXCEPTION: ' + e.message + '\n' + e.stack); }
  if (ERRORS.length) log.push('ERRORS: ' + ERRORS.join(' || '));
  if (shot) {
    G.selected = G.pigs[0]; UI.panel = null; UI.showScreen(null);
    try { R.draw(0.05); } catch (e) { log.push('DRAW EXCEPTION: ' + e.message + '\n' + e.stack); }
    UI.dirty(); UI.tick(1);
  }
  out.textContent = log.join('\n'); out.hidden = !!shot;
  document.title = 'TEST DONE';
}
// Teste da IA dos lobos: porquinhos dentro de uma casa de palha cercada; lobos chegam pela trilha oeste.
function runWolfTest() {
  const log = [], out = document.getElementById('testlog');
  try {
    UI.act('play', {});
    const h = placeBuilding(new Building('house', 29, 17, { style: 'straw', complete: true }));
    for (let x = 28; x <= 32; x++) for (const y of [16, 19]) placeBuilding(new Building('fence', x, y, { complete: true }));
    for (let y = 17; y <= 18; y++) for (const x of [28, 32]) placeBuilding(new Building('fence', x, y, { complete: true }));
    for (const p of G.pigs) { for (const k in p.prio) p.prio[k] = 0; p.enterHouse(h); }
    Clock.abs = 2 * 1440 + 21 * 60; Clock.day = 3; Clock.phase = 'attack';
    for (let i = 0; i < 3; i++) G.wolves.push(new Wolf('wolf', tc(2), tc(21) + i * 10, { hp: 1, dmg: 1 }));
    let first = {};
    for (let i = 0; i < 1200 && !G.over; i++) {
      Game.update(0.05);
      for (const k in G.bites) if (!first[k]) first[k] = G.time.toFixed(1);
      if (i % 100 === 0) log.push(`t=${G.time.toFixed(0)} lobos: ${G.wolves.filter(w => !w.dead).map(w => `${w.state}->${w.target ? (w.target.kind === 'pig' ? 'porco' : w.target.type) : '-'}@${w.tile().x},${w.tile().y}`).join(' ')} | cercas ${G.buildings.filter(b => b.type === 'fence').length} casa ${Math.round(h.hp)}${h.ruined ? 'R' : ''}`);
    }
    log.push(`mordidas: ${JSON.stringify(G.bites)} | primeira mordida em: ${JSON.stringify(first)} | porcos vivos ${G.pigs.filter(p => !p.dead).length} | erros ${ERRORS.length} ${ERRORS.join(' || ')}`);
  } catch (e) { log.push('EXCEPTION: ' + e.message + '\n' + e.stack); }
  out.textContent = log.join('\n'); out.hidden = false; document.title = 'TEST DONE';
}
/* ============ ESTATISTICAS ANONIMAS (Painel Jogos) ============
   Mesmo Worker do Healer Heros: POST /api/t com game:'piglets'. Sem login, sem dados pessoais: id aleatorio do aparelho,
   tempo ativo, onda/dia, e onde clicou (0-1000). Desligado em file://, localhost e navegador automatizado. */
const TELEM = (() => {
  const URL_T = 'https://steamboatgames.nhojsilva.workers.dev/api/t';
  const h = location.hostname, off = location.protocol === 'file:' || /^(localhost|127\.|0\.0\.0\.0)/.test(h) || navigator.webdriver;
  const rid = () => Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10);
  let vid = ''; try { vid = localStorage.getItem('pm_vid') || ''; if (!/^[a-z0-9]{8,40}$/.test(vid)) { vid = rid(); localStorage.setItem('pm_vid', vid); } } catch (e) { vid = rid(); }
  const sid = rid(), t0 = Date.now(); let active = 0, last = Date.now(), clk = [], won = 0;
  const tick = () => { const n = Date.now(); if (document.visibilityState === 'visible') active += Math.min(5, (n - last) / 1000); last = n; };
  const payload = () => {
    tick(); const c = clk; clk = [];
    let w = 1, d = 1; try { w = (G && G.wave) || 1; d = (typeof Clock !== 'undefined' && Clock.day) || 1; } catch (e) {}
    return JSON.stringify({ game: 'piglets', sid, vid, start: t0, ver: String(GAME_VERSION).replace(/^DEMO /, '').split(' ')[0], host: h.slice(0, 30), lang: (document.documentElement.lang || navigator.language || '').slice(0, 2).toLowerCase(),
      mob: matchMedia('(pointer:coarse)').matches ? 1 : 0, play: Math.floor(active), arena: 0, st: { lvl: d, stage: 'onda ' + w, act: w, cyc: won, tut: 1 }, clk: c });
  };
  const send = beacon => {
    if (off) return; const b = payload();
    try { if (beacon && navigator.sendBeacon) navigator.sendBeacon(URL_T, b); else fetch(URL_T, { method: 'POST', body: b, keepalive: true, mode: 'no-cors', headers: { 'content-type': 'text/plain' } }).catch(() => {}); } catch (e) {}
  };
  if (!off) {
    addEventListener('pointerdown', e => {
      if (clk.length >= 100) return;
      const el = e.target.closest ? e.target.closest('[data-act],[id]') : null;
      const k = el ? (el.dataset.act || el.id) + (el.dataset.i != null && el.dataset.act === 'card' ? '' : '') : (e.target.tagName || '').toLowerCase();
      const scr = (typeof UI !== 'undefined' && UI.screen === 'start') ? 'menu' : 'jogo';
      clk.push([Date.now() - t0, scr, String(k).slice(0, 40), Math.round(1000 * e.clientX / innerWidth), Math.round(1000 * e.clientY / innerHeight)]);
    }, { capture: true, passive: true });
    setTimeout(() => send(), 8000); setInterval(() => send(), 45000); setInterval(tick, 1000);
    addEventListener('pagehide', () => send(true)); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') send(true); });
  }
  return { win() { won = 1; send(); } };
})();
boot();

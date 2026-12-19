# Piglets Must Live — Demo

Demo jogável que mistura gerenciamento de trabalhadores, construção e Tower Defense com sobrevivência, inspirada no conto dos três porquinhos.

**Jogar:** https://johnathangomesdev.github.io/3littlepigs/

Feito só com HTML5, CSS3, JavaScript puro e Canvas 2D, sem bibliotecas nem build. Também funciona abrindo o `index.html` direto no navegador.

## Como jogar

- O jogo começa com uma **fogueira numa clareira da floresta**. O **mapa é sorteado a cada partida**: lagos, curvas das trilhas, grupos de pedras, manchas de carvalho, pinheiro e árvores de outono, quanto cada árvore/pedra rende e para que lado elas ficam (`?seed=N` fixa um mapa).
- Você não controla os porquinhos diretamente: dá **tarefas** e **prioridades** (Alta / Normal / Baixa / desligada) e eles decidem sozinhos o que fazer.
- **Cortar/quebrar uma específica:** clique numa árvore ou pedra e depois em **Cortar**/**Quebrar**: os porquinhos com a coleta daquele recurso vão nela antes das outras, mesmo com o armazém cheio. Bom para abrir caminho até pedras no meio do mato.
- **Palha:** cada colheita da horta dá 36 de comida e 10 de palha (o jogo começa com 25). A palha é ingrediente da casa de palha, da torre de gravetos e do armazém de palha.
- **Fogueira do centro (3 níveis):** fogueira → **Lampião da praça** (30 madeira + 10 pedra) → **Farol da vila** (50 pedra + 15 madeira). Selecione-a e clique em Melhorar; um porquinho com Construção faz a obra. Os níveis 2 e 3 iluminam mais, abrem a névoa e mostram os lobos por perto.
- **Coelho ladrão:** de dia, um coelho pode sair da mata, roubar cenouras de uma horta madura (−9 de comida na colheita) e fugir. Uma horta cercada fica protegida.
- **Armazém:** a fogueira não guarda nada; os porquinhos entregam no armazém mais perto. Palha guarda 80 madeira / 60 pedra / 40 comida / 40 palha, madeira 160/150/90/80 e pedra 320/300/170/150. O jogo começa com 12 de madeira e 25 de palha, o bastante para o primeiro armazém. Sem armazém nada entra no estoque; se não der para pagar outro, o de palha sai de graça. Com o estoque cheio, ninguém coleta aquele recurso.
- **3 níveis (palha e gravetos → madeira → pedra):** torre, cerca, portão e armazém são construídos de gravetos/palha. Selecione um pronto e clique em **Melhorar**: vira de madeira e depois de pedra (mais vida; a torre ganha alcance 220 → 260 → 308 e o armazém guarda mais). Casas: palha → madeira → tijolos. Quem faz a obra é um porquinho com Construção.
- **Horta e poço:** a horta leva **3 dias de jogo** para ficar pronta e rende 45 de comida. De dia a terra seca e precisa ser regada; para regar, o porquinho enche o regador no **Poço** (sem poço a horta seca e para de crescer). À noite a terra não seca.
- **Coleta:** o porquinho bate até **derrubar a árvore inteira** (ou quebrar a pedra inteira); ela some do mapa (não rebrota) e todo o recurso cai no chão em **montes** (até 5 cada). Ele e os outros porquinhos com Coleta recolhem os montes e levam ao armazém. Monte no chão impede construir naquele ladrilho até ser recolhido.
- **Dia:** coletam madeira e pedra, constroem casas (palha, madeira, tijolos), hortas, cercas e torres, cuidam das hortas e reparam.
- **Anoitecer (18:00):** o ataque começa na hora. Quem não tem Defesa nem Reparação se abriga em casa; quem não tem casa dorme ao relento na fogueira, exposto. Vencida a onda, o tempo acelera até o amanhecer.
- **Comida:** a cada amanhecer cada porquinho come 1 comida (3 no total). Faltando comida, eles acordam fracos.
- **Os lobos atacam 1 noite a cada 2 dias** (noites dos dias 2, 4, 6…; a 11ª onda vem no dia 22) e as ondas crescem a cada ataque. Nas noites sem ataque todos vão dormir e a noite passa rápido. Eles chegam pelas **4 trilhas** (oeste, leste, norte e sul).
- **Névoa:** à noite a floresta fica coberta de névoa. Os lobos só aparecem quando entram na **luz de uma torre** (o alcance inteiro dela), e a torre só atira no que enxerga.
- **Fogo da noite:** um porquinho acende a fogueira às 17:30 e a apaga com água às 6:15. Fogueira, tochas e casas tiram a névoa, mostram os lobos que entram na luz e fazem sombra. A noite só passa rápido depois que todos os porquinhos estão dormindo.
- **Caminhos:** no menu Construções, arraste para desenhar caminhos de terra (grátis). Os porquinhos andam 20% mais rápido neles e preferem passar por ali; melhore para madeira (+35%) e pedra (+50%).
- **Construir direto no nível alcançado:** depois de melhorar uma torre, cerca, portão, armazém ou caminho até madeira (ou pedra), o card no menu Construções ganha botões para construir esse nível direto (custa a obra + as melhorias).
- **Prioridade de obra:** selecione uma construção (obra, melhoria ou estrago) e clique em **☆ Prioridade**: os porquinhos com Construção/Reparação fazem essa antes das outras (ex.: reerguer a torre antes do poço). Aparece uma ★ no mapa.
- **Postos nas torres:** torre de gravetos tem 1 posto, de madeira 2 e de pedra 3. Cada posto leva 1 porquinho e a sua própria arma (besta ou catapulta, cada uma com o seu nível). No painel da torre cada posto tem Equipar / Melhorar / Remover; melhorar a torre abre o posto seguinte. Os defensores sobem nos postos armados ao anoitecer.
- **Carrinho de mão:** com um armazém de madeira dá para fazer 1 carrinho (20 madeira + 5 pedra; botão no armazém ou no menu Construções), com um de pedra, 2. Um porquinho com Construção monta o carrinho no armazém. Quem vai coletar madeira ou pedra pega um carrinho livre no armazém antes de sair: carrega **12** em vez de 5 e anda 15% mais rápido. O carrinho acompanha o porquinho e volta ao armazém quando ele muda de tarefa.
- **Horta:** cada colheita rende 36 de comida.
- **Armazém de comida cheio:** a horta madura espera; ninguém colhe até sobrar espaço.
- **Lobos caçam os porquinhos:** vão direto à casa ou torre onde um porquinho está. O lobo comum só morde cerca, portão ou casa que fecha o caminho até lá; o lobo arqueiro atira de longe na torre, casa ou cerca do caminho assim que ela entra no alcance, e recua se um porquinho chega perto.
- **Sem briga corpo a corpo:** os porquinhos não lutam com os lobos. Quando um lobo chega perto, o porquinho larga o que carrega e **foge**: primeiro para uma torre perto com posto livre (se chegar antes do lobo; desce quando o lobo some), senão para uma casa longe do lobo. Defender é só de cima das torres.
- **Começo do ataque:** quem estiver carregando madeira ou pedra larga a carga no chão (vira monte) e vai para a sua tarefa da noite. **Onda vencida:** todos descem das torres e vão dormir até amanhecer.
- **Modo Infinito** (botão na tela inicial): as noites não acabam. Depois da 11ª, cada onda traz mais lobos (de 27 até 150), mais fortes, com um terço de arqueiros e um Lobo Alfa a cada 5 noites (mais de um nas noites altas). O recorde de noites fica salvo no navegador.
- **Roguelike:** depois de cada onda vencida, escolha 1 de 3 cartas aleatórias. Cada carta tem nome e um trade-off: um bônus e um custo ligado a ele (ex.: **Velocista faminto** = +20% velocidade e come +1 comida por dia; **Treinamento militar** = +25% dano e −10% coleta). Comuns valem para um porquinho, raras dão bônus 1,6× maior com o mesmo custo e épicas valem para todos.
- **Lobos:** caçam o porquinho **exposto** mais próximo. Porquinho que entra em casa ou sobe na torre deixa de ser alvo e o lobo vai atrás de outro; só quando todos estão abrigados ele ataca o abrigo. Ninguém atravessa construções: cercas no caminho são derrubadas uma peça por vez, e os porquinhos só passam por uma cerca pelo **Portão** (os lobos precisam derrubá-lo).
- **Armas da torre:** **Besta** (tiro rápido; nível 2 dispara 2 flechas e nível 3 dispara 3, cada uma num lobo diferente) ou **Catapulta** (pedra lenta em arco com dano em área; os níveis aumentam a área). A melhoria da arma é na hora. Defensores sobem nas torres armadas, e quem tem Reparação conserta o que os lobos estragam.
- **Mover direto:** selecione o porquinho e clique no destino: chão, construção, árvore ou pedra (vale de dia e de noite). Clicar numa **torre armada** manda ele subir (quem estava lá desce); clicar numa **casa** manda ele se abrigar. Clique nele de novo (ou Esc) para soltar.
- **Saída segura:** ao descer da torre ou sair de casa, o porquinho sai pelo lado oposto ao lobo mais perto.
- **Moradia:** porquinho sem casa (ou com a casa em ruínas) fica **Sem teto**: −10% em todas as atividades e na velocidade. Casa de palha tira o efeito, casa de madeira dá +5% e casa de tijolos +10%.
- **Modo DEV** (botão DEV no canto inferior esquerdo ou **F2**): spawna lobos de qualquer tipo (comum, veloz, forte, Alfa, arqueiro), em quantidade e entrada escolhidas ou com um clique no mapa; atalhos (+100 recursos, pular para a noite, matar lobos, 5x/10x) e o **Robô**, que joga sozinho: ajusta prioridades por papel (Prático constrói, Valente defende, Esperto cultiva), constrói casas → horta → torre → armazém → mais torres, equipa bestas e catapultas (e melhora as armas), troca os defensores de torre no combate conforme o lado do ataque, constrói uma **muralha** de cercas (com portões) em volta de todas as construções, faz o poço, melhora casas, torres, cercas, portões e armazém, abre caminho na floresta até as pedras, manda ferido para casa à noite e escolhe a melhor carta. Ele também melhora o armazém para fazer os carrinhos de mão, faz **caminhos** de terra onde os porquinhos mais passam (e depois melhora para madeira) e, quando falta pedra, não para: gasta a madeira em outras obras e em **torres externas** (fora da muralha, nas diagonais, até 6). Em teste sem ajuda (11 ondas, 40 mapas sorteados) venceu 40 de 40 partidas na v0.45.
- Sobreviva a **11 ondas**. Na 11ª noite vem o **Lobo Alfa**: maior, vermelho-escuro, com muita vida, mordida forte e armadura (cada golpe perde 6 de dano, mínimo 1). Cada onda é **um ataque só**: lobos, arqueiros e Alfas misturados, chegando juntos pelas 4 entradas. Da onda 3 em diante vêm **lobos arqueiros**: param a distância (alcance ~150), atiram flechas em arco; o porquinho em cima da torre fica protegido, então, se todos estão abrigados, eles atiram na torre (flecha em construção causa metade do dano). Você perde se todos os porquinhos forem pegos.

| Controle | Ação |
|---|---|
| WASD / setas | mover a câmera |
| Roda do mouse | zoom |
| Clique | selecionar; com um porquinho selecionado, clique no destino para ele ir |
| Botão direito / meio + arrastar | mover o mapa |
| B | menu de construções |
| Enter / Esc | confirmar / cancelar construção |
| Espaço | pausar · 1/2/3 velocidade · H centralizar · M som |

## Estrutura

- `index.html`: HUD, menus e telas
- `style.css`: visual de madeira e placas
- `game.js`: o jogo, em módulos (dados, arte em pixel procedural, áudio, mundo e A*, entidades, tarefas, relógio e ondas, construção, câmera e entrada, renderização, interface)

Testes automáticos: `index.html?autotest=1600` simula uma partida inteira (cerca de 27 minutos de jogo) e mostra o registro na página; `index.html?wolftest` testa a IA dos lobos contra uma casa cercada.

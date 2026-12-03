# The Three Little Pigs — Demo

Demo jogável que mistura gerenciamento de trabalhadores, construção e Tower Defense com sobrevivência, inspirada no conto dos três porquinhos.

**Jogar:** https://johnathangomesdev.github.io/3littlepigs/

Feito só com HTML5, CSS3, JavaScript puro e Canvas 2D, sem bibliotecas nem build. Também funciona abrindo o `index.html` direto no navegador.

## Como jogar

- O jogo começa só com uma **fogueira numa clareira da floresta**: nenhuma construção. Os porquinhos entregam na fogueira o que coletam.
- Você não controla os porquinhos diretamente: dá **tarefas** e **prioridades** (Alta / Normal / Baixa / desligada) e eles decidem sozinhos o que fazer.
- **Armazém:** a fogueira guarda pouco (40 madeira, 30 pedra, 30 comida). Cada armazém guarda mais, e os porquinhos entregam no ponto de entrega mais perto. Com o estoque cheio, ninguém coleta aquele recurso.
- **Melhorias (madeira → pedra):** selecione uma construção pronta e clique em **Melhorar**. Cerca vira muro de pedra, torre de madeira vira torre de pedra (com mais alcance), armazém pequeno vira médio e o médio vira grande, de pedra (guarda o dobro), casa de palha vira de madeira e casa de madeira vira de tijolos. Quem faz a obra é um porquinho com Construção.
- **Recursos acabam:** a árvore cortada e a pedra quebrada somem do mapa (não rebrotam).
- **Dia:** coletam madeira e pedra, constroem casas (palha, madeira, tijolos), hortas, cercas e torres, cuidam das hortas e reparam.
- **Anoitecer (18:00):** o ataque começa na hora. Quem não tem Defesa nem Reparação se abriga em casa; quem não tem casa dorme ao relento na fogueira, exposto. Vencida a onda, o tempo acelera até o amanhecer.
- **Comida:** a cada amanhecer cada porquinho come 1 comida (3 no total). Faltando comida, eles acordam fracos.
- **Os lobos já atacam na primeira noite** (1 lobo) e as ondas crescem a cada noite.
- **Roguelike:** depois de cada onda vencida, escolha 1 de 3 cartas aleatórias. Cada carta tem nome e um trade-off: um bônus e um custo ligado a ele (ex.: **Velocista faminto** = +20% velocidade e come +1 comida por dia; **Treinamento militar** = +25% dano e −10% coleta). Comuns valem para um porquinho, raras dão bônus 1,6× maior com o mesmo custo e épicas valem para todos.
- **Lobos:** caçam o porquinho mais próximo e atacam a primeira coisa que entra no alcance. Se o porquinho estiver protegido por cercas (ou dentro de casa/torre), o lobo derruba o que estiver no caminho, uma peça por vez. Ninguém atravessa construções: os porquinhos só passam por uma cerca pelo **Portão**; os lobos precisam derrubá-lo.
- Defensores sobem nas torres com besta, e quem tem Reparação conserta o que os lobos estragam.
- **Trocar quem fica na torre:** selecione o porquinho, clique em **Mover para…** e depois na torre. Quem estava lá desce e vai procurar outra tarefa; o escolhido fica na torre até amanhecer.
- **Moradia:** porquinho sem casa (ou com a casa em ruínas) fica **Sem teto**: −10% em todas as atividades e na velocidade. Casa de palha tira o efeito, casa de madeira dá +5% e casa de tijolos +10%.
- **Modo DEV** (botão DEV no canto inferior esquerdo ou **F2**): spawna lobos de qualquer tipo (comum, veloz, forte, Alfa, arqueiro), em quantidade e entrada escolhidas ou com um clique no mapa; atalhos (+100 recursos, pular para a noite, matar lobos, 5x/10x) e o **Robô**, que joga sozinho: ajusta prioridades por papel (Prático constrói, Valente defende, Esperto cultiva), constrói casas → horta → torre → armazém → mais torres, equipa bestas, cerca as torres com portão, melhora casas/torres/armazém, abre caminho na floresta até as pedras, manda ferido para casa à noite e escolhe a melhor carta. Em teste sem ajuda venceu 3 de 4 partidas.
- Sobreviva a **10 ondas**. Da onda 6 em diante chegam os **lobos arqueiros**: param a distância (alcance ~150), atiram flechas em arco e acertam até o porquinho em cima da torre (flecha em construção causa metade do dano). Você perde se todos os porquinhos forem pegos.

| Controle | Ação |
|---|---|
| WASD / setas | mover a câmera |
| Roda do mouse | zoom |
| Clique | selecionar porquinho, construção, lobo ou recurso |
| Botão direito / meio + arrastar | mover o mapa |
| B | menu de construções |
| Enter / Esc | confirmar / cancelar construção |
| Espaço | pausar · 1/2/3 velocidade · H centralizar · M som |

## Estrutura

- `index.html`: HUD, menus e telas
- `style.css`: visual de madeira e placas
- `game.js`: o jogo, em módulos (dados, arte em pixel procedural, áudio, mundo e A*, entidades, tarefas, relógio e ondas, construção, câmera e entrada, renderização, interface)

Testes automáticos: `index.html?autotest=1600` simula uma partida inteira (cerca de 27 minutos de jogo) e mostra o registro na página; `index.html?wolftest` testa a IA dos lobos contra uma casa cercada.

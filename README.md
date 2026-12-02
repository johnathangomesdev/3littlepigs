# The Three Little Pigs — Demo

Demo jogável que mistura gerenciamento de trabalhadores, construção e Tower Defense com sobrevivência, inspirada no conto dos três porquinhos.

**Jogar:** https://johnathangomesdev.github.io/3littlepigs/

Feito só com HTML5, CSS3, JavaScript puro e Canvas 2D, sem bibliotecas nem build. Também funciona abrindo o `index.html` direto no navegador.

## Como jogar

- Você não controla os porquinhos diretamente: dá **tarefas** e **prioridades** (Alta / Normal / Baixa / desligada) e eles decidem sozinhos o que fazer.
- **Dia:** coletam madeira e pedra, constroem, cuidam das hortas e reparam.
- **Anoitecer (18:00):** quem não tem Defesa nem Reparação volta para casa e fica protegido.
- **Noite (20:00):** os lobos chegam pelas estradas. Defensores sobem nas torres com besta, e quem tem Reparação conserta o que os lobos estragam.
- Sobreviva a **5 ondas**. Você perde se todas as casas caírem ou se todos os porquinhos forem pegos.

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

Teste automático: abra `index.html?autotest=1500` para simular cerca de 25 minutos de jogo e ver o registro na página.

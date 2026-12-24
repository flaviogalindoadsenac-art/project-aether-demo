# Project Aether — demonstração pública

Esta é uma publicação seletiva da demonstração web do **Project Aether — Open World ARPG**. O repositório principal de desenvolvimento permanece privado. Este espaço contém apenas os arquivos necessários para executar a prévia pública.

## Nova prévia de combate — laboratório v0.1

- [**ABRIR LABORATÓRIO DE COMBATE**](./mechanics-lab/) — nova fatia de teste com ataque que causa dano, inimigo com telegráfico e golpe, esquiva e Aura Ígnea funcional.
- [Checklist de testes](./tests/mechanics-lab-v0.1-checklist.md) — o que validar no navegador e no celular.
- Esta versão é experimental; valores de dano e recarga são parâmetros de teste. Testes físicos no Galaxy A15 ainda são necessários.

## Experimento 3D oblíquo\n\n- [Abrir prova 3D no navegador](./three-preview/) — laboratório visual separado, com câmera 3D elevada, modelos CC0 e controles móveis.\n- A Alpha Phaser anterior continua disponível na página inicial.\n\n## Como jogar
1. Abra a página publicada pelo GitHub Pages.
2. Crie seu personagem e selecione classe e aparência.
3. Pressione **ENTRAR NO MUNDO**.

### Controles
- **Computador:** WASD ou setas para mover; Espaço para atacar; Q para Aura; E perto do portal; P ou Esc para pausar.
- **Celular:** joystick virtual com arrasto e resposta direcional à esquerda; botões Atacar, Aura e Usar à direita. Use Usar perto de um portal para atravessar.

## O que está nesta prévia
- Criação experimental de personagem.
- Cenário isométrico 2D com ruínas e duas áreas ligadas por portais funcionais.
- Movimento, criaturas hostis, combate em tempo real e travessia entre Ruínas Esquecidas e Vale Sombrio.
- HP, XP, níveis e pulso de Aura experimental.
- Interface responsiva para celular e computador.

## Limites conhecidos
Esta é uma Alpha experimental. Arte, animações e sistemas são provisórios. A travessia entre duas áreas já funciona nesta versão experimental; a Aura ainda não representa o sistema completo planejado. Não há salvamento, contas, servidor ou multiplayer. Testes em diferentes dispositivos e navegadores continuam pendentes.

## Tecnologia
Phaser 4.3.0, carregado pela CDN jsDelivr. A conexão com a internet é necessária para carregar a biblioteca.

## Projeto
O Project Aether é um RPG de ação isométrico de fantasia em desenvolvimento. Esta demonstração não representa o jogo final nem contém a documentação interna do repositório privado.


## Controle móvel — correção de movimento
- Joystick analógico com captura de ponteiro e atualização também no próprio controle.
- Setas direcionais auxiliares para pressionar e segurar, como alternativa ao arrasto.
- Movimento diagonal normalizado e liberação do movimento ao soltar o toque ou perder foco.


## Correção Alpha 0.6 — controle e sprite
- Corrigido o caminho do sprite do protagonista para cada estrutura de repositório.
- Adicionado toque no terreno para caminhar até o ponto selecionado, como alternativa ao joystick.
- O joystick analógico e as setas continuam disponíveis.
- A demonstração pública inclui o arquivo PNG do protagonista em `assets/ninja_blue.png`.

- Inimigos agora usam sprites animados de zumbi do pacote 0x72 DungeonTileset II (CC0), em vez de formas geométricas.


## Alpha 0.6 — câmera isométrica e entrada em tela cheia
- Terreno reorganizado em malha de losangos isométricos, com ruínas volumétricas, entulho e portais com profundidade.
- Câmera acompanha o personagem com resposta mais perceptível.
- Sprites de personagem e criaturas ampliados para leitura melhor no celular.
- Entrada inicial oferece tela cheia (com tentativa de orientação horizontal) ou continuidade no navegador.
- Joystick e setas usam eventos de toque independentes, com liberação explícita ao soltar o dedo.
- Testes reais em Android ainda necessários; não marcar controles como aprovados até validação no aparelho.

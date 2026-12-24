# Laboratório de Mecânicas — Project Aether v0.1

Prévia pública isolada para validar o núcleo de combate antes de qualquer reconstrução maior da demonstração.

## Executar
A prévia está publicada em https://flaviogalindoadsenac-art.github.io/project-aether-demo/mechanics-lab/. Para executar localmente, abra `index.html` por um servidor HTTP estático, como `python -m http.server`. O protótipo importa Three.js 0.171.0 por jsDelivr; portanto, é necessária conexão à internet para carregar o motor. Os modelos GLTF são opcionais: se falharem, os personagens provisórios são usados.

## Controles
- Celular: joystick à esquerda; botões de esquiva, Aura Ígnea e ataque à direita.
- Teclado: WASD/setas para mover, Espaço para atacar, Shift para esquivar, Q para Aura.
- Recomenda-se orientação horizontal.

## Mecânicas incluídas
- Movimento em arena 3D oblíqua e câmera acompanhando o jogador.
- Ataque corpo a corpo com alcance e direção; acerto reduz vida do inimigo.
- Inimigo perseguidor com estados de aproximação, preparação, ataque e recuperação.
- Esquiva com janela curta de invulnerabilidade.
- Aura Ígnea com custo de energia, recarga, dano inicial e queimadura ao longo do tempo.
- HUD de vida/energia/vida do alvo e registro de combate separado da ação.

## Limitações conhecidas
- Um único inimigo de teste; sem navegação por obstáculos.
- Valores de dano, alcance, custos e tempos são parâmetros experimentais, não balanceamento final.
- Modelos externos são opcionais e dependem de conexão; formas provisórias mantêm o teste jogável se falharem.
- Sem progressão persistente, inventário, árvore de maestria, multiplayer ou salvamento.
- A publicação foi concluída e a CI passou; ainda não foi validado em navegador real nem no Galaxy A15. O carregamento de modelos externos e desempenho precisam de teste prático.
- Não é uma nova demonstração pública nem uma versão de produção.

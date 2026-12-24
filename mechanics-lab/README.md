# Laboratório de Mecânicas — Project Aether v0.1

Protótipo privado e isolado para validar o núcleo de combate antes de qualquer reconstrução da demonstração pública.

## Executar
Abra `index.html` por um servidor HTTP estático (por exemplo, GitHub Pages de prévia privada não está disponível em repositórios privados no plano gratuito; use servidor local como `python -m http.server` ou Live Server). O protótipo importa Three.js 0.171.0 por jsDelivr; portanto, é necessária conexão à internet para carregar o motor. Os modelos GLTF são opcionais: se falharem, os personagens provisórios são usados.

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
- Ainda não validado em navegador real nem no Galaxy A15. O carregamento de modelos externos e desempenho precisam de teste prático.
- Não é uma nova demonstração pública nem uma versão de produção.

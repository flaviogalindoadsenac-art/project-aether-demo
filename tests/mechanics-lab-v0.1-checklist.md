# Checklist — Laboratório de Mecânicas v0.1

Estado: **implementado em branch isolada; verificações estáticas e regras puras verificadas; navegador e aparelho pendentes**.

## Entrada e estabilidade
- [ ] Tela inicial abre e o botão ENTRAR NO VALE inicia a simulação.
- [ ] O jogo continua jogável se os modelos 3D externos não carregarem.
- [ ] Pausar e retomar não congela nem duplica o loop.
- [ ] Redimensionar a tela mantém câmera e controles.

## Movimento e ações
- [ ] Joystick responde ao toque e retorna ao centro ao soltar.
- [ ] Movimento e botões de ação funcionam simultaneamente com multi-touch.
- [ ] Teclado WASD/setas funciona.
- [ ] Ataque reduz a vida do inimigo somente dentro do alcance e direção.
- [ ] Ataque fora de alcance/direção não causa dano.
- [ ] Esquiva concede janela curta de invulnerabilidade e respeita recarga.

## Inimigo e Aura
- [ ] Inimigo persegue o jogador sem causar dano por proximidade.
- [ ] Inimigo anuncia o ataque antes de executá-lo.
- [ ] Jogador pode evitar o golpe saindo do alcance ou usando esquiva.
- [ ] Aura Ígnea consome energia uma vez por ativação.
- [ ] Aura respeita recarga e energia insuficiente.
- [ ] Aura causa dano inicial quando o inimigo está no raio.
- [ ] Queimadura causa dano ao longo do tempo e encerra após duração.
- [ ] Derrota do jogador e do inimigo não deixam estados travados.

## Verificações já executadas
- [x] Parse sintático do módulo principal sem erros.
- [x] Conferência dos 20 IDs de interface usados pelo código; nenhum ausente.
- [x] Nove verificações lógicas das regras de combate executadas no runtime de validação.
- [ ] Executar o arquivo de testes com `node --test tests/mechanics-lab-rules.test.mjs`.

## Validação real necessária
- [ ] Chrome Android, Galaxy A15, orientação horizontal.
- [ ] Multi-touch: joystick + ataque/Aura/esquiva.
- [ ] FPS estável, temperatura e carregamento observados.
- [ ] Teste sem conexão externa de modelos (fallback).
- [ ] Console sem erros não tratados.

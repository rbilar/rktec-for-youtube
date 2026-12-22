# Página na Chrome Web Store

O que colar em cada campo do painel de desenvolvedor. O pacote sai de `git archive` (veja o fim).

## Item da loja

| Campo | Valor |
|---|---|
| Nome | RK Tec para YouTube (vem do `manifest.json`) |
| Resumo | vem do `description` do `manifest.json` (126 de 132 caracteres) |
| Categoria | Ferramentas |
| Idioma | Português (Brasil) |
| Site oficial | https://github.com/rbilar/rktec-for-youtube |
| Suporte | https://github.com/rbilar/rktec-for-youtube/issues |

### Descrição

```text
RK Tec para YouTube deixa o YouTube do seu jeito, sem distração.

• Tela máxima: o vídeo ocupa a janela inteira sem entrar em tela cheia, e você continua trocando de janela à vontade. Atalho Alt+Shift+M; Esc sai.
• Esconder Shorts: some com os Shorts do início, da busca, do menu lateral e das abas dos canais.
• Esconder recomendados: tira a coluna lateral e as telas finais. O chat das lives continua.
• Velocidade por canal: escolha 1,5x num canal e ela volta sozinha da próxima vez.
• Shorts sem pular: o Shorts não troca de vídeo sozinho quando a janela muda de tamanho.

Tudo começa desligado. Ligue só o que quiser pelo ícone da extensão.

Privacidade: nada sai do seu navegador. Sem conta, sem servidor, sem anúncios e sem estatísticas.

Código aberto: https://github.com/rbilar/rktec-for-youtube

Esta extensão não é afiliada ao YouTube nem ao Google.
```

## Privacidade

| Campo | Valor |
|---|---|
| Finalidade única | Melhorar o jeito de assistir ao YouTube: tamanho do vídeo, distrações escondidas, velocidade por canal e Shorts estável. |
| Justificativa de `storage` | Guardar as opções ligadas e a velocidade escolhida para cada canal. |
| Justificativa de `scripting` | Ao instalar ou atualizar, ligar a extensão nas abas do YouTube que já estavam abertas, sem obrigar a recarregá-las. |
| Justificativa da permissão de host | A extensão só age nas páginas do YouTube, onde aplica as opções. |
| Código remoto | Não, não uso código remoto. |
| Dados coletados | nenhuma categoria marcada |
| As três declarações | marcar as três (não vende, não usa para outro fim, não usa para crédito) |
| Política de privacidade | https://github.com/rbilar/rktec-for-youtube/blob/main/PRIVACY.md |

## Imagens

| Imagem | Tamanho | Obrigatória |
|---|---|---|
| Ícone da loja | 128×128 PNG, desenho em 96×96 com margem transparente | sim |
| Prints | 1280×800, de 1 a 5, sem borda | pelo menos 1 |
| Quadro pequeno | 440×280 | não, mas ajuda a aparecer em destaque |

## Pacote

```bash
git archive --format=zip -o rktec-para-youtube-<versão>.zip HEAD \
  manifest.json defaults.js content.js main.js background.js max.css \
  popup.html popup.css popup.js icons
```

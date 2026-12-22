# RK Tec para YouTube

Extensão para o Chrome que deixa o YouTube mais calmo: o vídeo ocupa a janela inteira sem entrar em tela cheia, os Shorts e as recomendações somem quando você quiser, cada canal lembra a velocidade que você escolheu e o Shorts para de pular sozinho.

## O que ela faz

| Opção | O que acontece |
|---|---|
| 🖥️ **Tela máxima** | O vídeo ocupa a janela toda, sem a barra do YouTube, e as outras janelas continuam à mão. Liga e desliga com `Alt+Shift+M`; `Esc` sai. |
| 🚫 **Esconder Shorts** | Tira os Shorts do início, da busca, do menu lateral e das abas dos canais. |
| 🧹 **Esconder recomendados** | Tira a coluna de recomendados e as telas finais. O chat das lives continua. |
| ⏩ **Velocidade por canal** | Mude a velocidade num vídeo e ela fica salva para aquele canal. O popup mostra a lista e deixa esquecer um canal. |
| 🔒 **Shorts sem pular** | Impede que o Shorts troque de vídeo sozinho quando a janela muda de tamanho ([por quê](#por-que-o-shorts-pulava)). |

Tudo começa desligado. Clique no ícone da extensão para ligar o que quiser.

## Instalar

**Pela Chrome Web Store:** em breve.

**Pelo código:**

1. Baixe o repositório (**Code › Download ZIP**) e descompacte.
2. Abra `chrome://extensions` e ligue o **Modo do desenvolvedor**.
3. Clique em **Carregar sem compactação** e escolha a pasta.

Depois de atualizar a extensão, recarregue as abas do YouTube que já estavam abertas.

## Privacidade

Nada sai do seu navegador. Não há servidor, conta, anúncio nem estatística de uso.

As opções e as velocidades por canal ficam no armazenamento do próprio Chrome (`chrome.storage.sync`), que acompanha a sua conta do Google entre os seus computadores.

| Permissão | Para quê |
|---|---|
| `https://www.youtube.com/*` | rodar dentro das páginas do YouTube |
| `storage` | guardar as opções e as velocidades |
| `scripting` | ligar a extensão nas abas do YouTube que já estavam abertas quando ela foi instalada |

Detalhes na [política de privacidade](PRIVACY.md).

## Por que o Shorts pulava

Cada Short ocupa a altura da janela. Quando essa altura muda (tela cheia do Chrome, barra de favoritos, uma barra de aviso que aparece e some), o Chrome reposiciona a lista para manter o mesmo Short na tela. Logo em seguida, o YouTube calcula qual Short está visível dividindo a posição da rolagem pela altura **antiga** de cada Short. O erro cresce a cada Short da fila e logo passa de meio Short: o YouTube conclui que você rolou e troca de vídeo.

Com a opção ligada, a extensão pede ao próprio YouTube que meça a altura nova (`updateItemHeight`) no instante em que a janela muda, antes dessa conta.

## Estrutura

| Arquivo | Papel |
|---|---|
| `manifest.json` | declaração da extensão (Manifest V3) |
| `defaults.js` | as opções e seus valores iniciais |
| `content.js` | aplica as opções na página |
| `main.js` | roda no contexto da página para falar com o player do YouTube |
| `max.css` | regras que escondem Shorts e recomendados |
| `background.js` | atalho de teclado, selo do ícone e instalação nas abas abertas |
| `popup.html`, `popup.css`, `popup.js` | a janela de opções |

## Licença

[MIT](LICENSE) © RK Tecnologia

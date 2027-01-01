# Boxe na Aldeia — jogo interativo de live (TikTok)

Jogo de boxe pixel art vertical: **Tahw à esquerda** (luvas vermelhas, cocar azul)
luta no toque/controle contra o **NPC à direita** (luvas azuis).
**Quem manda presente ajuda o NPC** 😈 e a cada **100 curtidas** a barra de
especial (verde) dos **dois** lutadores sobe um pedaço grande.

> Estado: código local testado, **ainda não publicado** (sem GitHub/Render).

## Como jogar
- **A azul** = soco rápido · **B vermelho** = soco forte (lento) · **C verde** = defesa (segurar)
- **Especial:** quando a barra verde do Tahw enche, o botão **C vira ESPECIAL**
  (pulsando) — apertar dispara o socão especial. Enquanto está cheio, C não defende.
  O especial do NPC dispara sozinho quando enche.
- Joystick/setas ◀ ▶ aproximam e afastam.
- Controle Bluetooth estilo PlayStation: X azul soco rápido, círculo vermelho
  soco forte, triângulo defesa/especial, D-pad/analógico move, Start pause,
  **quadrado rosa abre o painel de teste escondido** (também segurando o canto
  superior esquerdo). Sem guia de controles na tela além dos botões arcade.
- Vida zerou = nocaute, placar de rounds/vitórias, próximo round automático.
  A dificuldade do NPC sobe a cada round que o Tahw vence.
- Pause: botão discreto, P/Esc ou Start. Presentes esperam na fila no pause.

## Presentes (todos ajudam o NPC)
| Presente | Efeito |
|---|---|
| 🌹 Rosa | NPC soco forte garantido |
| 💗 Amo você / Heart Me | NPC recupera um pouco de vida |
| GG | combo de 3 socos do NPC |
| 🫶 Mãos fazendo coração | NPC rápido por 8s |
| 🦖 Mini Dino | especial do NPC enche metade |
| 🦫 Capivara / 🍩 Donut | NPC recupera vida maior |
| 🎩 Chapéu e Bigode | furacão de socos |
| 🏹 Super GG | especial do NPC cheio e dispara |
| 🌴 Coqueiro | tela treme e Tahw fica tonto 3s |
| 🐶 Corgi | NPC vida cheia |
| 🌌 Galáxia | especial do NPC infinito por 10s |
| Outro | soco do NPC proporcional às moedas (com teto) |

Combo conta um por um (teto de 10 por presente, fila com teto — anti-spam).
Banner mostra foto/nome de quem mandou, um por vez; legenda rolando some no banner.

## Rodar local
```bash
npm install
npm start          # http://localhost:3000
npm test           # smoke test (sem conectar no TikTok)
DISABLE_TIKTOK_CONNECT=1 npm start   # modo teste, sem live real
```

## Variáveis de ambiente (quando publicar)
- `PORT` — o Render define sozinho
- `TIKTOK_USERNAME` — conta inicial da live (padrão no código)
- `SIGN_API_KEY` — chave gratuita Euler Stream, só no painel do Render, nunca no código
- `DISABLE_TIKTOK_CONNECT=1` — desliga a conexão real (testes)

Mesma stack dos outros jogos: `tiktok-live-connector` + `ws`, @ normalizado pra
minúsculas, rota Euler de roomId sempre desligada, status **AO VIVO** só com
evento real da sala, `/health` sem vazar conta/sala, `POST /api/demo` pra teste.
Tela inicial: campo de @ (limpa depois de usar), botões Conta principal /
Conta de teste sem handles escritos, som, tela cheia, botão LUTAR.
Qualquer pessoa com o link joga com o próprio @.

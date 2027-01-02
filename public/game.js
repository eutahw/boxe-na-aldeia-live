'use strict';
/* Boxe na Aldeia — Tahw (esquerda) x CHAT (direita).
 * Só 10 presentes (1 a 30 moedas): 5 ajudam o Tahw, 5 ajudam o Chat.
 * Soco de presente do Chat é mais forte, mas telegrafado e defendível:
 * segurando C/triângulo, dano vira chip (15%). Nada de dano garantido.
 * A cada 100 curtidas o especial dos DOIS sobe.
 * Especial do Tahw cheio: botão C vira ESPECIAL (apertar dispara).
 * Especial do Chat dispara sozinho quando enche.
 * Partida melhor de 5 rounds (60s por round); Mini Dino deixa o Chat
 * FURIOSO até o fim do round. Foto de quem manda presente aparece na
 * cara de quem foi ajudado e depois atrás dele até o round acabar.
 * Quem perde um round cai no chão do ringue (Tahw com os frames lose,
 * Chat caindo) e levanta pro próximo. Banner de presente fica ~5s na tela.
 * Presentes com imagem real (PNGs que ele mandou): Rosa, GG, Mini Dino
 * e Donut; os demais seguem emoji. Presente que chega no fim do round/
 * partida (comemoração/cartão) não se perde: fica guardado na fila e
 * ativa no próximo round/luta, contando no ranking de onde ativar.
 * Legenda num quadrado só do lado direito, logo abaixo da barrinha do
 * Chat/HUD e um pouco maior pra quem assiste ler, com as duas listas
 * separadas dentro dele (títulos TE AJUDAM / AJUDAM O CHAT).
 * Modo AUTO opcional, sem botão visível (3 toques rápidos na tela, tecla
 * A ou Select do controle): IA controla o Tahw (anda, soca, defende,
 * agacha e usa o especial) e as partidas recomeçam sozinhas pra deixar
 * lutando a noite toda; presentes/curtidas seguem valendo e o pause
 * continua. Nenhum texto/ícone de AUTO fica na tela durante a luta ou
 * nos cartões — só o toast na hora de ativar/desativar. Sem presente a
 * luta é disputada: o Chat defende/agacha mais,
 * lê soco repetido e fica mais forte quando está atrás no placar/vida
 * (e alivia quando está na frente), pra partida chegar no 5º round com
 * frequência; presente continua virando o jogo.
 * Os DOIS lutadores são sprites dele (Tahw vermelho, Chat azul espelhado).
 * Agachar desvia do soco (X do controle / ↓ / botão na tela), com a
 * animação dele abaixando/levantando (tahw-duck1..8); o Chat também
 * agacha às vezes pra esquivar. Compartilhar não tem efeito.
 * Espaçamento da luta: distância mínima corporal entre os lutadores
 * (nunca um por cima do outro) e alcance do soco pelo braço esticado
 * do sprite — os golpes acertam frente a frente, sem colar os corpos.
 * No fim de cada round, o cartão da pausa mostra o time vencedor
 * ("TAHW/CHAT e seu time VENCEU ESSE ROUND") com foto/nome de quem
 * presenteou aquele lado naquele round; sem presenteador, só o lutador.
 * No fim da partida, ranking de quem mais ajudou/atrapalhou (foto/nome)
 * e a próxima luta só começa quando o Tahw apertar o botão — no AUTO,
 * recomeça sozinha depois do cartão/ranking.
 * Torcida ambiente sobe com os golpes. Playlist dele (Aura de Combate,
 * Boxe com Aura e Ring Ready 1/2) em sequência voltando ao início durante
 * a luta (volume 0,35, fade, ducking nos golpes, próxima pré-carregada), só depois
 * do LUTAR, respeitando som/pause. Sete arenas de fundo (azul neon,
 * aldeia no pôr do sol, noite de lua cheia, mata de dia, galpão urbano,
 * templo de pedra e subaquática; imagens dele), sorteadas a cada
 * PARTIDA (a mesma arena nos 5 rounds; só muda na luta nova, sem repetir
 * a anterior), cada uma com seu efeito de ambiente
 * atrás dos lutadores: luzinhas da torcida, poeira leve, vagalumes,
 * folhas, fagulhas, poeira/folhas do templo ou bolhas subindo. Nas três
 * arenas novas a torcida de curtidas senta na arquibancada desenhada.
 * Especial com animação própria dos dois (soco de fogo do Tahw, soco de
 * energia azul do Chat): só dispara com a barrinha cheia, sequência
 * inteira prepara -> soco -> guarda, impacto no frame do golpe.
 * Curtidas por pessoa: com 5+ curtidas reais na partida, entra na arquibancada
 * (até 10 em 2 fileiras de 5, paradinhos, sem misturar com os
 * presenteadores atrás dos lutadores); a cada 100 curtidas da
 * MESMA pessoa ela aparece
 * grandão na tela e o especial do Tahw sobe um pedaço grande. No fim da
 * partida, ranking ❤️ Quem mais curtiu (top 5).
 * Noite toda no AUTO sem ir largando: teto em filas/caches, limpeza
 * periódica (1x/min), fotinha em miniatura, buffer de ruído reaproveitado
 * e torcida sem empilhar automação de áudio a cada frame.
 * Coração/Heart (10) cura grande E ativa o MODO SUPER do Tahw (aura
 * vermelha de fogo) até o fim do round, igualando com o Mini Dino (10)
 * do Chat: transformação, luta/comemoração/derrota com aura, mais dano
 * e um pouco mais rápido. DJ Cactus (10) e Curtida Incrível (10) são
 * raio direto no oponente/Tahw: -3 barrinhas de vida (30), sem defesa.
 * No Chat o raio toca a animação dele eletrocutado (chat-lightning1..8)
 * e no Tahw a dele (tahw-lightning1..8, folha recortada na ordem lógica
 * guarda -> dor -> raio atrás -> explosão -> voando -> agachando ->
 * joelhos -> guarda): parado sem lutar (inclusive no AUTO); se zerar a
 * vida, cai normal depois que a animação acaba. Raio NÃO causa dano em
 * quem está no modo super/furioso: o presente fica guardado e é usado
 * na próxima luta, contando no ranking/time de onde ele cair. */
const $ = (id) => document.getElementById(id);
const canvas = $('game'), ctx = canvas.getContext('2d');
let W = 0, H = 0;
let lastCanvasW = 0, lastCanvasH = 0;
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const cw = Math.round(window.innerWidth * dpr), ch = Math.round(window.innerHeight * dpr);
  if (cw === lastCanvasW && ch === lastCanvasH) return; // resize repetido não realoca o canvas
  lastCanvasW = cw; lastCanvasH = ch;
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = cw; canvas.height = ch;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;
}
window.addEventListener('resize', resize); resize();

// ------------------------------------------------------------- presentes
// Só 10 presentes, de 1 a 30 moedas: 5 ajudam o Tahw, 5 ajudam o Chat.
// Poucas opções pra não ficar bagunçado na live.
const GIFTS = {
  // 💚 ajudam o Tahw
  candy_cane:  { emoji: '🍬', label: 'Bengala Doce', coins: 1,  side: 'tahw', desc: 'escudo pra você por 7s' },
  love_you:    { emoji: '💗', label: 'Amo você', coins: 1,  side: 'tahw', desc: 'você recupera vida' },
  heart_hands: { emoji: '🫶', label: 'Mãos coração', coins: 5,  side: 'tahw', desc: 'você rápido por 8s' },
  heart:       { emoji: '❤️', label: 'Coração', coins: 10, side: 'tahw', desc: 'cura + MODO SUPER 🔥' },
  dj_cactus:   { emoji: '🌵', label: 'DJ Cactus', coins: 10, side: 'tahw', desc: '⚡ raio no Chat: -3 barrinhas!' },
  // 😈 ajudam o Chat
  rose:        { emoji: '🌹', label: 'Rosa', coins: 1,  side: 'chat', desc: 'soco forte do Chat — defenda!', img: 'img/gift-rose.png' },
  gg:          { emoji: 'GG', label: 'GG', coins: 1,  side: 'chat', desc: 'combo de 3 do Chat — defenda!', img: 'img/gift-gg.png' },
  mini_dino:   { emoji: '🦖', label: 'Mini Dino', coins: 10, side: 'chat', desc: 'Chat FURIOSO no round!', img: 'img/gift-mini_dino.png' },
  amazing_like:{ emoji: '⚡', label: 'Curtida Incrível', coins: 10, side: 'chat', desc: '⚡ raio em você: -3 barrinhas!' },
  donut:       { emoji: '🍩', label: 'Donut', coins: 30, side: 'chat', desc: 'cura grande do Chat', img: 'img/gift-donut.png' }
};
// Imagens reais dos presentes (PNGs que ele mandou, vindos da Pesca).
// Sem PNG ainda: os demais ficam no emoji.
const giftImgs = {};
for (const [key, g] of Object.entries(GIFTS)) {
  if (!g.img) continue;
  const im = new Image();
  im.src = g.img;
  giftImgs[key] = im;
}
function giftImg(key) {
  const im = giftImgs[key];
  return im && im.complete && im.naturalWidth ? im : null;
}
const legendLine = ([key, g]) => ({
  text: (g.img ? '' : g.emoji + ' ') + g.label + ' (' + g.coins + '): ' + g.desc,
  giftKey: g.img ? key : null
});
// Legenda num quadrado só do lado direito: as duas listas ficam separadas
// dentro dele, cada uma com seu título, rolando suave sem misturar.
const LEGEND_TAHW = Object.entries(GIFTS).filter(([, g]) => g.side === 'tahw').map(legendLine);
const LEGEND_CHAT = Object.entries(GIFTS).filter(([, g]) => g.side === 'chat').map(legendLine);
const LEGEND_SECTIONS = [
  { title: '💚 TE AJUDAM:', color: '#a5d6a7', entries: LEGEND_TAHW },
  { title: '😈 AJUDAM O CHAT:', color: '#ef9a9a', entries: LEGEND_CHAT }
];
const BANNER_SECONDS = 5; // mensagem de presente fica um pouquinho mais na tela

// Comemorações finais do Tahw EM SEQUÊNCIA, uma por luta ganha, sem
// repetir: pulando -> arara -> trono -> selfie -> pulando... A posição
// fica salva no aparelho (localStorage), então continua de onde parou
// mesmo fechando e abrindo o jogo. No MODO SUPER vale a do super e a
// sequência NÃO avança.
const CELEB_ORDER = ['pulando', 'arara', 'trono', 'selfie'];
let celebIndex = 0;
try {
  const saved = parseInt(localStorage.getItem('boxe-celeb-index'), 10);
  if (Number.isFinite(saved)) celebIndex = ((saved % CELEB_ORDER.length) + CELEB_ORDER.length) % CELEB_ORDER.length;
} catch (e) { /* sem localStorage: sequência vive só na sessão */ }
function nextCelebStyle() {
  const style = CELEB_ORDER[celebIndex % CELEB_ORDER.length];
  celebIndex = (celebIndex + 1) % CELEB_ORDER.length;
  try { localStorage.setItem('boxe-celeb-index', String(celebIndex)); } catch (e) { /* segue na sessão */ }
  return style;
}

// ------------------------------------------------------------- estado
function fighter(name, x, dir, glove, skin) {
  return { name, x, dir, glove, skin, hp: 100, special: 0, wins: 0,
    punchT: 0, punchKind: '', specialT: 0, specialDur: 0, hurtT: 0, block: false, blockUntil: 0, duck: false, duckUntil: 0, duckAnim: 0, ko: false, koT: 0,
    cool: 0, bobSeed: Math.random() * 9, prevX: x, walkPhase: Math.random() * 9, moving: 0,
    celebrateUntil: 0, tired: false, moveDir: 0, roundDown: false }; // comemoração / cansado / caído no round
}
const state = {
  phase: 'menu', // menu | fight | ko
  paused: false, round: 1, time: 0,
  player: fighter('TAHW', 0.26, 1, '#e53935', '#c68642'),
  npc: fighter('CHAT', 0.74, -1, '#1e88e5', '#e0ac69'),
  likes: 0, likeTotal: 0,
  giftQueue: [], deferredGiftActions: [], nextMatchGiftQueue: [], giftQueueHoldUntil: 0, bannerUntil: 0, bannerActive: false, // nextMatch: raio guardado (alvo super/furioso) pra próxima luta
  lightningFx: [], // raios de DJ Cactus/Curtida Incrível descendo na tela
  script: [], // ações agendadas do Chat {at, fn}
  playerShieldUntil: 0, playerFastUntil: 0, // Bengala Doce / Mãos coração
  npcWindupUntil: 0, // CHAT preparando soco de presente (telegrafia)
  npcFurioso: false, npcFuriosoAt: -9, // Mini Dino: CHAT mais forte até o fim do round (aura azul)
  npcLightningAt: -9, npcLightningUntil: 0, // DJ Cactus: Chat eletrocutado, parado sem lutar
  playerLightningAt: -9, playerLightningUntil: 0, // Curtida Incrível: Tahw eletrocutado, parado sem lutar (nem no AUTO)
  playerSuper: false, playerSuperAt: -9, // Coração: Tahw MODO SUPER até o fim do round (aura vermelha)
  npcFace: null, npcFans: [], // foto na cara do Chat + fotinhas atrás dele
  playerFace: null, playerFans: [], // idem, espelhado, pra quem ajuda o Tahw
  helpers: { tahw: {}, chat: {} }, // ranking da partida: quem mais ajudou cada lado
  roundHelpers: { tahw: {}, chat: {} }, // presenteadores do round atual, pro time vencedor no cartão
  likers: {}, // curtidas por pessoa na partida: nome/foto + total de cada conta
  likeCelebration: null, likeCelebrationQueue: [], // marco de 100x da mesma pessoa, um por vez
  roundEndsAt: 0, matchOver: false, endReason: '', roundWinner: null, crowdHeat: 0, confetti: [], nextCelebFx: 0,
  endCardAt: Infinity, // quando o cartão de fim entra (depois da animação dos personagens)
  celebStyle: 'pulando', // comemoração final do Tahw em sequência: pulando -> arara -> trono -> selfie (super mantém a dele)
  crowdWaveAt: 0, crowdWaveUntil: 0, crowdWaveStrength: 0, crowdWaveEnv: 0, nextCrowdWaveAt: 8,
  defendFxUntil: 0, defendFxX: 0.3, dodgeFxUntil: 0, dodgeFxX: 0.3,
  aiNext: 0, koAt: 0, legendScroll: 0, arenaIndex: 0, prevArenaIndex: -1, arenaFadeStart: -9, sound: localStorage.getItem('boxe-sound') !== '0',
  auto: false, autoNext: 0, autoBlockUntil: 0, autoDuckUntil: 0, autoRetreatUntil: 0, autoRestartAt: Infinity, // 🤖 AUTO: IA no Tahw + próxima luta sozinha
  autoDefendFor: -1, autoGuardFor: -1, // AUTO decide a defesa uma vez por soco telegrafado/ataque do Chat
  lastPlayerPunch: '', playerPunchRepeat: 0 // Chat lê o soco repetido do Tahw e defende mais
};
const input = { left: false, right: false, block: false, duck: false };
const MAX_ROUNDS = 5, ROUND_TIME = 60; // melhor de 5, 60s por round
const dist = () => Math.abs(state.npc.x - state.player.x);
// ------------------------------------------------------------- espaçamento
// Geometria medida nos sprites (288x256 desenhados com 31u de altura,
// u = 6 * fighterScale() px): a frente do corpo em guarda fica a ~10,1u
// do centro de cada lutador e a luva do murro esticado chega a ~14,8u
// (rápido) / ~17,6u (forte). Distância e alcance são calculados nessa
// unidade e convertidos pra fração da largura, então valem igual no
// celular em pé e deitado: eles param frente a frente SEM um ficar por
// cima do outro, e o golpe acerta com o braço esticado.
const BODY_FRONT_U = 10.1; // frente do corpo (com cocar) a partir do centro
const MIN_GAP_U = 21.5; // distância mínima entre centros: corpos separados
const RANGE_U = { fast: 24.5, strong: 27.5, special: 28.5 }; // luva alcança a frente do oponente
const uPx = () => 6 * fighterScale(); // px por unidade u na tela atual
const toFrac = (u) => u * uPx() / Math.max(1, W); // unidade u -> fração da largura
const minGap = () => toFrac(MIN_GAP_U);
const rangeFor = (kind) => toFrac(RANGE_U[kind] || RANGE_U.strong);
function ringBounds() { // centro não sai do ringue (costas do sprite dentro da tela)
  const lo = clamp(toFrac(9), 0.07, 0.18);
  return { lo, hi: 1 - lo };
}
// Colisão corporal: se tentarem passar um pelo outro, empurram um ao
// outro suavemente (metade pra cada lado); no canto, quem tem espaço cede.
function resolveSpacing() {
  if (state.phase !== 'fight') return;
  const p = state.player, n = state.npc, gap = minGap(), b = ringBounds();
  p.x = clamp(p.x, b.lo, b.hi); n.x = clamp(n.x, b.lo, b.hi);
  let overlap = gap - (n.x - p.x);
  if (overlap <= 0) return;
  p.x = clamp(p.x - overlap / 2, b.lo, b.hi);
  n.x = clamp(n.x + overlap / 2, b.lo, b.hi);
  overlap = gap - (n.x - p.x);
  if (overlap <= 0) return;
  if (n.x >= b.hi - 1e-9) p.x = Math.max(b.lo, n.x - gap); // Chat no canto: Tahw para na distância
  else if (p.x <= b.lo + 1e-9) n.x = Math.min(b.hi, p.x + gap); // Tahw no canto: Chat para na distância
}
// Balanceamento sem presente: o Chat fica mais forte quando está atrás
// (placar e vida) e alivia um pouco quando está na frente. Isso troca
// round com frequência e leva a partida ao 5º round, sem virar parede:
// presente/furioso continua passando por cima e virando o jogo.
const difficulty = () => clamp(
  1 + (state.player.wins - state.npc.wins) * 0.18 +
  ((state.player.hp - state.npc.hp) / 100) * 0.10, 0.80, 1.42);

// ------------------------------------------------------------- som
let AC = null, crowdGain = null, crowdFilter = null, masterGain = null;
function audio() {
  if (!AC) {
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      // Compressor na saída: torcida pode gritar forte sem estourar/clipar.
      const comp = AC.createDynamicsCompressor();
      comp.threshold.value = -18; comp.knee.value = 20; comp.ratio.value = 8;
      comp.attack.value = 0.003; comp.release.value = 0.25;
      masterGain = AC.createGain(); masterGain.gain.value = 0.9;
      masterGain.connect(comp).connect(AC.destination);
    } catch (e) {}
  }
  if (AC && AC.state === 'suspended') AC.resume();
  if (AC && !crowdGain) startCrowd();
  return AC;
}
function out() { return masterGain || AC.destination; }
// Playlist de fundo que o Tahw mandou (otimizada em public/audio/,
// 96 kbps, faixas novas niveladas na mesma altura da Aura de Combate):
// uma emenda na outra em sequência e volta ao início, a luta inteira
// (e a noite toda no AUTO), com fade de entrada/saída, pra dar emoção
// sem cobrir murro, especial e torcida — esses continuam aparecendo e
// ainda "abaixam" a música por um instante (ducking) quando acontecem.
// Só começa depois do LUTAR (interação, como o navegador exige) e
// respeita botão de som, pause e troca de app. A próxima faixa fica
// pré-carregada pra emendar sem buraco.
const MUSIC_PLAYLIST = [
  'audio/aura-de-combate.mp3',
  'audio/boxe-com-aura.mp3',
  'audio/ring-ready-1.mp3',
  'audio/ring-ready-2.mp3',
];
const MUSIC_VOLUME = 0.35; // volume da música (ele achou 0,14 baixo demais)
const MUSIC_DUCK_VOLUME = 0.16; // cai pra menos da metade quando murro/especial/torcida gritam
let music = null, musicNext = null, musicIndex = 0, musicWanted = false, musicDuckUntil = 0;
function makeTrack(i) {
  const a = new Audio(MUSIC_PLAYLIST[i]);
  a.preload = 'auto';
  a.volume = 0; // entra com fade, nunca de supetão
  const onDone = (e) => { if (e.currentTarget === music) advanceMusic(); };
  a.addEventListener('ended', onDone);
  a.addEventListener('error', onDone); // faixa quebrada não trava a noite: pula
  return a;
}
function preloadNextMusic() {
  const next = (musicIndex + 1) % MUSIC_PLAYLIST.length;
  if (musicNext && musicNext.dataset.index === String(next)) return;
  try {
    musicNext = makeTrack(next);
    musicNext.dataset.index = String(next);
    musicNext.load(); // pré-carrega pra emendar sem buraco
  } catch (e) { musicNext = null; }
}
function advanceMusic() {
  if (!music || music.ended === false && music.error === null && !music.paused) return;
  const vol = music.volume;
  musicIndex = (musicIndex + 1) % MUSIC_PLAYLIST.length; // sequência, voltando ao início
  try {
    music = (musicNext && musicNext.dataset.index === String(musicIndex))
      ? musicNext : makeTrack(musicIndex);
  } catch (e) { music = null; musicNext = null; return; }
  musicNext = null;
  music.volume = vol; // emenda na mesma altura, sem fade de novo
  preloadNextMusic();
  syncMusic();
}
function ensureMusic() {
  if (music) return music;
  try {
    music = makeTrack(musicIndex);
    preloadNextMusic();
  } catch (e) { music = null; }
  return music;
}
const musicShouldPlay = () => musicWanted && state.sound && !state.paused &&
  state.phase !== 'menu' && !document.hidden;
function syncMusic() {
  if (!musicShouldPlay()) return; // fade-out + pause ficam no updateMusicVolume
  const m = ensureMusic(); if (!m) return;
  if (m.paused) { const p = m.play(); if (p && p.catch) p.catch(() => {}); }
}
function startMusic() { musicWanted = true; syncMusic(); } // chamado no LUTAR/PRÓXIMA LUTA
function duckMusic(ms) { musicDuckUntil = Math.max(musicDuckUntil, performance.now() + (ms || 400)); }
// Fade suave no relógio do frame (~0,9s até o volume alvo); pausar ou
// desligar o som baixa até zero e só então pausa o arquivo.
function updateMusicVolume(dt) {
  if (!music) return;
  const target = musicShouldPlay()
    ? (performance.now() < musicDuckUntil ? MUSIC_DUCK_VOLUME : MUSIC_VOLUME) : 0;
  const step = (MUSIC_VOLUME / 0.9) * dt;
  music.volume = clamp(music.volume + clamp(target - music.volume, -step, step), 0, 1);
  if (target === 0 && music.volume <= 0.001 && !music.paused) music.pause();
}
// Torcida de estádio em loop: ruído filtrado (murmúrio de multidão) com
// volume seguindo state.crowdHeat, que sobe a cada golpe e decai sozinho.
function startCrowd() {
  const ac = AC; if (!ac) return;
  const len = ac.sampleRate * 3;
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const ch = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { // ruído marrom suave = murmúrio
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    ch[i] = last * 3.2;
  }
  const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
  const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = 0.55;
  crowdFilter = f;
  crowdGain = ac.createGain(); crowdGain.gain.value = 0;
  src.connect(f).connect(crowdGain).connect(out()); src.start();
  // segunda camada mais aguda (vozes/assobios ao fundo) pra encher o estádio
  const src2 = ac.createBufferSource(); src2.buffer = buf; src2.loop = true; src2.playbackRate.value = 1.7;
  const f2 = ac.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 1250; f2.Q.value = 0.8;
  const g2 = ac.createGain(); g2.gain.value = 0.35;
  src2.connect(f2).connect(g2).connect(crowdGain); src2.start();
  const lfo = ac.createOscillator(), lfoG = ac.createGain(); // ondulação da torcida
  lfo.frequency.value = 0.13; lfoG.gain.value = 160;
  lfo.connect(lfoG).connect(f.frequency); lfo.start();
}
// Respiração da torcida: ondas naturais de empolgação mesmo sem golpe —
// murmúrio sobe e desce devagar (calma -> agitação -> calma), somando com
// a reação aos golpes (crowdHeat) e com ondas espontâneas de grito/palmas.
function crowdBreathing() {
  const t = state.time;
  const v = 0.5 + 0.30 * Math.sin(t * Math.PI * 2 / 23)
              + 0.22 * Math.sin(t * Math.PI * 2 / 11.7 + 1.7)
              + 0.14 * Math.sin(t * Math.PI * 2 / 5.3 + 4.1);
  return clamp(v, 0, 1);
}
let crowdGainValue = 0, crowdFilterValue = 520, lastCrowdUpdateAt = 0;
function updateCrowd(force) {
  if (!crowdGain || !AC) return;
  // Noite toda: NADA de setTargetAtTime a cada frame — a linha do tempo
  // de automação do WebAudio só crescia e o jogo ia largando com as horas.
  // Atualiza no máximo 10x/s, suavizando na mão e escrevendo o valor direto.
  const now = performance.now();
  const elapsed = now - lastCrowdUpdateAt;
  if (!force && elapsed < 100) return;
  lastCrowdUpdateAt = now;
  const breath = crowdBreathing();
  const target = state.sound
    ? 0.022 + breath * 0.040 + state.crowdHeat * 0.30 + state.crowdWaveEnv * 0.11 : 0;
  const alpha = force ? 1 : 1 - Math.exp(-Math.min(elapsed, 1000) / 350); // ~timeConstant 0,35 de antes
  crowdGainValue += (target - crowdGainValue) * alpha;
  crowdGain.gain.value = crowdGainValue;
  if (crowdFilter) {
    const freq = 430 + breath * 200 + state.crowdHeat * 620 + state.crowdWaveEnv * 320;
    crowdFilterValue += (freq - crowdFilterValue) * (force ? 1 : 1 - Math.exp(-Math.min(elapsed, 1000) / 400));
    crowdFilter.frequency.value = crowdFilterValue;
  }
}
// De vez em quando uma onda de grito/palmas passa pela arena sozinha.
function crowdWaveTick() {
  if (state.phase !== 'fight') { state.crowdWaveEnv = 0; return; }
  if (state.time >= state.nextCrowdWaveAt && state.time >= state.crowdWaveUntil) {
    state.crowdWaveAt = state.time;
    state.crowdWaveUntil = state.time + 3 + Math.random() * 2.5;
    state.crowdWaveStrength = 0.4 + Math.random() * 0.45;
    state.nextCrowdWaveAt = state.crowdWaveUntil + 8 + Math.random() * 13; // próxima onda daqui a um tempo
    crowdExcite(0.18 + state.crowdWaveStrength * 0.22);
    crowdShout(0.30 + state.crowdWaveStrength * 0.45);
  }
  if (state.time < state.crowdWaveUntil) {
    const prog = (state.time - state.crowdWaveAt) / Math.max(0.1, state.crowdWaveUntil - state.crowdWaveAt);
    state.crowdWaveEnv = Math.sin(prog * Math.PI) * state.crowdWaveStrength; // entra e sai devagar
  } else state.crowdWaveEnv = 0;
}
// Grito da torcida: rajada de ruído agudo + assobios, força conforme o golpe.
function crowdShout(intensity) {
  if (!state.sound) return; const ac = audio(); if (!ac) return;
  duckMusic(500); // torcida gritando por cima da música
  noise(0.9 + intensity * 0.7, 0.16 + intensity * 0.22, 1900);
  noise(0.6 + intensity * 0.4, 0.10 + intensity * 0.14, 900, 0.08);
  const whistles = 2 + Math.round(intensity * 4);
  for (let i = 0; i < whistles; i++) {
    tone(1400 + Math.random() * 900, 0.22, 'sine', 0.035 + intensity * 0.035, 2200, i * 0.09);
  }
  // palmas: rajadas curtas de ruído em ritmo de torcida
  const claps = 4 + Math.round(intensity * 8);
  for (let i = 0; i < claps; i++) {
    noise(0.045, 0.05 + intensity * 0.05, 2600, 0.05 + i * (0.11 + Math.random() * 0.05));
  }
}
// "Oooh!" da torcida quando um golpe forte acerta: vozes descendo juntas.
function crowdOoh(intensity) {
  if (!state.sound) return; const ac = audio(); if (!ac) return;
  for (let i = 0; i < 3; i++) {
    const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter();
    o.type = 'sawtooth';
    const base = 190 - i * 28;
    o.frequency.setValueAtTime(base * 1.25, ac.currentTime);
    o.frequency.exponentialRampToValueAtTime(base, ac.currentTime + 0.45);
    f.type = 'bandpass'; f.frequency.value = 620 - i * 90; f.Q.value = 2.2;
    g.gain.setValueAtTime(0.0001, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.05 + intensity * 0.05, ac.currentTime + 0.09);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.55);
    o.connect(f).connect(g).connect(out()); o.onended = () => { o.disconnect(); f.disconnect(); g.disconnect(); };
    o.start(); o.stop(ac.currentTime + 0.6);
  }
}
function crowdExcite(amount) {
  state.crowdHeat = clamp(state.crowdHeat + amount, 0, 1);
}
function tone(f, d, type, vol, slide, delay) {
  if (!state.sound) return; const ac = audio(); if (!ac) return;
  const t0 = ac.currentTime + (delay || 0);
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type || 'square'; o.frequency.setValueAtTime(f, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t0 + d);
  g.gain.setValueAtTime(vol || 0.12, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + d);
  o.connect(g).connect(out()); o.onended = () => { o.disconnect(); g.disconnect(); };
  o.start(t0); o.stop(t0 + d);
}
let noiseBuffer = null; // um buffer só, reaproveitado a noite toda
function noise(d, vol, freq, delay) {
  if (!state.sound) return; const ac = audio(); if (!ac) return;
  const t0 = ac.currentTime + (delay || 0);
  if (!noiseBuffer) { // antes cada murro/palma alocava um buffer novo
    noiseBuffer = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const ch = noiseBuffer.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  }
  const src = ac.createBufferSource(); src.buffer = noiseBuffer;
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq || 900;
  const g = ac.createGain(); g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + d);
  src.connect(f).connect(g).connect(out());
  src.onended = () => { src.disconnect(); f.disconnect(); g.disconnect(); };
  src.start(t0, Math.random() * Math.max(0, 2 - d), d); // trecho aleatório do mesmo buffer
}
const sfx = {
  punch: () => { duckMusic(250); noise(0.12, 0.25, 700); tone(120, 0.12, 'sine', 0.2, 50); },
  whiff: () => noise(0.09, 0.06, 2400),
  block: () => { tone(300, 0.08, 'square', 0.08, 180); noise(0.06, 0.1, 1200); },
  bell: () => { tone(1180, 0.7, 'sine', 0.16); setTimeout(() => tone(1180, 0.7, 'sine', 0.16), 260); },
  crowd: () => { crowdExcite(0.7); crowdShout(1); },
  special: () => { duckMusic(700); tone(220, 0.45, 'sawtooth', 0.14, 880); noise(0.4, 0.16, 500); },
  heal: () => tone(660, 0.25, 'sine', 0.1, 990),
  thunder: () => { // trovão do raio: estalo agudo + estrondo grave por cima da música
    duckMusic(700);
    noise(0.16, 0.20, 3400); noise(0.85, 0.34, 420, 0.03);
    tone(82, 0.75, 'sine', 0.22, 34, 0.02);
  }
};

// ------------------------------------------------------------- luta
const SCRIPT_MAX = 300; // teto de ações agendadas (presente/comemoração)
function schedule(delay, fn, carryGift) {
  if (state.script.length >= SCRIPT_MAX) return;
  state.script.push({ at: state.time + delay, fn, carryGift: carryGift || null });
}
// Presente não se perde no fim do round/luta: ação de presente agendada
// (combo, soco telegrafado, raio) que ainda não disparou quando o round
// acaba é guardada e reagendada no próximo round/luta (startRound), em
// vez de sumir na limpeza do script. Evento que chega durante a
// comemoração/cartão nem entra no banner: espera na giftQueue e só é
// processado (banner + ranking + efeito) quando a luta volta.
function deferGiftAction(action) {
  if (state.deferredGiftActions.length < SCRIPT_MAX) state.deferredGiftActions.push(action);
}
function runGiftAction(action) {
  if (state.phase !== 'fight') { deferGiftAction(action); return; } // acabou o round: guarda
  if (action.type === 'apply') applyGift(action.key, action.diamonds, action.ev);
  else if (action.type === 'punch') npcPunch(action.kind, true);
  else if (action.type === 'lightning') lightningStrike(action.target, action.ev);
}
function scheduleGift(delay, action) {
  schedule(delay, () => runGiftAction(action), action);
}
function hit(attacker, defender, dmg, kind) {
  if (state.phase !== 'fight' || defender.ko) return false;
  if (defender === state.npc && defender.hp <= 0 && chatLightningActive()) return false; // raio zerou: espera a animação pra cair
  if (defender === state.player && defender.hp <= 0 && tahwLightningActive()) return false; // idem no Tahw
  if (attacker === state.player && tahwLightningActive()) return false; // eletrocutado não luta: nem impacto já agendado acerta
  if (attacker === state.npc && chatLightningActive()) return false;
  attacker.punchT = 0.28; attacker.punchKind = kind;
  if (dist() > rangeFor(kind)) { sfx.whiff(); return false; } // longe demais: braço esticado não alcança
  if (defender.duck) { // agachado: o soco passa por cima, sem dano
    sfx.whiff(); crowdExcite(0.18);
    state.dodgeFxUntil = state.time + 0.8; state.dodgeFxX = defender.x;
    return false;
  }
  let final = dmg;
  const shielded = defender === state.player && state.time < state.playerShieldUntil;
  const blocked = defender.block || shielded; // escudo da Bengala Doce protege igual defesa
  if (blocked) {
    // Defesa funciona contra tudo, inclusive presente/especial: chip de
    // 15%, sem empurrão, com faísca + "DEFENDEU!" quando é o Tahw.
    final = Math.max(1, Math.round(dmg * 0.15)); sfx.block();
    if (defender === state.player) {
      state.defendFxUntil = state.time + 0.7; state.defendFxX = defender.x;
    }
  } else sfx.punch();
  // quanto mais golpes, mais a torcida grita (forte/especial grita mais)
  crowdExcite(kind === 'special' ? 0.75 : kind === 'strong' ? 0.45 : 0.22);
  if (blocked) { crowdExcite(0.12); if (kind !== 'fast') crowdShout(0.4); }
  else if (kind === 'strong' || kind === 'special') {
    crowdOoh(kind === 'special' ? 1 : 0.7);
    crowdShout(kind === 'special' ? 1 : 0.65);
  } else if (state.crowdHeat > 0.65 && Math.random() < 0.4) crowdShout(0.35);
  defender.hp = Math.max(0, defender.hp - final);
  defender.hurtT = blocked ? 0.12 : 0.3;
  if (!blocked) { // empurrãozinho do golpe, sem atravessar o oponente nem sair do ringue
    const b = ringBounds();
    defender.x = clamp(defender.x + attacker.dir * toFrac(0.7), b.lo, b.hi);
    resolveSpacing();
  }
  attacker.special = Math.min(100, attacker.special + (kind === 'special' ? 0 : 5));
  defender.special = Math.min(100, defender.special + 4);
  if (defender.hp <= 0) knockOut(attacker, defender);
  return true;
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Especial animado: sequência inteira (prepara -> soco com fogo/energia ->
// volta à guarda) e o impacto cai no frame do golpe, não no aperto do
// botão — defesa/esquiva/alcance valem no instante do impacto, como antes.
function launchSpecial(attacker, defender, dmg, dur, impactDelay) {
  attacker.specialT = dur; attacker.specialDur = dur; attacker.punchKind = 'special';
  attacker.block = false; attacker.duck = false; attacker.duckUntil = 0;
  schedule(impactDelay, () => { if (state.phase === 'fight') hit(attacker, defender, dmg, 'special'); });
}
const playerTransforming = () => state.playerSuper && state.phase === 'fight' && state.time - state.playerSuperAt < 0.9;
function playerPunch(kind) {
  const p = state.player;
  if (state.phase !== 'fight' || state.paused || p.ko || p.cool > 0 || p.duck || p.specialT > 0 || playerTransforming() || tahwLightningActive()) return; // transformando/eletrocutado: parado, sem lutar
  p.block = false;
  // Chat defende de verdade agora: agacha pra desviar ou levanta a guarda
  // (dano vira chip). Forte/especial é mais difícil de esquivar, mas ele
  // LÊ o soco repetido — metralhar o mesmo botão fica cada vez mais fácil
  // de defender, então variar rápido/forte compensa. Atrás no placar/vida
  // ele defende ainda mais (difficulty); na frente, alivia.
  const n = state.npc;
  state.playerPunchRepeat = kind === state.lastPlayerPunch ? state.playerPunchRepeat + 1 : 0;
  state.lastPlayerPunch = kind;
  if (!n.ko && !n.duck && n.specialT <= 0 && !chatLightningActive() && dist() <= rangeFor(kind) * 1.12) { // eletrocutado não defende
    const adapt = Math.min(0.28, state.playerPunchRepeat * 0.08);
    const duckChance = Math.min(0.78,
      ((kind === 'special' ? 0.15 : kind === 'strong' ? 0.32 : 0.42) + adapt * 0.6) * difficulty());
    const blockChance = Math.min(0.62,
      ((kind === 'special' ? 0.12 : kind === 'strong' ? 0.24 : 0.26) + adapt * 0.4) * difficulty());
    const roll = Math.random();
    if (roll < duckChance) { n.duck = true; n.duckUntil = state.time + 0.45; n.block = false; n.blockUntil = 0; }
    else if (roll < duckChance + blockChance) { n.block = true; n.blockUntil = state.time + 0.35; }
  }
  const fast = state.time < state.playerFastUntil; // Mãos coração: soca mais rápido
  const mult = state.playerSuper ? 1.35 : 1; // MODO SUPER bate mais forte (espelha o furioso)
  const coolMult = state.playerSuper ? 0.85 : 1; // e soca um pouco mais rápido
  if (kind === 'fast') { p.cool = (fast ? 0.24 : 0.38) * coolMult; hit(p, state.npc, Math.round(4 * mult), 'fast'); }
  else if (kind === 'strong') { p.cool = (fast ? 0.55 : 0.85) * coolMult; hit(p, state.npc, Math.round(10 * mult), 'strong'); }
  else if (kind === 'special') {
    if (p.special < 100) return;
    p.special = 0; p.cool = 0.9 * coolMult; sfx.special();
    // avança pro especial e para na distância do braço esticado, sem colar
    const b = ringBounds();
    p.x = clamp(state.npc.x - Math.max(minGap() * 1.05, rangeFor('special') * 0.85), b.lo, b.hi);
    resolveSpacing();
    launchSpecial(p, state.npc, Math.round(20 * mult), 0.9, state.playerSuper ? 0.5 : 0.34); // fogo: 8 frames (5 no super), impacto no frame da explosão
  }
  updateSpecialBtn();
}
// Soco do Chat. Com gift=true o Chat avança até o alcance antes de socar
// (presente = soco mais forte de verdade), mas o impacto continua
// defendível com C/triângulo e escapável saindo do alcance.
function npcPunch(kind, gift) {
  const n = state.npc;
  if (state.phase !== 'fight' || n.ko || n.duck) return;
  if (chatLightningActive()) { // eletrocutado: não luta; soco espera a animação acabar
    if (gift) scheduleGift(0.35, { type: 'punch', kind });
    else schedule(0.35, () => npcPunch(kind));
    return;
  }
  if (n.specialT > 0) { // no meio do especial: presente espera a sequência acabar
    if (gift) scheduleGift(0.35, { type: 'punch', kind });
    return;
  }
  n.block = false; n.blockUntil = 0; // socando, guarda baixa
  const d = difficulty() * (state.npcFurioso ? 1.35 : 1); // atrás/furioso bate mais forte
  // presente/especial: Chat avança até a distância do braço esticado e
  // para nela, sem ficar por cima do Tahw
  const advanceTo = Math.max(minGap() * 1.05, rangeFor(kind) * 0.85);
  if ((gift || kind === 'special') && dist() > advanceTo) {
    const b = ringBounds();
    n.x = clamp(state.player.x + advanceTo, b.lo, b.hi);
    resolveSpacing();
  }
  if (kind === 'fast') hit(n, state.player, Math.round((gift ? 5 : 4) * d), 'fast');
  else if (kind === 'strong') hit(n, state.player, Math.round((gift ? 13 : 9) * d), 'strong');
  else if (kind === 'special') {
    sfx.special();
    launchSpecial(n, state.player, Math.round(20 * d), 0.95, 0.38); // 10 frames de energia azul
  }
}
// Agenda soco de presente com telegrafia: banner já apareceu, CHAT levanta
// a luva (windup) e avança; Tahw tem ~0,8s pra levantar a guarda.
function giftPunch(delay, kind) {
  state.npcWindupUntil = Math.max(state.npcWindupUntil, state.time + delay);
  scheduleGift(delay, { type: 'punch', kind });
}
// Confete da comemoração do campeão (e um pouquinho a cada round).
function spawnConfetti(n) {
  const colors = ['#ffd54f', '#ff1744', '#29b6f6', '#00e676', '#ff7043', '#e040fb', '#ffffff'];
  for (let i = 0; i < n; i++) state.confetti.push({
    x: Math.random(), y: -0.05 - Math.random() * 0.35,
    vx: (Math.random() - 0.5) * 0.05, vy: 0.10 + Math.random() * 0.14,
    rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 9,
    w: 5 + Math.random() * 6, h: 3 + Math.random() * 5,
    color: colors[i % colors.length] });
  if (state.confetti.length > 260) state.confetti.splice(0, state.confetti.length - 260);
}
function drawConfetti() {
  for (const c of state.confetti) {
    ctx.save(); ctx.translate(c.x * W, c.y * H); ctx.rotate(c.rot);
    px(-c.w / 2, -c.h / 2, c.w, c.h, c.color); ctx.restore();
  }
}
function knockOut(winner, loser) {
  loser.ko = true; loser.koT = 0;
  endRound(winner, 'nocaute');
}
// Fim do round: nocaute ou tempo (vence quem tem mais vida; empate não pontua).
// Partida melhor de 5: quem vencer 3 leva; depois do 5º, vale o placar.
function endRound(winner, reason) {
  if (state.phase !== 'fight') return;
  if (winner) winner.wins++;
  state.phase = 'ko'; state.koAt = state.time; state.endReason = reason;
  state.roundWinner = winner === state.player ? 'tahw' : winner === state.npc ? 'chat' : null;
  state.npcFurioso = false; state.npcFuriosoAt = -9; state.npcWindupUntil = 0; // fúria acaba com o round
  state.npcLightningAt = -9; state.npcLightningUntil = 0; // animação do raio não vaza pra tela de fim
  state.playerLightningAt = -9; state.playerLightningUntil = 0;
  // MODO SUPER fica durante a tela de fim: comemoração/derrota com aura;
  // desliga no startRound (acabou o round, volta ao normal)
  state.matchOver = state.player.wins >= 3 || state.npc.wins >= 3 || state.round >= MAX_ROUNDS;
  sfx.bell(); sfx.crowd();
  // Comemoração: campeão da partida pula alegre ~6s no meio do ringue
  // (confete + torcida gritando); vencedor de round dá um pulinho rápido.
  // Perdedor fica caído (nocaute) ou sentado/cansado no canto.
  const champF = state.player.wins > state.npc.wins ? state.player
    : state.npc.wins > state.player.wins ? state.npc : null;
  for (const f of [state.player, state.npc]) { f.celebrateUntil = 0; f.tired = false; f.roundDown = false; f.block = false; f.duck = false; f.duckUntil = 0; f.duckAnim = 0; f.punchT = 0; f.specialT = 0; }
  if (state.matchOver) {
    if (champF) {
      champF.celebrateUntil = Infinity; // comemora até apertar PRÓXIMA LUTA
      const loserF = champF === state.player ? state.npc : state.player;
      if (!loserF.ko) loserF.tired = true;
    } else { // empate: os dois pulam de boa
      state.player.celebrateUntil = state.npc.celebrateUntil = Infinity;
    }
    // Comemorações finais do Tahw EM SEQUÊNCIA, cada luta uma, sem
    // repetir: pulando -> arara -> trono -> selfie -> pulando... A
    // posição fica salva no aparelho. No MODO SUPER, mantém a do super
    // e a sequência não avança. Chat campeão/empate também não avança.
    state.celebStyle = champF === state.player && !state.playerSuper
      ? nextCelebStyle() : 'pulando';
    if (state.celebStyle === 'arara') { // explosão de chamas + voo da arara
      schedule(1.3, () => { noise(0.55, 0.22, 600); tone(180, 0.5, 'sawtooth', 0.10, 720); crowdShout(0.9); });
      schedule(2.6, () => { noise(0.8, 0.10, 1800); tone(880, 0.35, 'sine', 0.06, 1320); }); // asas/vento
      schedule(4.2, () => crowdShout(0.7));
    } else if (state.celebStyle === 'trono') { // trono surgindo + deboche
      schedule(1.6, () => { noise(0.7, 0.16, 300); tone(90, 0.6, 'sine', 0.18, 45); }); // estrondo do trono
      schedule(2.4, () => { tone(1046, 0.18, 'sine', 0.07); tone(1318, 0.22, 'sine', 0.07, null, 0.14); }); // brilho dourado
      schedule(4.6, () => crowdShout(0.9)); // apontando/debochando
    } else if (state.celebStyle === 'selfie') { // tira as luvas e tira selfie
      schedule(1.4, () => sfx.whiff()); // luva voando
      const click = () => { noise(0.045, 0.14, 3200); noise(0.04, 0.10, 2600, 0.07); }; // clique de foto
      schedule(3.0, click); // joinha pra câmera
      schedule(3.5, click); // paz e amor
      schedule(4.7, () => { click(); crowdShout(0.8); }); // celular pro alto
    }
    spawnConfetti(170);
    crowdExcite(1);
    for (const t of [0.9, 2.2, 3.6, 4.9, 6.4, 8.0]) schedule(t, () => { crowdExcite(0.8); crowdShout(1); });
  } else if (winner) {
    winner.celebrateUntil = state.time + 1.6; // pulinho do round
    // Quem perde o round CAI no chão do ringue (nocaute ou decisão),
    // fica caído durante a pausa e levanta pro próximo round.
    const loserF = winner === state.player ? state.npc : state.player;
    loserF.roundDown = true;
    spawnConfetti(36);
  }
  const score = 'TAHW ' + state.player.wins + ' x ' + state.npc.wins + ' CHAT';
  // Time do round: quem presenteou o lado vencedor NESTE round entra com
  // foto/nome no cartão da pausa que já existe (sem travar o ritmo).
  // Sem presenteador, o título fica só com o lutador.
  const roundTeam = winner ? topRoundHelpers(state.roundWinner) : [];
  if (state.matchOver) {
    const champ = state.player.wins > state.npc.wins ? '🏆 TAHW CAMPEÃO DA LUTA!'
      : state.npc.wins > state.player.wins ? '💥 CHAT CAMPEÃO DA LUTA!' : '🤝 LUTA EMPATADA!';
    $('ko-title').textContent = champ;
    $('ko-sub').textContent = 'Fim da partida (melhor de ' + MAX_ROUNDS + ') • Placar final: ' + score;
    $('ko-next').textContent = ''; // sem indicação de AUTO no cartão: só o botão
  } else {
    $('ko-title').textContent = !winner ? '🤝 ROUND EMPATADO!'
      : winner === state.player
        ? (roundTeam.length ? '🏆 TAHW e seu time VENCEU ESSE ROUND!' : '🏆 TAHW VENCEU O ROUND!')
        : (roundTeam.length ? '💥 CHAT e seu time VENCEU ESSE ROUND!' : '💥 CHAT VENCEU O ROUND!');
    $('ko-sub').textContent = (reason === 'nocaute' ? 'Nocaute' : 'Fim do tempo — mais vida vence') +
      ' no round ' + state.round + '/' + MAX_ROUNDS + ' • Placar: ' + score;
    $('ko-next').textContent = 'Próximo round já já...';
  }
  $('next-match-btn').classList.toggle('hidden', !state.matchOver); // botão só no fim da partida
  renderRoundTeam(roundTeam); // foto/nome do time vencedor do round
  renderHelpersRanking(); // ranking de quem mais ajudou/atrapalhou (só no fim da partida)
  // Cartão só depois da animação inteira dos personagens: na luta final a
  // derrota leva ~5,5s (cansado -> joelhos -> caído -> sentado/deitado) e a
  // comemoração toca junto; o cartão (campeão + ranking) entra aos 6s, com
  // a tela só dos personagens até lá. Entre rounds continua 1,6s.
  // Amarrado ao relógio do jogo (state.time): pausar congela a espera junto.
  $('ko-screen').classList.add('hidden'); endCardShown = false;
  // arara/trono/selfie: sequência inteira antes do cartão, espera um tiquinho mais
  const celebWait = state.celebStyle === 'arara' || state.celebStyle === 'trono' || state.celebStyle === 'selfie' ? 6.4 : 6;
  state.endCardAt = state.time + (state.matchOver ? celebWait : 1.6);
  // AUTO: depois da animação + ~4s de cartão/ranking, a próxima luta
  // começa sozinha (a noite toda). Manual continua esperando o botão.
  state.autoRestartAt = state.matchOver && state.auto ? state.endCardAt + 4 : Infinity;
}
function startRound(newMatch) {
  for (const f of [state.player, state.npc]) { f.hp = 100; f.ko = false; f.hurtT = 0; f.punchT = 0; f.specialT = 0; f.cool = 0; f.block = false; f.blockUntil = 0; f.duck = false; f.duckUntil = 0; f.duckAnim = 0; f.celebrateUntil = 0; f.tired = false; f.roundDown = false; }
  state.lastPlayerPunch = ''; state.playerPunchRepeat = 0; // leitura do soco repetido zera a cada round
  state.roundWinner = null; state.celebStyle = 'pulando';
  state.roundHelpers = { tahw: {}, chat: {} }; // time do round zera: presente guardado conta no round em que ativar
  const roundTeamBox = $('round-team');
  if (roundTeamBox) { roundTeamBox.innerHTML = ''; roundTeamBox.classList.add('hidden'); }
  state.confetti = [];
  // largada frente a frente, um pouco fora do alcance: precisam avançar
  const startDist = clamp(rangeFor('strong') * 1.35, minGap() * 1.15, 0.52);
  state.player.x = 0.5 - startDist / 2; state.npc.x = 0.5 + startDist / 2;
  state.player.special = Math.min(state.player.special, 60);
  state.npc.special = Math.min(state.npc.special, 60);
  // Ações de presente que não dispararam no round/luta anterior (combo,
  // soco telegrafado, raio) NÃO somem: reagendam aqui, um por vez, com
  // a telegrafia de volta no soco. A fila de eventos novos espera elas.
  const carriedGiftActions = state.script.filter(a => a.carryGift).map(a => a.carryGift)
    .concat(state.deferredGiftActions);
  state.deferredGiftActions = [];
  state.script = []; state.phase = 'fight'; state.aiNext = state.time + 1.2;
  state.npcWindupUntil = 0; // telegrafia nova só das ações guardadas abaixo
  carriedGiftActions.forEach((action, i) => {
    const delay = 0.7 + i * 0.8;
    if (action.type === 'punch')
      state.npcWindupUntil = Math.max(state.npcWindupUntil, state.time + delay);
    scheduleGift(delay, action);
  });
  state.giftQueueHoldUntil = carriedGiftActions.length
    ? state.time + 0.7 + carriedGiftActions.length * 0.8 : 0;
  state.autoNext = state.time + 0.8; state.autoBlockUntil = 0; state.autoDuckUntil = 0;
  state.autoRetreatUntil = 0; state.autoRestartAt = Infinity; // AUTO segue ligado entre rounds/partidas
  state.autoDefendFor = -1; state.autoGuardFor = -1;
  state.defendFxUntil = 0;
  state.npcFurioso = false; state.npcFuriosoAt = -9; state.npcFace = null; state.npcFans = []; // fotinhas limpam a cada round
  state.npcLightningAt = -9; state.npcLightningUntil = 0;
  state.playerLightningAt = -9; state.playerLightningUntil = 0;
  state.playerSuper = false; state.playerSuperAt = -9; // acabou o round, super desliga e volta ao normal
  state.playerFace = null; state.playerFans = [];
  for (const liker of Object.values(state.likers)) liker.roundMilestones = 0; // teto de marcos 100x por round
  state.roundEndsAt = state.time + ROUND_TIME; state.endReason = ''; state.endCardAt = Infinity;
  // Arena é da PARTIDA: a mesma nos 5 rounds, só sorteia outra (sem
  // repetir a anterior) quando a luta nova começa.
  if (newMatch) pickNextArena();
  state.crowdWaveEnv = 0; state.crowdWaveUntil = 0; state.nextCrowdWaveAt = state.time + 6 + Math.random() * 7;
  $('ko-screen').classList.add('hidden'); endCardShown = false;
  $('next-match-btn').classList.add('hidden');
  sfx.bell(); updateSpecialBtn();
}
// Partida nova (primeira ou próxima): placar zera e a arena troca aqui —
// entre rounds ela fica a mesma até os 5 rounds acabarem.
function releaseFanCard(liker) { // devolve a memória do cartão pré-renderizado
  if (liker && liker._fanCard) { liker._fanCard.width = 0; liker._fanCard.height = 0; }
  if (liker) { liker._fanCard = null; liker._fanCardTotal = null; liker._fanCardImgReady = false; }
}
function beginMatch(resetLikers) {
  state.round = 1; state.player.wins = 0; state.npc.wins = 0;
  state.matchOver = false; state.helpers = { tahw: {}, chat: {} };
  if (resetLikers) {
    for (const liker of Object.values(state.likers)) releaseFanCard(liker);
    state.likers = {}; state.likeCelebration = null; state.likeCelebrationQueue = []; resetLikeFans();
  }
  // ranking/banner da partida anterior não seguram fotinha na memória
  const ranking = $('helpers-ranking');
  if (ranking) { ranking.innerHTML = ''; ranking.classList.add('hidden'); }
  $('banner').innerHTML = '';
  // Raio guardado porque o alvo estava super/furioso entra na frente da
  // fila da luta nova (banner + ranking + efeito contam aqui). Se o alvo
  // estiver super/furioso de novo quando processar, guarda pra seguinte.
  if (state.nextMatchGiftQueue.length) {
    state.giftQueue = state.nextMatchGiftQueue.concat(state.giftQueue);
    state.nextMatchGiftQueue = [];
  }
  startRound(true); startMusic(); // música segue em loop (no AUTO, sem reiniciar)
}
// Próxima luta SÓ quando o Tahw apertar (botão, X do controle ou Enter/espaço).
function startNextMatch() {
  if (state.phase !== 'ko' || !state.matchOver || state.paused) return;
  if ($('ko-screen').classList.contains('hidden')) return; // só depois da tela de campeão + ranking
  audio();
  beginMatch(true);
}
$('next-match-btn').onclick = startNextMatch;
let specialBtnFull = null;
function updateSpecialBtn() {
  const full = state.player.special >= 100;
  if (full === specialBtnFull) return; // nada de mexer no DOM a cada frame
  specialBtnFull = full;
  const c = $('btn-c');
  c.textContent = full ? 'ESPECIAL' : 'C';
  c.classList.toggle('special', full);
}

// ------------------------------------------------------------- IA do Chat
function aiTick(dt) {
  const n = state.npc, p = state.player;
  if (n.ko || p.ko) return;
  if (chatLightningActive()) { n.block = false; n.blockUntil = 0; n.duck = false; n.duckUntil = 0; return; } // eletrocutado: parado, sem lutar
  if (n.specialT > 0) { n.block = false; n.blockUntil = 0; return; } // sequência do especial rodando
  if (state.npcFurioso && state.time - state.npcFuriosoAt < 0.9) { n.block = false; n.blockUntil = 0; return; } // transformando: aura explodindo
  if (n.duck) { n.block = false; n.blockUntil = 0; return; } // agachado esquivando: parado
  // guarda levantada contra o soco do Tahw (playerPunch decidiu): segura
  // a defesa um instante em vez de andar/socar por cima dela
  n.block = state.time < n.blockUntil;
  if (n.block) return;
  // de vez em quando agacha sozinho quando tá perto (esquiva aleatória)
  if (dist() <= rangeFor('strong') && Math.random() < dt * 0.18 * difficulty()) {
    n.duck = true; n.duckUntil = state.time + 0.4 + Math.random() * 0.25; n.block = false; return;
  }
  // velocidade na mesma unidade dos sprites (u/s): igual em pé ou deitado;
  // atrás no placar/vida ele pressiona mais, na frente alivia (difficulty)
  const speed = toFrac(7.2 * Math.sqrt(difficulty()) * (state.npcFurioso ? 1.25 : 1));
  const winding = state.time < state.npcWindupUntil;
  // avança até a distância de golpe e para nela, sem colar no Tahw
  // (a colisão corporal em resolveSpacing garante o resto)
  if (winding) { if (dist() > rangeFor('strong') * 0.92) n.x -= speed * 2.4 * dt; }
  else if (dist() > rangeFor('fast') * 0.98) n.x -= speed * dt;
  else if (Math.random() < dt * 0.18) n.x += speed * dt * 2; // recua às vezes
  const b = ringBounds();
  n.x = clamp(n.x, b.lo, b.hi);
  if (state.time >= state.aiNext && dist() <= rangeFor('strong')) {
    // ritmo parelho com o Tahw: ~1,04s entre socos no neutro, mais rápido
    // atrás (difficulty) e furioso; mais lento quando está ganhando
    const interval = 1.04 / Math.sqrt(difficulty()) * (state.npcFurioso ? 0.8 : 1);
    state.aiNext = state.time + interval * (0.72 + Math.random() * 0.56);
    npcPunch(Math.random() < 0.35 ? 'strong' : 'fast');
  }
  // especial do Chat dispara sozinho
  if (n.special >= 100) {
    if (state.time >= (n.nextSpecial || 0)) {
      n.nextSpecial = state.time + 1.4;
      n.special = 0;
      state.npcWindupUntil = Math.max(state.npcWindupUntil, state.time + 0.8);
      schedule(0.8, () => npcPunch('special')); // telegrafado: dá pra defender
    }
  }
}

// ------------------------------------------------------------- modo AUTO
// IA controla o Tahw pra deixar lutando a noite toda: aproxima, soca
// (rápido/forte), defende ou agacha do soco telegrafado de presente/
// especial, recua às vezes e dispara o especial quando a barrinha enche.
// Sem botão visível: liga/desliga com 3 toques rápidos na tela, tecla A
// ou Select do controle (toast confirma). Presentes e curtidas continuam
// entrando normal; pause continua valendo (o relógio congela, então nada
// anda pausado). Desligar volta ao manual na hora, sem prender defesa.
// Nenhum texto/ícone de AUTO fica na tela durante a luta ou nos cartões:
// o único aviso é o toast na hora de ativar/desativar.
function setAuto(v) {
  state.auto = !!v;
  if (!state.auto) {
    state.autoBlockUntil = 0; state.autoDuckUntil = 0; state.autoRetreatUntil = 0;
    state.autoRestartAt = Infinity;
  } else if (state.phase === 'ko' && state.matchOver) {
    // ligou já na tela final: mostra o cartão/ranking um pouco e recomeça
    state.autoRestartAt = Math.max(state.endCardAt + 4, state.time + 3);
  }
  showToast(state.auto ? '🤖 AUTO ligado — Tahw lutando sozinho!' : '🎮 AUTO desligado — controle manual');
}
function autoTick(dt) {
  const p = state.player, n = state.npc;
  p.duck = state.time < state.autoDuckUntil && !p.ko && p.specialT <= 0 && !playerTransforming() && !tahwLightningActive();
  p.block = state.time < state.autoBlockUntil && !p.duck && p.specialT <= 0 && !playerTransforming() && !tahwLightningActive();
  if (p.ko || n.ko || p.specialT > 0 || playerTransforming() || tahwLightningActive()) return; // eletrocutado: AUTO também para
  if (n.hp <= 0 && chatLightningActive()) return; // raio zerou: espera ele cair
  if (p.hp <= 0 && tahwLightningActive()) return;
  // Soco telegrafado vindo (presente/especial do Chat): decide UMA vez
  // por soco — defende/agacha na maioria (85%), mas às vezes come o golpe,
  // pra presente continuar virando o jogo mesmo no AUTO.
  const winding = state.time < state.npcWindupUntil && dist() <= rangeFor('strong') * 1.25;
  if (winding && state.autoDefendFor !== state.npcWindupUntil) {
    state.autoDefendFor = state.npcWindupUntil;
    if (Math.random() < 0.85) {
      if (Math.random() < 0.35) state.autoDuckUntil = state.npcWindupUntil + 0.25;
      else state.autoBlockUntil = state.npcWindupUntil + 0.25;
      p.duck = state.time < state.autoDuckUntil;
      p.block = !p.duck && state.time < state.autoBlockUntil;
    }
  }
  // Antecipa o soco normal do Chat de vez em quando: quando o próximo
  // ataque dele está pra sair e tá perto, levanta a guarda/agacha um
  // instante (decisão única por ataque; nem sempre acerta o tempo).
  if (!winding && !p.duck && !p.block && dist() <= rangeFor('strong') &&
      state.time >= state.aiNext - 0.22 && state.time <= state.aiNext + 0.05 &&
      state.autoGuardFor !== state.aiNext) {
    state.autoGuardFor = state.aiNext;
    if (Math.random() < 0.35) {
      if (Math.random() < 0.35) state.autoDuckUntil = state.aiNext + 0.25;
      else state.autoBlockUntil = state.aiNext + 0.25;
      p.duck = state.time < state.autoDuckUntil;
      p.block = !p.duck && state.time < state.autoBlockUntil;
    }
  }
  if (p.duck || p.block) return; // defendendo/agachado: parado, igual manual
  // especial cheio: dispara quando tá perto o bastante (ele avança no soco)
  if (p.special >= 100 && p.cool <= 0 && dist() <= rangeFor('special') * 1.5) {
    playerPunch('special');
    state.autoNext = state.time + 1;
    return;
  }
  // movimento: mesma velocidade do manual (Mãos coração/super incluídos)
  const move = toFrac(Math.max(state.time < state.playerFastUntil ? 22.7 : 15, state.playerSuper ? 18.8 : 0)) * dt;
  if (state.time < state.autoRetreatUntil) p.x -= move; // recua um tiquinho depois de socar
  else if (dist() > rangeFor('fast') * 0.98) p.x += move; // aproxima até a distância de golpe
  else if (dist() <= minGap() * 1.03 && Math.random() < dt * 0.2) {
    state.autoRetreatUntil = state.time + 0.3; // colado demais: abre espaço às vezes
  }
  // Soca em ritmo parelho com o Chat novo (sem metralhar): mistura
  // rápido/forte pra não ser lido na defesa dele; Chat agachado
  // esquivando = espera levantar em vez de gastar o soco.
  if (state.time >= state.autoNext && dist() <= rangeFor('strong') && !n.duck && p.cool <= 0) {
    const fast = state.time < state.playerFastUntil;
    state.autoNext = state.time + (fast || state.playerSuper ? 0.40 : 0.52) * (0.78 + Math.random() * 0.55);
    playerPunch(Math.random() < 0.45 ? 'strong' : 'fast');
    if (Math.random() < 0.18) state.autoRetreatUntil = state.time + 0.28;
  }
}

// ------------------------------------------------------------- presentes / curtidas
function activateFurioso() {
  if (state.npcFurioso) return; // não empilha
  state.npcFurioso = true; state.npcFuriosoAt = state.time; // transformação com aura azul
  showToast('🔥 CHAT FURIOSO até o fim do round!');
  crowdExcite(0.5); crowdShout(0.8);
}
function activateSuper() {
  if (state.playerSuper) return; // não empilha nem re-transforma
  state.playerSuper = true; state.playerSuperAt = state.time; // transformação com aura vermelha
  showToast('🔥 MODO SUPER até o fim do round!');
  crowdExcite(0.5); crowdShout(0.8);
}
const LIGHTNING_DAMAGE = 30; // 3 barrinhas da barra de vida (10 segmentos de 10)
// Animações eletrocutado (folhas dele, chat-lightning1..8 e
// tahw-lightning1..8): guarda -> dor -> raio atrás -> explosão -> voando
// eletrocutado -> agachando com faísca -> de joelhos -> volta à guarda.
// ~1,6s parado, sem lutar (o Tahw nem no AUTO). A folha do Tahw veio com
// os frames em outra ordem visual e foi recortada já na ordem lógica.
const CHAT_LIGHTNING_TIMELINE = [0.12, 0.16, 0.18, 0.22, 0.24, 0.22, 0.28, 0.18];
const CHAT_LIGHTNING_DUR = CHAT_LIGHTNING_TIMELINE.reduce((a, b) => a + b, 0);
const TAHW_LIGHTNING_TIMELINE = CHAT_LIGHTNING_TIMELINE; // mesma sequência/ritmo do azul
const TAHW_LIGHTNING_DUR = CHAT_LIGHTNING_DUR;
const chatLightningActive = () => state.phase === 'fight' && state.time < state.npcLightningUntil;
const tahwLightningActive = () => state.phase === 'fight' && state.time < state.playerLightningUntil;
function lightningFrame(at, timeline) { // frame 1..8 pelo tempo desde o raio
  let t = state.time - at;
  for (let i = 0; i < timeline.length; i++) {
    if (t < timeline[i]) return i + 1;
    t -= timeline[i];
  }
  return 8;
}
function chatLightningFrame() { return lightningFrame(state.npcLightningAt, CHAT_LIGHTNING_TIMELINE); }
function tahwLightningFrame() { return lightningFrame(state.playerLightningAt, TAHW_LIGHTNING_TIMELINE); }
// Alvo do raio por presente e se ele está no modo que bloqueia o raio:
// DJ Cactus mira o Chat (furioso bloqueia), Curtida Incrível mira o
// Tahw (super bloqueia).
const lightningTargetFor = (key) => key === 'dj_cactus' ? 'chat' : key === 'amazing_like' ? 'tahw' : null;
const lightningBlocked = (target) => target === 'tahw' ? state.playerSuper : state.npcFurioso;
// Raio em alvo super/furioso NÃO causa dano nem se perde: o presente
// inteiro fica guardado pra próxima luta (beginMatch põe na frente da
// fila; banner, ranking e time contam onde ele cair). Se na luta nova o
// alvo estiver super/furioso de novo, guarda pra seguinte.
function holdLightningForNextMatch(ev, target, count) {
  const held = ev && ev.giftKey ? { ...ev, repeatCount: clamp(count || 1, 1, 10) } // combo vai junto
    : { giftKey: target === 'tahw' ? 'amazing_like' : 'dj_cactus', giftName: target === 'tahw' ? 'Curtida Incrível' : 'DJ Cactus', from: 'Visitante', avatar: null, diamonds: 10, repeatCount: 1 };
  if (state.nextMatchGiftQueue.length < 40) state.nextMatchGiftQueue.push(held); // teto anti-spam, igual à fila
  showToast(target === 'tahw'
    ? '⚡ Raio guardado pra próxima luta — você está no MODO SUPER!'
    : '⚡ Raio guardado pra próxima luta — Chat está FURIOSO!');
}
// Raio de presente: desce direto em quem foi atingido, -3 barrinhas,
// sem defesa/agachamento/escudo (é raio, não soco) — mas só se o alvo
// NÃO estiver super/furioso. Toca a animação eletrocutado dos dois
// lados e o atingido não luta durante ela; se o raio zerar a vida, a
// queda/nocaute só vem depois que a animação termina. O presente conta
// no ranking/time AQUI, onde o raio cai (não no banner): guardado pra
// próxima luta, conta lá.
function lightningStrike(target, ev) {
  const victim = target === 'tahw' ? state.player : state.npc;
  const winner = target === 'tahw' ? state.npc : state.player;
  if (state.phase !== 'fight' || victim.ko) { // acabou no caminho: guarda pra próxima luta, sem perder
    if (ev) holdLightningForNextMatch(ev, target);
    return;
  }
  if (lightningBlocked(target)) { holdLightningForNextMatch(ev, target); return; } // super/furioso: sem dano, usado na outra luta
  if (victim.hp <= 0) { holdLightningForNextMatch(ev, target); return; } // já zerou e espera a animação cair: não desperdiça
  state.lightningFx.push({ target, at: state.time, until: state.time + 0.55, seed: Math.random() * 100 });
  if (state.lightningFx.length > 6) state.lightningFx.splice(0, state.lightningFx.length - 6);
  sfx.thunder(); crowdExcite(0.8); crowdOoh(1); crowdShout(0.9);
  victim.hp = Math.max(0, victim.hp - LIGHTNING_DAMAGE);
  victim.hurtT = 0.45;
  const giftEv = ev && ev.giftKey ? ev
    : { giftKey: target === 'tahw' ? 'amazing_like' : 'dj_cactus', from: 'Visitante', avatar: null, diamonds: 10 };
  recordHelper(giftSide(giftEv.giftKey), giftEv, 1); // conta onde caiu: ranking + time do round
  victim.block = false; victim.blockUntil = 0; victim.duck = false; victim.duckUntil = 0;
  victim.punchT = 0; // eletrocutado não soca nem prepara soco
  if (target === 'chat') {
    state.npcLightningAt = state.time;
    state.npcLightningUntil = state.time + CHAT_LIGHTNING_DUR;
    state.npcWindupUntil = 0;
  } else {
    state.playerLightningAt = state.time;
    state.playerLightningUntil = state.time + TAHW_LIGHTNING_DUR;
    state.autoBlockUntil = 0; state.autoDuckUntil = 0; // AUTO não defende/agacha eletrocutado
  }
  const lightningUntil = target === 'chat' ? state.npcLightningUntil : state.playerLightningUntil;
  // o relógio do round não corta a animação no meio
  if (state.roundEndsAt < lightningUntil + 0.1) state.roundEndsAt = lightningUntil + 0.1;
  if (victim.hp <= 0) { // zerou: cai normal DEPOIS da animação
    const until = lightningUntil;
    schedule(target === 'chat' ? CHAT_LIGHTNING_DUR : TAHW_LIGHTNING_DUR, () => {
      const stillUntil = target === 'chat' ? state.npcLightningUntil : state.playerLightningUntil;
      if (state.phase === 'fight' && victim.hp <= 0 && stillUntil === until)
        knockOut(winner, victim);
    });
  }
}
function applyGift(key, diamonds, ev) {
  const p = state.player, n = state.npc;
  switch (key) {
    // 💚 ajudam o Tahw
    case 'candy_cane': // escudo 7s: dano que ele tomar cai quase todo
      state.playerShieldUntil = state.time + 7; sfx.heal(); break;
    case 'love_you': p.hp = Math.min(100, p.hp + 8); sfx.heal(); break;
    case 'heart_hands': state.playerFastUntil = state.time + 8; break; // anda e soca rápido
    case 'heart': p.hp = Math.min(100, p.hp + 22); sfx.heal(); activateSuper(); break; // Coração (10): cura grande + MODO SUPER
    case 'dj_cactus': scheduleGift(0.65, { type: 'lightning', target: 'chat', ev: ev ? { ...ev, repeatCount: 1 } : null }); break; // raio no Chat: -3 barrinhas (furioso: guardado pra próxima luta)
    // 😈 ajudam o Chat
    case 'rose': giftPunch(0.8, 'strong'); break;
    case 'gg': [0.8, 1.3, 1.8].forEach(t => giftPunch(t, 'fast')); break;
    case 'mini_dino': activateFurioso(); n.special = Math.min(100, n.special + 50); break;
    case 'amazing_like': scheduleGift(0.65, { type: 'lightning', target: 'tahw', ev: ev ? { ...ev, repeatCount: 1 } : null }); break; // raio no Tahw: -3 barrinhas (super: guardado pra próxima luta)
    case 'donut': n.hp = Math.min(100, n.hp + 22); sfx.heal(); break;
    default: { // fora dos 10: simples, pelo valor, sem anunciar na legenda
      const coins = diamonds || 1;
      if (coins >= 30) { n.hp = Math.min(100, n.hp + 22); sfx.heal(); }
      else if (coins >= 5) activateFurioso();
      else giftPunch(0.8, 'strong'); // até 4 moedas: soco forte defendível
    }
  }
}
function giftSide(key) { return GIFTS[key] ? GIFTS[key].side : 'chat'; }
// Ranking da partida + time do round: conta presentes e moedas por
// pessoa, por lado ajudado. O presente conta onde ele ATIVA (presente
// guardado no fim entra no time/ranking do round/luta seguinte).
const HELPERS_MAX = 120; // teto de presenteadores guardados por lado/partida
function addHelper(book, ev, count) {
  const from = ev.from || 'Visitante';
  if (!book[from]) {
    const names = Object.keys(book);
    if (names.length >= HELPERS_MAX) { // sai quem menos ajudou (ranking é top 5)
      let worst = names[0];
      for (const name of names) if (book[name].coins < book[worst].coins) worst = name;
      delete book[worst];
    }
    book[from] = { from, avatar: ev.avatar || null, gifts: 0, coins: 0 };
  }
  if (ev.avatar) book[from].avatar = ev.avatar;
  book[from].gifts += count;
  book[from].coins += (ev.diamonds || (GIFTS[ev.giftKey] ? GIFTS[ev.giftKey].coins : 1)) * count;
}
function recordHelper(side, ev, count) {
  addHelper(state.helpers[side], ev, count); // partida inteira (ranking final)
  addHelper(state.roundHelpers[side], ev, count); // só este round (time vencedor)
}
function topHelpers(side) {
  return Object.values(state.helpers[side])
    .sort((a, b) => b.coins - a.coins || b.gifts - a.gifts).slice(0, 5);
}
function topRoundHelpers(side) {
  if (!side) return [];
  return Object.values(state.roundHelpers[side])
    .sort((a, b) => b.coins - a.coins || b.gifts - a.gifts);
}
function helperAvatarHtml(h) {
  return h.avatar
    ? '<img class="helper-avatar" src="' + h.avatar.replace(/"/g, '') + '" alt="">'
    : '<span class="helper-avatar">' + escapeHtml((h.from || '?').trim().charAt(0).toUpperCase() || '?') + '</span>';
}
const ROUND_TEAM_MAX = 8; // foto/nome no cartão sem estourar a tela; resto vira "+N"
// Time vencedor do round no cartão da pausa que já existe (1,6s entre
// rounds; no fim da partida, junto do campeão/ranking): foto + nome de
// quem presenteou o lado vencedor neste round. Sem presenteador ou em
// empate, nada aqui — o título fica só com o lutador.
function renderRoundTeam(team) {
  const box = $('round-team');
  if (!box) return;
  if (!state.roundWinner || !team.length) { box.innerHTML = ''; box.classList.add('hidden'); return; }
  const side = state.roundWinner;
  const shown = team.slice(0, ROUND_TEAM_MAX);
  const extra = team.length - shown.length;
  const heading = state.matchOver
    ? (side === 'tahw' ? '🏆 TAHW e seu time VENCEU ESSE ROUND!' : '💥 CHAT e seu time VENCEU ESSE ROUND!')
    : 'Time que ajudou nesse round:';
  box.innerHTML = '<h2>' + heading + '</h2><div class="round-team-list">' +
    shown.map(h => '<span class="round-team-member">' + helperAvatarHtml(h) +
      '<span class="round-team-name">' + escapeHtml(h.from) + '</span></span>').join('') +
    (extra > 0 ? '<span class="round-team-member round-team-extra">+' + extra + '</span>' : '') +
    '</div>';
  box.className = side; // cor do lado vencedor (verde Tahw / laranja Chat)
}
// Lista de quem mais ajudou, na tela final de campeão (foto + nome).
// Se ninguém mandou presente, não mostra nada.
function topLikers() {
  return Object.values(state.likers)
    .sort((a, b) => b.total - a.total || b.lastLikeAt - a.lastLikeAt).slice(0, 5);
}
function renderHelpersRanking() {
  const box = $('helpers-ranking');
  if (!box) return;
  const tahw = topHelpers('tahw'), chat = topHelpers('chat'), likers = topLikers();
  if (!state.matchOver || (!tahw.length && !chat.length && !likers.length)) { box.innerHTML = ''; box.classList.add('hidden'); return; }
  const avatarHtml = helperAvatarHtml;
  const col = (title, list, cls) => '<div class="helpers-col ' + cls + '"><h3>' + title + '</h3>' +
    (list.length ? list.map((h, i) =>
      '<div class="helper-row"><span class="helper-pos">' + (i + 1) + 'º</span>' + avatarHtml(h) +
        '<span class="helper-name">' + escapeHtml(h.from) + '</span>' +
        '<span class="helper-coins">' + h.gifts + ' 🎁 · ' + h.coins + ' moedas</span></div>'
    ).join('') : '<p class="helper-empty">ninguém ajudou 😅</p>') + '</div>';
  // ❤️ Quem mais curtiu: top 5 da partida, foto + nome + total de curtidas
  const likesCol = likers.length
    ? '<div class="helpers-col likes"><h3>❤️ Quem mais curtiu</h3>' +
      likers.map((h, i) =>
        '<div class="helper-row"><span class="helper-pos">' + (i + 1) + 'º</span>' + avatarHtml(h) +
          '<span class="helper-name">' + escapeHtml(h.from) + '</span>' +
          '<span class="helper-coins">' + h.total + ' ❤️</span></div>').join('') + '</div>'
    : '';
  box.innerHTML = '<h2>🏅 Quem mais ajudou e atrapalhou</h2>' +
    ((tahw.length || chat.length)
      ? '<div class="helpers-cols">' +
        col('💚 Quem mais ajudou o Tahw', tahw, 'tahw') + col('😈 Quem mais atrapalhou (ajudou o Chat)', chat, 'chat') + '</div>'
      : '') + likesCol;
  box.classList.remove('hidden');
}
function enqueueGift(ev) {
  // Raio que chega com o alvo já super/furioso guarda pra próxima luta
  // na hora, mesmo com banner ocupado ou na tela de fim do round.
  const lightningTarget = lightningTargetFor(ev.giftKey);
  if (lightningTarget && lightningBlocked(lightningTarget)) {
    holdLightningForNextMatch(ev, lightningTarget, clamp(ev.repeatCount || 1, 1, 10));
    return;
  }
  if (state.giftQueue.length > 40) return; // anti-spam: fila com teto
  state.giftQueue.push(ev);
  // Chegou no fim (comemoração/cartão/menu): avisa que ficou guardado e
  // ativa no próximo round/luta, contando no ranking de onde ativar.
  if (state.phase === 'ko')
    showToast(state.matchOver ? '🎁 Presente guardado pra próxima luta!' : '🎁 Presente guardado pro próximo round!');
  else if (state.phase === 'menu') showToast('🎁 Presente guardado pra luta!');
}
function processGiftQueue() {
  // Só processa lutando: no fim do round/partida o presente espera na
  // fila (banner, ranking e efeito entram no próximo round/luta).
  if (state.phase !== 'fight' || state.bannerActive || state.paused ||
      state.time < state.giftQueueHoldUntil || !state.giftQueue.length) return;
  const ev = state.giftQueue.shift();
  const g = GIFTS[ev.giftKey] || { emoji: '🎁', label: 'Presente', desc: 'ajudou o Chat — defenda!' };
  const side = giftSide(ev.giftKey);
  const count = clamp(ev.repeatCount || 1, 1, 10); // combo conta, com teto
  // Raio com o alvo super/furioso: nem banner nem ranking agora — o
  // presente inteiro (combo junto) fica guardado pra próxima luta.
  const lightningTarget = lightningTargetFor(ev.giftKey);
  if (lightningTarget && lightningBlocked(lightningTarget)) {
    holdLightningForNextMatch(ev, lightningTarget, count);
    return;
  }
  state.bannerActive = true;
  // Raio conta no ranking/time onde ele CAI (lightningStrike), pra
  // presente guardado contar na próxima luta; os demais contam aqui.
  if (!lightningTarget) recordHelper(side, ev, count);
  const banner = $('banner');
  const avatar = ev.avatar
    ? '<img class="avatar" src="' + ev.avatar.replace(/"/g, '') + '" alt="">'
    : '<div class="avatar">' + escapeHtml((ev.from || '?').trim().charAt(0).toUpperCase() || '?') + '</div>';
  // imagem real do presente, grande, ao lado da foto/nome de quem mandou
  const giftPic = g.img
    ? '<img class="gift-img" src="' + g.img + '" alt="">'
    : '<div class="gift-emoji">' + g.emoji + '</div>';
  banner.innerHTML = avatar + giftPic + '<div>' + escapeHtml(ev.from || 'Visitante') + ' mandou ' +
    (g.img ? '' : g.emoji + ' ') + escapeHtml(ev.giftName || g.label) + (count > 1 ? ' x' + count : '') +
    '<br><small>' + (side === 'tahw' ? '💚 ajudou o Tahw: ' : '😈 ajudou o Chat: ') + g.desc + '</small></div>';
  banner.classList.remove('hidden');
  // foto de quem mandou NA CARA de quem foi ajudado por alguns segundos;
  // depois a fotinha fica atrás dele (torcida) até o fim do round.
  const face = { avatar: ev.avatar || null, from: ev.from || 'Visitante', until: state.time + 3 };
  const fans = side === 'tahw' ? state.playerFans : state.npcFans;
  if (side === 'tahw') state.playerFace = face; else state.npcFace = face;
  if (!fans.some(f => f.from === face.from)) {
    fans.push({ avatar: ev.avatar || null, from: face.from });
    if (fans.length > 8) fans.shift(); // teto: 8 mais recentes
  }
  for (let i = 0; i < count; i++) {
    const key = ev.giftKey, dia = ev.diamonds;
    if (i === 0) applyGift(key, dia, ev);
    else scheduleGift(i * 0.9, { type: 'apply', key, diamonds: dia, ev: { ...ev, repeatCount: 1 } });
  }
  state.bannerUntil = state.time + BANNER_SECONDS; // ~5s; a fila espera um por vez
}
function escapeHtml(s) { return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

const LIKE_FAN_MIN = 5; // só aparece na torcida com 5+ curtidas reais na partida (antes só conta); entrou, fica a partida inteira
const LIKE_MILESTONE_CAP = 3; // teto de marcos 100x por pessoa por round (anti-spam)
// Arquibancada da torcida de curtidas — posição fácil de ajustar quando
// ele montar arenas novas com lugar próprio pra torcida:
const LIKE_FANS_MAX = 10;          // público máximo na arquibancada
const LIKE_FANS_PER_ROW = 5;       // fila de 5: 2 fileiras de 5 pessoas
const LIKE_FANS_Y_RATIO = 0.42;    // centro das fileiras, em fração da altura até o chão (floorY)
const LIKE_FANS_MIN_Y = 150;       // topo da arquibancada nunca sobe pra cima do HUD
const LIKE_FANS_WIDTH_RATIO = 0.96; // largura que cada fileira pode ocupar da tela
const LIKE_FANS_SPACING_MAX = 118; // distância máxima entre uma pessoa e outra (px)
const LIKE_FANS_SWAY_PX = 1;       // balanço leve, paradinhos (sem pular)
const LIKE_FLUSH_MS = 120;         // agrupa a rajada de curtidas antes de contar/desenhar
// Cache da arquibancada: a lista ordenada só é refeita quando alguma
// curtida muda quem aparece/total; no frame normal é só colar os cartões
// pré-renderizados (foto+anel+nome+total) de cada pessoa.
let likeFansCache = [], likeFansDirty = true;
function resetLikeFans() {
  pendingLikes.clear();
  likeFansCache = []; likeFansDirty = true;
}
// Rajada de curtidas: os eventos do websocket só somam num mapa por
// pessoa; a contagem de verdade roda agrupada no frame (flushPendingLikes),
// no máximo a cada LIKE_FLUSH_MS — nada de som/toast/DOM/ordenação por evento.
const pendingLikes = new Map();
let pendingLikeFlushAt = 0;
// Reconciliação com o total REAL da sala: o TikTok agrupa/limita os
// eventos LIKE por pessoa (likeCount = lote, e muita curtida nem chega
// com nome), mas totalLikeCount é o total acumulado da live e não perde
// toque. Creditamos max(lote, salto do total da sala) — sem duplicar
// (o lote já está dentro do salto) e sem perder os toques que o TikTok
// não entregou por pessoa. Era isso: 50 toques reais viravam <10 aqui.
let lastRoomLikeTotal = null;
function queueLikes(ev) {
  let count = Math.max(0, Math.min(10000, Number((ev && ev.count) != null ? ev.count : ev) || 0));
  const roomTotal = Number(ev && ev.totalLikeCount);
  if (Number.isFinite(roomTotal) && roomTotal > 0) {
    const delta = (lastRoomLikeTotal == null || roomTotal < lastRoomLikeTotal)
      ? count : roomTotal - lastRoomLikeTotal;
    lastRoomLikeTotal = roomTotal;
    count = Math.max(count, Math.min(10000, delta));
  }
  if (!count) return;
  const from = ev && typeof ev === 'object' ? String(ev.from || 'Visitante').slice(0, 40) : '';
  // Sem identidade (lote anônimo do TikTok): conta só na barrinha geral,
  // nunca cria um "Visitante" fantasma na plateia/ranking.
  const identified = !!(ev && (ev.uniqueId || (from && from !== 'Visitante')));
  let key = identified ? String(ev.uniqueId || from).toLowerCase() : '';
  // teto do lote: conta nova além disso entra só na barrinha geral
  if (key && !pendingLikes.has(key) && pendingLikes.size >= 300) key = '';
  const pending = pendingLikes.get(key);
  if (pending) {
    pending.count = Math.min(100000, pending.count + count);
    if (from) pending.from = from;
    if (ev.avatar) pending.avatar = ev.avatar;
  } else {
    pendingLikes.set(key, { from, avatar: (ev && ev.avatar) || null, uniqueId: (ev && ev.uniqueId) || null, count });
  }
}
function flushPendingLikes(now) {
  if (!pendingLikes.size || now < pendingLikeFlushAt) return;
  pendingLikeFlushAt = now + LIKE_FLUSH_MS;
  for (const ev of pendingLikes.values()) addLikes(ev);
  pendingLikes.clear();
}
function addLikes(ev) {
  const count = Math.max(0, Math.min(100000, Number((ev && ev.count) != null ? ev.count : ev) || 0));
  if (!count) return;
  // barrinha geral: marcos de 100 calculados de uma vez (anti-spam),
  // com um som/toast só mesmo se o lote cruzar vários marcos
  const likeSum = state.likes + count;
  const milestones = Math.floor(likeSum / 100);
  state.likes = likeSum % 100;
  if (milestones > 0) {
    state.likeTotal += milestones * 100;
    state.player.special = Math.min(100, state.player.special + 35 * milestones);
    state.npc.special = Math.min(100, state.npc.special + 35 * milestones);
    sfx.crowd(); updateSpecialBtn();
    showToast('❤️ 100 curtidas! Especial dos dois subiu!');
  }
  // Contador por pessoa durante a partida (nome/foto + total da conta).
  if (!ev || typeof ev !== 'object' || !ev.from) return; // conta também no menu, antes do LUTAR
  const from = ev.from;
  const key = String(ev.uniqueId || from).toLowerCase();
  let liker = state.likers[key];
  if (!liker) {
    // teto de contas guardadas: sai quem curtiu há mais tempo (anti-spam),
    // achado numa passada só, sem ordenar as 200 contas
    let total = 0, oldestKey = null, oldestAt = Infinity;
    for (const k in state.likers) {
      total++;
      if (state.likers[k].lastLikeAt < oldestAt) { oldestAt = state.likers[k].lastLikeAt; oldestKey = k; }
    }
    if (total >= 200 && oldestKey) { releaseFanCard(state.likers[oldestKey]); delete state.likers[oldestKey]; likeFansDirty = true; }
    liker = state.likers[key] = { from, avatar: ev.avatar || null, total: 0, lastLikeAt: state.time, roundMilestones: 0 };
  }
  if (ev.avatar) liker.avatar = ev.avatar;
  liker.from = from;
  const before = liker.total;
  liker.total += count;
  liker.lastLikeAt = state.time;
  if (liker.total >= LIKE_FAN_MIN) {
    likeFansDirty = true; // lista da arquibancada refeita uma vez no desenho
    if (before < LIKE_FAN_MIN && liker.avatar) avatarImg(liker.avatar); // foto começa a carregar fora do desenho
  }
  // A cada 100 curtidas da MESMA pessoa (100, 200, 300...): aparece
  // grandão na tela e o especial do Tahw sobe um pedaço grande (+35).
  // Teto por pessoa por round e fila curta: curtida é gratuita e
  // repetível, nada de travar o jogo nem empilhar comemoração.
  let crossed = Math.floor(liker.total / 100) - Math.floor(before / 100);
  let milestone = Math.floor(before / 100); // próximo marco é (milestone + 1) * 100
  let celebrated = 0;
  while (crossed > 0 && liker.roundMilestones < LIKE_MILESTONE_CAP) {
    crossed--; milestone++; liker.roundMilestones++; celebrated++;
    if (state.likeCelebrationQueue.length < 6) {
      // total exibido = marco cruzado (100, 200...), não o total final do lote
      state.likeCelebrationQueue.push({ from: liker.from, avatar: liker.avatar, total: milestone * 100 });
    }
  }
  if (celebrated) { // especial/som uma vez pelo lote inteiro
    state.player.special = Math.min(100, state.player.special + 35 * celebrated);
    updateSpecialBtn();
    crowdExcite(0.45); crowdShout(0.7);
  }
}
// Marco 100x: um grandão por vez na tela, fila anda sozinha.
function processLikeCelebrations() {
  if (state.paused) return;
  if (state.likeCelebration && state.time >= state.likeCelebration.until) state.likeCelebration = null;
  if (!state.likeCelebration && state.likeCelebrationQueue.length) {
    state.likeCelebration = { ...state.likeCelebrationQueue.shift(), until: state.time + 2.6 };
  }
}
let toastUntil = 0, toastText = '', endCardShown = false;
function showToast(t) { toastText = t; toastUntil = state.time + 2.4; }

// ------------------------------------------------------------- websocket / conta
let ws = null, wsReconnectTimer = null;
function connectWs() {
  clearTimeout(wsReconnectTimer); wsReconnectTimer = null;
  const proto = location.protocol === 'https:' ? 'wss://' : 'ws://';
  const socket = new WebSocket(proto + location.host);
  ws = socket;
  socket.onmessage = (m) => {
    let ev; try { ev = JSON.parse(m.data); } catch (e) { return; }
    if (ev.type === 'status') {
      $('status-text').textContent = ev.state === 'online' ? 'AO VIVO' : ev.message;
      $('status').classList.toggle('online', ev.state === 'online');
    } else if (ev.type === 'gift') enqueueGift(ev);
    else if (ev.type === 'like') queueLikes(ev); // agrupado: conta por pessoa sem travar por evento
  };
  socket.onclose = () => {
    socket.onmessage = null; socket.onclose = null; socket.onerror = null; // socket velho não segura nada
    if (ws === socket) ws = null;
    clearTimeout(wsReconnectTimer);
    wsReconnectTimer = setTimeout(connectWs, 3000);
  };
  socket.onerror = () => { try { socket.close(); } catch (e) { /* já caiu */ } };
}
connectWs();
function sendWs(obj) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(obj)); }
function useAccount(handle) {
  const clean = String(handle || '').trim().replace(/^@/, '').toLowerCase();
  if (!clean) return;
  sendWs({ type: 'setUsername', username: clean });
  $('account').value = ''; // campo limpa depois de usar
}
$('account-use').onclick = () => useAccount($('account').value);
$('account-main').onclick = () => useAccount('eutahw');
$('account-test').onclick = () => useAccount('cortes_ptx13');
$('sound-toggle').onclick = () => {
  state.sound = !state.sound;
  localStorage.setItem('boxe-sound', state.sound ? '1' : '0');
  $('sound-toggle').textContent = 'Som: ' + (state.sound ? 'sim' : 'não');
  if (state.sound) audio();
  updateCrowd(true); syncMusic(); // desligou: fade-out no frame; ligou lutando: volta com fade
};
$('sound-toggle').textContent = 'Som: ' + (state.sound ? 'sim' : 'não');
$('fullscreen').onclick = () => { if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); };
$('start-btn').onclick = () => { audio(); $('start-screen').classList.add('hidden'); beginMatch(false); }; // curtidas de antes do LUTAR contam pra plateia; música só começa aqui (interação); AUTO sem aviso aqui, só no ativar/desativar
// AUTO sem botão visível: 3 toques rápidos na tela ligam/desligam
// (fora dos botões arcade/pause, campos e painel de teste, pra não
// disparar socando). Tecla A e Select também valem.
let autoTapTimes = [];
document.addEventListener('pointerdown', (e) => {
  if (e.target && e.target.closest &&
      e.target.closest('button, input, textarea, select, a, #arcade, #test-panel, #hold-zone')) return;
  const now = performance.now();
  autoTapTimes = autoTapTimes.filter(t => now - t < 700); // janela do triplo toque
  autoTapTimes.push(now);
  if (autoTapTimes.length >= 3) {
    autoTapTimes = [];
    audio(); setAuto(!state.auto);
  }
});

// ------------------------------------------------------------- pause
function setPaused(v) {
  if (state.phase === 'menu') return;
  state.paused = v;
  $('paused-screen').classList.toggle('hidden', !v);
  $('pause-btn').textContent = v ? '▶' : '⏸';
  syncMusic(); // pausou: fade-out no frame; voltou: música retorna com fade
}
$('pause-btn').onclick = () => setPaused(!state.paused);
$('resume-btn').onclick = () => setPaused(false);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (music && !music.paused) music.pause(); // trocou de app: música para na hora (frame congela)
    if (state.phase === 'fight') setPaused(true);
  } else syncMusic(); // voltou pra tela: retoma se não estiver pausado/sem som
});

// ------------------------------------------------------------- controles toque/teclado
function bindHold(id, on, off) {
  const el = $(id);
  const start = (e) => { e.preventDefault(); audio(); on(); };
  const end = (e) => { e.preventDefault(); if (off) off(); };
  el.addEventListener('pointerdown', start);
  el.addEventListener('pointerup', end);
  el.addEventListener('pointerleave', end);
  el.addEventListener('pointercancel', end);
}
bindHold('btn-a', () => playerPunch('fast'));
bindHold('btn-b', () => playerPunch('strong'));
let cDownAt = 0, cBlockTimer = null;
bindHold('btn-c', () => {
  cDownAt = performance.now();
  // Segurar C defende sempre — inclusive com especial cheio, pra poder
  // se proteger do soco de presente. Toque rápido com barra cheia = especial.
  cBlockTimer = setTimeout(() => { input.block = true; }, 200);
  if (state.player.special < 100) input.block = true;
}, () => {
  clearTimeout(cBlockTimer); input.block = false;
  const cHeld = performance.now() - cDownAt; cDownAt = 0;
  if (state.player.special >= 100 && cHeld < 200) playerPunch('special');
});
let btnDuck = false;
bindHold('btn-duck', () => { btnDuck = true; }, () => { btnDuck = false; });
bindHold('btn-left', () => { input.left = true; }, () => { input.left = false; });
bindHold('btn-right', () => { input.right = true; }, () => { input.right = false; });

const keys = {};
window.addEventListener('keydown', (e) => {
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return; // digitando @/nome: tecla é texto, não comando
  if (e.repeat) return; keys[e.key.toLowerCase()] = true;
  if (e.key === 'ArrowLeft') input.left = true;
  if (e.key === 'ArrowRight') input.right = true;
  if (e.key === 'ArrowDown') { e.preventDefault(); input.duck = true; } // ↓ agacha pra desviar
  if (e.key.toLowerCase() === 'j') playerPunch('fast');
  if (e.key.toLowerCase() === 'k') playerPunch('strong');
  if (e.key.toLowerCase() === 'l') { cDownAt = performance.now(); cBlockTimer = setTimeout(() => { input.block = true; }, 200); if (state.player.special < 100) input.block = true; }
  if (e.key.toLowerCase() === 'p' || e.key === 'Escape') setPaused(!state.paused);
  if (e.key.toLowerCase() === 'a') setAuto(!state.auto); // tecla A: liga/desliga o AUTO
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); startNextMatch(); }
});
window.addEventListener('keyup', (e) => {
  keys[e.key.toLowerCase()] = false;
  if (e.key === 'ArrowLeft') input.left = false;
  if (e.key === 'ArrowRight') input.right = false;
  if (e.key === 'ArrowDown') input.duck = false;
  if (e.key.toLowerCase() === 'l') { clearTimeout(cBlockTimer); input.block = false; const cHeld = performance.now() - cDownAt; cDownAt = 0; if (state.player.special >= 100 && cHeld < 200) playerPunch('special'); }
});

// controle Bluetooth estilo PlayStation, sem guia na tela.
// Com controle conectado os botões arcade da tela somem sozinhos (ele
// joga no controle); desconectou, voltam. O 🎮 da lateral alterna na
// mão, e conectar/desconectar volta pro automático. Pause, som, tela
// cheia e PRÓXIMA LUTA nunca somem.
let gamepadConnected = false;
let arcadeOverride = null; // null = automático; true/false = escolha dele no 🎮
function arcadeVisible() { return arcadeOverride !== null ? arcadeOverride : !gamepadConnected; }
function updateArcadeVisibility() {
  const visible = arcadeVisible();
  $('app').classList.toggle('arcade-hidden', !visible);
  const toggle = $('arcade-toggle');
  toggle.classList.toggle('on', gamepadConnected);
  toggle.title = visible ? 'Esconder botões da tela' : 'Mostrar botões da tela';
  if (!visible) { // nada de dedo "preso" num botão que sumiu
    if (!keys['arrowleft']) input.left = false;
    if (!keys['arrowright']) input.right = false;
    btnDuck = false;
    clearTimeout(cBlockTimer); cDownAt = 0;
    if (!keys['l'] && !padPrev.triangle) input.block = false;
  }
}
function setGamepadConnected(connected) {
  if (connected === gamepadConnected) return;
  gamepadConnected = connected;
  arcadeOverride = null; // conectou/desconectou: volta pro automático
  if (!connected) { // solta o que o controle tava segurando
    input.duck = !!keys['arrowdown'];
    if (!keys['arrowleft']) input.left = false;
    if (!keys['arrowright']) input.right = false;
    if (!keys['l'] && cDownAt === 0) input.block = false;
    for (const k of Object.keys(padPrev)) delete padPrev[k];
  }
  updateArcadeVisibility();
  showToast(connected ? '🎮 Controle conectado — botões escondidos' : '🎮 Controle desconectado');
}
$('arcade-toggle').onclick = () => { arcadeOverride = !arcadeVisible(); updateArcadeVisibility(); };
window.addEventListener('gamepadconnected', () => setGamepadConnected(true));
window.addEventListener('gamepaddisconnected', () => {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  if (![...pads].some(p => p && p.connected !== false)) setGamepadConnected(false);
});
const padPrev = {};
function pollGamepad() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  let gp = null;
  for (let i = 0; i < pads.length; i++) if (pads[i] && pads[i].connected !== false) { gp = pads[i]; break; }
  setGamepadConnected(!!gp); // cobre controle já conectado ao abrir a página
  if (!gp) return;
  const pressed = (i) => !!(gp.buttons[i] && gp.buttons[i].pressed);
  const edge = (name, now, fn) => { if (now && !padPrev[name]) fn(); padPrev[name] = now; };
  edge('square', pressed(2), toggleTestPanel);            // quadrado rosa: painel teste
  // X azul SEGURADO agacha pra desviar do soco (soco rápido fica no A da
  // tela); no fim da partida, X apertado começa a próxima luta.
  edge('x', pressed(0), () => { if (state.phase === 'ko' && state.matchOver) startNextMatch(); });
  input.duck = pressed(0) || pressed(13) || (gp.axes[1] || 0) > 0.5 || keys['arrowdown']; // X / D-pad ↓ / analógico ↓
  edge('circle', pressed(1), () => playerPunch('strong')); // círculo vermelho: soco forte
  edge('shoulders', pressed(4) || pressed(5), () => playerPunch('fast')); // L1/R1: soco rápido (o A some da tela com controle)
  // triângulo: segurar defende sempre; toque rápido com barra cheia = especial
  if (pressed(3) && !padPrev.triangle) padPrev.triangleAt = performance.now();
  if (!pressed(3) && padPrev.triangle && state.player.special >= 100 &&
      performance.now() - (padPrev.triangleAt || 0) < 200) playerPunch('special');
  padPrev.triangle = pressed(3);
  if (pressed(3) && (state.player.special < 100 || performance.now() - (padPrev.triangleAt || 0) >= 200)) input.block = true;
  else if (!pressed(3) && !keys['l'] && cDownAt === 0) input.block = false;
  edge('start', pressed(9), () => setPaused(!state.paused)); // Start: pause
  edge('select', pressed(8), () => setAuto(!state.auto)); // Select: liga/desliga o AUTO
  const ax = gp.axes[0] || 0;
  input.left = input.left || pressed(14) || ax < -0.4;
  input.right = input.right || pressed(15) || ax > 0.4;
  if (!pressed(14) && ax >= -0.4 && !keys['arrowleft']) input.left = false;
  if (!pressed(15) && ax <= 0.4 && !keys['arrowright']) input.right = false;
}

// ------------------------------------------------------------- painel teste escondido
function toggleTestPanel() { $('test-panel').classList.toggle('hidden'); }
$('test-close').onclick = toggleTestPanel;
let holdTimer = null;
$('hold-zone').addEventListener('pointerdown', () => { holdTimer = setTimeout(toggleTestPanel, 700); });
$('hold-zone').addEventListener('pointerup', () => clearTimeout(holdTimer));
const testGrid = $('test-grid');
for (const [key, g] of Object.entries(GIFTS)) {
  const b = document.createElement('button');
  b.innerHTML = (g.img ? '<img class="test-gift-img" src="' + g.img + '" alt=""> ' : g.emoji + ' ') + g.label;
  b.onclick = () => sendWs({ type: 'demo', gift: key, from: $('test-name').value || 'Teste' });
  testGrid.appendChild(b);
}
$('test-like-small').onclick = () => sendWs({ type: 'demoLike', count: 5, from: $('test-name').value || 'Teste' }); // curtida de teste com nome: entra na torcida
$('test-likes').onclick = () => sendWs({ type: 'demoLike', count: 100, from: $('test-name').value || 'Teste' }); // 100x da mesma pessoa: marco grandão
$('test-special').onclick = () => { state.player.special = 100; updateSpecialBtn(); };

// ------------------------------------------------------------- desenho pixel art
function px(x, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }

// ------------------------------------------------------------- arenas
// Sete cenários que o Tahw mandou, otimizados (~720px; os quatro
// primeiros recortados ABAIXO do HUD desenhado nas imagens, sem duplicar
// TAHW/CHAT/VS/ROUND). A arena é sorteada a cada PARTIDA e fica a mesma
// nos 5 rounds; só troca na luta nova, diferente da anterior (sem repetir
// a mesma em sequência), com fade rápido na troca.
// O chão de cada imagem fica a ~75-80% da altura dela; alinhamos esse
// ponto com os pés dos lutadores (floorY), em cover, sem distorcer.
// Nas três novas, `fans` é a fração da altura da imagem onde fica a
// arquibancada desenhada: a torcida de curtidas senta ali (ver
// drawLikeFans). Sem `fans` (arenas antigas), a fileira fica na posição
// padrão das constantes LIKE_FANS_*. Se a imagem não carregar, cai pro
// fundo desenhado (drawCrowd + drawRing).
const ARENAS = [
  { id: 'azul', src: 'img/arena.jpg', floor: 0.77, effect: 'lights', bg: ['#0a1e5e', '#050a2e'] },
  { id: 'por-do-sol', src: 'img/arena-por-do-sol.jpg', floor: 0.75, effect: 'dust', bg: ['#3b1054', '#7a2a12'] },
  { id: 'noite', src: 'img/arena-noite.jpg', floor: 0.75, effect: 'fireflies', bg: ['#0b1038', '#05071f'] },
  { id: 'mata', src: 'img/arena-mata.jpg', floor: 0.75, effect: 'leaves', bg: ['#0d4d7a', '#123d1e'] },
  { id: 'galpao', src: 'img/arena-galpao.jpg', floor: 0.80, fans: 0.535, effect: 'sparks', bg: ['#2a0a2e', '#7a1a12'] },
  { id: 'templo', src: 'img/arena-templo.jpg', floor: 0.80, fans: 0.50, effect: 'temple', bg: ['#3b1054', '#7a2a12'] },
  { id: 'subaquatica', src: 'img/arena-subaquatica.jpg', floor: 0.80, fans: 0.54, effect: 'bubbles', bg: ['#062a5e', '#041a3d'] }
];
for (const a of ARENAS) {
  a.img = new Image(); a.ready = false;
  a.img.onload = () => { a.ready = true; };
  a.img.src = a.src;
}
const ARENA_FLOOR = 0.77; // fração da arena azul onde fica o meio do ringue
// Sorteia a arena da partida: aleatória, nunca a mesma da partida anterior.
function pickNextArena() {
  let next = state.arenaIndex;
  while (next === state.arenaIndex) next = Math.floor(Math.random() * ARENAS.length);
  state.prevArenaIndex = state.arenaIndex;
  state.arenaIndex = next;
  state.arenaFadeStart = state.time; // fade rápido na troca de cenário
}
function arenaLayout(arena, floorY) {
  if (!arena.ready || !arena.img.naturalWidth) return null;
  const scale = Math.max(W / arena.img.naturalWidth, H / arena.img.naturalHeight); // cover
  const dw = arena.img.naturalWidth * scale, dh = arena.img.naturalHeight * scale;
  return { dx: (W - dw) / 2, dy: floorY - arena.floor * dh, dw, dh };
}
// Luzinhas amarelas na arquibancada da arena azul (celulares da torcida):
// cada uma acende DEVAGAR, fica um tempo e apaga devagar, em ritmo
// aleatório próprio (fade senoidal suave) — torcida viva, sem piscar forte.
const crowdLights = (() => {
  let seed = 1234567;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const lights = [];
  for (let i = 0; i < 46; i++) {
    lights.push({
      x: 0.05 + rnd() * 0.90,          // fração da largura da imagem
      y: 0.30 + rnd() * 0.30,          // área da arquibancada, acima das cordas
      period: 3.5 + rnd() * 5,         // ciclo lento: 3,5s a 8,5s
      phase: rnd() * Math.PI * 2,
      size: 2.4 + rnd() * 2.6
    });
  }
  return lights;
})();
function drawCrowdLights(layout) {
  for (const l of crowdLights) {
    const wave = 0.5 + 0.5 * Math.sin(state.time * (Math.PI * 2 / l.period) + l.phase);
    const alpha = Math.pow(wave, 2.4); // acende devagar, segura, apaga devagar
    if (alpha < 0.03) continue;
    const x = layout.dx + l.x * layout.dw, y = layout.dy + l.y * layout.dh;
    if (x < -10 || x > W + 10 || y < 0 || y > H) continue;
    const r = l.size * Math.max(0.8, layout.dw / 720);
    ctx.fillStyle = 'rgba(255,160,40,' + (alpha * 0.28).toFixed(3) + ')'; // halo
    ctx.fillRect(x - r * 1.8, y - r * 1.8, r * 3.6, r * 3.6);
    ctx.fillStyle = 'rgba(255,213,79,' + (0.25 + alpha * 0.75).toFixed(3) + ')'; // pontinho
    ctx.fillRect(x - r / 2, y - r / 2, r, r);
  }
}
// Efeitos de ambiente por arena, atrás dos lutadores e leves. O relógio é
// state.time, então congelam no pause junto com o resto do jogo.
const ambientParticles = (() => {
  let seed = 987654321;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const list = [];
  for (let i = 0; i < 44; i++) list.push({
    x: rnd(), y: rnd(), speed: 0.5 + rnd(), phase: rnd() * Math.PI * 2,
    size: 1.4 + rnd() * 2.4, sway: 6 + rnd() * 16
  });
  return list;
})();
function drawAmbient(effect, floorY) {
  const t = state.time;
  if (effect === 'dust') { // pôr do sol: poeira leve passando devagarzinho
    for (const p of ambientParticles) {
      const x = (((p.x + t * 0.008 * p.speed) % 1.05) - 0.025) * W + Math.sin(t * 0.4 + p.phase) * p.sway;
      const y = floorY - (0.04 + p.y * 0.34) * H + Math.sin(t * 0.6 + p.phase * 2) * 5;
      const alpha = 0.10 + 0.16 * (0.5 + 0.5 * Math.sin(t * 0.9 + p.phase));
      ctx.fillStyle = 'rgba(255,214,150,' + alpha.toFixed(3) + ')';
      ctx.fillRect(x, y, p.size, p.size);
    }
  } else if (effect === 'fireflies') { // noite: vagalumes voando aleatório
    for (let pi = 0; pi < 34; pi++) { const p = ambientParticles[pi];
      const x = p.x * W + Math.sin(t * 0.35 * p.speed + p.phase) * 34 + Math.sin(t * 0.9 + p.phase * 3) * 10;
      const y = floorY - (0.10 + p.y * 0.42) * H + Math.cos(t * 0.45 * p.speed + p.phase * 2) * 22;
      const pulse = Math.pow(0.5 + 0.5 * Math.sin(t * (0.8 + p.speed * 0.5) + p.phase * 4), 3);
      if (pulse < 0.04) continue;
      const r = p.size * 0.9;
      ctx.fillStyle = 'rgba(190,255,120,' + (pulse * 0.25).toFixed(3) + ')'; // halo
      ctx.beginPath(); ctx.arc(x, y, r * 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(230,255,170,' + (0.25 + pulse * 0.75).toFixed(3) + ')'; // pontinho
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
  } else if (effect === 'leaves' || effect === 'temple') { // mata/templo: folhinhas caindo devagar
    for (let pi = 0, pn = effect === 'temple' ? 14 : 22; pi < pn; pi++) { const p = ambientParticles[pi];
      const fall = (p.y + t * 0.016 * p.speed) % 1;
      const x = p.x * W + Math.sin(t * 0.8 + p.phase) * p.sway;
      const y = 110 + fall * Math.max(60, floorY - 110);
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.7 * p.speed + p.phase);
      ctx.fillStyle = 'rgba(102,187,106,0.75)';
      ctx.fillRect(-p.size * 1.6, -p.size * 0.7, p.size * 3.2, p.size * 1.4);
      ctx.restore();
    }
    if (effect === 'temple') { // templo: poeira dourada leve junto das folhas
      for (let pi = 14; pi < 36; pi++) { const p = ambientParticles[pi];
        const x = (((p.x + t * 0.008 * p.speed) % 1.05) - 0.025) * W + Math.sin(t * 0.4 + p.phase) * p.sway;
        const y = floorY - (0.04 + p.y * 0.34) * H + Math.sin(t * 0.6 + p.phase * 2) * 5;
        const alpha = 0.10 + 0.16 * (0.5 + 0.5 * Math.sin(t * 0.9 + p.phase));
        ctx.fillStyle = 'rgba(255,214,150,' + alpha.toFixed(3) + ')';
        ctx.fillRect(x, y, p.size, p.size);
      }
    }
  } else if (effect === 'bubbles') { // subaquática: bolhas subindo devagar
    for (let pi = 0; pi < 30; pi++) { const p = ambientParticles[pi];
      const rise = (p.y + t * 0.022 * p.speed) % 1;
      const x = p.x * W + Math.sin(t * 0.9 + p.phase) * 8;
      const y = floorY + 30 - rise * Math.max(80, floorY - 60);
      const r = 1.6 + p.size * 1.5;
      const alpha = 0.18 + 0.30 * (0.5 + 0.5 * Math.sin(t * 1.3 + p.phase * 2));
      ctx.strokeStyle = 'rgba(180,235,255,' + alpha.toFixed(3) + ')';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(230,250,255,' + (alpha * 0.8).toFixed(3) + ')'; // brilhinho
      ctx.fillRect(x - r * 0.4, y - r * 0.5, 1.6, 1.6);
    }
  } else if (effect === 'sparks') { // galpão: fagulhas subindo dos fogos nas laterais
    for (let pi = 0; pi < 30; pi++) { const p = ambientParticles[pi];
      const rise = (p.y + t * 0.05 * p.speed) % 1;
      const side = p.phase > Math.PI ? 0.06 : 0.94; // tambores de fogo dos dois lados
      const x = (side + (p.x - 0.5) * 0.10) * W + Math.sin(t * 2.2 + p.phase * 3) * 10 * rise;
      const y = floorY + 10 - rise * H * 0.38;
      const flicker = 0.35 + 0.65 * Math.abs(Math.sin(t * (2 + p.speed) + p.phase * 5));
      const alpha = (1 - rise) * flicker;
      if (alpha < 0.04) continue;
      ctx.fillStyle = 'rgba(255,160,60,' + (alpha * 0.35).toFixed(3) + ')'; // halo
      ctx.fillRect(x - p.size, y - p.size, p.size * 2, p.size * 2);
      ctx.fillStyle = 'rgba(255,220,130,' + alpha.toFixed(3) + ')'; // fagulha
      ctx.fillRect(x - p.size / 2, y - p.size / 2, p.size, p.size);
    }
  }
}
function drawArenaImage(arena, floorY, alpha) {
  const layout = arenaLayout(arena, floorY);
  if (!layout) return false;
  ctx.save();
  ctx.globalAlpha = alpha;
  const prevSmooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = true; // foto/pixel art grande: suave, sem serrilhar
  ctx.drawImage(arena.img, layout.dx, layout.dy, layout.dw, layout.dh);
  ctx.imageSmoothingEnabled = prevSmooth;
  ctx.restore();
  return true;
}
let arenaGradient = null, arenaGradientKey = '';
function drawArena(floorY) {
  const arena = ARENAS[state.arenaIndex];
  const fade = clamp((state.time - state.arenaFadeStart) / 0.6, 0, 1); // fade rápido na troca
  const gradKey = arena.id + '|' + W + 'x' + H;
  if (gradKey !== arenaGradientKey) { // degradê em cache: nada de alocar por frame
    arenaGradientKey = gradKey;
    arenaGradient = ctx.createLinearGradient(0, 0, 0, H);
    arenaGradient.addColorStop(0, arena.bg[0]); arenaGradient.addColorStop(1, arena.bg[1]);
  }
  ctx.fillStyle = arenaGradient; ctx.fillRect(-20, -20, W + 40, H + 40);
  let drew = false;
  if (fade < 1 && state.prevArenaIndex >= 0) drew = drawArenaImage(ARENAS[state.prevArenaIndex], floorY, 1);
  drew = drawArenaImage(arena, floorY, fade) || drew;
  if (!drew) { // fallback: fundo desenhado original
    drawCrowd(96, Math.max(90, floorY - H * 0.34 - 96));
    drawRing(floorY);
    return;
  }
  // efeito de ambiente da arena atual, atrás dos lutadores
  if (arena.effect === 'lights') {
    const layout = arenaLayout(arena, floorY);
    if (layout) drawCrowdLights(layout);
  } else drawAmbient(arena.effect, floorY);
}
function drawCrowd(top, height) {
  px(0, top, W, height, '#241243');
  const cols = Math.ceil(W / 46), rows = Math.max(2, Math.floor(height / 44));
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const seed = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453;
    const frac = seed - Math.floor(seed);
    const bounce = Math.sin(state.time * 3 + c * 1.7 + r) * 2;
    const x = c * 46 + (r % 2) * 20 + 8, y = top + 12 + r * 44 + bounce;
    const toneC = ['#3a2566', '#452d78', '#2e1c52', '#51357f'][Math.floor(frac * 4)];
    px(x, y, 26, 26, toneC);            // cabeça pixel
    px(x - 4, y + 26, 34, 18, toneC);   // ombros
    px(x + 5, y + 10, 4, 4, '#191030'); px(x + 17, y + 10, 4, 4, '#191030');
  }
}
function drawRing(floorY) {
  px(0, floorY, W, H - floorY, '#37474f');
  for (let i = 0; i < W; i += 64) px(i, floorY, 32, H - floorY, 'rgba(255,255,255,0.04)');
  px(0, floorY, W, 6, '#90a4ae');
  // cordas e postes
  const postL = W * 0.045, postR = W * 0.955, top = floorY - H * 0.34;
  for (let i = 0; i < 3; i++) {
    const y = top + i * H * 0.075;
    px(postL, y, postR - postL, 5, ['#e53935', '#f5f5f5', '#1e88e5'][i]);
  }
  px(postL - 6, top - 14, 12, floorY - top + 14, '#b71c1c');
  px(postR - 6, top - 14, 12, floorY - top + 14, '#0d47a1');
}
function fighterScale() { return Math.min(W / 340, H / 600); }

// ------------------------------------------------------------- sprites do Tahw
// Personagem que ele mandou (cocar azul/vermelho, luva/short vermelhos),
// recortado das folhas de sprites com fundo branco removido. Todos os
// frames têm 288x256, pés em y=248 e corpo alinhado à esquerda (x=24).
const TAHW_SPRITE_NAMES = ['idle', 'walk1', 'walk2', 'walk3', 'walk4', 'walk5', 'walk6',
  'punch1', 'punch2', 'block', 'hurt',
  'duck1', 'duck2', 'duck3', 'duck4', 'duck5', 'duck6', 'duck7', 'duck8', // agachamento: abaixando -> fundo -> levantando
  'special1', 'special2', 'special3', 'special4', 'special5', 'special6', 'special7', 'special8', // especial: soco de fogo (384x256)
  'celeb1', 'celeb2', 'celeb3', 'celeb4', 'celeb5', // comemoração pulando alegre
  'lose1', 'lose2', 'lose3', 'lose4', 'lose5', 'lose6']; // derrota: cansado -> caído -> sentado triste
const tahwSprites = {};
for (const name of TAHW_SPRITE_NAMES) {
  const im = new Image();
  im.src = 'img/tahw-' + name + '.png';
  tahwSprites[name] = im;
}
function tahwSprite(name) {
  const im = tahwSprites[name];
  return im && im.complete && im.naturalWidth ? im : null;
}
// MODO SUPER (Coração): aura vermelha de fogo até o fim do round. Folhas
// de fundo preto recortadas sem franja branca/clara/preta (conferido
// composto em fundo escuro e claro), canvas 448x320 (lose6 640x320), pés
// em y=310 e âncora no centro horizontal do canvas.
const TAHW_SUPER_NAMES = ['transform1', 'transform2', 'transform3', 'transform4', 'transform5',
  'idle', 'idle2', 'walk1', 'walk2', 'walk3', 'walk4', 'punch1', 'punch2', 'block', 'duck', 'hurt',
  'special1', 'special2', 'special3', 'special4', 'special5',
  'celeb1', 'celeb2', 'celeb3',
  'lose1', 'lose2', 'lose3', 'lose4', 'lose5', 'lose6'];
const tahwSuperSprites = {};
for (const name of TAHW_SUPER_NAMES) {
  const im = new Image();
  im.src = 'img/tahw-super-' + name + '.png';
  tahwSuperSprites[name] = im;
}
function tahwSuperSprite(name) {
  const im = tahwSuperSprites[name];
  return im && im.complete && im.naturalWidth ? im : null;
}
// Tahw eletrocutado (Curtida Incrível): folha dele recortada sem borda
// branca (conferido em fundo escuro e claro, bolsão branco entre os
// braços removido), canvas 384x384, pés em y=372, centro do corpo em
// x=192 — igual ao Chat eletrocutado, sem espelhar (ele encara a direita).
// Frames já na ordem lógica: guarda -> dor -> raio atrás -> explosão ->
// voando -> agachando com faísca -> de joelhos -> guarda.
const tahwLightningSprites = {};
for (let i = 1; i <= 8; i++) {
  const im = new Image();
  im.src = 'img/tahw-lightning' + i + '.png';
  tahwLightningSprites[i] = im;
}
function tahwLightningSprite() {
  if (!tahwLightningActive()) return null;
  const im = tahwLightningSprites[tahwLightningFrame()];
  return im && im.complete && im.naturalWidth ? im : null; // sem sprite, volta o Tahw normal
}
// Comemorações finais novas (folhas de fundo branco que ele mandou,
// recortadas sem franja branca/clara — conferido em fundo escuro e claro,
// bolsões brancos entre pernas removidos): ARARA (agacha, pula, explode em
// chamas, vira arara vermelha/azul e voa embora deixando penas), TRONO
// (agacha, comemora, invoca trono dourado e senta debochando/apontando) e
// SELFIE (tira as luvas, pega o celular, tira selfie fazendo joinha/paz e
// amor e sai andando olhando o celular).
// Canvas 448x384, pés em y=374, âncora no centro horizontal do canvas.
const TAHW_CELEB_SPRITES = { arara: {}, trono: {}, selfie: {} };
for (const style of ['arara', 'trono', 'selfie']) {
  for (let i = 1; i <= 16; i++) {
    const im = new Image();
    im.src = 'img/tahw-celeb-' + style + i + '.png';
    TAHW_CELEB_SPRITES[style][i] = im;
  }
}
// duração de cada frame da sequência (arara ~5,6s, trono ~6,2s, selfie
// ~6,2s; cartão aos 6,4s)
const CELEB_TIMELINE = {
  arara: [0.35, 0.30, 0.28, 0.35, 0.40, 0.35, 0.40, 0.45, 0.38, 0.38, 0.38, 0.42, 0.38, 0.38, 0.42, 99],
  trono: [0.34, 0.30, 0.34, 0.38, 0.38, 0.38, 0.42, 0.42, 0.38, 0.34, 0.38, 0.38, 0.38, 0.42, 0.42, 0.50],
  selfie: [0.34, 0.30, 0.34, 0.36, 0.38, 0.42, 0.38, 0.38, 0.42, 0.42, 0.38, 0.42, 0.38, 0.38, 0.42, 0.50]
};
function tahwCelebFrame(style, t) { // frame 1..16 da comemoração da vez na sequência
  const tl = CELEB_TIMELINE[style]; if (!tl) return null;
  let acc = 0;
  for (let i = 0; i < tl.length; i++) { acc += tl[i]; if (t < acc) return i + 1; }
  if (style === 'trono') { // sentado no trono, apontando/debochando em loop
    const seq = [14, 15, 16, 15];
    return seq[Math.floor((t - acc) / 0.55) % seq.length];
  }
  return 16; // arara já voou (penas/poeira) / selfie saiu andando: segura até o cartão
}
function tahwCelebSprite(style, t) {
  const n = tahwCelebFrame(style, t); if (!n) return null;
  const im = TAHW_CELEB_SPRITES[style][n];
  return im && im.complete && im.naturalWidth ? im : null;
}
// Animação de agachamento dele: duckAnim vai de 0 (de pé) a 1 (agachado
// fundo). Segurando, desce duck1->duck5 e segura no fundo; soltou,
// levanta duck6->duck8 e volta pra guarda. A esquiva vale enquanto
// f.duck (segurando), igual antes.
function tahwDuckFrame(f) {
  const t = clamp(f.duckAnim, 0, 1);
  if (f.duck) return 'duck' + (1 + Math.min(4, Math.floor(t * 5))); // abaixando, segura duck5 no fundo
  return t > 0.66 ? 'duck6' : t > 0.33 ? 'duck7' : t > 0.08 ? 'duck8' : 'idle'; // levantando de volta à guarda
}
function drawTahwSprite(f, floorY) {
  const idle = tahwSprite('idle');
  if (!idle) return false; // sem sprite, cai pro lutador desenhado
  const s = fighterScale(), u = 6 * s;
  const celebrating = state.time < f.celebrateUntil;
  const tired = !f.ko && f.tired && state.phase === 'ko';
  // derrota na partida: sequência cansado -> joelhos -> caído -> sentado triste
  const defeated = state.phase === 'ko' && state.matchOver && state.npc.wins > state.player.wins;
  // perdeu o round (sem acabar a partida): cai no chão e levanta pro próximo
  const roundLost = state.phase === 'ko' && !state.matchOver && state.roundWinner === 'chat';
  const matchCeleb = celebrating && !f.ko && state.phase === 'ko' && state.matchOver;
  const lightningIm = tahwLightningSprite(); // eletrocutado: animação manda no desenho (por cima até do super, se ele ativar no meio)
  // comemoração da sequência (arara/trono/selfie); no super, a comemoração é a do super
  const celebIm = matchCeleb && !state.playerSuper && state.celebStyle !== 'pulando'
    ? tahwCelebSprite(state.celebStyle, state.time - state.koAt) : null;
  const jump = celebrating && !celebIm ? Math.abs(Math.sin((state.time - state.koAt) * 6.2)) : 0;
  const bob = defeated || roundLost || f.specialT > 0 || playerTransforming() || celebIm || lightningIm ? 0 : f.ko ? 0 : matchCeleb ? -jump * 10 * s // frames já pulam
    : celebrating ? -jump * 26 * s
    : f.duck || f.duckAnim > 0 ? 0 // agachando/levantando: pés plantados no chão
    : tired ? 2.2 * u : Math.sin(state.time * 5 + f.bobSeed) * 2.2 * s;
  // escolha do frame pela ação
  let name = 'idle';
  if (defeated) {
    const t = state.time - state.koAt;
    name = t < 0.9 ? 'lose1' : t < 1.8 ? 'lose2' : t < 2.8 ? 'lose3'
      : t < 4.0 ? 'lose4' : t < 5.5 ? 'lose5' : 'lose6'; // segura sentado triste
  }
  else if (roundLost) { // caindo no chão do ringue e levantando pro próximo round
    const t = state.time - state.koAt;
    name = t < 0.55 ? 'lose1' : t < 1.1 ? 'lose2' : t < 1.7 ? 'lose3'
      : t < 2.5 ? 'lose4' : t < 3.2 ? 'lose5' // caído no chão
      : t < 3.6 ? 'lose2' : 'idle'; // levanta antes do próximo round
  }
  else if (matchCeleb) { // 5 frames de comemoração em vai-e-vem
    const seq = [1, 2, 3, 4, 5, 4, 3, 2];
    name = 'celeb' + seq[Math.floor((state.time - state.koAt) * 5) % seq.length];
  }
  else if (tired) name = 'hurt';
  else if (f.specialT > 0) { // especial de fogo: sequência inteira, 8 frames
    const prog = 1 - f.specialT / Math.max(0.01, f.specialDur);
    name = 'special' + (1 + Math.min(7, Math.floor(prog * 8)));
  }
  else if (f.punchT > 0) {
    const ext = Math.sin((0.28 - f.punchT) / 0.28 * Math.PI);
    name = ext > 0.5 || f.punchKind === 'special' ? 'punch2' : 'punch1';
  }
  else if (f.duck || f.duckAnim > 0) name = tahwDuckFrame(f); // agachamento animado dele (duck1..8)
  else if (f.block) name = 'block'; // defesa com frame próprio
  else if (f.hurtT > 0.08) name = 'hurt';
  else if (f.moving > 0.15 && !celebrating) {
    let idx = Math.floor(f.walkPhase / 1.1) % 6;
    if (f.moveDir < 0) idx = 5 - idx; // andando pra trás, frames em reverso
    name = 'walk' + (idx + 1);
  }
  // MODO SUPER: luta, comemora e perde com os sprites de aura vermelha
  // até o round acabar; na ativação, sequência de transformação.
  let superIm = null;
  if (state.playerSuper && (state.phase === 'fight' || state.phase === 'ko')) {
    const t = state.time - state.koAt;
    let sname;
    if (defeated) sname = t < 0.9 ? 'lose1' : t < 1.8 ? 'lose2' : t < 2.8 ? 'lose3'
      : t < 4.0 ? 'lose4' : t < 5.5 ? 'lose5' : 'lose6'; // derrota com aura, segura deitado
    else if (roundLost) sname = t < 0.55 ? 'lose1' : t < 1.1 ? 'lose2' : t < 1.7 ? 'lose3'
      : t < 2.5 ? 'lose4' : t < 3.2 ? 'lose5' : t < 3.6 ? 'lose6' : 'idle'; // cai com aura e levanta
    else if (matchCeleb) { const seq = [1, 2, 3, 2]; sname = 'celeb' + seq[Math.floor(t * 5) % seq.length]; }
    else if (tired) sname = 'hurt';
    else if (playerTransforming()) sname = 'transform' + (1 + Math.min(4, Math.floor((state.time - state.playerSuperAt) / 0.9 * 5)));
    else if (f.specialT > 0) {
      const prog = 1 - f.specialT / Math.max(0.01, f.specialDur);
      sname = 'special' + (1 + Math.min(4, Math.floor(prog * 5)));
    }
    else if (f.punchT > 0) sname = name === 'punch2' ? 'punch2' : 'punch1';
    else if (f.duck || f.duckAnim > 0) sname = 'duck';
    else if (f.block) sname = 'block';
    else if (f.hurtT > 0.08) sname = 'hurt';
    else if (f.moving > 0.15 && !celebrating) {
      let idx = Math.floor(f.walkPhase / 1.1) % 4;
      if (f.moveDir < 0) idx = 3 - idx; // andando pra trás, frames em reverso
      sname = 'walk' + (idx + 1);
    }
    else sname = Math.floor(state.time * 2.2) % 2 ? 'idle2' : 'idle'; // guarda com aura pulsando
    superIm = tahwSuperSprite(sname); // sem sprite, volta o Tahw normal
  }
  const im = lightningIm || celebIm || superIm || tahwSprite(name) || idle;
  ctx.save();
  ctx.translate(f.x * W, floorY);
  // sombra no chão (encolhe quando ele pula comemorando)
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(-1 * u, 0.4 * u, (7.5 - jump * 2.4) * u, 1.15 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  if (f.ko && !defeated && !roundLost) { // caído pra trás (frames lose cuidam da queda)
    const fall = Math.min(1, f.koT * 2.2);
    ctx.rotate(-f.dir * fall * Math.PI / 2 * 0.92);
  } else if (celebrating && !celebIm) {
    ctx.rotate(Math.sin((state.time - state.koAt) * 6.2) * 0.045);
  }
  // escudo da Bengala Doce / aura de rápido, ao redor do sprite
  if (!f.ko && !lightningIm && state.time < state.playerShieldUntil) {
    const pulse = 0.20 + Math.sin(state.time * 8) * 0.06;
    ctx.fillStyle = 'rgba(41,182,246,' + pulse.toFixed(3) + ')';
    ctx.beginPath(); ctx.ellipse(-1 * u, -15 * u, 9.6 * u, 16.2 * u, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(129,212,250,0.9)'; ctx.lineWidth = Math.max(2, 0.5 * u);
    ctx.beginPath(); ctx.ellipse(-1 * u, -15 * u, 9.6 * u, 16.2 * u, 0, 0, Math.PI * 2); ctx.stroke();
  } else if (!f.ko && !superIm && !celebIm && !lightningIm && state.time < state.playerFastUntil) { // aura do super já vem no sprite
    const pulse = 0.13 + Math.sin(state.time * 10) * 0.05;
    ctx.fillStyle = 'rgba(0,230,118,' + pulse.toFixed(3) + ')';
    ctx.beginPath(); ctx.ellipse(-1 * u, -15 * u, 9.2 * u, 15.8 * u, 0, 0, Math.PI * 2); ctx.fill();
  }
  const isSpecial = !celebIm && !lightningIm && name.indexOf('special') === 0 && im.width > 288; // canvas largo: fogo tem espaço
  const destH = 31 * u * (f.punchKind === 'special' && f.punchT > 0 && !isSpecial && !superIm && !celebIm && !lightningIm ? 1.06 : 1);
  const destW = destH * im.width / 256;
  const squash = tired && !defeated && !superIm && !celebIm && !lightningIm ? 0.92 : 1;
  // super: canvas 448x320, pés em y=310; arara/trono/selfie: 448x384, pés em y=374;
  // eletrocutado: canvas 384x384 (raio tem altura), pés em y=372;
  // todos com âncora no centro horizontal do canvas
  const destDrawH = lightningIm ? destH * im.height / 256 : destH * (celebIm || superIm ? im.height / 256 : squash);
  const drawY = bob - (lightningIm ? destDrawH * 372 / 384 : destH * (celebIm ? 374 / 256 : superIm ? 310 / 256 : squash * 248 / 256));
  const drawX = lightningIm ? -23.25 * u : celebIm || superIm ? -(im.width / 2) * (31 / 256) * u : (isSpecial ? -12.1 : -11) * u;
  ctx.imageSmoothingEnabled = false; // pixel art nítida
  if (!superIm && !celebIm && !lightningIm && f.hurtT > 0 && !f.block && !defeated && !roundLost && f.specialT <= 0 && Math.floor(state.time * 18) % 2 === 0) { // no raio a animação já mostra
    ctx.filter = 'brightness(2.2) saturate(0.2)'; // piscada de dano
  }
  ctx.drawImage(im, drawX, drawY, destW, destDrawH);
  ctx.filter = 'none';
  if (f.punchKind === 'special' && f.punchT > 0 && !isSpecial && !superIm && !celebIm && !lightningIm) { // rastro dourado (só sem sprite de especial)
    px(11 * u, -20.5 * u + bob, 8 * u, 1.8 * u, 'rgba(255,213,79,0.85)');
    px(18.6 * u, -22.5 * u + bob, 2.2 * u, 6.4 * u, 'rgba(255,213,79,0.9)');
  }
  ctx.restore();
  return true;
}

// ------------------------------------------------------------- sprites do Chat
// Oponente azul que ele mandou (cocar azul com pena vermelha, luva/short
// azuis), recortado das folhas com o mesmo recorte limpo sem franja branca.
// Os arquivos estão virados pra direita (como os do Tahw); no desenho o
// Chat é ESPELHADO (scale -1) pra encarar o Tahw à esquerda. Nos arquivos
// dele o corpo é alinhado pela FRENTE (x~264 de 288), então a âncora do
// desenho é -21,8u (não -11u como o Tahw): assim a frente do corpo dele
// fica a ~10,1u do centro, espelhado igual ao Tahw — sem isso ele nascia
// deslocado pra cima do oponente. No murro, um avanço (lunge) compensa a
// luva que nos arquivos não passa da frente do corpo: o braço esticado
// dele alcança o mesmo que o do Tahw.
const CHAT_SPRITE_NAMES = ['idle', 'idle2', 'walk1', 'walk2', 'walk3', 'walk4', 'walk5', 'walk6',
  'punch1', 'punch2', 'block', 'duck', 'hurt', 'down',
  'special1', 'special2', 'special3', 'special4', 'special5', 'special6', 'special7', 'special8', 'special9', 'special10', // especial: energia azul (384x256)
  'celeb1', 'celeb2', 'celeb3', // vitória/comemoração
  'lose1', 'lose2', 'lose3', 'lose4', 'lose5']; // derrota: cansado -> joelhos -> caído -> sentado triste
const chatSprites = {};
for (const name of CHAT_SPRITE_NAMES) {
  const im = new Image();
  im.src = 'img/chat-' + name + '.png';
  chatSprites[name] = im;
}
// Chat FURIOSO (Mini Dino): aura azul até o fim do round. Folhas de fundo
// preto recortadas sem franja clara/preta (conferido em fundo escuro e
// claro), canvas largo 384x256, pés em y=248, frente ancorada em x~268,
// arquivos virados pra direita e espelhados no desenho como os outros.
const CHAT_FURIOSO_NAMES = ['transform1', 'transform2', 'transform3', 'transform4', 'transform5',
  'idle', 'idle2', 'walk1', 'walk2', 'walk3', 'walk4', 'punch1', 'punch2', 'block', 'duck', 'hurt',
  'special1', 'special2', 'special3', 'special4', 'special5'];
const chatFuriosoSprites = {};
for (const name of CHAT_FURIOSO_NAMES) {
  const im = new Image();
  im.src = 'img/chat-furioso-' + name + '.png';
  chatFuriosoSprites[name] = im;
}
// Chat eletrocutado (DJ Cactus): folha dele recortada sem borda branca
// (conferido em fundo escuro e claro), canvas 384x384, pés em y=372,
// centro do corpo em x=192, arquivos virados pra direita e espelhados
// no desenho pra encarar o Tahw, igual aos outros sprites dele.
const chatLightningSprites = {};
for (let i = 1; i <= 8; i++) {
  const im = new Image();
  im.src = 'img/chat-lightning' + i + '.png';
  chatLightningSprites[i] = im;
}
function chatLightningSprite() {
  if (!chatLightningActive()) return null;
  const im = chatLightningSprites[chatLightningFrame()];
  return im && im.complete && im.naturalWidth ? im : null; // sem sprite, volta o Chat normal
}
function chatFuriosoSprite(name) {
  const im = chatFuriosoSprites[name];
  return im && im.complete && im.naturalWidth ? im : null;
}
function chatSprite(name) {
  const im = chatSprites[name];
  return im && im.complete && im.naturalWidth ? im : null;
}
function drawChatSprite(f, floorY) {
  const idle = chatSprite('idle');
  if (!idle) return false; // sem sprite, cai pro lutador desenhado
  const s = fighterScale(), u = 6 * s;
  const celebrating = !f.ko && state.time < f.celebrateUntil;
  const tired = !f.ko && f.tired && state.phase === 'ko';
  const defeated = state.phase === 'ko' && state.matchOver && state.player.wins > state.npc.wins;
  const roundLost = state.phase === 'ko' && !state.matchOver && state.roundWinner === 'tahw';
  const matchCeleb = celebrating && state.phase === 'ko' && state.matchOver;
  const jump = celebrating ? Math.abs(Math.sin((state.time - state.koAt) * 6.2)) : 0;
  const lightningIm = chatLightningSprite(); // eletrocutado: animação manda no desenho
  const bob = defeated || roundLost || f.ko || f.specialT > 0 || lightningIm ? 0 : matchCeleb ? -jump * 10 * s
    : celebrating ? -jump * 26 * s
    : tired ? 2.2 * u : Math.sin(state.time * 5 + f.bobSeed) * 2.2 * s;
  let name = 'idle';
  if (defeated) { // cansado -> de joelhos -> caído -> sentado triste
    const t = state.time - state.koAt;
    name = t < 0.9 ? 'lose1' : t < 1.8 ? 'lose2' : t < 3.2 ? 'lose3'
      : t < 5.0 ? 'lose4' : 'lose5'; // segura sentado triste
  }
  else if (roundLost) { // caindo no chão do ringue e levantando pro próximo round
    const t = state.time - state.koAt;
    name = t < 0.55 ? 'lose1' : t < 1.4 ? 'down' : t < 3.2 ? 'lose3'
      : t < 3.6 ? 'lose2' : 'idle';
  }
  else if (matchCeleb) { // frames de vitória em vai-e-vem, pulando
    const seq = [1, 2, 3, 2];
    name = 'celeb' + seq[Math.floor((state.time - state.koAt) * 5) % seq.length];
  }
  else if (tired) name = 'lose1';
  else if (f.specialT > 0) { // especial de energia azul: sequência inteira, 10 frames
    const prog = 1 - f.specialT / Math.max(0.01, f.specialDur);
    name = 'special' + (1 + Math.min(9, Math.floor(prog * 10)));
  }
  else if (f.punchT > 0) {
    const ext = Math.sin((0.28 - f.punchT) / 0.28 * Math.PI);
    name = ext > 0.5 || f.punchKind === 'special' ? 'punch2' : 'punch1';
  }
  else if (f.duck) name = 'duck'; // agachado esquivando do soco
  else if (f.block) name = 'block';
  else if (state.time < state.npcWindupUntil) name = 'punch1'; // preparando soco de presente
  else if (f.hurtT > 0.08) name = 'hurt';
  else if (f.moving > 0.15 && !celebrating) {
    let idx = Math.floor(f.walkPhase / 1.1) % 6;
    if (f.moveDir > 0) idx = 5 - idx; // recuando (pra direita), frames em reverso
    name = 'walk' + (idx + 1);
  }
  // FURIOSO (Mini Dino): luta com os sprites de aura azul até o round
  // acabar; na ativação, sequência de transformação (aura explodindo).
  let furiosoIm = null;
  if (!f.ko && !lightningIm && state.npcFurioso && state.phase === 'fight' && !defeated && !roundLost && !matchCeleb && !tired) { // eletrocutado primeiro (raio novo em furioso fica guardado pra próxima luta)
    const ft = state.time - state.npcFuriosoAt;
    let fname;
    if (ft < 0.9) fname = 'transform' + (1 + Math.min(4, Math.floor(ft / 0.9 * 5)));
    else if (f.specialT > 0) {
      const prog = 1 - f.specialT / Math.max(0.01, f.specialDur);
      fname = 'special' + (1 + Math.min(4, Math.floor(prog * 5)));
    }
    else if (f.punchT > 0) fname = name === 'punch2' ? 'punch2' : 'punch1';
    else if (f.duck) fname = 'duck';
    else if (f.block) fname = 'block';
    else if (state.time < state.npcWindupUntil) fname = 'punch1';
    else if (f.hurtT > 0.08) fname = 'hurt';
    else if (f.moving > 0.15 && !celebrating) {
      let idx = Math.floor(f.walkPhase / 1.1) % 4;
      if (f.moveDir > 0) idx = 3 - idx; // recuando, frames em reverso
      fname = 'walk' + (idx + 1);
    }
    else fname = Math.floor(state.time * 2.2) % 2 ? 'idle2' : 'idle'; // guarda com aura pulsando
    furiosoIm = chatFuriosoSprite(fname); // sem sprite, volta o Chat normal
  }
  const im = lightningIm || furiosoIm || chatSprite(name) || idle;
  ctx.save();
  ctx.translate(f.x * W, floorY);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; // sombra (encolhe no pulo)
  ctx.beginPath();
  ctx.ellipse(1 * u, 0.4 * u, (7.5 - jump * 2.4) * u, 1.15 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.scale(-1, 1); // espelhado: encara o Tahw à esquerda
  if (celebrating) ctx.rotate(Math.sin((state.time - state.koAt) * 6.2) * 0.045);
  // (aura do furioso vem no sprite azul; sem elipse vermelha por cima)
  const isSpecial = (name.indexOf('special') === 0 || !!furiosoIm) && im.width > 288; // canvas largo: energia/aura tem espaço
  const destH = 31 * u * (f.punchKind === 'special' && f.punchT > 0 && !isSpecial && !lightningIm ? 1.06 : 1);
  const destW = destH * im.width / 256;
  // eletrocutado: canvas 384x384 (raio tem altura), pés em y=372
  const destDrawH = lightningIm ? destH * im.height / 256 : destH;
  const drawY = bob - (lightningIm ? destDrawH * 372 / 384 : destH * 248 / 256);
  // avanço do murro (em coords espelhadas, +x = pra cima do Tahw na tela):
  // luva esticada alcança ~14,8u (rápido) / ~17,6u (forte), igual ao Tahw.
  // No especial a luva já vem esticada com energia: sem avanço extra.
  const lunge = isSpecial || lightningIm ? 0
    : f.punchT > 0 && name === 'punch2' ? 7.5 * u
    : f.punchT > 0 && name === 'punch1' ? 4.7 * u : 0;
  ctx.imageSmoothingEnabled = false;
  if (!lightningIm && f.hurtT > 0 && !f.block && !defeated && !roundLost && f.specialT <= 0 && Math.floor(state.time * 18) % 2 === 0) {
    ctx.filter = 'brightness(2.2) saturate(0.2)'; // piscada de dano (no raio a animação já mostra)
  }
  // eletrocutado ancorado pelo centro do corpo (x=192 de 384): -24u põe o
  // centro dele no centro do lutador, espelhado encarando o Tahw
  ctx.drawImage(im, (lightningIm ? -24 : isSpecial ? -20.8 : -21.8) * u + lunge, drawY, destW, destDrawH);
  ctx.filter = 'none';
  // windup do presente: luva piscando dourada = aviso pra defender/agachar
  if (!f.ko && !lightningIm && state.time < state.npcWindupUntil && f.punchT <= 0 &&
      Math.floor(state.time * 10) % 2 === 0) {
    ctx.fillStyle = 'rgba(255,213,79,0.85)';
    ctx.beginPath(); ctx.arc(11.5 * u, -20 * u + bob, 2.6 * u, 0, Math.PI * 2); ctx.fill();
  }
  if (!lightningIm && f.punchKind === 'special' && f.punchT > 0 && !isSpecial) {
    px(11 * u, -20.5 * u + bob, 8 * u, 1.8 * u, 'rgba(255,213,79,0.85)');
    px(18.6 * u, -22.5 * u + bob, 2.2 * u, 6.4 * u, 'rgba(255,213,79,0.9)');
  }
  ctx.restore();
  return true;
}

function drawFighter(f, floorY, isPlayer) {
  if (isPlayer && drawTahwSprite(f, floorY)) return; // personagem dele
  if (!isPlayer && drawChatSprite(f, floorY)) return; // oponente azul dele, espelhado
  const s = fighterScale(); // escala pixel
  const x = f.x * W;
  // campeão/vencedor pulando alegre; perdedor cansado encolhido no canto
  const celebrating = !f.ko && state.time < f.celebrateUntil;
  const jump = celebrating ? Math.abs(Math.sin((state.time - state.koAt) * 6.2)) : 0;
  const tired = !f.ko && f.tired && state.phase === 'ko';
  // perdeu o round: cai no chão do ringue e levanta pro próximo round
  const roundDown = f.roundDown && state.phase === 'ko' && !state.matchOver;
  const bob = f.ko || roundDown ? 0 : celebrating ? -jump * 26 * s
    : tired ? 7 * s : Math.sin(state.time * 5 + f.bobSeed) * 3 * s;
  const hurt = f.hurtT > 0 && !roundDown && Math.floor(state.time * 18) % 2 === 0;
  const skin = hurt ? '#ffffff' : f.skin;
  ctx.save();
  ctx.translate(x, floorY);
  if (roundDown) { // caindo, caído e levantando antes do próximo round
    const t = state.time - state.koAt;
    const fall = t < 1.7 ? Math.min(1, t * 1.1) : t > 3.2 ? Math.max(0, 1 - (t - 3.2) / 0.6) : 1;
    ctx.rotate(-f.dir * fall * Math.PI / 2 * 0.92);
  } else if (f.ko) { // caído
    const fall = Math.min(1, f.koT * 2.2);
    ctx.rotate(-f.dir * fall * Math.PI / 2 * 0.92);
  }
  ctx.scale(f.dir, 1);
  const u = 6 * s; // unidade pixel
  if (celebrating) { // sombra no chão encolhe quando ele sobe no pulo
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(0, 0.4 * u, (6.5 - jump * 2.2) * u, 1.1 * u, 0, 0, Math.PI * 2); ctx.fill();
  }
  // escudo da Bengala Doce (bolha ciano) / rapidez das Mãos coração (aura verde)
  if (isPlayer && !f.ko && state.time < state.playerShieldUntil) {
    const pulse = 0.20 + Math.sin(state.time * 8) * 0.06;
    ctx.fillStyle = 'rgba(41,182,246,' + pulse.toFixed(3) + ')';
    ctx.beginPath(); ctx.ellipse(0, -14 * u, 8.8 * u, 15.4 * u, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(129,212,250,0.9)'; ctx.lineWidth = Math.max(2, 0.5 * u);
    ctx.beginPath(); ctx.ellipse(0, -14 * u, 8.8 * u, 15.4 * u, 0, 0, Math.PI * 2); ctx.stroke();
  } else if (isPlayer && !f.ko && state.time < state.playerFastUntil) {
    const pulse = 0.13 + Math.sin(state.time * 10) * 0.05;
    ctx.fillStyle = 'rgba(0,230,118,' + pulse.toFixed(3) + ')';
    ctx.beginPath(); ctx.ellipse(0, -14 * u, 8.4 * u, 15 * u, 0, 0, Math.PI * 2); ctx.fill();
  }
  // aura do Chat furioso (Mini Dino)
  // furioso sem sprite: só olho vermelho (aura azul vem no sprite)
  // pernas andando pra frente/trás: passinhos alternados; parado, bounce
  // de boxeador com pés alternando. walkPhase acelera com o movimento.
  const step = f.ko || roundDown ? 0 : celebrating ? Math.sin((state.time - state.koAt) * 12.4) : Math.sin(f.walkPhase);
  const step2 = f.ko || roundDown ? 0 : celebrating ? -step : Math.sin(f.walkPhase + Math.PI);
  const legSwing = 1.7 * u, lift = 1.1 * u, legY = celebrating ? bob * 0.88 : tired ? 2.2 * u : 0;
  // perna de trás
  px(-3.2 * u + step2 * legSwing, -7.4 * u + legY, 2.5 * u, 6.6 * u - Math.max(0, step2) * lift, skin);
  px(-3.7 * u + step2 * legSwing * 1.25, -1.1 * u + legY - Math.max(0, step2) * lift, 3.6 * u, 1.1 * u, '#212121'); // pé/tênis
  // perna da frente
  px(1.1 * u + step * legSwing, -7.4 * u + legY, 2.5 * u, 6.6 * u - Math.max(0, step) * lift, skin);
  px(0.6 * u + step * legSwing * 1.25, -1.1 * u + legY - Math.max(0, step) * lift, 3.6 * u, 1.1 * u, '#212121');
  px(-4 * u, -10.5 * u + bob * 0.4, 8.4 * u, 4.2 * u, isPlayer ? '#c62828' : '#1565c0');
  px(-4 * u, -10.5 * u + bob * 0.4, 8.4 * u, 1 * u, '#ffd54f');
  // tronco musculoso
  px(-4.6 * u, -19 * u + bob, 9.2 * u, 9 * u, skin);
  px(-4.6 * u, -19 * u + bob, 9.2 * u, 1.6 * u, 'rgba(0,0,0,0.18)');
  px(-0.5 * u, -17.5 * u + bob, 1 * u, 6 * u, 'rgba(0,0,0,0.22)'); // peitoral
  px(-3.4 * u, -13.4 * u + bob, 6.8 * u, 0.8 * u, 'rgba(0,0,0,0.2)'); // abdômen
  // cabeça
  const headY = -25.5 * u + bob;
  px(-3.2 * u, headY, 6.8 * u, 6.6 * u, skin);
  if (celebrating) { // olho feliz fechado + sorrisão aberto
    px(1.5 * u, headY + 2.5 * u, 1.8 * u, 0.55 * u, '#141414');
    px(1.3 * u, headY + 4.3 * u, 2.6 * u, 1.5 * u, '#5d2b12');
    px(1.6 * u, headY + 4.3 * u, 2 * u, 0.6 * u, '#ffffff'); // dentão
  } else if (tired) { // olho caído + boca triste
    px(1.8 * u, headY + 2.7 * u, 1.1 * u, 0.55 * u, '#141414');
    px(1.7 * u, headY + 5.1 * u, 2 * u, 0.7 * u, '#5d2b12');
  } else {
    px(1.8 * u, headY + 2.2 * u, 1.1 * u, 1.1 * u, (!isPlayer && state.npcFurioso) ? '#ff1744' : '#141414'); // olho (vermelho se furioso)
    px(1.6 * u, headY + 4.6 * u, 2.2 * u, 0.8 * u, '#5d2b12'); // boca
  }
  if (isPlayer) {
    // cocar azul
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI * 0.85 + i * (Math.PI * 0.72 / 6);
      const fx = Math.cos(a) * 5.6 * u, fy = headY + 1.4 * u + Math.sin(a) * 5.6 * u;
      px(fx - 0.9 * u, fy - 2.6 * u, 1.8 * u, 5.4 * u, i % 2 ? '#1565c0' : '#42a5f5');
      px(fx - 0.9 * u, fy - 2.6 * u, 1.8 * u, 1.2 * u, '#bbdefb');
    }
    px(-3.6 * u, headY - 0.6 * u, 7.6 * u, 1.6 * u, '#0d47a1');
    // grafismo no peito
    px(-2.4 * u, -16.6 * u + bob, 4.8 * u, 0.7 * u, '#263238');
    px(-1.4 * u, -15.4 * u + bob, 2.8 * u, 0.7 * u, '#263238');
  } else {
    px(-3.2 * u, headY + (celebrating ? 5.6 : 4.2) * u, 6.8 * u, (celebrating ? 1 : 2.4) * u, '#4e342e'); // barba (baixa na comemoração)
    px(-3.2 * u, headY - 0.8 * u, 6.8 * u, 1.4 * u, '#37474f'); // cabelo curto
  }
  // braços/luvas: soco estende, defesa sobe, guarda respira
  const punching = f.punchT > 0;
  const ext = punching ? Math.sin((0.28 - f.punchT) / 0.28 * Math.PI) : 0;
  const reach = (f.punchKind === 'special' ? 13 : f.punchKind === 'strong' ? 10.5 : 8.5) * u * ext;
  const gloveY = -17.5 * u + bob;
  if (celebrating) { // as duas luvas pra cima, balançando no pulo
    const wave = Math.sin((state.time - state.koAt) * 12.4) * 1.3 * u;
    px(-4.4 * u, -24 * u + bob, 2.4 * u, 6 * u, skin);
    px(-6.2 * u, -29.5 * u + bob + wave, 4.6 * u, 4.6 * u, f.glove);
    px(2.2 * u, -24 * u + bob, 2.4 * u, 6 * u, skin);
    px(1.2 * u, -29.5 * u + bob - wave, 4.6 * u, 4.6 * u, f.glove);
    px(2 * u, -28.8 * u + bob - wave, 1.6 * u, 1.2 * u, 'rgba(255,255,255,0.55)');
    ctx.restore();
    return;
  }
  if (tired) { // luvas caídas no colo, derrotado
    px(-5.4 * u, gloveY + 3.4 * u, 3.2 * u, 2.2 * u, skin);
    px(-3.6 * u, gloveY + 4.6 * u, 4.2 * u, 4.2 * u, f.glove);
    px(2.6 * u, gloveY + 3.4 * u, 3.2 * u, 2.2 * u, skin);
    px(3.2 * u, gloveY + 4.6 * u, 4.2 * u, 4.2 * u, f.glove);
    ctx.restore();
    return;
  }
  // braço de trás (guarda)
  px(-5.6 * u, gloveY + 1 * u, 3.4 * u, 2.2 * u, skin);
  px(-3.4 * u, gloveY - (f.block ? 2.6 * u : 0.6 * u), 4.2 * u, 4.2 * u, f.glove);
  // braço da frente (windup do Chat: luva puxada pra trás e piscando = aviso)
  const windup = !isPlayer && state.time < state.npcWindupUntil && !punching;
  const gx = 3.4 * u + reach - (windup ? 2.2 * u : 0), gy = gloveY - (f.block ? 2.8 * u : 0) - (windup ? 1.6 * u : 0) + (punching ? 0 : Math.sin(state.time * 5 + f.bobSeed) * 0.7 * u);
  px(2.8 * u, gy + 1.2 * u, Math.max(2.4 * u, reach + 1.2 * u), 2.4 * u, skin);
  px(gx, gy, 4.8 * u, 4.8 * u, windup && Math.floor(state.time * 10) % 2 === 0 ? '#ffd54f'
    : (!isPlayer && state.npcFurioso && Math.floor(state.time * 8) % 2 === 0) ? '#ff7043' : f.glove);
  px(gx + 0.8 * u, gy + 0.7 * u, 1.6 * u, 1.2 * u, 'rgba(255,255,255,0.55)');
  if (f.punchKind === 'special' && punching) { // rastro do especial
    px(gx - 7 * u, gy + 1.4 * u, 7 * u, 2 * u, 'rgba(255,213,79,0.8)');
    px(gx + 4.8 * u, gy - 1 * u, 2.4 * u, 6.8 * u, 'rgba(255,213,79,0.9)');
  }
  ctx.restore();
}
function bar(x, y, w, h, frac, color, flip) {
  px(x - 3, y - 3, w + 6, h + 6, '#0d0d1f');
  px(x, y, w, h, '#37474f');
  const fw = Math.max(0, w * clamp(frac, 0, 1));
  px(flip ? x + w - fw : x, y, fw, h, color);
  for (let i = 1; i < 10; i++) px(x + w * i / 10, y, 2, h, 'rgba(0,0,0,0.35)');
}
function drawHud() {
  const pad = Math.max(10, W * 0.03), top = 44;
  const bw = W / 2 - pad - 34;
  ctx.textAlign = 'left'; ctx.font = '900 ' + Math.round(clamp(W * 0.045, 16, 30)) + 'px Arial';
  ctx.fillStyle = '#ffd54f'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
  ctx.strokeText('TAHW', pad, top); ctx.fillText('TAHW', pad, top);
  ctx.textAlign = 'right';
  ctx.strokeText('CHAT', W - pad, top); ctx.fillText('CHAT', W - pad, top);
  const hpC = (f) => f.hp > 45 ? '#29b6f6' : f.hp > 20 ? '#ffb300' : '#e53935';
  bar(pad, top + 10, bw, 20, state.player.hp / 100, hpC(state.player), false);
  bar(W - pad - bw, top + 10, bw, 20, state.npc.hp / 100, hpC(state.npc), true);
  // especial verde embaixo de cada vida
  bar(pad, top + 38, bw, 11, state.player.special / 100, state.player.special >= 100 ? '#00e676' : '#43a047', false);
  bar(W - pad - bw, top + 38, bw, 11, state.npc.special / 100, state.npc.special >= 100 ? '#00e676' : '#43a047', true);
  // VS com estrela
  ctx.textAlign = 'center'; ctx.font = '900 ' + Math.round(clamp(W * 0.06, 22, 40)) + 'px Arial';
  ctx.fillStyle = '#ff1744'; ctx.strokeStyle = '#fff59d'; ctx.lineWidth = 5;
  ctx.strokeText('VS', W / 2, top + 26); ctx.fillText('VS', W / 2, top + 26);
  ctx.font = '700 ' + Math.round(clamp(W * 0.032, 12, 18)) + 'px Arial'; ctx.fillStyle = '#fff';
  const secsLeft = state.phase === 'fight' ? Math.max(0, Math.ceil(state.roundEndsAt - state.time)) : 0;
  ctx.fillText('ROUND ' + state.round + '/' + MAX_ROUNDS + ' • ' + state.player.wins + ' x ' + state.npc.wins +
    (state.phase === 'fight' ? ' • ⏱ ' + secsLeft + 's' : ''), W / 2, top + 62);
  if (state.playerSuper && state.phase === 'fight') {
    ctx.textAlign = 'left'; ctx.fillStyle = '#ff7043';
    ctx.font = '900 ' + Math.round(clamp(W * 0.034, 13, 19)) + 'px Arial';
    ctx.fillText('🔥 SUPER', pad, top + 62); ctx.textAlign = 'center';
  }
  if (state.npcFurioso && state.phase === 'fight') {
    ctx.textAlign = 'right'; ctx.fillStyle = '#ff7043';
    ctx.font = '900 ' + Math.round(clamp(W * 0.034, 13, 19)) + 'px Arial';
    ctx.fillText('🔥 FURIOSO', W - pad, top + 62); ctx.textAlign = 'center';
  }
  // curtidas 0/100
  const lw = Math.min(240, W * 0.44);
  ctx.font = '800 13px Arial'; ctx.fillStyle = '#f8bbd0';
  ctx.fillText('❤️ curtidas ' + state.likes + '/100', W / 2, top + 82);
  bar(W / 2 - lw / 2, top + 88, lw, 9, state.likes / 100, '#ec407a', false);
  if (state.time < toastUntil) {
    ctx.font = '900 ' + Math.round(clamp(W * 0.04, 15, 24)) + 'px Arial';
    ctx.fillStyle = '#ffe082'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
    ctx.strokeText(toastText, W / 2, H * 0.30); ctx.fillText(toastText, W / 2, H * 0.30);
  }
}
const LEGEND_TOP_PX = 148; // logo abaixo do HUD/barrinha do Chat (vida+especial+curtidas terminam ~141px), canto superior direito
function legendText(text, x, y, maxW) {
  // contorno escuro + sombra leve: texto legível mesmo com o fundo do
  // quadrado bem transparente sobre qualquer arena
  ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 3; ctx.shadowOffsetY = 1;
  ctx.strokeText(text, x, y, maxW);
  ctx.fillText(text, x, y, maxW);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
}
function drawLegendSection(section, x, y, boxW, titleH, lineH, lines, titleFont, lineFont) {
  ctx.font = '900 ' + titleFont + 'px Arial'; ctx.textAlign = 'left'; ctx.fillStyle = section.color;
  legendText(section.title, x + 9, y + titleH - 5, boxW - 16);
  const listY = y + titleH;
  const entries = section.entries;
  const total = entries.length * lineH;
  const off = state.legendScroll % total;
  ctx.save();
  ctx.beginPath(); ctx.rect(x, listY, boxW, lines * lineH); ctx.clip();
  ctx.font = '800 ' + lineFont + 'px Arial'; ctx.fillStyle = 'rgba(255,255,255,0.97)';
  for (let i = 0; i < lines + 1; i++) {
    const idx = Math.floor((off + i * lineH) / lineH) % entries.length;
    const entry = entries[idx];
    const yy = listY + lineFont + 2 + i * lineH - (off % lineH);
    // ícone real do presente na legenda (quem não tem PNG segue no emoji)
    const im = entry.giftKey ? giftImg(entry.giftKey) : null;
    if (im) {
      const icon = Math.round(lineH - 2);
      const prevSmooth = ctx.imageSmoothingEnabled;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(im, x + 7, yy - icon + 3, icon, icon);
      ctx.imageSmoothingEnabled = prevSmooth;
      legendText(entry.text, x + icon + 12, yy, boxW - icon - 18);
    } else legendText(entry.text, x + 9, yy, boxW - 16);
  }
  ctx.restore();
}
function drawLegend() {
  if (state.bannerActive) return; // some durante o banner de presente
  // Um quadrado só do lado direito, logo abaixo da barrinha do Chat/HUD,
  // um pouco maior pra quem assiste ler: em cima os que te ajudam,
  // embaixo os que ajudam o Chat, separados dentro dele.
  const boxW = Math.min(440, W * 0.66);
  const titleFont = clamp(W * 0.042, 15, 18);
  const lineFont = clamp(W * 0.04, 14.5, 17);
  const titleH = Math.round(titleFont + 6), lineH = Math.round(lineFont + 7);
  const lines = 2, pad = 7, dividerH = 8;
  const sectionH = titleH + lines * lineH;
  const boxH = pad * 2 + sectionH * 2 + dividerH;
  const y = LEGEND_TOP_PX; // canto de baixo da barrinha do Chat, sem cobrir o HUD
  const x = W - boxW - 8;
  ctx.fillStyle = 'rgba(10,6,30,0.24)'; // fundo bem transparente, só um véu
  ctx.fillRect(x, y, boxW, boxH);
  drawLegendSection(LEGEND_SECTIONS[0], x, y + pad, boxW, titleH, lineH, lines, titleFont, lineFont);
  const dividerY = y + pad + sectionH + Math.floor(dividerH / 2);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(x + 9, dividerY, boxW - 18, 1);
  drawLegendSection(LEGEND_SECTIONS[1], x, y + pad + sectionH + dividerH, boxW, titleH, lineH, lines, titleFont, lineFont);
}
// Fotinhas de quem mandou presente: atrás do Chat até o fim do round, e
// a mais recente NA CARA dele por alguns segundos. Sem foto, inicial.
// Fotinha em MINIATURA: a foto original do TikTok pode vir grande e
// decodificada ela pesa; guardamos só um canvas de 96px por pessoa e
// soltamos a imagem original. Teto de 64 miniaturas (LRU), a noite toda.
const AVATAR_CACHE_MAX = 64, AVATAR_THUMB_PX = 96;
const imgCache = new Map();
function trimAvatarCache() {
  while (imgCache.size > AVATAR_CACHE_MAX) {
    const oldestUrl = imgCache.keys().next().value;
    const oldest = imgCache.get(oldestUrl);
    if (oldest && oldest.thumb) { oldest.thumb.width = 0; oldest.thumb.height = 0; }
    if (oldest) { oldest.img = null; oldest.thumb = null; }
    imgCache.delete(oldestUrl);
  }
}
function avatarImg(url) {
  if (!url) return null;
  let entry = imgCache.get(url);
  if (entry) {
    if (state.time - entry.lastUsed > 5) { // LRU sem mexer no Map a cada frame
      entry.lastUsed = state.time;
      imgCache.delete(url); imgCache.set(url, entry);
    }
    return entry.thumb; // null enquanto carrega/falhou: desenho usa a inicial
  }
  entry = { img: new Image(), thumb: null, failed: false, failedAt: 0, lastUsed: state.time };
  imgCache.set(url, entry);
  trimAvatarCache();
  const im = entry.img;
  im.crossOrigin = 'anonymous';
  im.decoding = 'async'; // decodifica fora do caminho do desenho
  im.onload = () => {
    const thumb = document.createElement('canvas');
    thumb.width = AVATAR_THUMB_PX; thumb.height = AVATAR_THUMB_PX;
    const g = thumb.getContext('2d');
    const side = Math.min(im.naturalWidth, im.naturalHeight) || AVATAR_THUMB_PX;
    g.imageSmoothingEnabled = true;
    g.drawImage(im, (im.naturalWidth - side) / 2, (im.naturalHeight - side) / 2,
      side, side, 0, 0, AVATAR_THUMB_PX, AVATAR_THUMB_PX);
    entry.thumb = thumb;
    entry.img = null; // original grande sai da memória, fica só a miniatura
    im.onload = null; im.onerror = null;
  };
  im.onerror = () => { entry.failed = true; entry.failedAt = performance.now(); entry.img = null; };
  im.src = url;
  if (im.decode) im.decode().catch(() => {}); // foto pronta sem travar o frame
  return null;
}
function drawAvatarCircle(cx, cy, r, person, ring, alpha) {
  ctx.save();
  if (alpha != null) ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.closePath();
  ctx.fillStyle = '#4527a0'; ctx.fill(); ctx.clip();
  const im = avatarImg(person.avatar);
  if (im) ctx.drawImage(im, cx - r, cy - r, r * 2, r * 2);
  else {
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 ' + Math.round(r * 1.1) + 'px Arial';
    ctx.fillText((person.from || '?').trim().charAt(0).toUpperCase() || '?', cx, cy + 1);
    ctx.textBaseline = 'alphabetic';
  }
  ctx.restore();
  ctx.save();
  if (alpha != null) ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.lineWidth = Math.max(2, r * 0.14); ctx.strokeStyle = ring; ctx.stroke();
  ctx.restore();
}
function drawFans(floorY, fighter, fans, isPlayer) {
  const s = fighterScale(), u = 6 * s;
  const baseX = fighter.x * W;
  fans.forEach((fan, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    // atrás do lutador: Tahw pra esquerda, Chat pra direita, sem sair da tela
    const fx = isPlayer
      ? Math.max(baseX - (13 + col * 4.6) * u, (4 - col) * 4.4 * u)
      : Math.min(baseX + (7.5 + col * 4.6) * u, W - (4 - col) * 4.4 * u);
    const fanJump = state.time < fighter.celebrateUntil ? Math.abs(Math.sin((state.time - state.koAt) * 6.2 + i * 0.7)) * 3.4 * u : 0;
    const fy = floorY - (17 - row * 5.2) * u - fanJump + Math.sin(state.time * 5 + i * 1.6) * 0.7 * u; // fotinhas pulam junto com o campeão
    if (fx > 14 && fx < W - 14) drawAvatarCircle(fx, fy, 2.1 * u, fan, isPlayer ? '#00e676' : '#ff7043');
  });
}
function drawFace(floorY, fighter, face) {
  if (!face || state.time >= face.until || fighter.ko || fighter.roundDown || state.time < fighter.celebrateUntil) return; // não cobre o sorrisão do campeão
  const s = fighterScale(), u = 6 * s;
  const bob = Math.sin(state.time * 5 + fighter.bobSeed) * 3 * s;
  const isPlayer = fighter === state.player; // cabeça do sprite fica um pouco à frente/acima
  drawAvatarCircle(fighter.x * W + (isPlayer ? 5 * u : -5 * u),
    floorY - 21 * u + bob, 3.6 * u, face, '#ffd54f');
}
// Torcida de curtidas na ARQUIBANCADA: até 10 pessoas em 2 fileiras de
// 5, acima/atrás do ringue, paradinhos (só balanço leve) — longe do
// Tahw pra não misturar com os presenteadores, que continuam atrás de
// cada lutador. Só entra com LIKE_FAN_MIN (5) curtidas reais na partida —
// antes disso conta, mas não mostra. Entrou, fica a partida inteira
// (do 1º ao último round, inclusive entre rounds), sem sumir por parar
// de curtir; só sai quando a partida acaba/nova partida zera. Mostra no
// máximo LIKE_FANS_MAX (10): maior total primeiro, desempate recente.
// Posição/largura nas constantes LIKE_FANS_* (perto de LIKE_FAN_MIN),
// pra ajustar quando as arenas novas tiverem lugar pra torcida.
//
// Otimização (travadinha percebida na live): nada de recortar/redimensionar
// a foto nem desenhar nome/total com contorno a cada frame. Cada pessoa
// tem um cartão pré-renderizado (foto+anel+nome+total num canvas próprio),
// refeito só quando o total/nome/foto dela muda; a lista ordenada fica em
// cache (likeFansCache) e só é refeita quando curtida nova muda a
// arquibancada. No frame normal são no máximo 10 drawImage de cartão.
const LIKE_FAN_CARD_W = 128, LIKE_FAN_CARD_H = 112;
const LIKE_FAN_CARD_REFRESH = 0.25; // total do cartão atualiza no máximo 4x/s por pessoa
function likeFanCard(liker) {
  // cartão válido e foto já resolvida: devolve direto, sem alocar nada
  if (liker._fanCard && liker._fanCardFrom === liker.from &&
      liker._fanCardAvatar === liker.avatar && (liker._fanCardImgReady || !liker.avatar) &&
      (liker._fanCardTotal === liker.total ||
        state.time - (liker._fanCardAt || 0) < LIKE_FAN_CARD_REFRESH)) return liker._fanCard;
  const im = avatarImg(liker.avatar);
  if (liker._fanCard && liker._fanCardTotal === liker.total &&
      liker._fanCardFrom === liker.from && liker._fanCardAvatar === liker.avatar &&
      !im) return liker._fanCard; // foto ainda carregando: mantém a inicial
  if (!liker._fanCard) {
    liker._fanCard = document.createElement('canvas');
    liker._fanCard.width = LIKE_FAN_CARD_W; liker._fanCard.height = LIKE_FAN_CARD_H;
  }
  const g = liker._fanCard.getContext('2d');
  const cx = LIKE_FAN_CARD_W / 2, cy = 34, r = 30;
  g.clearRect(0, 0, LIKE_FAN_CARD_W, LIKE_FAN_CARD_H);
  g.save();
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.closePath();
  g.fillStyle = '#4527a0'; g.fill(); g.clip();
  if (im) {
    // recorte quadrado do centro da foto, uma vez só (não por frame)
    const side = Math.min(im.width, im.height); // miniatura em cache
    g.imageSmoothingEnabled = true;
    g.drawImage(im, (im.width - side) / 2, (im.height - side) / 2,
      side, side, cx - r, cy - r, r * 2, r * 2);
  } else {
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '900 34px Arial';
    g.fillText((liker.from || '?').trim().charAt(0).toUpperCase() || '?', cx, cy + 1);
  }
  g.restore();
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2);
  g.lineWidth = 5; g.strokeStyle = '#ec407a'; g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.font = '800 19px Arial';
  g.fillStyle = '#f8bbd0'; g.strokeStyle = '#000'; g.lineWidth = 4;
  let name = liker.from;
  while (name.length > 3 && g.measureText(name).width > LIKE_FAN_CARD_W - 8) {
    name = name.slice(0, -2) + '…';
  }
  g.strokeText(name, cx, 84); g.fillText(name, cx, 84);
  const total = '❤️' + liker.total;
  g.strokeText(total, cx, 106); g.fillText(total, cx, 106);
  liker._fanCardTotal = liker.total;
  liker._fanCardFrom = liker.from;
  liker._fanCardAvatar = liker.avatar;
  liker._fanCardImgReady = !!im;
  liker._fanCardAt = state.time;
  return liker._fanCard;
}
function drawLikeFans(floorY) {
  if (state.phase !== 'fight' && state.phase !== 'ko') return;
  if (likeFansDirty) { // ordenar só quando a arquibancada muda, não por frame
    likeFansCache = Object.values(state.likers)
      .filter(l => l.total >= LIKE_FAN_MIN)
      .sort((a, b) => (b.total - a.total) || (b.lastLikeAt - a.lastLikeAt)).slice(0, LIKE_FANS_MAX);
    likeFansDirty = false;
  }
  const active = likeFansCache;
  if (!active.length) return;
  const rows = Math.ceil(active.length / LIKE_FANS_PER_ROW); // 1 ou 2 fileiras de 5
  const spacing = Math.min(W * LIKE_FANS_WIDTH_RATIO / LIKE_FANS_PER_ROW, LIKE_FANS_SPACING_MAX);
  const rowH = clamp(Math.min(spacing * 0.92, (floorY - LIKE_FANS_MIN_Y - 16) / 2), 36, 84);
  // Arena com arquibancada desenhada (galpão/templo/subaquática): as
  // fileiras sentam na altura da arquibancada da imagem (arena.fans, via
  // layout em cover). Nas antigas, posição padrão. O clamp segura as
  // fileiras fora do HUD e acima do chão quando o cover corta a
  // arquibancada (ex.: tela horizontal).
  let cy = floorY * LIKE_FANS_Y_RATIO; // centro das fileiras
  const arena = ARENAS[state.arenaIndex];
  if (arena && arena.fans) {
    const layout = arenaLayout(arena, floorY);
    if (layout) cy = layout.dy + arena.fans * layout.dh;
  }
  const bandH = rows * rowH + 16;
  const bandY = clamp(cy - bandH / 2, LIKE_FANS_MIN_Y,
    Math.max(LIKE_FANS_MIN_Y, floorY - bandH - 4));
  const widest = Math.min(active.length, LIKE_FANS_PER_ROW);
  const bandW = Math.min(W * LIKE_FANS_WIDTH_RATIO + 16, widest * spacing + 28);
  // faixa da arquibancada atrás das fileiras (bancada), sem cobrir o HUD
  ctx.save();
  ctx.fillStyle = 'rgba(16,8,40,0.45)';
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(W / 2 - bandW / 2, bandY, bandW, bandH, 14);
  else ctx.rect(W / 2 - bandW / 2, bandY, bandW, bandH);
  ctx.fill();
  ctx.fillStyle = 'rgba(236,64,122,0.55)';
  ctx.fillRect(W / 2 - bandW / 2, bandY + bandH - 11, bandW, 3); // beirada da bancada
  ctx.imageSmoothingEnabled = true; // cartão com foto/texto: suave, sem serrilhar
  for (let i = 0; i < active.length; i++) {
    const row = Math.floor(i / LIKE_FANS_PER_ROW);
    const inRow = Math.min(LIKE_FANS_PER_ROW, active.length - row * LIKE_FANS_PER_ROW);
    const col = i % LIKE_FANS_PER_ROW;
    const fx = W / 2 + (col - (inRow - 1) / 2) * spacing; // fileira centralizada
    const fy = bandY + 8 + row * rowH + Math.sin(state.time * 1.6 + i * 1.3) * LIKE_FANS_SWAY_PX;
    ctx.drawImage(likeFanCard(active[i]), fx - spacing / 2, fy, spacing, rowH);
  }
  ctx.restore();
}
// Marco de 100 curtidas da mesma pessoa: foto grandona no meio da tela.
function drawLikeCelebration() {
  const c = state.likeCelebration;
  if (!c || state.time >= c.until) return;
  const left = c.until - state.time;
  const alpha = left < 0.4 ? left / 0.4 : 1;
  const pop = 1 + Math.max(0, 0.35 - (2.6 - left)) * 0.9; // entra com um pulinho
  const r = clamp(Math.min(W, H) * 0.085, 30, 52) * pop;
  const cx = W / 2, cy = H * 0.36;
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.fillStyle = 'rgba(40,8,60,0.82)';
  const bw = Math.min(W * 0.92, 460), bh = r * 2 + 64;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(cx - bw / 2, cy - r - 16, bw, bh, 22); else ctx.rect(cx - bw / 2, cy - r - 16, bw, bh);
  ctx.fill();
  ctx.strokeStyle = '#ec407a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
  drawAvatarCircle(cx, cy, r, c, '#ec407a', alpha);
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.textAlign = 'center';
  ctx.font = '900 ' + Math.round(clamp(W * 0.045, 16, 26)) + 'px Arial';
  ctx.fillStyle = '#f8bbd0'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
  const text = '❤️ ' + c.from + ' curtiu ' + c.total + 'x!';
  ctx.strokeText(text, cx, cy + r + 34, bw - 24);
  ctx.fillText(text, cx, cy + r + 34, bw - 24);
  ctx.restore();
}
// Raio descendo do céu em quem foi atingido: clarão + zigue-zague
// amarelo/branco até a cabeça, faíscas no impacto e "-3 barrinhas!".
function drawLightning(floorY) {
  if (!state.lightningFx.length) return;
  const u = 6 * fighterScale();
  state.lightningFx = state.lightningFx.filter(fx => state.time < fx.until);
  for (const fx of state.lightningFx) {
    const f = fx.target === 'tahw' ? state.player : state.npc;
    const age = state.time - fx.at;
    const alpha = clamp(1 - age / 0.55, 0, 1);
    const x = f.x * W, topY = 118, hitY = floorY - 24 * u; // cabeça do sprite
    ctx.save();
    ctx.globalAlpha = alpha * 0.35; // clarão rápido na tela
    px(0, 0, W, H, '#fffde7');
    ctx.globalAlpha = alpha;
    const points = [];
    const segments = 9;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const jitter = i === 0 || i === segments ? 0
        : Math.sin(fx.seed + i * 12.9898) * 26 * (1 - t * 0.4);
      points.push([x + jitter + (1 - t) * 18, topY + (hitY - topY) * t]);
    }
    for (const [width, color] of [[9, 'rgba(255,213,79,0.55)'], [4, '#ffeb3b'], [2, '#ffffff']]) {
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
      ctx.lineWidth = width; ctx.strokeStyle = color; ctx.lineJoin = 'round'; ctx.stroke();
    }
    for (let i = 0; i < 8; i++) { // faíscas no impacto
      const a = fx.seed + i * Math.PI / 4;
      px(x + Math.cos(a) * (18 + age * 70) - 3, hitY + Math.sin(a) * (12 + age * 44) - 3, 6, 6, '#ffeb3b');
    }
    ctx.font = '900 ' + Math.round(clamp(W * 0.042, 15, 25)) + 'px Arial';
    ctx.textAlign = 'center'; ctx.fillStyle = '#ffeb3b'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
    ctx.strokeText('⚡ -3 barrinhas!', x, hitY - 18);
    ctx.fillText('⚡ -3 barrinhas!', x, hitY - 18);
    ctx.restore();
  }
}
function draw() {
  ctx.save();
  px(-20, -20, W + 40, H + 40, '#1b0f3d');
  // pés no meio do ringue azul, acima dos botões arcade (112px embaixo)
  const floorY = Math.max(200, Math.min(H * 0.74, H - 150));
  drawArena(floorY);
  drawLikeFans(floorY); // torcida de curtidas na arquibancada (fileira fixa)
  drawFans(floorY, state.player, state.playerFans, true); // torcida do Tahw atrás dele
  drawFans(floorY, state.npc, state.npcFans, false); // torcida do Chat atrás dele
  drawFighter(state.player, floorY, true);
  drawFighter(state.npc, floorY, false);
  drawFace(floorY, state.player, state.playerFace); // foto na cara de quem foi ajudado
  drawFace(floorY, state.npc, state.npcFace);
  drawLightning(floorY); // raio descendo em quem foi atingido
  drawConfetti(); // confete da comemoração por cima de tudo
  drawLikeCelebration(); // marco 100x grandão na tela
  if (state.time < state.defendFxUntil) { // faísca + DEFENDEU!
    const fx = state.defendFxX * W + 46, fy = floorY - Math.min(W, H) * 0.42;
    ctx.font = '900 ' + Math.round(clamp(W * 0.04, 15, 24)) + 'px Arial';
    ctx.textAlign = 'center'; ctx.fillStyle = '#69f0ae'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
    ctx.strokeText('🛡️ DEFENDEU!', fx, fy); ctx.fillText('🛡️ DEFENDEU!', fx, fy);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + state.time * 9;
      px(fx + Math.cos(a) * 34 - 3, fy + 16 + Math.sin(a) * 18 - 3, 6, 6, '#fff59d');
    }
  }
  if (state.time < state.dodgeFxUntil) { // agachou e o soco passou por cima
    const fx = state.dodgeFxX * W, fy = floorY - Math.min(W, H) * 0.46;
    ctx.font = '900 ' + Math.round(clamp(W * 0.04, 15, 24)) + 'px Arial';
    ctx.textAlign = 'center'; ctx.fillStyle = '#69f0ae'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
    ctx.strokeText('💨 ESQUIVOU!', fx, fy); ctx.fillText('💨 ESQUIVOU!', fx, fy);
  }
  ctx.restore();
  drawHud();
  if (state.phase === 'fight') drawLegend();
  if (state.phase === 'ko') {
    // letreiro grande só no começo; depois some pra animação dos
    // personagens tocar limpa até o cartão entrar
    const bigAge = state.time - state.koAt;
    const bigAlpha = state.matchOver ? clamp(1 - (bigAge - 2.2) / 0.6, 0, 1) : 1;
    if (bigAlpha > 0) {
      ctx.save(); ctx.globalAlpha = bigAlpha;
      ctx.textAlign = 'center';
      ctx.font = '900 ' + Math.round(clamp(W * 0.13, 44, 96)) + 'px Arial';
      ctx.fillStyle = '#ff1744'; ctx.strokeStyle = '#fff59d'; ctx.lineWidth = 8;
      const big = state.matchOver ? 'FIM DA LUTA!' : state.endReason === 'nocaute' ? 'NOCAUTE!' : 'TEMPO!';
      ctx.strokeText(big, W / 2, H * 0.34); ctx.fillText(big, W / 2, H * 0.34);
      ctx.restore();
    }
  }
}

// Limpeza periódica (1x/min) pra noite toda no AUTO: teto em tudo que
// pode acumular com as horas e devolução de memória do que já saiu de
// cena. Não muda visual nem mecânica — só não deixa lixo crescer.
let nextCleanupAt = 60;
function periodicCleanup() {
  if (state.confetti.length > 260) state.confetti.splice(0, state.confetti.length - 260);
  if (state.script.length > SCRIPT_MAX) state.script.splice(0, state.script.length - SCRIPT_MAX);
  if (state.giftQueue.length > 41) state.giftQueue.length = 41;
  if (state.likeCelebrationQueue.length > 6) state.likeCelebrationQueue.length = 6;
  if (state.deferredGiftActions.length > SCRIPT_MAX) state.deferredGiftActions.length = SCRIPT_MAX;
  if (state.nextMatchGiftQueue.length > 40) state.nextMatchGiftQueue.length = 40; // raio guardado pra próxima luta, com teto
  state.lightningFx = state.lightningFx.filter(fx => state.time < fx.until);
  const nowMs = performance.now();
  autoTapTimes = autoTapTimes.filter(t => nowMs - t < 700);
  if (state.time >= toastUntil) toastText = '';
  if (!state.bannerActive && $('banner').innerHTML) $('banner').innerHTML = '';
  // cartão de quem saiu da arquibancada (top 10) não fica segurando memória
  const onStands = new Set(likeFansCache);
  for (const liker of Object.values(state.likers)) {
    if (liker._fanCard && !onStands.has(liker)) releaseFanCard(liker);
  }
  // miniatura que falhou há mais de 10min sai do cache (pode tentar de novo)
  for (const [url, entry] of imgCache) {
    if (entry.failed && nowMs - entry.failedAt > 600000) imgCache.delete(url);
  }
  trimAvatarCache();
}
// Ações agendadas sem alocar array novo a cada frame (compacta no lugar;
// o que for agendado durante a execução espera o próximo frame, igual antes).
function runScript() {
  const list = state.script, n = list.length;
  let w = 0;
  for (let i = 0; i < n; i++) {
    const a = list[i];
    if (state.time >= a.at) {
      a.fn();
      if (state.script !== list) return; // round/partida nova trocou a fila: para aqui
    } else list[w++] = a;
  }
  const added = list.length - n;
  for (let j = 0; j < added; j++) list[w + j] = list[n + j];
  list.length = w + added;
}

// ------------------------------------------------------------- loop ~30fps
let last = performance.now(), acc = 0;
function frame(now) {
  requestAnimationFrame(frame);
  if (now - last < 1000 / 30) return; // teto de 30 FPS pra transmissão
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  updateMusicVolume(dt); // fade/ducking da música, inclusive pausado
  flushPendingLikes(now); // curtidas agrupadas, no máximo a cada LIKE_FLUSH_MS
  pollGamepad();
  if (!state.paused && state.phase !== 'menu') {
    state.time += dt;
    state.crowdHeat = Math.max(0, state.crowdHeat - dt * 0.10); // torcida esfria devagar
    { // confete atualizado e compactado no lugar, sem array novo por frame
      const list = state.confetti; let w = 0;
      for (let i = 0; i < list.length; i++) {
        const c = list[i];
        c.x += c.vx * dt + Math.sin(state.time * 3 + c.rot) * 0.0006; c.y += c.vy * dt; c.rot += c.vr * dt;
        if (c.y < 1.05) list[w++] = c;
      }
      list.length = w;
    }
    crowdWaveTick();
    updateCrowd();
    state.legendScroll += dt * 14;
    const p = state.player, n = state.npc;
    p.cool = Math.max(0, p.cool - dt);
    for (const f of [p, n]) {
      f.punchT = Math.max(0, f.punchT - dt);
      f.specialT = Math.max(0, f.specialT - dt); // sequência do especial
      f.hurtT = Math.max(0, f.hurtT - dt);
      if (f.ko) f.koT += dt;
    }
    // ações agendadas (presentes esperam no pause porque time congela)
    runScript();
    processGiftQueue();
    processLikeCelebrations();
    if (state.bannerActive && state.time >= state.bannerUntil) {
      state.bannerActive = false; $('banner').classList.add('hidden');
      $('banner').innerHTML = ''; // solta a fotinha do banner
    }
    if (state.time >= nextCleanupAt) { nextCleanupAt = state.time + 60; periodicCleanup(); }
    if (state.phase === 'fight') {
      p.duck = (input.duck || btnDuck || keys['arrowdown']) && !p.ko && p.specialT <= 0 && !playerTransforming() && !tahwLightningActive(); // agachado desvia, mas não anda nem soca; eletrocutado nem agacha
      p.block = input.block && !p.duck && p.specialT <= 0 && !playerTransforming() && !tahwLightningActive();
      n.duck = state.time < n.duckUntil && !n.ko;
      if (state.auto) autoTick(dt); // 🤖 IA assume andar/defender/agachar/socar/especial
      else {
        // velocidade na unidade dos sprites (u/s); Mãos coração: anda rápido
        const move = toFrac(Math.max(state.time < state.playerFastUntil ? 22.7 : 15, state.playerSuper ? 18.8 : 0)) * dt; // super anda um pouco mais rápido
        if (!p.block && !p.duck && p.specialT <= 0 && !playerTransforming() && !tahwLightningActive()) { // parado no especial/transformação/eletrocutado
          if (input.left) p.x -= move;
          if (input.right) p.x += move;
        }
      }
      // progresso da animação de agachamento: ~0,22s pra descer/levantar
      p.duckAnim = clamp(p.duckAnim + (p.duck ? dt : -dt) / 0.22, 0, 1);
      const b = ringBounds();
      p.x = clamp(p.x, b.lo, b.hi);
      aiTick(dt);
      resolveSpacing(); // corpos nunca um por cima do outro; empurram suave
      if (p.special >= 100 || n.special >= 100) updateSpecialBtn();
      if (state.phase === 'fight' && state.time >= state.roundEndsAt) {
        // tempo esgotado: vence quem tem mais vida (empate não pontua)
        endRound(p.hp === n.hp ? null : p.hp > n.hp ? p : n, 'tempo');
      }
    } else if (state.phase === 'ko') {
      // cartão de fim entra só quando a animação dos personagens termina
      if (state.time >= state.endCardAt && !endCardShown) {
        endCardShown = true; $('ko-screen').classList.remove('hidden');
      }
      p.duckAnim = Math.max(0, p.duckAnim - dt / 0.22); // levanta se o round acabou agachado
      // campeão vai pro meio do ringue pulando; perdedor pro canto
      for (const f of [p, n]) {
        const bothCeleb = state.time < p.celebrateUntil && state.time < n.celebrateUntil; // empate
        const target = state.time < f.celebrateUntil ? (bothCeleb ? (f === p ? 0.36 : 0.64) : 0.5)
          : f.tired ? (f === p ? 0.16 : 0.84) : f.x; // caído fica onde caiu
        f.x += (target - f.x) * Math.min(1, dt * 2.4);
      }
      if (state.matchOver) {
        // manual: espera o botão PRÓXIMA LUTA. AUTO: recomeça sozinho
        // depois da animação + cartão/ranking (autoRestartAt), a noite toda
        if (state.auto && state.time >= state.autoRestartAt) startNextMatch();
        // enquanto isso, confete/torcida em ondas
        else if (state.time >= state.nextCelebFx) {
          state.nextCelebFx = state.time + 4;
          spawnConfetti(40); crowdExcite(0.7); crowdShout(0.8);
        }
      } else if (state.time - state.koAt > 4) { // entre rounds continua automático
        state.round++;
        startRound();
      }
    }
  } else if (state.phase === 'menu') {
    state.time += dt; // plateia/lutadores respirando atrás do menu
  }
  if (!state.paused) {
    // pernas: passinhos conforme anda; parado, bounce de boxeador
    for (const f of [state.player, state.npc]) {
      const rawDx = f.x - f.prevX, dx = Math.abs(rawDx); f.prevX = f.x;
      if (dx > 0.0004) f.moveDir = rawDx > 0 ? 1 : -1; // andar pra frente/trás nos sprites
      f.moving = dx > 0.0004 ? Math.min(1, dx / Math.max(dt, 0.001) * 4) : Math.max(0, f.moving - dt * 4);
      if (!f.ko) f.walkPhase += dt * (6 + f.moving * 13);
    }
  }
  draw();
}
requestAnimationFrame(frame);
updateSpecialBtn();

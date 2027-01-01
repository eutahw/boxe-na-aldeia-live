'use strict';
/* Boxe na Aldeia — Tahw (esquerda) x NPC (direita).
 * Presente ajuda o NPC com soco mais forte, mas TODO soco de presente
 * é telegrafado e defendível: segurando C/triângulo, dano vira chip
 * (15%), sem tontura nem empurrão. Nada de dano garantido.
 * A cada 100 curtidas o especial dos DOIS sobe.
 * Especial do Tahw cheio: botão C vira ESPECIAL (apertar dispara).
 * Especial do NPC dispara sozinho quando enche. */
const $ = (id) => document.getElementById(id);
const canvas = $('game'), ctx = canvas.getContext('2d');
let W = 0, H = 0;
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;
}
window.addEventListener('resize', resize); resize();

// ------------------------------------------------------------- presentes
// Todos ajudam o NPC 😈
const GIFTS = {
  rose:         { emoji: '🌹', label: 'Rosa', desc: 'soco forte do NPC — defenda!' },
  love_you:     { emoji: '💗', label: 'Amo você', desc: 'NPC recupera vida' },
  gg:           { emoji: 'GG', label: 'GG', desc: 'combo de 3 socos — defenda!' },
  heart_hands:  { emoji: '🫶', label: 'Mãos coração', desc: 'NPC rápido 8s — defenda!' },
  mini_dino:    { emoji: '🦖', label: 'Mini Dino', desc: 'especial do NPC +metade' },
  capybara:     { emoji: '🦫', label: 'Capivara', desc: 'NPC recupera muita vida' },
  donut:        { emoji: '🍩', label: 'Donut', desc: 'NPC recupera muita vida' },
  mustache:     { emoji: '🎩', label: 'Chapéu e Bigode', desc: 'furacão de socos — defenda!' },
  super_gg:     { emoji: '🏹', label: 'Super GG', desc: 'especial do NPC — defenda!' },
  coconut_tree: { emoji: '🌴', label: 'Coqueiro', desc: 'defenda pra não ficar tonto!' },
  piranhas:     { emoji: '🐶', label: 'Corgi', desc: 'NPC vida cheia' },
  galaxy:       { emoji: '🌌', label: 'Galáxia', desc: 'especial infinito 10s — defenda!' },
  heart_me:     { emoji: '💖', label: 'Heart Me', desc: 'NPC recupera vida' },
  candy_cane:   { emoji: '🍬', label: 'Bengala Doce', desc: 'soco rápido do NPC — defenda!' },
  perfume:      { emoji: '🌸', label: 'Perfume', desc: 'especial do NPC sobe' },
  fireworks:    { emoji: '🎆', label: 'Fogos', desc: 'combo de socos — defenda!' },
  hood:         { emoji: '🧢', label: 'Capuz do Bem', desc: 'contra-ataque do NPC — defenda!' },
  other:        { emoji: '🎁', label: 'Presente', desc: 'soco pelas moedas — defenda!' }
};
const LEGEND = Object.values(GIFTS).slice(0, 12).map(g => g.emoji + ' ' + g.label + ': ' + g.desc)
  .concat(['❤️ 100 curtidas: especial dos dois sobe!']);

// ------------------------------------------------------------- estado
function fighter(name, x, dir, glove, skin) {
  return { name, x, dir, glove, skin, hp: 100, special: 0, wins: 0,
    punchT: 0, punchKind: '', hurtT: 0, block: false, ko: false, koT: 0,
    cool: 0, bobSeed: Math.random() * 9 };
}
const state = {
  phase: 'menu', // menu | fight | ko
  paused: false, round: 1, time: 0,
  player: fighter('TAHW', 0.30, 1, '#e53935', '#c68642'),
  npc: fighter('NPC', 0.70, -1, '#1e88e5', '#e0ac69'),
  likes: 0, likeTotal: 0,
  giftQueue: [], bannerUntil: 0, bannerActive: false,
  script: [], // ações agendadas do NPC {at, fn}
  npcFastUntil: 0, npcInfiniteUntil: 0, dizzyUntil: 0, shakeUntil: 0,
  npcWindupUntil: 0, // NPC preparando soco de presente (telegrafia)
  defendFxUntil: 0, defendFxX: 0.3,
  aiNext: 0, koAt: 0, legendScroll: 0, sound: localStorage.getItem('boxe-sound') !== '0'
};
const input = { left: false, right: false, block: false };
const RANGE = 0.30; // distância máxima do soco (fração da largura)
const dist = () => Math.abs(state.npc.x - state.player.x);
const difficulty = () => 1 + state.player.wins * 0.18; // sobe a cada round que Tahw vence

// ------------------------------------------------------------- som
let AC = null;
function audio() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, d, type, vol, slide) {
  if (!state.sound) return; const ac = audio(); if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type || 'square'; o.frequency.setValueAtTime(f, ac.currentTime);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), ac.currentTime + d);
  g.gain.setValueAtTime(vol || 0.12, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + d);
  o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d);
}
function noise(d, vol, freq) {
  if (!state.sound) return; const ac = audio(); if (!ac) return;
  const buf = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate);
  const ch = buf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource(); src.buffer = buf;
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq || 900;
  const g = ac.createGain(); g.gain.setValueAtTime(vol, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + d);
  src.connect(f).connect(g).connect(ac.destination); src.start();
}
const sfx = {
  punch: () => { noise(0.12, 0.25, 700); tone(120, 0.12, 'sine', 0.2, 50); },
  whiff: () => noise(0.09, 0.06, 2400),
  block: () => { tone(300, 0.08, 'square', 0.08, 180); noise(0.06, 0.1, 1200); },
  bell: () => { tone(1180, 0.7, 'sine', 0.16); setTimeout(() => tone(1180, 0.7, 'sine', 0.16), 260); },
  crowd: () => noise(1.4, 0.14, 600),
  special: () => { tone(220, 0.45, 'sawtooth', 0.14, 880); noise(0.4, 0.16, 500); },
  heal: () => tone(660, 0.25, 'sine', 0.1, 990)
};

// ------------------------------------------------------------- luta
function schedule(delay, fn) { state.script.push({ at: state.time + delay, fn }); }
function hit(attacker, defender, dmg, kind) {
  if (state.phase !== 'fight' || defender.ko) return false;
  attacker.punchT = 0.28; attacker.punchKind = kind;
  if (dist() > RANGE) { sfx.whiff(); return false; } // dá pra sair do alcance também
  let final = dmg;
  const blocked = defender.block;
  if (blocked) {
    // Defesa funciona contra tudo, inclusive presente/especial: chip de
    // 15%, sem empurrão, com faísca + "DEFENDEU!" quando é o Tahw.
    final = Math.max(1, Math.round(dmg * 0.15)); sfx.block();
    if (defender === state.player) {
      state.defendFxUntil = state.time + 0.7; state.defendFxX = defender.x;
    }
  } else sfx.punch();
  defender.hp = Math.max(0, defender.hp - final);
  defender.hurtT = blocked ? 0.12 : 0.3;
  if (!blocked) defender.x = clamp(defender.x + attacker.dir * 0.012, 0.12, 0.88);
  attacker.special = Math.min(100, attacker.special + (kind === 'special' ? 0 : 6));
  defender.special = Math.min(100, defender.special + 5);
  if (defender.hp <= 0) knockOut(attacker, defender);
  return true;
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function playerPunch(kind) {
  const p = state.player;
  if (state.phase !== 'fight' || state.paused || p.ko || p.cool > 0) return;
  if (state.time < state.dizzyUntil) return; // tonto do coqueiro
  p.block = false;
  if (kind === 'fast') { p.cool = 0.34; hit(p, state.npc, 4, 'fast'); }
  else if (kind === 'strong') { p.cool = 0.75; hit(p, state.npc, 10, 'strong'); }
  else if (kind === 'special') {
    if (p.special < 100) return;
    p.special = 0; p.cool = 0.9; sfx.special();
    p.x = clamp(state.npc.x - RANGE * 0.8, 0.12, 0.88); // avança pro especial
    hit(p, state.npc, 20, 'special');
  }
  updateSpecialBtn();
}
// Soco do NPC. Com gift=true o NPC avança até o alcance antes de socar
// (presente = soco mais forte de verdade), mas o impacto continua
// defendível com C/triângulo e escapável saindo do alcance.
function npcPunch(kind, gift) {
  const n = state.npc;
  if (state.phase !== 'fight' || n.ko) return;
  const d = difficulty();
  if (gift && dist() > RANGE * 0.85) n.x = clamp(state.player.x + RANGE * 0.85, 0.12, 0.88);
  if (kind === 'fast') hit(n, state.player, Math.round((gift ? 5 : 3.5) * d), 'fast');
  else if (kind === 'strong') hit(n, state.player, Math.round((gift ? 13 : 9) * d), 'strong');
  else if (kind === 'special') {
    sfx.special();
    n.x = clamp(state.player.x + RANGE * 0.8, 0.12, 0.88);
    hit(n, state.player, Math.round(18 * d), 'special');
  }
}
// Agenda soco de presente com telegrafia: banner já apareceu, NPC levanta
// a luva (windup) e avança; Tahw tem ~0,8s pra levantar a guarda.
function giftPunch(delay, kind) {
  state.npcWindupUntil = Math.max(state.npcWindupUntil, state.time + delay);
  schedule(delay, () => npcPunch(kind, true));
}
function knockOut(winner, loser) {
  loser.ko = true; loser.koT = 0; winner.wins++;
  state.phase = 'ko'; state.koAt = state.time;
  sfx.bell(); sfx.crowd();
  $('ko-title').textContent = winner === state.player ? '🏆 TAHW VENCEU!' : '💥 NPC VENCEU!';
  $('ko-sub').textContent = 'Nocaute no round ' + state.round + ' • Placar: TAHW ' +
    state.player.wins + ' x ' + state.npc.wins + ' NPC';
  setTimeout(() => { if (state.phase === 'ko' && !state.paused) $('ko-screen').classList.remove('hidden'); }, 900);
}
function startRound() {
  for (const f of [state.player, state.npc]) { f.hp = 100; f.ko = false; f.hurtT = 0; f.punchT = 0; f.cool = 0; f.block = false; }
  state.player.x = 0.30; state.npc.x = 0.70;
  state.player.special = Math.min(state.player.special, 60);
  state.npc.special = Math.min(state.npc.special, 60);
  state.script = []; state.phase = 'fight'; state.aiNext = state.time + 1.2;
  state.npcWindupUntil = 0; state.defendFxUntil = 0; state.dizzyUntil = 0;
  $('ko-screen').classList.add('hidden');
  sfx.bell(); updateSpecialBtn();
}
function updateSpecialBtn() {
  const full = state.player.special >= 100;
  const c = $('btn-c');
  c.textContent = full ? 'ESPECIAL' : 'C';
  c.classList.toggle('special', full);
}

// ------------------------------------------------------------- IA do NPC
function aiTick(dt) {
  const n = state.npc, p = state.player;
  if (n.ko || p.ko) return;
  const fast = state.time < state.npcFastUntil;
  const speed = (0.10 + state.player.wins * 0.012) * (fast ? 1.8 : 1);
  // defesa reativa quando Tahw soca de perto
  n.block = p.punchT > 0.12 && dist() <= RANGE && Math.random() < 0.45 + state.player.wins * 0.04;
  const winding = state.time < state.npcWindupUntil;
  if (winding) { if (dist() > RANGE * 0.85) n.x -= speed * 2.2 * dt; n.block = false; }
  else if (dist() > RANGE * 0.82) { n.x -= speed * dt; n.block = false; }
  else if (Math.random() < dt * 0.25) n.x += speed * dt * 2; // recua às vezes
  n.x = clamp(n.x, p.x + 0.14, 0.88);
  if (state.time >= state.aiNext && dist() <= RANGE) {
    const interval = Math.max(0.55, (1.25 - state.player.wins * 0.09)) * (fast ? 0.5 : 1);
    state.aiNext = state.time + interval * (0.7 + Math.random() * 0.7);
    npcPunch(Math.random() < 0.3 ? 'strong' : 'fast');
  }
  // especial do NPC dispara sozinho
  if (n.special >= 100 || state.time < state.npcInfiniteUntil) {
    if (state.time >= (n.nextSpecial || 0)) {
      n.nextSpecial = state.time + (state.time < state.npcInfiniteUntil ? 2.6 : 1.4);
      if (state.time >= state.npcInfiniteUntil) n.special = 0;
      state.npcWindupUntil = Math.max(state.npcWindupUntil, state.time + 0.8);
      schedule(0.8, () => npcPunch('special')); // telegrafado: dá pra defender
    }
  }
}

// ------------------------------------------------------------- presentes / curtidas
function applyGift(key, diamonds) {
  const n = state.npc;
  switch (key) {
    case 'rose': giftPunch(0.8, 'strong'); break;
    case 'love_you': case 'heart_me': n.hp = Math.min(100, n.hp + 8); sfx.heal(); break;
    case 'gg': [0.8, 1.3, 1.8].forEach(t => giftPunch(t, 'fast')); break;
    case 'heart_hands': state.npcFastUntil = state.time + 8; break;
    case 'mini_dino': n.special = Math.min(100, n.special + 50); break;
    case 'capybara': case 'donut': n.hp = Math.min(100, n.hp + 22); sfx.heal(); break;
    case 'mustache': [0.8, 1.15, 1.5, 1.85, 2.2].forEach(t => giftPunch(t, 'fast')); break;
    case 'super_gg': n.special = 100; break; // IA dispara sozinha
    case 'coconut_tree':
      state.npcWindupUntil = Math.max(state.npcWindupUntil, state.time + 0.8);
      schedule(0.8, () => {
        state.shakeUntil = state.time + 1.2;
        if (state.player.block) { // defendeu: sem tontura
          sfx.block(); state.defendFxUntil = state.time + 0.7; state.defendFxX = state.player.x;
        } else state.dizzyUntil = state.time + 3;
      }); break;
    case 'piranhas': n.hp = 100; sfx.heal(); break;
    case 'galaxy': state.npcInfiniteUntil = state.time + 10; break;
    case 'candy_cane': giftPunch(0.8, 'fast'); break;
    case 'perfume': n.special = Math.min(100, n.special + 30); break;
    case 'fireworks': [0.8, 1.25, 1.7].forEach(t => giftPunch(t, 'fast')); break;
    case 'hood': n.block = true; giftPunch(1.0, 'strong'); break;
    default: { // desconhecido: soco proporcional às moedas, com teto
      const dmg = clamp(Math.round(3 + Math.log10(Math.max(1, diamonds || 1)) * 6), 3, 18);
      state.npcWindupUntil = Math.max(state.npcWindupUntil, state.time + 0.8);
      schedule(0.8, () => {
        if (dist() > RANGE * 0.85) n.x = clamp(state.player.x + RANGE * 0.85, 0.12, 0.88);
        hit(n, state.player, dmg, 'strong'); // defendível igual aos outros
      });
    }
  }
}
function enqueueGift(ev) {
  if (state.giftQueue.length > 40) return; // anti-spam: fila com teto
  state.giftQueue.push(ev);
}
function processGiftQueue() {
  if (state.bannerActive || state.paused || !state.giftQueue.length) return;
  const ev = state.giftQueue.shift();
  const g = GIFTS[ev.giftKey] || GIFTS.other;
  const count = clamp(ev.repeatCount || 1, 1, 10); // combo conta, com teto
  state.bannerActive = true;
  const banner = $('banner');
  const avatar = ev.avatar
    ? '<img class="avatar" src="' + ev.avatar.replace(/"/g, '') + '" alt="">'
    : '<div class="avatar">' + escapeHtml((ev.from || '?').trim().charAt(0).toUpperCase() || '?') + '</div>';
  banner.innerHTML = avatar + '<div>' + escapeHtml(ev.from || 'Visitante') + ' mandou ' +
    g.emoji + ' ' + escapeHtml(ev.giftName || g.label) + (count > 1 ? ' x' + count : '') +
    '<br><small>😈 ' + g.desc + '</small></div>';
  banner.classList.remove('hidden');
  for (let i = 0; i < count; i++) {
    const key = ev.giftKey, dia = ev.diamonds;
    if (i === 0) applyGift(key, dia);
    else schedule(i * 0.9, () => applyGift(key, dia));
  }
  state.bannerUntil = state.time + 2.6;
}
function escapeHtml(s) { return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

function addLikes(count) {
  state.likes += Math.max(0, count || 0);
  while (state.likes >= 100) { // só por marco de 100 (anti-spam)
    state.likes -= 100; state.likeTotal += 100;
    state.player.special = Math.min(100, state.player.special + 35);
    state.npc.special = Math.min(100, state.npc.special + 35);
    sfx.crowd(); updateSpecialBtn();
    showToast('❤️ 100 curtidas! Especial dos dois subiu!');
  }
}
let toastUntil = 0, toastText = '';
function showToast(t) { toastText = t; toastUntil = state.time + 2.4; }

// ------------------------------------------------------------- websocket / conta
let ws = null;
function connectWs() {
  const proto = location.protocol === 'https:' ? 'wss://' : 'ws://';
  ws = new WebSocket(proto + location.host);
  ws.onmessage = (m) => {
    let ev; try { ev = JSON.parse(m.data); } catch (e) { return; }
    if (ev.type === 'status') {
      $('status-text').textContent = ev.state === 'online' ? 'AO VIVO' : ev.message;
      $('status').classList.toggle('online', ev.state === 'online');
    } else if (ev.type === 'gift') enqueueGift(ev);
    else if (ev.type === 'like') addLikes(ev.count);
  };
  ws.onclose = () => setTimeout(connectWs, 3000);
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
};
$('sound-toggle').textContent = 'Som: ' + (state.sound ? 'sim' : 'não');
$('fullscreen').onclick = () => { if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); };
$('start-btn').onclick = () => { audio(); $('start-screen').classList.add('hidden'); state.round = 1; startRound(); };

// ------------------------------------------------------------- pause
function setPaused(v) {
  if (state.phase === 'menu') return;
  state.paused = v;
  $('paused-screen').classList.toggle('hidden', !v);
  $('pause-btn').textContent = v ? '▶' : '⏸';
}
$('pause-btn').onclick = () => setPaused(!state.paused);
$('resume-btn').onclick = () => setPaused(false);
document.addEventListener('visibilitychange', () => { if (document.hidden && state.phase === 'fight') setPaused(true); });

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
bindHold('btn-left', () => { input.left = true; }, () => { input.left = false; });
bindHold('btn-right', () => { input.right = true; }, () => { input.right = false; });

const keys = {};
window.addEventListener('keydown', (e) => {
  if (e.repeat) return; keys[e.key.toLowerCase()] = true;
  if (e.key === 'ArrowLeft') input.left = true;
  if (e.key === 'ArrowRight') input.right = true;
  if (e.key.toLowerCase() === 'j') playerPunch('fast');
  if (e.key.toLowerCase() === 'k') playerPunch('strong');
  if (e.key.toLowerCase() === 'l') { cDownAt = performance.now(); cBlockTimer = setTimeout(() => { input.block = true; }, 200); if (state.player.special < 100) input.block = true; }
  if (e.key.toLowerCase() === 'p' || e.key === 'Escape') setPaused(!state.paused);
});
window.addEventListener('keyup', (e) => {
  keys[e.key.toLowerCase()] = false;
  if (e.key === 'ArrowLeft') input.left = false;
  if (e.key === 'ArrowRight') input.right = false;
  if (e.key.toLowerCase() === 'l') { clearTimeout(cBlockTimer); input.block = false; const cHeld = performance.now() - cDownAt; cDownAt = 0; if (state.player.special >= 100 && cHeld < 200) playerPunch('special'); }
});

// controle Bluetooth estilo PlayStation, sem guia na tela
const padPrev = {};
function pollGamepad() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const gp = [...pads].find(Boolean);
  if (!gp) return;
  const pressed = (i) => !!(gp.buttons[i] && gp.buttons[i].pressed);
  const edge = (name, now, fn) => { if (now && !padPrev[name]) fn(); padPrev[name] = now; };
  edge('square', pressed(2), toggleTestPanel);            // quadrado rosa: painel teste
  edge('x', pressed(0), () => playerPunch('fast'));       // X azul: soco rápido
  edge('circle', pressed(1), () => playerPunch('strong')); // círculo vermelho: soco forte
  // triângulo: segurar defende sempre; toque rápido com barra cheia = especial
  if (pressed(3) && !padPrev.triangle) padPrev.triangleAt = performance.now();
  if (!pressed(3) && padPrev.triangle && state.player.special >= 100 &&
      performance.now() - (padPrev.triangleAt || 0) < 200) playerPunch('special');
  padPrev.triangle = pressed(3);
  if (pressed(3) && (state.player.special < 100 || performance.now() - (padPrev.triangleAt || 0) >= 200)) input.block = true;
  else if (!pressed(3) && !keys['l'] && cDownAt === 0) input.block = false;
  edge('start', pressed(9), () => setPaused(!state.paused)); // Start: pause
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
  b.textContent = g.emoji + ' ' + g.label;
  b.onclick = () => sendWs({ type: 'demo', gift: key, from: $('test-name').value || 'Teste' });
  testGrid.appendChild(b);
}
$('test-likes').onclick = () => sendWs({ type: 'demoLike', count: 100, from: $('test-name').value || 'Teste' });
$('test-special').onclick = () => { state.player.special = 100; updateSpecialBtn(); };

// ------------------------------------------------------------- desenho pixel art
function px(x, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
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
function drawFighter(f, floorY, isPlayer) {
  const s = Math.min(W, H) / 340; // escala pixel
  const x = f.x * W;
  const bob = f.ko ? 0 : Math.sin(state.time * 5 + f.bobSeed) * 3 * s;
  const hurt = f.hurtT > 0 && Math.floor(state.time * 18) % 2 === 0;
  const skin = hurt ? '#ffffff' : f.skin;
  const dizzy = isPlayer && state.time < state.dizzyUntil;
  ctx.save();
  ctx.translate(x, floorY);
  if (f.ko) { // caído
    const fall = Math.min(1, f.koT * 2.2);
    ctx.rotate(-f.dir * fall * Math.PI / 2 * 0.92);
  }
  ctx.scale(f.dir, 1);
  const u = 6 * s; // unidade pixel
  // pernas/shorts
  px(-3.4 * u, -7 * u + bob * 0.3, 2.6 * u, 7 * u, skin);
  px(1.2 * u, -7 * u + bob * 0.3, 2.6 * u, 7 * u, skin);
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
  px(1.8 * u, headY + 2.2 * u, 1.1 * u, 1.1 * u, '#141414'); // olho
  px(1.6 * u, headY + 4.6 * u, 2.2 * u, 0.8 * u, '#5d2b12'); // boca
  if (dizzy) { px(1.4 * u, headY + 1.8 * u, 2 * u, 0.6 * u, '#141414'); }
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
    px(-3.2 * u, headY + 4.2 * u, 6.8 * u, 2.4 * u, '#4e342e'); // barba
    px(-3.2 * u, headY - 0.8 * u, 6.8 * u, 1.4 * u, '#37474f'); // cabelo curto
  }
  // braços/luvas: soco estende, defesa sobe, guarda respira
  const punching = f.punchT > 0;
  const ext = punching ? Math.sin((0.28 - f.punchT) / 0.28 * Math.PI) : 0;
  const reach = (f.punchKind === 'special' ? 13 : f.punchKind === 'strong' ? 10.5 : 8.5) * u * ext;
  const gloveY = -17.5 * u + bob;
  // braço de trás (guarda)
  px(-5.6 * u, gloveY + 1 * u, 3.4 * u, 2.2 * u, skin);
  px(-3.4 * u, gloveY - (f.block ? 2.6 * u : 0.6 * u), 4.2 * u, 4.2 * u, f.glove);
  // braço da frente (windup do NPC: luva puxada pra trás e piscando = aviso)
  const windup = !isPlayer && state.time < state.npcWindupUntil && !punching;
  const gx = 3.4 * u + reach - (windup ? 2.2 * u : 0), gy = gloveY - (f.block ? 2.8 * u : 0) - (windup ? 1.6 * u : 0) + (punching ? 0 : Math.sin(state.time * 5 + f.bobSeed) * 0.7 * u);
  px(2.8 * u, gy + 1.2 * u, Math.max(2.4 * u, reach + 1.2 * u), 2.4 * u, skin);
  px(gx, gy, 4.8 * u, 4.8 * u, windup && Math.floor(state.time * 10) % 2 === 0 ? '#ffd54f' : f.glove);
  px(gx + 0.8 * u, gy + 0.7 * u, 1.6 * u, 1.2 * u, 'rgba(255,255,255,0.55)');
  if (f.punchKind === 'special' && punching) { // rastro do especial
    px(gx - 7 * u, gy + 1.4 * u, 7 * u, 2 * u, 'rgba(255,213,79,0.8)');
    px(gx + 4.8 * u, gy - 1 * u, 2.4 * u, 6.8 * u, 'rgba(255,213,79,0.9)');
  }
  ctx.restore();
  if (dizzy && !f.ko) { // estrelinhas de tonto
    ctx.font = Math.round(20 * s) + 'px serif'; ctx.textAlign = 'center';
    ctx.fillText('💫', x + Math.sin(state.time * 6) * 26 * s, floorY - 27 * u);
  }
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
  ctx.strokeText('NPC', W - pad, top); ctx.fillText('NPC', W - pad, top);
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
  ctx.fillText('ROUND ' + state.round + ' • ' + state.player.wins + ' x ' + state.npc.wins, W / 2, top + 62);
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
function drawLegend() {
  if (state.bannerActive) return; // some durante o banner
  const arcadeH = 112;
  const boxW = Math.min(300, W * 0.62), lineH = 19, lines = 4;
  const x = 8, y = H - arcadeH - lines * lineH - 14;
  ctx.fillStyle = 'rgba(10,6,30,0.55)';
  ctx.fillRect(x, y, boxW, lines * lineH + 10);
  ctx.font = '700 13px Arial'; ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(255,255,255,0.92)';
  const total = LEGEND.length * lineH;
  const off = (state.legendScroll % total);
  for (let i = 0; i < lines + 1; i++) {
    const idx = Math.floor((off + i * lineH) / lineH) % LEGEND.length;
    const yy = y + 18 + i * lineH - (off % lineH);
    if (yy > y + 8 && yy < y + lines * lineH + 8) ctx.fillText(LEGEND[idx], x + 8, yy, boxW - 14);
  }
}
function draw() {
  ctx.save();
  if (state.time < state.shakeUntil) ctx.translate((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 10);
  px(-20, -20, W + 40, H + 40, '#1b0f3d');
  const floorY = H - 112 - Math.max(70, H * 0.10);
  drawCrowd(96, Math.max(90, floorY - H * 0.34 - 96));
  drawRing(floorY);
  drawFighter(state.player, floorY, true);
  drawFighter(state.npc, floorY, false);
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
  ctx.restore();
  drawHud();
  if (state.phase === 'fight') drawLegend();
  if (state.phase === 'ko') {
    ctx.textAlign = 'center';
    ctx.font = '900 ' + Math.round(clamp(W * 0.13, 44, 96)) + 'px Arial';
    ctx.fillStyle = '#ff1744'; ctx.strokeStyle = '#fff59d'; ctx.lineWidth = 8;
    ctx.strokeText('NOCAUTE!', W / 2, H * 0.34); ctx.fillText('NOCAUTE!', W / 2, H * 0.34);
  }
}

// ------------------------------------------------------------- loop ~30fps
let last = performance.now(), acc = 0;
function frame(now) {
  requestAnimationFrame(frame);
  if (now - last < 1000 / 30) return; // teto de 30 FPS pra transmissão
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  pollGamepad();
  if (!state.paused && state.phase !== 'menu') {
    state.time += dt;
    state.legendScroll += dt * 14;
    const p = state.player, n = state.npc;
    p.cool = Math.max(0, p.cool - dt);
    for (const f of [p, n]) {
      f.punchT = Math.max(0, f.punchT - dt);
      f.hurtT = Math.max(0, f.hurtT - dt);
      if (f.ko) f.koT += dt;
    }
    // ações agendadas (presentes esperam no pause porque time congela)
    state.script = state.script.filter(a => { if (state.time >= a.at) { a.fn(); return false; } return true; });
    processGiftQueue();
    if (state.bannerActive && state.time >= state.bannerUntil) {
      state.bannerActive = false; $('banner').classList.add('hidden');
    }
    if (state.phase === 'fight') {
      p.block = input.block && state.time >= state.dizzyUntil;
      const move = 0.26 * dt;
      if (state.time >= state.dizzyUntil && !p.block) {
        if (input.left) p.x -= move;
        if (input.right) p.x += move;
      }
      p.x = clamp(p.x, 0.12, n.x - 0.14);
      aiTick(dt);
      if (p.special >= 100 || n.special >= 100) updateSpecialBtn();
    } else if (state.phase === 'ko' && state.time - state.koAt > 4) {
      state.round++; startRound(); // próximo round automático
    }
  } else if (state.phase === 'menu') {
    state.time += dt; // plateia/lutadores respirando atrás do menu
  }
  draw();
}
requestAnimationFrame(frame);
updateSpecialBtn();

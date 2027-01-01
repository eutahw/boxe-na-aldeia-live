'use strict';
/* Smoke test: sobe o servidor sem conectar no TikTok e confere página,
 * /health, demo de presente/curtidas, regras do jogo e que conta/sala não vazam. */
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const root = path.join(__dirname, '..');
const game = fs.readFileSync(path.join(root, 'public/game.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'public/index.html'), 'utf8');
const serverSrc = fs.readFileSync(path.join(root, 'server.js'), 'utf8');
const render = fs.readFileSync(path.join(root, 'render.yaml'), 'utf8');

// especificação do Tahw
assert(game.includes("fighter('TAHW'") && game.includes("fighter('NPC'"), 'Tahw esquerda x NPC direita');
assert(game.includes("'#e53935'") && game.includes("'#1e88e5'"), 'luvas vermelhas x azuis');
assert(game.includes('cocar azul'), 'cocar azul do Tahw');
assert(game.includes("playerPunch('fast')") && game.includes("playerPunch('strong')"), 'A rápido, B forte');
assert(game.includes("c.textContent = full ? 'ESPECIAL' : 'C'"), 'C vira ESPECIAL com barra cheia');
assert(game.includes('especial do NPC dispara sozinho'), 'especial do NPC automático');
assert(game.includes('while (state.likes >= 100)'), 'curtidas só por marco de 100');
assert(game.includes('state.player.special + 35') && game.includes('state.npc.special + 35'),
  '100 curtidas sobem o especial dos dois');
assert(game.includes("case 'rose':") && game.includes("giftPunch(0.8, 'strong')"), 'Rosa = soco forte telegrafado do NPC');
assert(game.includes("case 'gg':") && game.includes('[0.8, 1.3, 1.8]'), 'GG = combo de 3 socos telegrafados');
assert(!game.includes('guaranteed'), 'nenhum dano garantido/inevitável');
assert(game.includes('dmg * 0.15') && game.includes('DEFENDEU!'), 'defesa reduz pra chip com feedback');
assert(game.includes('npcWindupUntil'), 'telegrafia do soco de presente');
assert(game.includes('if (state.player.block)'), 'Coqueiro defendível (sem tontura)');
assert(game.includes('npcFastUntil = state.time + 8'), 'Mãos coração = NPC rápido 8s');
assert(game.includes("case 'mini_dino':") && game.includes('n.special + 50'), 'Mini Dino = especial +metade');
assert(game.includes("case 'piranhas': n.hp = 100"), 'Corgi = NPC vida cheia');
assert(game.includes('npcInfiniteUntil = state.time + 10'), 'Galáxia = especial infinito 10s');
assert(game.includes('dizzyUntil = state.time + 3'), 'Coqueiro = Tahw tonto 3s');
assert(game.includes('Math.log10') && game.includes('clamp(Math.round'), 'desconhecido proporcional com teto');
assert(game.includes('giftQueue.length > 40'), 'fila de presentes com teto (anti-spam)');
assert(game.includes('difficulty = () => 1 + state.player.wins'), 'dificuldade sobe quando Tahw vence');
assert(game.includes("state.phase = 'ko'") && game.includes('state.round++; startRound()'),
  'nocaute e próximo round automático');
assert(game.includes('1000 / 30'), 'teto de 30 FPS');
assert(game.includes("edge('square', pressed(2), toggleTestPanel)"), 'quadrado rosa abre painel teste');
assert(game.includes("edge('x', pressed(0)") && game.includes("edge('circle', pressed(1)") &&
  game.includes('pressed(3)') && game.includes("edge('start', pressed(9)"),
  'controle: X/círculo/triângulo/Start');
assert(game.includes('drawCrowd') && game.includes('drawRing') && game.includes("'VS'"),
  'pixel art: plateia, ringue, VS');
assert(game.includes('test-likes') && html.includes('+100 curtidas'), 'painel teste com curtidas');
assert(html.includes('LUTAR!') && html.includes('id="btn-a"') && html.includes('id="btn-c"'),
  'tela inicial e botões arcade A/B/C');
assert(!html.includes('eutahw') && !html.includes('cortes_ptx13'), 'handles fora da tela');
assert(serverSrc.includes("setStatus('online', 'AO VIVO')"), 'status só AO VIVO, sem @');
assert(serverSrc.includes('skipFetchRoomIdFromEulerRoute = true'), 'rota Euler roomId sempre desligada');
assert(serverSrc.includes('function noteLiveEvent') && serverSrc.includes('lastEventSecondsAgo'),
  'AO VIVO só com evento real da sala');
assert(serverSrc.includes("app: 'boxe-na-aldeia'"), 'app boxe-na-aldeia no /health');
assert(render.includes('name: boxe-na-aldeia-live') && render.includes('TIKTOK_USERNAME'),
  'render.yaml adaptado');
assert(!/SIGN_API_KEY\s*\n\s*value:/.test(render), 'render.yaml sem valor de chave');

async function main() {
  const port = 3219;
  const child = spawn('node', ['server.js'], {
    cwd: root,
    env: { ...process.env, PORT: String(port), DISABLE_TIKTOK_CONNECT: '1' },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  try {
    await new Promise((resolve, reject) => {
      const to = setTimeout(() => reject(new Error('servidor não subiu')), 8000);
      child.stdout.on('data', (d) => { if (String(d).includes('rodando')) { clearTimeout(to); resolve(); } });
      child.on('exit', () => reject(new Error('servidor saiu')));
    });
    const health = await (await fetch('http://localhost:' + port + '/health')).json();
    assert.strictEqual(health.ok, true);
    assert.strictEqual(health.app, 'boxe-na-aldeia');
    assert(!JSON.stringify(health).includes('eutahw'), '/health não vaza conta');
    const page = await (await fetch('http://localhost:' + port + '/')).text();
    assert(page.includes('Boxe na Aldeia'), 'página do jogo');
    const demo = await (await fetch('http://localhost:' + port + '/api/demo', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gift: 'rose', from: 'Teste' })
    })).json();
    assert.strictEqual(demo.ok, true);
    assert.strictEqual(demo.event.giftKey, 'rose');
    const likes = await (await fetch('http://localhost:' + port + '/api/demo', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ like: true, count: 100, from: 'Teste' })
    })).json();
    assert.strictEqual(likes.ok, true);
    assert.strictEqual(likes.event.type, 'like');
    assert.strictEqual(likes.event.count, 100);
    console.log('smoke ok');
  } finally {
    child.kill('SIGTERM');
  }
}
main().catch((e) => { console.error(e); process.exit(1); });

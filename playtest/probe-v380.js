const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
let html = fs.readFileSync('/home/hatch/workspace/cinder-keep/Cinder_Keep.html', 'utf8');
console.log("VERSION 0.38.0:", html.includes("VERSION='0.38.0'") ? 'OK' : 'MISSING');
html = html.replace("(()=>{'use strict';", "'use strict';");
html = html.replace("const cv=$('#board'),ctx=cv.getContext('2d');",
  "let cv=$('#board'),ctx=cv.getContext('2d');window.__setCtx=c=>{ctx=c};");
html = html.replace('})();\n</script>',
  'window.__getG=()=>G;window.__start=startQuest;window.__fight=fight;window.__mon=()=>MON;window.__mpose=()=>MPOSE;window.__free=freePrisonerAt;window.__advance=advance;window.__stubTray=()=>{DD.throw=async()=>{};DD.mark=()=>{}};\n</script>');
const vc = new VirtualConsole(); const errs = [];
vc.on('jsdomError', e => { const m = String(e.detail && e.detail.message || e); if (!/Not implemented|getContext|setTransform/.test(m)) errs.push(m); });
const dom = new JSDOM(html, { url: 'https://localhost/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
const { window } = dom;
const sleep = ms => new Promise(r => setTimeout(r, ms));

function bfs(G, blocked) {
  const { W, H, grid, water, crossings } = G;
  const pass = (x, y) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return false;
    const k = y * W + x;
    if (blocked && blocked.has(k)) return false;
    if (water.has(k) && !crossings.has(k)) return false;
    return grid[y][x] !== 0;
  };
  const start = G.q.start[0];
  const boss = G.monsters.find(m => window.__mon()[m.type] && window.__mon()[m.type].boss);
  const seen = new Set([start[1] * W + start[0]]); const q = [[start[0], start[1]]];
  while (q.length) {
    const [x, y] = q.shift();
    if (x === boss.x && y === boss.y) return true;
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = x + dx, ny = y + dy, k = ny * W + nx;
      if (pass(nx, ny) && !seen.has(k)) { seen.add(k); q.push([nx, ny]); }
    }
  }
  return false;
}

async function drivePhase(maxMs) {
  const t0 = Date.now();
  // first wait for the phase to actually begin (advance() is async)
  while (Date.now() - t0 < 15000) {
    const G = window.__getG();
    const bt = window.document.querySelector('#battle');
    if (G.phase === 'monsters' || !bt.hidden) break;
    await sleep(200);
  }
  while (Date.now() - t0 < maxMs) {
    const G = window.__getG();
    const bt = window.document.querySelector('#battle');
    if (G.phase !== 'monsters' && !G.busy && bt.hidden) return true;
    const b = window.document.querySelector('#bBtn');
    if (b && !b.hidden && !bt.hidden) b.click();
    await sleep(400);
  }
  return false;
}

(async () => {
  await sleep(2500);
  const start = window.__start, G = () => window.__getG(), MON = window.__mon(), MP = window.__mpose();

  const types = ['gob', 'bat', 'skel', 'orc', 'chief', 'warden', 'castellan', 'warlord', 'prisoner', 'zargon'];
  console.log('MPOSE lengths:', types.map(t => t + ':' + (MP[t] ? Math.round(MP[t].a.length / 1024) + '/' + Math.round(MP[t].d.length / 1024) : 'MISSING')).join(' '));
  console.log('MPOSE complete incl prisoner+zargon:', types.every(t => MP[t] && MP[t].a.length > 30000 && MP[t].d.length > 30000) ? 'PASS' : 'FAIL');

  for (let qi = 0; qi < 3; qi++) { start(qi); await sleep(300); console.log(`quest ${qi + 1} (${G().q.name}) loads:`, G().grid ? 'OK' : 'FAIL'); }

  start(1); await sleep(300);
  const boss2 = G().monsters.find(m => MON[m.type].boss);
  console.log('Q2 boss is Zargon hp12:', boss2 && boss2.type === 'zargon' && MON.zargon.hp === 12 ? 'PASS' : 'FAIL', boss2 && boss2.type);

  start(2); await sleep(300);
  const g = G();
  const bridgeTiles = new Set([...g.crossings.keys()].filter(k => g.crossings.get(k) === 'bridge'));
  const springTiles = new Set([...g.crossings.keys()].filter(k => g.crossings.get(k) === 'spring'));
  console.log('Q3 routes: both', bfs(g, null), '| routeB only', bfs(g, bridgeTiles), '| routeA only', bfs(g, springTiles), '| sealed (must be false)', bfs(g, new Set([...bridgeTiles, ...springTiles])));

  // --- Ally flow --- (dice-tray animation stubbed: its canvas code is flaky under jsdom; damage math in fight() is unaffected)
  window.__stubTray();
  const freed = window.__free(3, 14);
  console.log('free Lysa at her gate:', freed ? 'PASS' : 'FAIL', '| allies:', g.allies.length, g.allies[0] && g.allies[0].name, '| potions:', g.potions);
  const ally = g.allies[0];
  const gob = g.monsters.find(m => m.type === 'gob' && !m.dead);
  let allyDealt = false;
  for (let round = 0; round < 4 && !allyDealt; round++) {
    gob.dead = false; gob.hp = gob.max; gob.x = ally.x + 1; gob.y = ally.y; gob.dx = gob.x; gob.dy = gob.y; gob.alert = true;
    g.cur = g.heroes.length - 1;
    window.__advance();
    const drove = await drivePhase(90000);
    if (!drove) { console.log('phase drive timeout in round', round); break; }
    if (gob.hp < gob.max || gob.dead) allyDealt = true;
  }
  console.log('ally attacks adjacent goblin (damage within 4 rounds):', allyDealt ? 'PASS' : 'FAIL', '| goblin hp now', gob.hp, 'dead:', !!gob.dead, '| ally hp', ally.hp, 'alive:', ally.alive);

  // --- Monster targets the ally ---
  const orc = g.monsters.find(m => m.type === 'orc' && !m.dead);
  for (const h of g.heroes) { h.x = 30; h.y = 28; h.dx = 30; h.dy = 28; }
  let allyHurt = false;
  for (let round = 0; round < 4 && !allyHurt && ally.alive; round++) {
    orc.dead = false; orc.hp = orc.max; orc.x = ally.x + 1; orc.y = ally.y; orc.dx = orc.x; orc.dy = orc.y; orc.alert = true;
    const before = ally.hp;
    g.cur = g.heroes.length - 1;
    window.__advance();
    const drove = await drivePhase(90000);
    if (!drove) { console.log('phase drive timeout in orc round', round); break; }
    if (ally.hp < before || !ally.alive) allyHurt = true;
  }
  console.log('orc engages the ally (ally takes damage within 4 rounds):', allyHurt ? 'PASS' : 'FAIL', '| ally hp', ally.hp, 'alive:', ally.alive);

  console.log('real JS errors:', errs.length ? errs.slice(0, 4) : 'none');
  process.exit(0);
})().catch(e => { console.log('PROBE CRASH:', e.message, e.stack && e.stack.split('\n')[1]); process.exit(1); });

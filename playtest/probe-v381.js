const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
let html = fs.readFileSync('/home/hatch/workspace/cinder-keep/Cinder_Keep.html', 'utf8');
console.log("VERSION 0.38.1:", html.includes("VERSION='0.37.0'") ? 'OK' : 'MISSING');
html = html.replace("(()=>{'use strict';", "'use strict';");
html = html.replace("const cv=$('#board'),ctx=cv.getContext('2d');",
  "let cv=$('#board'),ctx=cv.getContext('2d');window.__setCtx=c=>{ctx=c};");
html = html.replace('})();\n</script>',
  'window.__getG=()=>G;window.__start=startQuest;window.__mon=()=>MON;\n</script>');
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
  const boss = G.monsters.find(m => m.boss || (window.__mon()[m.type] && window.__mon()[m.type].boss));
  if (!boss) return { err: 'no boss found' };
  const seen = new Set([start[1] * W + start[0]]); const q = [[start[0], start[1]]];
  while (q.length) {
    const [x, y] = q.shift();
    if (x === boss.x && y === boss.y) return { reach: true };
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = x + dx, ny = y + dy, k = ny * W + nx;
      if (pass(nx, ny) && !seen.has(k)) { seen.add(k); q.push([nx, ny]); }
    }
  }
  return { reach: false, seen: seen.size };
}

(async () => {
  await sleep(2500);
  const start = window.__start, G = () => window.__getG();

  for (let qi = 0; qi < 3; qi++) {
    start(qi); await sleep(400);
    console.log(`quest ${qi + 1} (${G().q.name}) loads:`, G().grid ? 'OK' : 'FAIL', '| size', G().W + 'x' + G().H);
  }

  start(2); await sleep(400);
  const g = G(), MON = window.__mon();
  const startTile = g.q.start[0];
  console.log('party spawns outdoors (terrain at start):', g.terrain.get(startTile[1] * g.W + startTile[0]) || 'stone');
  console.log('water tiles:', g.water.size, '| crossings:', [...g.crossings.values()].filter((v, i, a) => a.indexOf(v) === i).join(','));
  const bridgeTiles = new Set([...g.crossings.keys()].filter(k => g.crossings.get(k) === 'bridge'));
  const springTiles = new Set([...g.crossings.keys()].filter(k => g.crossings.get(k) === 'spring'));
  console.log('BFS both crossings open:', JSON.stringify(bfs(g, null)));
  console.log('BFS bridge blocked (route B only):', JSON.stringify(bfs(g, bridgeTiles)));
  console.log('BFS spring blocked (route A only):', JSON.stringify(bfs(g, springTiles)));
  console.log('BFS all crossings blocked (must fail):', JSON.stringify(bfs(g, new Set([...bridgeTiles, ...springTiles]))));

  console.log('prisoners:', g.prisoners.length, JSON.stringify(g.prisoners.map(p => ({ x: p.x, y: p.y, reward: p.reward || p.gift || p.type || '?' }))));
  console.log('prisoners in monsters list:', g.monsters.some(m => m.type === 'prisoner') ? 'FAIL' : 'OK (separate)');
  const boss = g.monsters.find(m => MON[m.type] && MON[m.type].boss);
  console.log('boss:', boss ? boss.type : 'none', '| MON.warlord:', JSON.stringify(MON.warlord));
  const comp = {};
  for (const m of g.monsters) comp[m.type] = (comp[m.type] || 0) + 1;
  console.log('monster composition:', JSON.stringify(comp));
  console.log('real JS errors:', errs.length ? errs.slice(0, 4) : 'none');
  process.exit(0);
})().catch(e => { console.log('PROBE CRASH:', e.message); process.exit(1); });

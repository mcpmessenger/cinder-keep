const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
let html = fs.readFileSync('/home/hatch/workspace/cinder-keep/Cinder_Keep.html', 'utf8');
console.log('VERSION 0.20.0:', html.includes("VERSION='0.20.0'") ? 'OK' : 'MISSING');
console.log('old popup gone:', !html.includes('Move beside it first') ? 'PASS' : 'FAIL');
html = html.replace("(()=>{'use strict';", "'use strict';");
html = html.replace("const cv=$('#board'),ctx=cv.getContext('2d');",
  "let cv=$('#board'),ctx=cv.getContext('2d');window.__setCtx=c=>{ctx=c};");
html = html.replace('})();\n</script>',
  'window.__getG=()=>G;window.__start=startQuest;window.__onTap=onTap;window.__reach=computeReach;window.__pass=passable;\n</script>');
const vc = new VirtualConsole(); const errs = [];
vc.on('jsdomError', e => { const m = String(e.detail && e.detail.message || e); if (!/Not implemented|getContext|setTransform/.test(m)) errs.push(m); });
const dom = new JSDOM(html, { url: 'https://localhost/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
const { window } = dom;
const sleep = ms => new Promise(r => setTimeout(r, ms));
function placeMonster(G, h, dist) {
  const m = G.monsters.find(x => !x.dead);
  for (let y = 0; y < G.H; y++) for (let x = 0; x < G.W; x++) {
    if (Math.abs(x - h.x) + Math.abs(y - h.y) !== dist) continue;
    if (!window.__pass(x, y) || !G.exp[y][x]) continue;
    if (G.heroes.some(a => a.alive && a.x === x && a.y === y)) continue;
    if (G.monsters.some(a => !a.dead && a !== m && a.x === x && a.y === y)) continue;
    m.x = x; m.y = y; m.dx = x; m.dy = y; G.vis[y][x] = 1;
    return m;
  }
  return null;
}
async function driveBattle(maxMs) {
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) {
    const bt = window.document.querySelector('#battle');
    if (bt.hidden && !window.__getG().busy) return true;
    const b = window.document.querySelector('#bBtn');
    if (b && !b.hidden && !bt.hidden) b.click();
    await sleep(600);
  }
  return false;
}
(async () => {
  await sleep(300);
  window.__start(0);
  await sleep(3200);
  let G = window.__getG();
  const h = G.heroes[G.cur];
  // TEST 1: act phase, monster 3 away, tap it -> move in + attack
  G.phase = 'act'; G.rolled = true; G.acted = false; G.busy = false; G.moves = 10;
  const m1 = placeMonster(G, h, 3);
  window.__reach();
  console.log('T1 setup:', m1 ? `monster at ${m1.x},${m1.y} hero at ${h.x},${h.y} reach=${G.reach.size}` : 'NO TILE FOUND');
  if (m1) {
    window.__onTap(m1.x, m1.y);
    await sleep(2500);
    const opened = !window.document.querySelector('#battle').hidden;
    const adj = Math.abs(h.x - m1.x) + Math.abs(h.y - m1.y) === 1;
    console.log('T1 moved adjacent:', adj ? 'PASS' : 'FAIL', '| battle opened:', opened ? 'PASS' : 'FAIL', '| moves left:', G.moves);
    if (opened) await driveBattle(25000);
    G = window.__getG();
    console.log('T1 after fight: acted=', G.acted, 'busy=', G.busy);
  }
  // TEST 2: roll phase, monster 3 away, tap it -> auto-roll + move in + attack
  G = window.__getG();
  const h2 = G.heroes[G.cur];
  G.phase = 'roll'; G.rolled = false; G.acted = false; G.busy = false; G.moves = 0; G.reach = new Map();
  const m2 = placeMonster(G, h2, 3);
  console.log('T2 setup:', m2 ? `monster at ${m2.x},${m2.y} hero at ${h2.x},${h2.y}` : 'NO TILE FOUND');
  if (m2) {
    window.__onTap(m2.x, m2.y);
    await sleep(5000);
    G = window.__getG();
    const opened = !window.document.querySelector('#battle').hidden;
    const adj = Math.abs(h2.x - m2.x) + Math.abs(h2.y - m2.y) === 1;
    console.log('T2 rolled:', G.rolled ? 'PASS' : 'FAIL', '| moved adjacent:', adj ? 'PASS' : 'FAIL', '| battle opened:', opened ? 'PASS' : 'FAIL', '| mdice:', G.mdice);
    if (opened) await driveBattle(25000);
  }
  // TEST 3: unreachable monster, 2 moves -> no move, no battle, toast path
  G = window.__getG();
  const h3 = G.heroes[G.cur];
  G.phase = 'act'; G.rolled = true; G.acted = false; G.busy = false; G.moves = 2;
  const m3 = placeMonster(G, h3, 5);
  window.__reach();
  console.log('T3 setup:', m3 ? `monster at ${m3.x},${m3.y} hero at ${h3.x},${h3.y}` : 'NO TILE FOUND');
  if (m3) {
    const px = h3.x, py = h3.y;
    window.__onTap(m3.x, m3.y);
    await sleep(1200);
    G = window.__getG();
    const stayed = h3.x === px && h3.y === py;
    const noBattle = window.document.querySelector('#battle').hidden;
    console.log('T3 unreachable handled:', (stayed && noBattle && !G.busy) ? 'PASS' : 'FAIL', '| stayed:', stayed, 'noBattle:', noBattle);
  }
  console.log('real JS errors:', errs.length ? errs.slice(0, 3) : 'none');
  process.exit(0);
})();

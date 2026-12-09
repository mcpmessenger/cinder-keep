const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
let html = fs.readFileSync('/home/hatch/workspace/cinder-keep/Cinder_Keep.html', 'utf8');
html = html.replace("(()=>{'use strict';", "'use strict';");
html = html.replace("const cv=$('#board'),ctx=cv.getContext('2d');",
  "let cv=$('#board'),ctx=cv.getContext('2d');window.__setCtx=c=>{ctx=c};");
html = html.replace('})();\n</script>',
  'window.__getG=()=>G;window.__start=startQuest;window.__onTap=onTap;\n</script>');
const vc = new VirtualConsole(); const errs = [];
vc.on('jsdomError', e => { const m = String(e.detail && e.detail.message || e); if (!/Not implemented|getContext|setTransform/.test(m)) errs.push(m); });
const dom = new JSDOM(html, { url: 'https://localhost/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
const { window } = dom;
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  await sleep(300);
  console.log('VERSION 0.17.0:', html.includes("VERSION='0.17.0'") ? 'OK' : 'MISSING');
  window.__start(0);
  await sleep(3200);
  let G = window.__getG();
  console.log('start: phase=', G.phase, 'rolled=', G.rolled, 'busy=', G.busy);
  // TEST A: tap a tile before rolling -> auto-roll
  const h = G.heroes[G.cur];
  window.__onTap(h.x + 2, h.y);
  await sleep(3000);
  G = window.__getG();
  console.log('TEST A auto-roll:', (G.rolled && G.phase === 'act' && G.moves === G.mdice[0] + G.mdice[1] && G.moves > 0) ? 'PASS' : 'FAIL', '| rolled=', G.rolled, 'phase=', G.phase, 'mdice=', G.mdice, 'moves=', G.moves);
  // TEST B: attack first, then roll
  G.phase = 'roll'; G.rolled = false; G.acted = false; G.busy = false; G.moves = 0;
  const m = G.monsters.find(x => !x.dead) || G.monsters[0];
  m.dead = false; m.x = h.x + 1; m.y = h.y; m.dx = m.x; m.dy = m.y; G.vis[m.y][m.x] = 1;
  window.__onTap(m.x, m.y);
  await sleep(800);
  console.log('TEST B battle opened:', !window.document.querySelector('#battle').hidden ? 'YES' : 'NO');
  // drive the fight: click Roll/Continue whenever armed, until the battle closes
  for (let i = 0; i < 24; i++) {
    const bt = window.document.querySelector('#battle');
    if (bt.hidden && !window.__getG().busy) break;
    const b = window.document.querySelector('#bBtn');
    if (b && !b.disabled && !bt.hidden) b.click();
    await sleep(700);
  }
  await sleep(600);
  G = window.__getG();
  console.log('TEST B after attack:', (G.phase === 'roll' && G.rolled === false && G.acted === true) ? 'PASS' : 'FAIL', '| phase=', G.phase, 'rolled=', G.rolled, 'acted=', G.acted);
  // wait for the fight tail to fully release busy
  for (let i = 0; i < 20 && window.__getG().busy; i++) await sleep(500);
  console.log('B2 wait: busy released after poll, busy=', window.__getG().busy);
  // then the same tap-to-roll still works after attacking
  const monAtTile = G.monsters.find(x => !x.dead && x.x === h.x && x.y === h.y + 2);
  console.log('B2 diag: cur=', G.cur, 'busy=', G.busy, 'phase=', G.phase, 'monsterAtTapTile=', !!monAtTile, 'heroPos=', h.x, h.y);
  window.__onTap(h.x, h.y + 2);
  await sleep(1200);
  G = window.__getG();
  console.log('B2 mid: cur=', G.cur, 'phase=', G.phase, 'rolled=', G.rolled, 'moves=', G.moves, 'reach=', G.reach ? G.reach.size : -1);
  await sleep(2500);
  G = window.__getG();
  console.log('TEST B2 roll-after-attack:', (G.rolled && G.phase === 'act' && G.moves > 0) ? 'PASS' : 'FAIL', '| cur=', G.cur, 'phase=', G.phase, 'moves=', G.moves);
  console.log('real JS errors:', errs.length ? errs.slice(0, 3) : 'none');
  process.exit(0);
})();

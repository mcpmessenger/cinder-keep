const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
const game = fs.readFileSync('/home/hatch/workspace/cinder-keep/Cinder_Keep_giftest.html', 'utf8');
const stub = fs.readFileSync('/home/hatch/workspace/cinder-keep/playtest/probe.js', 'utf8');
const STUB = stub.split('const STUB = `')[1].split('`;')[0];
let h = game.replace('<script>\n(()=>{', STUB + '\n<script>\n(()=>{');
h = h.replace("(()=>{'use strict';", "'use strict';");
h = h.replace('})();\n</script>', 'window.__getG=()=>G;window.__fns={startQuest,rollMove,onTap,endTurn,monAt};\n</script>');
const vc = new VirtualConsole();
vc.on('jsdomError', e => console.log('JSDOMERR:', e.message.split('\n')[0]));
const dom = new JSDOM(h, { url: 'https://localhost/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
const { window } = dom;
window.addEventListener('error', e => console.log('WINERR:', e.message));
process.on('unhandledRejection', e => console.log('UNHANDLED:', e && e.message));
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  await sleep(700);
  const F = window.__fns;
  F.startQuest(0);
  await sleep(500);
  F.rollMove();
  for (let i = 0; i < 40; i++) { await sleep(250); const g2 = window.__getG(); if (!g2.busy && g2.moves > 0) break; }
  let G = window.__getG();
  console.log('phase', G.phase, 'moves', G.moves);
  const h0 = G.heroes[0];
  const mon = G.monsters.filter(m => !m.dead).sort((a, b) => (Math.abs(a.x - h0.x) + Math.abs(a.y - h0.y)) - (Math.abs(b.x - h0.x) + Math.abs(b.y - h0.y)))[0];
  if (!mon) { console.log('NO MONSTER'); process.exit(1); }
  h0.x = mon.x - 1; h0.y = mon.y;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (G.vis[mon.y + dy]) G.vis[mon.y + dy][mon.x + dx] = true; }
  console.log('Brann teleported next to', mon.type, 'at', mon.x, mon.y);
  F.onTap(mon.x, mon.y);
  await sleep(400);
  const bsec = window.document.querySelector('#battle');
  console.log('battle open:', bsec && !bsec.hidden);
  const dice = window.document.querySelectorAll('#bTray .ddie');
  console.log('foe art:', window.document.querySelector('#bFoeArt').innerHTML.slice(0, 40));
  console.log('tray dice:', dice.length, 'faces total:', window.document.querySelectorAll('#bTray .face').length);
  console.log('dice hidden before roll:', [...dice].every(d => d.style.visibility === 'hidden'));
  const btn = window.document.querySelector('#bBtn');
  if (btn && !btn.hidden) { btn.click(); console.log('clicked Roll'); }
  await sleep(6000);
  G = window.__getG();
  const res = window.document.querySelector('#bResult').textContent;
  console.log('result text:', JSON.stringify(res));
  console.log('mon hp:', mon.hp, '/', mon.max, '| battle still open:', !bsec.hidden);
  const rings = window.document.querySelectorAll('#bTray .ring.on').length;
  console.log('lit rings:', rings);
  process.exit(0);
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });

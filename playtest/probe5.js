const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
const game = fs.readFileSync('/home/hatch/workspace/cinder-keep/Cinder_Keep.html', 'utf8');
const stub = fs.readFileSync('/home/hatch/workspace/cinder-keep/playtest/probe.js', 'utf8');
const STUB = stub.split('const STUB = `')[1].split('`;')[0];
let h = game.replace('<script>\n(()=>{', STUB + '\n<script>\n(()=>{');
h = h.replace("(()=>{'use strict';", "'use strict';");
h = h.replace('})();\n</script>', 'window.__getG=()=>G;window.__fns={startQuest,rollMove,onTap,endTurn,monAt,maybeAutoEnd};\n</script>');
const vc = new VirtualConsole();
vc.on('jsdomError', e => console.log('JSDOMERR:', e.message.split('\n')[0]));
const dom = new JSDOM(h, { url: 'https://localhost/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
const { window } = dom;
window.addEventListener('error', e => console.log('WINERR:', e.message));
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const F = () => window.__fns, G = () => window.__getG();
  await sleep(300);
  F().startQuest(0);
  await sleep(400);
  F().rollMove();
  await sleep(1500);
  console.log('phase:', G().phase, 'cur:', G().cur, 'moves:', G().moves);
  const endBtn = window.document.querySelector('[data-act="end"]');
  console.log('end turn button present:', !!endBtn, '| label:', endBtn ? endBtn.textContent.replace(/\s+/g, ' ').trim() : '');
  // TEST 1: end turn voluntarily with moves left
  const movesBefore = G().moves;
  endBtn.click();
  await sleep(600);
  console.log('TEST1 manual end: moves left was', movesBefore, '| cur now:', G().cur, '| phase:', G().phase);
  // TEST 2: auto-end when everything is used up (hero 2: Tilda)
  F().rollMove();
  await sleep(1500);
  G().moves = 0; G().acted = true; G().reach = new Map();
  F().maybeAutoEnd();
  await sleep(600);
  console.log('TEST2 auto end: cur now:', G().cur, '| phase:', G().phase);
  process.exit(0);
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });

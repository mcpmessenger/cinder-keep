const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
let html = fs.readFileSync('/home/hatch/workspace/cinder-keep/Cinder_Keep.html', 'utf8');
console.log('VERSION 0.35.0:', html.includes("VERSION='0.35.0'") ? 'OK' : 'MISSING');
html = html.replace("(()=>{'use strict';", "'use strict';");
html = html.replace("const cv=$('#board'),ctx=cv.getContext('2d');",
  "let cv=$('#board'),ctx=cv.getContext('2d');window.__setCtx=c=>{ctx=c};");
html = html.replace('})();\n</script>',
  'window.__getG=()=>G;window.__start=startQuest;window.__fight=fight;window.__mpose=()=>MPOSE;\n</script>');
const vc = new VirtualConsole(); const errs = [];
vc.on('jsdomError', e => { const m = String(e.detail && e.detail.message || e); if (!/Not implemented|getContext|setTransform/.test(m)) errs.push(m); });
const dom = new JSDOM(html, { url: 'https://localhost/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
const { window } = dom;
const sleep = ms => new Promise(r => setTimeout(r, ms));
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
  await sleep(2500);
  const M = window.__mpose();
  const types = ['gob', 'bat', 'skel', 'orc', 'chief', 'warden', 'castellan'];
  console.log('MPOSE complete incl castellan:', types.every(t => M[t] && M[t].a.length > 40000 && M[t].d.length > 40000) ? 'PASS' : 'FAIL');
  console.log('quest cards:', window.document.querySelectorAll('.qcard').length === 3 ? 'PASS (3)' : 'FAIL (' + window.document.querySelectorAll('.qcard').length + ')');
  window.__start(2);
  await sleep(3000);
  const G = window.__getG();
  console.log('quest id:', G.q.id === 'keep' ? 'PASS' : 'FAIL ' + G.q.id);
  console.log('board 34x24:', (G.W === 34 && G.H === 24) ? 'PASS' : `FAIL ${G.W}x${G.H}`);
  console.log('monsters 24:', G.monsters.length === 24 ? 'PASS' : 'FAIL ' + G.monsters.length);
  const boss = G.monsters.find(m => m.type === 'castellan');
  console.log('castellan boss hp14:', (boss && boss.hp === 14 && boss.x === 16 && boss.y === 2) ? 'PASS' : 'FAIL ' + JSON.stringify(boss));
  console.log('party in tunnel:', G.heroes.every(h => h.y === 21 && h.x >= 2 && h.x <= 5) ? 'PASS' : 'FAIL ' + G.heroes.map(h => h.x + ',' + h.y).join(' '));
  const fp = window.__fight({ hero: G.heroes[0], mon: G.monsters[0], heroAtk: true, n: 3, dn: 2 });
  await sleep(1500);
  console.log('battle renders foe pose:', window.document.querySelector('#bFoeArt img').src === M[G.monsters[0].type].d ? 'PASS' : 'FAIL');
  await driveBattle(25000); await fp;
  console.log('real JS errors:', errs.length ? errs.slice(0, 3) : 'none');
  process.exit(0);
})();

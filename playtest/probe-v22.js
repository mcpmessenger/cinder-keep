const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
let html = fs.readFileSync('/home/hatch/workspace/cinder-keep/Cinder_Keep.html', 'utf8');
console.log('VERSION 0.22.0:', html.includes("VERSION='0.22.0'") ? 'OK' : 'MISSING');
html = html.replace("(()=>{'use strict';", "'use strict';");
html = html.replace("const cv=$('#board'),ctx=cv.getContext('2d');",
  "let cv=$('#board'),ctx=cv.getContext('2d');window.__setCtx=c=>{ctx=c};");
html = html.replace('})();\n</script>',
  'window.__getG=()=>G;window.__fight=fight;window.__start=startQuest;window.__mpose=()=>MPOSE;\n</script>');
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
  await sleep(300);
  const M = window.__mpose();
  const types = ['gob', 'bat', 'skel', 'orc', 'chief', 'warden'];
  console.log('MPOSE complete:', types.every(t => M[t] && M[t].a.length > 40000 && M[t].d.length > 40000 && M[t].a !== M[t].d) ? 'PASS' : 'FAIL');
  window.__start(0);
  await sleep(3200);
  const G = window.__getG();
  const gob = G.monsters.find(m => m.type === 'gob') || G.monsters[0];
  // hero attacks the goblin -> goblin shows DEFENSE pose, hero shows ATTACK pose
  let fp = window.__fight({ hero: G.heroes[0], mon: gob, heroAtk: true, n: 3, dn: 2 });
  await sleep(1500);
  console.log('hero atk: foe=DEF pose:', window.document.querySelector('#bFoeArt img').src === M[gob.type].d ? 'PASS' : 'FAIL',
    '| hero=ATK pose shown:', window.document.querySelector('#bHeroArt img').src.length > 50000 ? 'PASS' : 'FAIL');
  await driveBattle(25000); await fp;
  // goblin attacks -> goblin shows ATTACK pose
  fp = window.__fight({ hero: G.heroes[0], mon: gob, heroAtk: false, n: 2, dn: G.heroes[0].def });
  await sleep(1500);
  console.log('foe atk: foe=ATK pose:', window.document.querySelector('#bFoeArt img').src === M[gob.type].a ? 'PASS' : 'FAIL');
  await driveBattle(25000); await fp;
  // warden spot-check (fabricated foe, boss fight mapping)
  const warden = { type: 'warden', hp: 9, max: 9, x: gob.x, y: gob.y, dead: false, dx: gob.x, dy: gob.y };
  fp = window.__fight({ hero: G.heroes[0], mon: warden, heroAtk: true, n: 3, dn: 3 });
  await sleep(1500);
  console.log('warden: foe=DEF pose:', window.document.querySelector('#bFoeArt img').src === M.warden.d ? 'PASS' : 'FAIL');
  await driveBattle(30000); await fp;
  console.log('real JS errors:', errs.length ? errs.slice(0, 3) : 'none');
  process.exit(0);
})();

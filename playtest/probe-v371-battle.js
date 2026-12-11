const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
let html = fs.readFileSync('/home/hatch/workspace/cinder-keep/Cinder_Keep.html', 'utf8');
html = html.replace("(()=>{'use strict';", "'use strict';");
html = html.replace("const cv=$('#board'),ctx=cv.getContext('2d');",
  "let cv=$('#board'),ctx=cv.getContext('2d');window.__setCtx=c=>{ctx=c};");
html = html.replace('})();\n</script>',
  'window.__getG=()=>G;window.__start=startQuest;window.__fight=fight;\n</script>');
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
    await sleep(500);
  }
  return false;
}
(async () => {
  await sleep(2500);
  window.__start(2); await sleep(400);
  const G = window.__getG();
  const hero = G.heroes[0];
  const gob = G.monsters.find(m => m.type === 'gob');
  const hpBefore = gob.hp;
  const p = window.__fight({ hero, mon: gob, heroAtk: true, n: hero.atk || 3, dn: 2 });
  const done = await driveBattle(30000);
  console.log('battle vs goblin completed:', done ? 'PASS' : 'FAIL', '| goblin hp', hpBefore, '->', gob.hp, '| hero hp', hero.hp);
  const orc = G.monsters.find(m => m.type === 'orc' && !m.dead);
  const p2 = window.__fight({ hero, mon: orc, heroAtk: false, n: 3, dn: hero.def || 2 });
  const done2 = await driveBattle(30000);
  console.log('monster-attack battle completed:', done2 ? 'PASS' : 'FAIL', '| hero alive:', hero.alive, '| hero hp', hero.hp);
  console.log('real JS errors:', errs.length ? errs.slice(0, 3) : 'none');
  process.exit(0);
})().catch(e => { console.log('PROBE CRASH:', e.message); process.exit(1); });

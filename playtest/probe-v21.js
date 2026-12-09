const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
let html = fs.readFileSync('/home/hatch/workspace/cinder-keep/Cinder_Keep.html', 'utf8');
console.log('VERSION 0.21.0:', html.includes("VERSION='0.21.0'") ? 'OK' : 'MISSING');
html = html.replace("(()=>{'use strict';", "'use strict';");
html = html.replace("const cv=$('#board'),ctx=cv.getContext('2d');",
  "let cv=$('#board'),ctx=cv.getContext('2d');window.__setCtx=c=>{ctx=c};");
html = html.replace('})();\n</script>',
  'window.__getG=()=>G;window.__fight=fight;window.__start=startQuest;window.__pose=()=>POSE;\n</script>');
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
  const P = window.__pose();
  const heroes = ['brann', 'tilda', 'orsk', 'mira'];
  console.log('POSE map complete:', heroes.every(h => P[h] && P[h].a.length > 50000 && P[h].d.length > 50000 && P[h].a !== P[h].d) ? 'PASS' : 'FAIL');
  window.__start(0);
  await sleep(3200);
  const G = window.__getG();
  // hero attacks -> attack pose
  let fp = window.__fight({ hero: G.heroes[0], mon: G.monsters[0], heroAtk: true, n: 3, dn: 2 });
  await sleep(1500);
  let src = window.document.querySelector('#bHeroArt img').src;
  console.log('hero attacking shows ATTACK pose:', src === P.brann.a ? 'PASS' : 'FAIL');
  await driveBattle(25000); await fp;
  // monster attacks -> defense pose
  fp = window.__fight({ hero: G.heroes[0], mon: G.monsters[0], heroAtk: false, n: 2, dn: G.heroes[0].def });
  await sleep(1500);
  src = window.document.querySelector('#bHeroArt img').src;
  console.log('hero defending shows DEFENSE pose:', src === P.brann.d ? 'PASS' : 'FAIL');
  await driveBattle(25000); await fp;
  console.log('real JS errors:', errs.length ? errs.slice(0, 3) : 'none');
  process.exit(0);
})();

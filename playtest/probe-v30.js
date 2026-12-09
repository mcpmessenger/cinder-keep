const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
let html = fs.readFileSync('/home/hatch/workspace/cinder-keep/Cinder_Keep.html', 'utf8');
console.log('VERSION 0.30.0:', html.includes("VERSION='0.30.0'") ? 'OK' : 'MISSING');
console.log('Pirata embedded:', (html.match(/@font-face\{font-family:'Pirata One'/g) || []).length === 2 ? 'PASS' : 'FAIL');
console.log('CDN no longer serves Pirata:', !html.includes('family=Pirata') ? 'PASS' : 'FAIL');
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
  const types = ['gob', 'bat', 'skel', 'orc', 'chief', 'warden'];
  console.log('MPOSE still complete:', types.every(t => M[t] && M[t].a.length > 40000 && M[t].d.length > 40000) ? 'PASS' : 'FAIL');
  window.__start(0);
  await sleep(3000);
  const G = window.__getG();
  const fp = window.__fight({ hero: G.heroes[0], mon: G.monsters[0], heroAtk: true, n: 3, dn: 2 });
  await sleep(1500);
  console.log('battle renders foe pose:', window.document.querySelector('#bFoeArt img').src === M[G.monsters[0].type].d ? 'PASS' : 'FAIL');
  await driveBattle(25000); await fp;
  console.log('real JS errors:', errs.length ? errs.slice(0, 3) : 'none');
  process.exit(0);
})();

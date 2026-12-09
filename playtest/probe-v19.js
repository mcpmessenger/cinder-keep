const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
let html = fs.readFileSync('/home/hatch/workspace/cinder-keep/Cinder_Keep.html', 'utf8');
console.log('VERSION 0.19.0:', html.includes("VERSION='0.19.0'") ? 'OK' : 'MISSING');
console.log('token rings removed:', !html.includes("strokeStyle=rc") && !html.includes("'#0a0c10'; c.lineWidth=Math.max(5") ? 'PASS' : 'FAIL');
console.log('hp bar colors kept (green hero / red mon):', html.includes("'#58c96b':'#ef5a4c'") ? 'PASS' : 'FAIL');
html = html.replace("(()=>{'use strict';", "'use strict';");
html = html.replace("const cv=$('#board'),ctx=cv.getContext('2d');",
  "let cv=$('#board'),ctx=cv.getContext('2d');window.__setCtx=c=>{ctx=c};");
html = html.replace('})();\n</script>',
  'window.__getG=()=>G;window.__fight=fight;window.__start=startQuest;\n</script>');
const vc = new VirtualConsole(); const errs = [];
vc.on('jsdomError', e => { const m = String(e.detail && e.detail.message || e); if (!/Not implemented|getContext|setTransform/.test(m)) errs.push(m); });
const dom = new JSDOM(html, { url: 'https://localhost/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
const { window } = dom;
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  await sleep(300);
  window.__start(0);
  await sleep(3200);
  const G = window.__getG();
  console.log('quest running, phase=', G.phase, 'heroes on board:', G.heroes.length, 'monsters:', G.monsters.length);
  const fp = window.__fight({ hero: G.heroes[0], mon: G.monsters[0], heroAtk: true, n: 3, dn: 2 });
  for (let i = 0; i < 24; i++) {
    const bt = window.document.querySelector('#battle');
    if (bt.hidden && !window.__getG().busy) break;
    const b = window.document.querySelector('#bBtn');
    if (b && !b.hidden && !bt.hidden) b.click();
    await sleep(700);
  }
  await fp;
  console.log('fight regression:', !window.__getG().busy ? 'PASS' : 'FAIL');
  console.log('real JS errors:', errs.length ? errs.slice(0, 3) : 'none');
  process.exit(0);
})();

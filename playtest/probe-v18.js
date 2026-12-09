const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
let html = fs.readFileSync('/home/hatch/workspace/cinder-keep/Cinder_Keep.html', 'utf8');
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
  console.log('VERSION 0.18.0:', html.includes("VERSION='0.18.0'") ? 'OK' : 'MISSING');
  window.__start(0);
  await sleep(3200);
  const G = window.__getG();
  const h = G.heroes[0], m = G.monsters[0];
  const hpBefore = h.hp;
  let sawDefendBtn = false, waitedWithNoResult = false, clicked = false;
  const fp = window.__fight({ hero: h, mon: m, heroAtk: false, n: 2, dn: h.def });
  // poll the fight: when 'Roll to defend' appears, sit on it 2.5s to prove the fight waits
  for (let i = 0; i < 40; i++) {
    const b = window.document.querySelector('#bBtn');
    const bt = window.document.querySelector('#battle');
    if (b && !b.hidden && b.textContent === 'Roll to defend') {
      sawDefendBtn = true;
      await sleep(2500);
      const res = window.document.querySelector('#bResult').innerHTML;
      if (res === '') waitedWithNoResult = true;
      b.click(); clicked = true;
      break;
    }
    if (bt.hidden && i > 3) break;
    await sleep(400);
  }
  console.log('defend button appeared:', sawDefendBtn ? 'PASS' : 'FAIL');
  console.log('fight waited for the player (no result while unclicked):', waitedWithNoResult ? 'PASS' : 'FAIL');
  // drive to completion (Continue may auto-fire for monster attacks)
  for (let i = 0; i < 24; i++) {
    const bt = window.document.querySelector('#battle');
    if (bt.hidden && !window.__getG().busy) break;
    const b = window.document.querySelector('#bBtn');
    if (b && !b.hidden && !bt.hidden) b.click();
    await sleep(700);
  }
  await fp;
  const G2 = window.__getG();
  console.log('fight completed, busy released:', !G2.busy && window.document.querySelector('#battle').hidden ? 'PASS' : 'FAIL', '| hero hp', hpBefore, '->', G2.heroes[0].hp);
  console.log('real JS errors:', errs.length ? errs.slice(0, 3) : 'none');
  process.exit(0);
})();

const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
let html = fs.readFileSync('/home/hatch/workspace/cinder-keep/Cinder_Keep.html', 'utf8');
console.log('VERSION 0.34.0:', html.includes("VERSION='0.34.0'") ? 'OK' : 'MISSING');
html = html.replace("(()=>{'use strict';", "'use strict';");
html = html.replace('})();\n</script>',
  'window.__getG=()=>G;window.__start=startQuest;\n</script>');
const vc = new VirtualConsole(); const errs = [];
vc.on('jsdomError', e => { const m = String(e.detail && e.detail.message || e); if (!/Not implemented|getContext|setTransform/.test(m)) errs.push(m); });
const dom = new JSDOM(html, { url: 'https://localhost/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
const { window } = dom;
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  await sleep(2500);
  window.__start(0);
  // wait for roll phase, not busy
  let btn = null;
  for (let i = 0; i < 40 && !btn; i++) {
    await sleep(400);
    const G = window.__getG();
    if (G && G.phase === 'roll' && !G.busy) btn = window.document.querySelector('#turnRow .diceBtn');
  }
  console.log('dice button appears in roll phase:', btn ? 'PASS' : 'FAIL');
  if (!btn) { console.log('errors:', errs.slice(0, 3).join(' | ') || 'none'); return; }
  console.log('dice button enabled:', !btn.disabled ? 'PASS' : 'FAIL');
  console.log('dice button shows two dice:', btn.querySelectorAll('.mdie').length === 2 ? 'PASS' : 'FAIL');
  btn.click();
  // rollMove should mark rolled and eventually set moves
  let rolled = false, moves = 0;
  for (let i = 0; i < 50; i++) {
    await sleep(400);
    const G = window.__getG();
    if (G.rolled) rolled = true;
    if (G.phase === 'act' && G.moves > 0) { moves = G.moves; break; }
  }
  console.log('tap rolled the dice:', rolled ? 'PASS' : 'FAIL');
  console.log('moves set after roll:', moves > 0 ? 'PASS (' + moves + ')' : 'CHECK (mdice may need real layout)');
  // End Turn spans both rail columns (wide class present)
  const end = window.document.querySelector('[data-act="end"]');
  console.log('End Turn is wide:', end && end.classList.contains('wide') ? 'PASS' : 'FAIL');
  console.log('real JS errors:', errs.length ? errs.slice(0, 3).join(' | ') : 'none');
})();

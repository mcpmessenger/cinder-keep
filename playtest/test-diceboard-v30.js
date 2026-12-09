const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
let html = fs.readFileSync('/home/hatch/workspace/cinder-keep/Cinder_Keep.html', 'utf8');
console.log('VERSION 0.30.0:', html.includes("VERSION='0.30.0'") ? 'OK' : 'MISSING');
console.log('old grey grid gone:', !html.includes('linear-gradient(#323c4b 1px') ? 'PASS' : 'FAIL');
html = html.replace("(()=>{'use strict';", "'use strict';");
html = html.replace('})();\n</script>',
  'window.__paint=paintDiceBoards;window.__tex=diceBoardTexture;window.__themes=THEMES;\n</script>');
const vc = new VirtualConsole(); const errs = [];
vc.on('jsdomError', e => { const m = String(e.detail && e.detail.message || e); if (!/Not implemented|getContext|setTransform/.test(m)) errs.push(m); });
const dom = new JSDOM(html, { url: 'https://localhost/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
const { window } = dom;
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  await sleep(2500);
  // boot-time paint (cellar fallback, no game started)
  for (const id of ['bTable', 'mTable']) {
    const v = window.document.getElementById(id).style.getPropertyValue('--board');
    console.log(id + ' --board at boot:', v.startsWith('url("data:image/jpeg') && v.length > 5000 ? 'PASS (' + v.length + ' chars)' : 'FAIL: ' + v.slice(0, 60));
  }
  // both themes generate distinct textures
  const t1 = window.__tex(window.__themes.cellar), t2 = window.__tex(window.__themes.crypt);
  console.log('cellar texture:', t1.startsWith('data:image/jpeg') && t1.length > 5000 ? 'PASS' : 'FAIL');
  console.log('crypt texture:', t2.startsWith('data:image/jpeg') && t2.length > 5000 ? 'PASS' : 'FAIL');
  console.log('themes differ:', t1 !== t2 ? 'PASS' : 'FAIL');
  window.__paint();
  console.log('real JS errors:', errs.length ? errs.slice(0, 3).join(' | ') : 'none');
})();

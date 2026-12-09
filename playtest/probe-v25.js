const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
let html = fs.readFileSync('/home/hatch/workspace/cinder-keep/Cinder_Keep.html', 'utf8');
console.log('VERSION 0.25.0:', html.includes("VERSION='0.25.0'") ? 'OK' : 'MISSING');
console.log('no PSTILL in templates:', !html.includes('PSTILL[h.id]') ? 'PASS' : 'FAIL');
console.log('POSE in 3 spots:', (html.match(/POSE\[h\.id\]\.a/g) || []).length >= 3 ? 'PASS' : 'CHECK ' + (html.match(/POSE\[h\.id\]\.a/g) || []).length);
html = html.replace("(()=>{'use strict';", "'use strict';");
html = html.replace("const cv=$('#board'),ctx=cv.getContext('2d');",
  "let cv=$('#board'),ctx=cv.getContext('2d');window.__setCtx=c=>{ctx=c};");
html = html.replace('})();\n</script>',
  'window.__getG=()=>G;window.__start=startQuest;\n</script>');
const vc = new VirtualConsole(); const errs = [];
vc.on('jsdomError', e => { const m = String(e.detail && e.detail.message || e); if (!/Not implemented|getContext|setTransform/.test(m)) errs.push(m); });
const dom = new JSDOM(html, { url: 'https://localhost/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, resources: 'usable' });
const { window } = dom;
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  await sleep(2500);
  const pc = window.document.querySelectorAll('#partyCards .pcimg');
  console.log('start page cards use new art:', pc.length === 4 && [...pc].every(i => i.src.startsWith('data:image/webp')) ? 'PASS' : 'CHECK ' + pc.length + ' ' + [...pc].map(i => i.src.slice(0, 20)).join(','));
  window.__start(0);
  await sleep(3000);
  const coins = window.document.querySelectorAll('#roster .coinimg');
  console.log('roster chips use new art:', coins.length === 4 && [...coins].every(i => i.src.startsWith('data:image/webp')) ? 'PASS' : 'CHECK ' + coins.length);
  console.log('real JS errors:', errs.length ? errs.slice(0, 3) : 'none');
  process.exit(0);
})();

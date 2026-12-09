const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
let html = fs.readFileSync('/home/hatch/workspace/cinder-keep/Cinder_Keep.html', 'utf8');
console.log('VERSION 0.24.0:', html.includes("VERSION='0.24.0'") ? 'OK' : 'MISSING');
console.log('disc code gone:', !html.includes("c.arc(0,0,r,0,7); c.clip()") ? 'PASS' : 'FAIL');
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
  window.__start(0);
  await sleep(3500);
  console.log('quest 1 renders:', window.__getG() ? 'PASS' : 'FAIL');
  window.__start(1);
  await sleep(3500);
  console.log('quest 2 renders:', window.__getG() ? 'PASS' : 'FAIL');
  console.log('real JS errors:', errs.length ? errs.slice(0, 3) : 'none');
  process.exit(0);
})();

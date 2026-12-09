const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
let html = fs.readFileSync('/home/hatch/workspace/cinder-keep/Cinder_Keep.html', 'utf8');
html = html.replace("(()=>{'use strict';", "'use strict';");
html = html.replace("const cv=$('#board'),ctx=cv.getContext('2d');",
  "let cv=$('#board'),ctx=cv.getContext('2d');window.__setCtx=c=>{ctx=c};");
html = html.replace("let ZOOM=1;",
  "let ZOOM=1;window.__zoom=()=>ZOOM;window.__cam=()=>cam;");
html = html.replace('})();\n</script>',
  'window.__getG=()=>G;window.__start=startQuest;\n</script>');
const vc = new VirtualConsole(); const errs = [];
vc.on('jsdomError', e => { const m = String(e.detail && e.detail.message || e); if (!/Not implemented|getContext|setTransform/.test(m)) errs.push(m); });
const dom = new JSDOM(html, { url: 'https://localhost/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
const { window } = dom;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const cv = () => window.document.querySelector('#board');
function wheel(dy, x, y) { cv().dispatchEvent(new window.WheelEvent('wheel', { deltaY: dy, clientX: x, clientY: y, bubbles: true, cancelable: true })); }
function pev(type, id, x, y) { const e = new window.PointerEvent(type, { pointerId: id, clientX: x, clientY: y, bubbles: true, cancelable: true }); cv().dispatchEvent(e); }
(async () => {
  await sleep(2500);
  window.__start(0);
  await sleep(2500);
  const Z = () => window.__zoom(), C = () => window.__cam();
  console.log('start ZOOM:', Z());
  wheel(-240, 400, 300);
  console.log('after wheel up ZOOM:', Z().toFixed(3), Z() > 1.1 ? 'PASS' : 'FAIL');
  wheel(240, 400, 300);
  console.log('after wheel down ZOOM:', Z().toFixed(3), Math.abs(Z() - 1) < 0.01 ? 'PASS' : 'FAIL');
  for (let i = 0; i < 30; i++) wheel(-240, 400, 300);
  console.log('clamp max ZOOM:', Z().toFixed(2), Z() <= 2.2 ? 'PASS' : 'FAIL');
  for (let i = 0; i < 60; i++) wheel(240, 400, 300);
  console.log('clamp min ZOOM:', Z().toFixed(2), Z() >= 0.55 ? 'PASS' : 'FAIL');
  wheel(-240, 400, 300); wheel(-240, 400, 300);
  const zBefore = Z();
  pev('pointerdown', 1, 300, 300); pev('pointerdown', 2, 400, 300);
  pev('pointermove', 2, 520, 300);
  await sleep(100);
  console.log('pinch ZOOM:', Z().toFixed(2), 'from', zBefore.toFixed(2), Z() > zBefore * 1.5 ? 'PASS' : 'FAIL');
  pev('pointerup', 2, 520, 300); pev('pointerup', 1, 300, 300);
  await sleep(100);
  const cx0 = C().x;
  pev('pointerdown', 3, 400, 300); pev('pointermove', 3, 330, 300); pev('pointerup', 3, 330, 300);
  await sleep(100);
  console.log('drag pan cam.x:', cx0.toFixed(2), '->', C().x.toFixed(2), C().x > cx0 ? 'PASS' : 'FAIL');
  pev('pointerdown', 4, 400, 300); pev('pointerup', 4, 400, 300);
  await sleep(300);
  console.log('tap after pinch/drag: no crash', window.__getG() ? 'PASS' : 'FAIL');
  console.log('real JS errors:', errs.length ? errs.slice(0, 3) : 'none');
  process.exit(0);
})().catch(e => { console.log('TEST CRASH', e); process.exit(1); });

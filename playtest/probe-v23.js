const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
let html = fs.readFileSync('/home/hatch/workspace/cinder-keep/Cinder_Keep.html', 'utf8');
console.log('VERSION 0.23.0:', html.includes("VERSION='0.23.0'") ? 'OK' : 'MISSING');
html = html.replace("(()=>{'use strict';", "'use strict';");
html = html.replace("const cv=$('#board'),ctx=cv.getContext('2d');",
  "let cv=$('#board'),ctx=cv.getContext('2d');window.__setCtx=c=>{ctx=c};");
html = html.replace('})();\n</script>',
  'window.__getG=()=>G;window.__start=startQuest;window.__tok=()=>({PIMG,PMIMG,TOKCROP});\n</script>');
const vc = new VirtualConsole(); const errs = [];
vc.on('jsdomError', e => { const m = String(e.detail && e.detail.message || e); if (!/Not implemented|getContext|setTransform/.test(m)) errs.push(m); });
const dom = new JSDOM(html, { url: 'https://localhost/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, resources: 'usable' });
const { window } = dom;
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  await sleep(2500);
  const { PIMG, PMIMG, TOKCROP } = window.__tok();
  const heroes = ['brann', 'tilda', 'orsk', 'mira'], mons = ['gob', 'bat', 'skel', 'orc', 'chief', 'warden'];
  console.log('hero token imgs loaded:', heroes.every(h => PIMG[h] && PIMG[h].naturalWidth === 640) ? 'PASS' : 'CHECK ' + heroes.map(h => h + ':' + (PIMG[h] && PIMG[h].naturalWidth)).join(' '));
  console.log('monster token imgs loaded:', mons.every(t => PMIMG[t] && PMIMG[t].naturalWidth === 640) ? 'PASS' : 'CHECK ' + mons.map(t => t + ':' + (PMIMG[t] && PMIMG[t].naturalWidth)).join(' '));
  console.log('crops for all 10:', [...heroes, ...mons].every(k => Array.isArray(TOKCROP[k]) && TOKCROP[k][2] > 100) ? 'PASS' : 'FAIL');
  window.__start(0);
  await sleep(3500);
  window.__start(1);
  await sleep(3500);
  console.log('both quests boot + render:', window.__getG() ? 'PASS' : 'FAIL');
  console.log('real JS errors:', errs.length ? errs.slice(0, 3) : 'none');
  process.exit(0);
})();

const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
let html = fs.readFileSync('/home/hatch/workspace/cinder-keep/Cinder_Keep.html', 'utf8');
html = html.replace("(()=>{'use strict';", "'use strict';");
html = html.replace("const cv=$('#board'),ctx=cv.getContext('2d');",
  "let cv=$('#board'),ctx=cv.getContext('2d');window.__setCtx=c=>{ctx=c};");
html = html.replace('})();\n</script>',
  'window.__getG=()=>G;window.__fight=fight;window.__build=buildGame;\n</script>');
const vc = new VirtualConsole(); vc.on('jsdomError', () => {});
const dom = new JSDOM(html, { url: 'https://localhost/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
const { window } = dom;
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  await sleep(300);
  console.log('VERSION check:', html.includes("VERSION='0.12.0'") ? '0.12.0 OK' : 'MISSING');
  window.__build(0);
  const G = window.__getG();
  console.log('monsters in quest I:', [...new Set(G.monsters.map(m => m.type))].join(','));
  for (const type of ['gob','bat','skel','orc','chief','warden']) {
    const mon = { type, hp: 5, max: 5, dead: false };
    const hero = G.heroes[0];
    const p = window.__fight({ hero, mon, heroAtk: true, n: 1, dn: 1 });
    await sleep(120);
    const art = window.document.querySelector('#bFoeArt');
    const img = art.querySelector('img');
    console.log(type, '-> class:', art.className, '| img:', img ? ('data gif ' + Math.round(img.src.length/1024) + ' KB') : 'NONE (svg fallback)');
    window.document.querySelector('#battle').style.display = 'none';
    p.catch(() => {});
    await sleep(50);
  }
  process.exit(0);
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });

const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
let html = fs.readFileSync('/home/hatch/workspace/cinder-keep/Cinder_Keep.html', 'utf8');
html = html.replace("(()=>{'use strict';", "'use strict';");
html = html.replace("const cv=$('#board'),ctx=cv.getContext('2d');",
  "let cv=$('#board'),ctx=cv.getContext('2d');window.__setCtx=c=>{ctx=c};");
html = html.replace('})();\n</script>',
  'window.__getG=()=>G;window.__fight=fight;window.__build=buildGame;\n</script>');
const vc = new VirtualConsole(); const errs = [];
vc.on('jsdomError', e => { const m = String(e.detail && e.detail.message || e); if (!/Not implemented|getContext|setTransform/.test(m)) errs.push(m); });
const dom = new JSDOM(html, { url: 'https://localhost/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
const { window } = dom;
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  await sleep(300);
  console.log('VERSION 0.16.0:', html.includes("VERSION='0.16.0'") ? 'OK' : 'MISSING');
  window.__build(0);
  const G = window.__getG();
  for (const idx of [0, 3, 1]) { // Brann, Orsk, Tilda
    const hero = G.heroes[idx];
    const mon = { type: 'gob', hp: 3, max: 3, dead: false, x: 0, y: 0 };
    const p = window.__fight({ hero, mon, heroAtk: true, n: 1, dn: 1 });
    p.catch(() => {});
    await sleep(250);
    const hart = window.document.querySelector('#bHeroArt');
    const img = hart.querySelector('img');
    console.log(hero.name, '-> class:', hart.className, '| img:', img ? img.src.slice(0, 22) : 'NONE');
    window.document.querySelector('#battle').hidden = true;
    await sleep(60);
  }
  
  const hn=window.document.querySelector('#bHeroName'), hb=window.document.querySelector('#bHeroBar');
  console.log('hero header:', hn?JSON.stringify(hn.textContent):'MISSING','| bar in .b-hp:', hb?hb.closest('.b-hp')!==null:'MISSING');
  
  const pc=window.document.querySelector('#partyCards .pcimg');
  console.log('party card img:', pc?pc.src.slice(0,22):'MISSING');
  console.log('real JS errors:', errs.length ? errs.slice(0, 3) : 'none');
  process.exit(0);
})();

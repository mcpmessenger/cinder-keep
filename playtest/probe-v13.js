const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
let html = fs.readFileSync('/home/hatch/workspace/cinder-keep/Cinder_Keep.html', 'utf8');
html = html.replace("(()=>{'use strict';", "'use strict';");
html = html.replace("const cv=$('#board'),ctx=cv.getContext('2d');",
  "let cv=$('#board'),ctx=cv.getContext('2d');window.__setCtx=c=>{ctx=c};");
html = html.replace('})();\n</script>',
  'window.__getG=()=>G;window.__fight=fight;window.__build=buildGame;window.__render=renderPanel;\n</script>');
const vc = new VirtualConsole(); const errs = [];
vc.on('jsdomError', e => errs.push(String(e.detail && e.detail.message || e)));
const dom = new JSDOM(html, { url: 'https://localhost/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
const { window } = dom;
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  await sleep(300);
  console.log('VERSION 0.13.0:', html.includes("VERSION='0.13.0'") ? 'OK' : 'MISSING');
  window.__build(0);
  const G = window.__getG();
  // --- pip dice in panel ---
  G.phase = 'act'; G.mdice = [4, 3]; G.moves = 7;
  window.__render();
  const mdies = [...window.document.querySelectorAll('.mdie')];
  console.log('mdie count:', mdies.length);
  mdies.forEach((d, i) => {
    const circles = d.querySelectorAll('circle').length;
    console.log(` mdie[${i}] pips:`, circles, '(expect', G.mdice[i] + ')');
  });
  console.log('moves total shown:', window.document.querySelector('.moves .big')?.textContent);
  // --- battle face-off ---
  const mon = { type: 'orc', hp: 5, max: 5, dead: false, x: 0, y: 0 };
  const hero = G.heroes[1]; // Tilda, matches Will's screenshot
  const p = window.__fight({ hero, mon, heroAtk: true, n: 2, dn: 2 });
  p.catch(() => {});
  await sleep(400);
  const hart = window.document.querySelector('#bHeroArt');
  const himg = hart.querySelector('img');
  console.log('hero art class:', hart.className, '| img:', himg ? ('portrait ' + Math.round(himg.src.length / 1024) + ' KB') : 'NONE');
  const fart = window.document.querySelector('#bFoeArt');
  console.log('foe art img:', fart.querySelector('img') ? 'yes' : 'NONE');
  const grid = window.document.querySelector('.b-grid');
  console.log('grid areas:', [...grid.children].map(c => c.className).join(' | '));
  console.log('JS errors:', errs.length ? errs.slice(0, 3) : 'none');
  process.exit(0);
})();

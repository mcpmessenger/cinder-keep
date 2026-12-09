// Render real frames of Cinder Keep with node-canvas for visual QA of the graphics pass.
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
const { createCanvas } = require('canvas');

let html = fs.readFileSync('/home/hatch/workspace/cinder-keep/Cinder_Keep.html', 'utf8');
html = html.replace("(()=>{'use strict';", "'use strict';");
html = html.replace("const cv=$('#board'),ctx=cv.getContext('2d');",
  "let cv=$('#board'),ctx=cv.getContext('2d');window.__setCtx=c=>{ctx=c};window.__view=(w,h,ts)=>{CW=w;CH=h;TS=ts;DPR=1};window.__cam=cam;");
html = html.replace('})();\n</script>',
  'window.__getG=()=>G;window.__more={buildGame,updateFov,draw};\n</script>');

const vc = new VirtualConsole(); vc.on('jsdomError', () => {});
const dom = new JSDOM(html, { url: 'https://localhost/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
const { window } = dom;
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function shot(name, camX, camY, setup) {
  const M = window.__more, G = window.__getG();
  if (setup) setup(G);
  for (const row of G.exp) row.fill(1);
  for (const row of G.vis) row.fill(1);
  const cnv = createCanvas(920, 760);
  const nctx = cnv.getContext('2d');
  window.__view(920, 760, 54);
  window.__cam.x = window.__cam.tx = camX; window.__cam.y = window.__cam.ty = camY; window.__cam.follow = null;
  window.__setCtx(nctx);
  M.draw(400);
  fs.writeFileSync('/home/hatch/workspace/cinder-keep/playtest/' + name, cnv.toBuffer('image/png'));
  console.log('wrote', name);
}

(async () => {
  await sleep(500);
  const M = window.__more;
  M.buildGame(0);
  await shot('shot-fight.png', 2.5, 8.5, G => { const m = G.monsters.find(m=>!m.dead); const h = G.heroes[0]; h.x = m.x; h.dx = m.x; h.y = m.y + 1; h.dy = m.y + 1; });
  await shot('shot-start.png', 3.5, 14.5, G => { for (const h of G.heroes) { h.x += 2; h.dx += 2; } });
  
  
  process.exit(0);
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });

// Headless playtest harness for Cinder Keep.
// Builds a test copy of the game (unwrap the IIFE, stub canvas/audio), loads it
// in jsdom, then auto-plays with a simple policy. Catches stalls (the new
// auto-end turn flow deadlocking) and runtime errors. The shipped file is untouched.
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');

const STUB = `<script>
const __st = window.setTimeout.bind(window);
window.setTimeout = (fn, ms, ...a) => __st(fn, Math.min((ms||0) * 0.12, 400), ...a);
window.Audio = class { constructor(){ this.volume=1; this.currentTime=0; this.duration=0; this.paused=true; }
  play(){ this.paused=false; return Promise.resolve(); } pause(){ this.paused=true; } addEventListener(){} removeEventListener(){} };
const __actx = { state:'running', currentTime:0, destination:{}, sampleRate:44100,
  resume(){ return Promise.resolve(); }, suspend(){ return Promise.resolve(); }, close(){ return Promise.resolve(); },
  createOscillator(){ return { type:'sine', frequency:{ value:0, setValueAtTime(){}, linearRampToValueAtTime(){}, exponentialRampToValueAtTime(){} }, connect(){}, disconnect(){}, start(){}, stop(){} }; },
  createGain(){ return { gain:{ value:1, setValueAtTime(){}, linearRampToValueAtTime(){}, exponentialRampToValueAtTime(){} }, connect(){}, disconnect(){} }; },
  createBufferSource(){ return { buffer:null, loop:false, connect(){}, disconnect(){}, start(){}, stop(){} }; },
  createBuffer(ch, len){ return { numberOfChannels:ch, length:len, sampleRate:44100, getChannelData(){ return new Float32Array(len); } }; },
  decodeAudioData(){ return Promise.resolve({}); } };
window.AudioContext = class { constructor(){ return __actx; } };
window.webkitAudioContext = window.AudioContext;
HTMLCanvasElement.prototype.getContext = function(){
  const grad = { addColorStop(){} };
  const base = { canvas:this, measureText:() => ({ width:10 }),
    createLinearGradient:() => grad, createRadialGradient:() => grad, createPattern:() => ({}),
    getImageData:(x,y,w,h) => ({ data:new Uint8ClampedArray(Math.max(4,w*h*4)), width:w, height:h }) };
  return new Proxy(base, { get:(t,k)=> (k in t ? t[k] : (()=>{})), set:() => true });
};
</script>`;

let html = fs.readFileSync('/home/hatch/workspace/cinder-keep/Cinder_Keep.html', 'utf8');
if (!html.includes("(()=>{'use strict';")) { console.log('FAIL: IIFE marker not found'); process.exit(1); }
html = html.replace('<script>\n(()=>{', STUB + '\n<script>\n(()=>{'); // stub before game script
html = html.replace("(()=>{'use strict';", "'use strict';");
html = html.replace('})();\n</script>', 'window.__getG=()=>G;window.__fns={startQuest,rollMove,onTap,endTurn,monAt,heroAt};\n</script>');

const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => { if (!/Could not load|Could not parse|Not implemented: HTMLMediaElement/i.test(e.message)) errors.push('jsdomError: ' + e.message); });
vc.on('error', m => errors.push('console.error: ' + m));

const dom = new JSDOM(html, { url: 'https://localhost/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
const { window } = dom;
window.addEventListener('error', e => errors.push('window.onerror: ' + e.message));

const sleep = ms => new Promise(r => setTimeout(r, ms));
const log = [];
function state(G) {
  if (!G) return 'no-game';
  const hs = G.heroes.map(h => `${h.name}:${h.alive ? h.hp : 'DEAD'}`).join(' ');
  const ms = G.monsters.filter(m => !m.dead).length;
  return `R${G.round} cur=${G.heroes[G.cur]?.name} phase=${G.phase} busy=${G.busy} moves=${G.moves} acted=${G.acted} | ${hs} | monsters=${ms} gold=${G.gold} over=${G.over}`;
}

async function main() {
  await sleep(800);
  const F = window.__fns, getG = window.__getG;
  if (!F || !getG) { console.log('FAIL: game functions not exposed'); console.log('ERRORS:', errors.slice(0, 5).join(' || ') || 'none'); process.exit(1); }
  F.startQuest(0);
  await sleep(300);
  let lastSig = '', sameTicks = 0, ticks = 0;
  const MAX = 3000;
  while (ticks++ < MAX) {
    await sleep(250);
    const G = getG();
    if (!G) continue;
    if (ticks % 20 === 0) { log.push(state(G)); console.log(state(G)); }
    if (G.over) { log.push('GAME OVER: ' + state(G)); break; }
    const btn = window.document.querySelector('#bBtn');
    const bsec = window.document.querySelector('#battle');
    if (btn && !btn.hidden && bsec && !bsec.hidden) { btn.click(); sameTicks = 0; continue; }
    if (G.busy || G.phase === 'monsters' || G.phase === 'target') { sameTicks = 0; continue; }
    const sig = `${G.round}|${G.cur}|${G.phase}|${G.moves}|${G.acted}|${G.heroes.map(h => h.x + ',' + h.y + ',' + h.hp).join(';')}|${G.monsters.filter(m => !m.dead).length}`;
    if (sig === lastSig) { if (++sameTicks >= 20) { log.push('STALL DETECTED: ' + state(G)); break; } } else { sameTicks = 0; lastSig = sig; }
    const h = G.heroes[G.cur];
    if (!h || !h.alive) continue;
    if (G.phase === 'roll') { F.rollMove(); continue; }
    if (G.phase === 'act') {
      let acted = false;
      for (const m of G.monsters) {
        if (m.dead || !G.vis[m.y][m.x]) continue;
        const adj = Math.abs(h.x - m.x) + Math.abs(h.y - m.y) === 1;
        const shoot = h.range > 1 && Math.hypot(h.x - m.x, h.y - m.y) <= h.range + .5;
        if (adj || shoot) { F.onTap(m.x, m.y); acted = true; break; }
      }
      if (acted) continue;
      const alive = G.monsters.filter(m => !m.dead && G.exp[m.y][m.x]);
      if (G.reach.size && alive.length) {
        let best = null, bd = 1e9;
        for (const k of G.reach.keys()) {
          const x = k % G.W, y = (k - x) / G.W;
          for (const m of alive) { const d = Math.abs(x - m.x) + Math.abs(y - m.y); if (d < bd) { bd = d; best = [x, y]; } }
        }
        if (best) { F.onTap(best[0], best[1]); continue; }
      }
      F.onTap(h.x, h.y); // pass via the tap-own-hero gesture
    }
  }
  if (ticks >= MAX) log.push('TIMEOUT (tick cap): ' + state(getG()));
  console.log(log.join('\n'));
  console.log('ERRORS:', errors.length ? errors.slice(0, 8).join(' || ') : 'none');
  process.exit(0);
}
main().catch(e => { console.log('HARNESS FAIL:', e.message); console.log(log.join('\n')); process.exit(1); });

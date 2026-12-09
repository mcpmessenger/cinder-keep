const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
const game = fs.readFileSync('/home/hatch/workspace/cinder-keep/Cinder_Keep.html', 'utf8');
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
let h = game.replace('<script>\n(()=>{', STUB + '\n<script>\n(()=>{');
h = h.replace("(()=>{'use strict';", "'use strict';");
h = h.replace('})();\n</script>', 'window.__getG=()=>G;window.__fns={startQuest,rollMove,onTap,endTurn};\n</script>');
const vc = new VirtualConsole();
vc.on('jsdomError', e => console.log('JSDOMERR:', e.message.split('\n')[0]));
vc.on('error', m => console.log('CONSOLE.ERR:', m));
const dom = new JSDOM(h, { url: 'https://localhost/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
const { window } = dom;
window.addEventListener('error', e => console.log('WINERR:', e.message));
process.on('unhandledRejection', e => console.log('UNHANDLED:', e && e.message));
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  await sleep(800);
  console.log('fns:', typeof (window.__fns || {}).rollMove, 'getG:', typeof window.__getG);
  window.__fns.startQuest(0);
  await sleep(600);
  let G = window.__getG();
  console.log('after start: phase', G.phase, 'busy', G.busy);
  const p = window.__fns.rollMove();
  console.log('rollMove returned thenable:', !!(p && typeof p.then));
  await sleep(1200);
  G = window.__getG();
  console.log('after roll: phase', G.phase, 'busy', G.busy, 'moves', G.moves);
  process.exit(0);
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });

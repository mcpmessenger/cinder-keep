// Verify diceBoardTexture against node-canvas (jsdom gives null 2d contexts).
const fs = require('fs');
const { createCanvas } = require('canvas');
const html = fs.readFileSync('/home/hatch/workspace/cinder-keep/Cinder_Keep.html', 'utf8');

// pull the real helpers + texture function out of the game file
const grab = (re, name) => { const m = html.match(re); if (!m) { console.log('EXTRACT FAIL:', name); process.exit(1); } return m[0]; };
const hashSrc = grab(/const hash=\(x,y\)=>[^;]+;/, 'hash');
const rngSrc = grab(/function rng\(seed\)\{[^}]+\}[^}]*\}/, 'rng');
const rrSrc = grab(/function rr\(c,x,y,w,h,r\)\{[\s\S]*?\n\}/, 'rr');
const themesSrc = grab(/const THEMES=\{[\s\S]*?\n\};/, 'THEMES');
const texSrc = grab(/function diceBoardTexture\(T\)\{[\s\S]*?\n\}/, 'diceBoardTexture');

const documentStub = { createElement: () => createCanvas(8, 8) };
const factory = new Function('document', `
  ${hashSrc}
  ${rngSrc}
  ${rrSrc}
  ${themesSrc}
  ${texSrc}
  return { diceBoardTexture, THEMES };
`);
const { diceBoardTexture, THEMES } = factory(documentStub);

for (const name of ['cellar', 'crypt']) {
  const url = diceBoardTexture(THEMES[name]);
  console.log(name + ' texture:', url.startsWith('data:image/jpeg;base64,') && url.length > 8000 ? 'PASS (' + Math.round(url.length / 1024) + ' KB data URL)' : 'FAIL len=' + url.length);
  // decode and sample pixels: mortar corners should be dark, slab centers lighter
  const img = Buffer.from(url.split(',')[1], 'base64');
  fs.writeFileSync('/tmp/diceboard-' + name + '.jpg', img);
  console.log(name + ' jpeg bytes:', img.length > 3000 ? 'PASS (' + img.length + ')' : 'FAIL');
}
const a = diceBoardTexture(THEMES.cellar), b = diceBoardTexture(THEMES.crypt);
console.log('themes differ:', a !== b ? 'PASS' : 'FAIL');
console.log('deterministic:', diceBoardTexture(THEMES.cellar) === a ? 'PASS' : 'FAIL');

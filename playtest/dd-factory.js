/* ============ DICE TRAY FACTORY — physics dice (engine by Claude; combat + movement trays) ============ */
function makeTray(tray,table,opts){
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 let reduce=false; try{ reduce=matchMedia('(prefers-reduced-motion: reduce)').matches }catch(e){}
 const TILT=46,GROUPS=opts.groups;
 const CUBE_FACES=[{axis:'Y',deg:0},{axis:'Y',deg:180},{axis:'Y',deg:90},{axis:'Y',deg:-90},{axis:'X',deg:90},{axis:'X',deg:-90}];
 const SYM=['skull','white','skull','white','skull','black'];
 const MV=[1,6,2,5,3,4];
 function mul(a,b){ const o=new Array(9); for(let r=0;r<3;r++)for(let c=0;c<3;c++)o[r*3+c]=a[r*3]*b[c]+a[r*3+1]*b[3+c]+a[r*3+2]*b[6+c]; return o }
 function apply(m,v){ return [m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]] }
 function rotX(d){ const a=d*Math.PI/180,c=Math.cos(a),s=Math.sin(a); return [1,0,0,0,c,-s,0,s,c] }
 function rotY(d){ const a=d*Math.PI/180,c=Math.cos(a),s=Math.sin(a); return [c,0,s,0,1,0,-s,0,c] }
 function rotZ(d){ const a=d*Math.PI/180,c=Math.cos(a),s=Math.sin(a); return [c,-s,0,s,c,0,0,0,1] }
 function transpose(m){ return [m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]] }
 function axisAngle(axis,rad){ const [x,y,z]=axis,c=Math.cos(rad),s=Math.sin(rad),t=1-c; return [t*x*x+c,t*x*y-s*z,t*x*z+s*y,t*x*y+s*z,t*y*y+c,t*y*z-s*x,t*x*z-s*y,t*y*z+s*x,t*z*z+c] }
 function clean(v){ const r=Math.round(v*1e9)/1e9; return r===0?0:r }
 function faceRotation(i){ const f=CUBE_FACES[i]; return f.axis==='X'?rotX(f.deg):rotY(f.deg) }
 function faceNormal(i){ return apply(faceRotation(i),[0,0,1]).map(clean) }
 function restRotation(i,yawDeg){ return mul(rotZ(yawDeg),transpose(faceRotation(i))) }
 const NORMALS=CUBE_FACES.map((_,i)=>faceNormal(i));
 const LIGHT=(()=>{ const v=[-0.5,0.4,0.85],n=Math.hypot(v[0],v[1],v[2]); return v.map(x=>x/n) })();
 const SHIELD_D='M50 9L83 19V48C83 70 68 85 50 93C32 85 17 70 17 48V19Z';
 const SHIELD_IN='transform="translate(50 51) scale(.68) translate(-50 -51)"';
 const SYMBOLS={
  skull:'<svg viewBox="0 0 100 100" aria-hidden="true"><path class="ink" d="M50 10C29 10 15 25 15 44c0 11 5 19 13 24v12c0 3 2 5 5 5h34c3 0 5-2 5-5V68c8-5 13-13 13-24C85 25 71 10 50 10z"/><ellipse class="bone" cx="35" cy="46" rx="9.5" ry="11"/><ellipse class="bone" cx="65" cy="46" rx="9.5" ry="11"/><path class="bone" d="M50 55l-6 12h12z"/><path class="bone-s" stroke-width="3" d="M39 76v7M46.5 76v7M53.5 76v7M61 76v7"/></svg>',
  white:`<svg viewBox="0 0 100 100" aria-hidden="true"><path class="shield-w" d="${SHIELD_D}"/><path class="shield-w-in" ${SHIELD_IN} d="${SHIELD_D}"/></svg>`,
  black:`<svg viewBox="0 0 100 100" aria-hidden="true"><path class="shield-b" d="${SHIELD_D}"/><path class="shield-b-in" ${SHIELD_IN} d="${SHIELD_D}"/></svg>`
 };
 const PIP_POS={c:[50,50],tl:[28,28],tr:[72,28],bl:[28,72],br:[72,72],ml:[28,50],mr:[72,50]};
 const PIP_LAYOUT={1:['c'],2:['tl','br'],3:['tl','c','br'],4:['tl','tr','bl','br'],5:['tl','tr','c','bl','br'],6:['tl','tr','ml','mr','bl','br']};
 function pipsSvg(v){ return '<svg viewBox="0 0 100 100" aria-hidden="true">'+PIP_LAYOUT[v].map(k=>`<circle class="pip" cx="${PIP_POS[k][0]}" cy="${PIP_POS[k][1]}" r="9"/>`).join('')+'</svg>' }
 const sprites={}; GROUPS.forEach(g=>sprites[g]=[]);
 let size=46;
 function f2(n){ return n.toFixed(2) }
 function m3d(m){ return `matrix3d(${f2(m[0])},${f2(m[3])},${f2(m[6])},0,${f2(m[1])},${f2(m[4])},${f2(m[7])},0,${f2(m[2])},${f2(m[5])},${f2(m[8])},0,0,0,0,1)`.replace(/-0\.00/g,'0.00') }
 function div(cls){ const d=document.createElement('div'); d.className=cls; return d }
 function createSprite(){
  const face=Math.floor(Math.random()*6),yaw=(Math.random()*2-1)*30;
  const el=div('ddie'+(opts.move?' move':'')),faces=[];
  for(let i=0;i<6;i++){
   const fe=div('face t'+i); fe.innerHTML=opts.move?pipsSvg(MV[i]):SYMBOLS[SYM[i]];
   const sh=div('sh'); fe.appendChild(sh); el.appendChild(fe); faces.push({el:fe,sh});
   el.appendChild(div('core t'+i));
  }
  const shadow=div('shadow'),ring=div('ring');
  el.style.visibility='hidden'; shadow.style.visibility='hidden'; ring.style.visibility='hidden';
  table.append(shadow,ring,el);
  return {el,shadow,ring,faces,face,yawDeg:yaw,R:restRotation(face,yaw),x:0,y:0,h:0,extra:0,dim:0,slot:{x:0,y:0},jfx:(Math.random()*2-1)*0.07,jfy:(Math.random()*2-1)*0.07};
 }
 function restX(sp){ return sp.slot.x+sp.jfx*size }
 function restY(sp){ return sp.slot.y+sp.jfy*size }
 function place(sp){
  const S=size,air=sp.h+sp.extra,z=S/2+air;
  sp.el.style.transform=`translate3d(${f2(sp.x)}px,${f2(sp.y)}px,${f2(z)}px) ${m3d(sp.R)}`;
  for(let i=0;i<6;i++){
   const n=apply(sp.R,NORMALS[i]);
   const b=Math.max(0,n[0]*LIGHT[0]+n[1]*LIGHT[1]+n[2]*LIGHT[2]);
   sp.faces[i].sh.style.opacity=clamp(0.5-0.55*b+sp.dim,0,0.85).toFixed(3);
  }
  const k=1-Math.min(0.45,air/(S*5));
  sp.shadow.style.transform=`translate3d(${f2(sp.x+S*0.14+air*0.35)}px,${f2(sp.y-S*0.1-air*0.25)}px,0.3px) rotateZ(${f2(sp.yawDeg)}deg) scale(${f2(k)})`;
  sp.shadow.style.opacity=(0.9*(1-Math.min(0.7,air/(S*3)))).toFixed(2);
  sp.ring.style.transform=`translate3d(${f2(sp.x)}px,${f2(sp.y)}px,0.6px) rotateZ(${f2(sp.yawDeg)}deg)`;
 }
 function settle(sp){ sp.x=restX(sp); sp.y=restY(sp); sp.h=0; sp.extra=0; place(sp) }
 function layout(){
  const trayW=tray.clientWidth||360;
  size=clamp(Math.round(trayW/(opts.sizeDiv||8)),30,62);
  const cols=Math.max(1,Math.floor((trayW-32)/(size*1.45)));
  const px=size*1.45,py=size*1.45,gap=size*0.9;
  const lines=GROUPS.map(g=>Math.ceil(sprites[g].length/cols));
  const totalLines=lines.reduce((a,b)=>a+b,0);
  const totalH=totalLines*py+(GROUPS.length-1)*gap;
  const cosT=Math.cos(TILT*Math.PI/180),sinT=Math.sin(TILT*Math.PI/180);
  const yShift=size*0.3;
  let cursor=-totalH/2+py/2;
  GROUPS.forEach((g,gi)=>{
   const n=sprites[g].length;
   for(let r=0;r<lines[gi];r++){
    const inRow=Math.min(cols,n-r*cols);
    for(let c=0;c<inRow;c++) sprites[g][r*cols+c].slot={x:(c-(inRow-1)/2)*px,y:cursor+r*py+yShift};
   }
   cursor+=lines[gi]*py+gap;
  });
  const maxH=typeof opts.maxH==='function'?opts.maxH():opts.maxH||760;
  const trayH=clamp(Math.round(totalH*cosT+size*(1.2+sinT)+64),120,maxH);
  tray.style.height=trayH+'px';
  table.style.setProperty('--s',size+'px');
  table.style.setProperty('--tw',Math.round(trayW+700)+'px');
  table.style.setProperty('--th',Math.ceil((trayH+520)/cosT)+'px');
  for(const g of GROUPS) sprites[g].forEach(settle);
 }
 function setup(counts){
  for(const g of GROUPS){
   const want=counts[g]||0;
   while(sprites[g].length<want) sprites[g].push(createSprite());
   while(sprites[g].length>want){ const sp=sprites[g].pop(); sp.el.remove(); sp.shadow.remove(); sp.ring.remove() }
   sprites[g].forEach(sp=>{ sp.el.style.visibility='hidden'; sp.shadow.style.visibility='hidden'; sp.ring.style.visibility='hidden'; sp.ring.className='ring'; sp.dim=0 });
  }
  layout();
 }
 function heightAt(u,H0){
  if(u<0.30){ const t=u/0.30; return H0*(1-t*t) }
  if(u<0.58){ const t=(u-0.30)/0.28; return H0*0.30*4*t*(1-t) }
  if(u<0.80){ const t=(u-0.58)/0.22; return H0*0.10*4*t*(1-t) }
  if(u<0.92){ const t=(u-0.80)/0.12; return H0*0.03*4*t*(1-t) }
  return 0;
 }
 function randomUnit(){ let v,n; do{ v=[Math.random()*2-1,Math.random()*2-1,Math.random()*2-1]; n=Math.hypot(v[0],v[1],v[2]) }while(n<0.2||n>1); return v.map(x=>x/n) }
 function throwGroup(group,faces){
  return new Promise(resolve=>{
   const S=size,t0=performance.now(),ds=opts.durScale||1;
   const A=group.map((sp,i)=>{
    const yaw=(Math.random()*2-1)*30;
    const a={sp,face:faces[i],yaw,Rf:restRotation(faces[i],yaw),axis:randomUnit(),
     theta0:reduce?0:Math.PI*2*(1.5+Math.random()*1.5)+Math.random()*Math.PI,
     dur:reduce?1:(1300+Math.random()*500)*ds,
     x1:restX(sp),y1:restY(sp),
     x0:restX(sp)-(reduce?0:S*(3+Math.random()*2.2)),
     y0:restY(sp)+(reduce?0:(Math.random()*2-1)*S*0.9+S*0.5),
     H0:S*(1.3+Math.random()*0.9),done:false};
    sp.ring.className='ring'; sp.dim=0;
    sp.el.style.visibility='visible'; sp.shadow.style.visibility='visible'; sp.ring.style.visibility='visible';
    sp.x=a.x0; sp.y=a.y0; sp.h=a.H0; sp.extra=0; sp.yawDeg=yaw;
    sp.R=mul(axisAngle(a.axis,a.theta0),a.Rf);
    place(sp);
    return a;
   });
   function finish(a){ const sp=a.sp; sp.face=a.face; sp.yawDeg=a.yaw; sp.R=a.Rf; settle(sp); a.done=true }
   function step(now){
    let all=true;
    for(const a of A){
     if(a.done)continue;
     const u=Math.min(1,(now-t0)/a.dur);
     if(u>=1){ finish(a); continue }
     all=false;
     const p=1-Math.pow(1-u,3),e=1-Math.pow(1-u,2.2),spin=a.theta0*(1-e),sp=a.sp;
     sp.x=a.x0+(a.x1-a.x0)*p; sp.y=a.y0+(a.y1-a.y0)*p;
     sp.h=heightAt(u,a.H0); sp.extra=0.4*S*Math.min(1,spin/0.9);
     sp.R=mul(axisAngle(a.axis,spin),a.Rf);
     place(sp);
    }
    if(all)resolve(); else requestAnimationFrame(step);
   }
   requestAnimationFrame(step);
  });
 }
 function mark(group,faces,sym,kind){
  group.forEach((sp,i)=>{
   const hit=SYM[faces[i]]===sym;
   sp.ring.className='ring '+kind+(hit?' on':'');
   sp.dim=hit?0:0.3; place(sp);
  });
 }
 return {
  SYM, MV, setup, layout,
  throw(g,faces){ return throwGroup(sprites[g],faces) },
  mark(g,faces,sym,kind){ mark(sprites[g],faces,sym,kind) }
 };
}
const DD=makeTray(document.getElementById('bTray'),document.getElementById('bTable'),{groups:['attack','defend'],sizeDiv:8,maxH:()=>Math.max(190,Math.round(window.innerHeight*0.5))});
const MD=makeTray(document.getElementById('mTray'),document.getElementById('mTable'),{groups:['move'],move:true,sizeDiv:11,maxH:170,durScale:0.75});


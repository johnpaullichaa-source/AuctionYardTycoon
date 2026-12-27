// 3D VEHICLES: original procedural bodies lofted from each model's published size, body style and era.
// Shapes are generic to the body style. Real licensed models can be loaded per vehicle in viewer.js.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {seeded,clamp,lerp} from './core.js';
import {MODEL} from './vehicles.js';
// k front share of overhang, a cowl behind front axle, b windscreen run, rear roof and rear glass, heights as share of H
const ST={
sedan:{k:.44,a:.5,b:.72,rr:s=>s.rA+.36,dk:s=>s.rA-.3,nose:.485,hood:.655,belt:.655,deck:.705,tail:.665,R:.325,clr:.15,tum:.34,doors:4},
csedan:{k:.42,a:.48,b:.5,rr:s=>s.rA+.4,dk:s=>s.rA-.1,nose:.56,hood:.665,belt:.665,deck:.7,tail:.67,R:.3,clr:.16,tum:.26,doors:4,box:.9},
lux:{k:.4,a:.62,b:.6,rr:s=>s.rA+.42,dk:s=>s.rA-.25,nose:.60,hood:.69,belt:.68,deck:.71,tail:.66,R:.385,clr:.16,tum:.28,doors:4,box:.6},
coupe:{k:.46,a:.6,b:.72,rr:s=>s.rA+.42,dk:s=>s.rA-.42,nose:.485,hood:.665,belt:.665,deck:.735,tail:.70,R:.325,clr:.14,tum:.36,doors:2},
ccoupe:{k:.45,a:.62,b:.72,rr:s=>s.rA+.42,dk:s=>s.tl+.18,nose:.45,hood:.66,belt:.665,deck:.70,tail:.665,R:.305,clr:.14,tum:.32,doors:2,box:.75},
gt:{k:.42,a:.78,b:.78,rr:s=>s.rA+.35,dk:s=>s.rA-.52,nose:.49,hood:.68,belt:.68,deck:.74,tail:.69,R:.35,clr:.13,tum:.38,doors:2,hump:.045},
hatch:{k:.56,a:.4,b:.78,rr:s=>s.tl+.5,dk:s=>s.tl+.1,nose:.5,hood:.64,belt:.645,deck:.68,tail:.655,R:.315,clr:.15,tum:.32,doors:4},
chatch:{k:.52,a:.36,b:.55,rr:s=>s.tl+.36,dk:s=>s.tl+.09,nose:.54,hood:.65,belt:.655,deck:.67,tail:.64,R:.295,clr:.15,tum:.24,doors:2,box:.6},
wagon:{k:.44,a:.5,b:.7,rr:s=>s.tl+.38,dk:s=>s.tl+.09,nose:.485,hood:.65,belt:.655,deck:.685,tail:.66,R:.33,clr:.15,tum:.32,doors:4},
suv:{k:.44,a:.46,b:.66,rr:s=>s.tl+.36,dk:s=>s.tl+.1,nose:.49,hood:.62,belt:.625,deck:.645,tail:.63,R:.36,clr:.21,tum:.28,doors:4},
boxsuv:{k:.40,a:.5,b:.4,rr:s=>s.tl+.2,dk:s=>s.tl+.08,nose:.56,hood:.625,belt:.63,deck:.64,tail:.63,R:.395,clr:.25,tum:.17,doors:4,box:.85},
ute:{k:.43,a:.5,b:.7,rr:s=>s.co-1.42,dk:s=>s.co-1.78,nose:.485,hood:.655,belt:.66,deck:.69,tail:.69,R:.325,clr:.16,tum:.32,doors:2,bed:1},
dualcab:{k:.42,a:.42,b:.58,rr:s=>s.co-1.98,dk:s=>s.co-2.22,nose:.52,hood:.615,belt:.62,deck:.64,tail:.64,R:.385,clr:.26,tum:.24,doors:4,bed:1,box:.45},
van:{k:.42,a:-.35,b:.56,rr:s=>s.tl+.16,dk:s=>s.tl+.07,nose:.42,hood:.475,belt:.49,deck:.5,tail:.5,R:.335,clr:.2,tum:.13,doors:2,box:.6,winB:1.35},
super:{k:.53,a:.2,b:.95,rr:s=>s.co-1.5,dk:s=>s.tl+.5,nose:.50,hood:.665,belt:.68,deck:.78,tail:.73,R:.345,clr:.115,tum:.42,doors:2,hump:.075,mid:1},
wedge:{k:.53,a:.12,b:1.05,rr:s=>s.co-1.55,dk:s=>s.tl+.55,nose:.42,hood:.66,belt:.69,deck:.79,tail:.765,R:.33,clr:.12,tum:.42,doors:2,hump:.07,mid:1,box:.85},
fastback:{k:.44,a:.42,b:.76,rr:s=>s.co-1.35,dk:s=>s.tl+.38,nose:.49,hood:.645,belt:.655,deck:.665,tail:.60,R:.335,clr:.125,tum:.38,doors:2,hump:.055,mid:1,rearEng:1},
midcoupe:{k:.46,a:.34,b:.8,rr:s=>s.co-1.4,dk:s=>s.tl+.42,nose:.49,hood:.655,belt:.67,deck:.735,tail:.70,R:.325,clr:.125,tum:.38,doors:2,hump:.055,mid:1},
roadster:{k:.44,a:.62,b:.52,rr:s=>s.co-1.2,dk:s=>s.co-1.68,nose:.50,hood:.68,belt:.69,deck:.735,tail:.69,R:.305,clr:.13,tum:.32,doors:2,soft:1},
midroad:{k:.46,a:.3,b:.62,rr:s=>s.co-1.15,dk:s=>s.co-1.6,nose:.52,hood:.70,belt:.70,deck:.78,tail:.76,R:.305,clr:.12,tum:.34,doors:2,soft:1,hump:.06,mid:1},
cab:{k:1,a:-.42,b:.34,rr:s=>s.tl+.12,dk:s=>s.tl+.05,nose:.5,hood:.545,belt:.55,deck:.555,tail:.555,R:.41,clr:.2,tum:.1,doors:2,box:.8},
bonnet:{k:1,a:.55,b:.28,rr:s=>s.tl+.1,dk:s=>s.tl+.04,nose:.6,hood:.66,belt:.66,deck:.66,tail:.66,R:.51,clr:.2,tum:.08,doors:2,box:.9}};
// what makes each one recognisable. p: proportion overrides on the body style; gr grille type (1 twin, 2 tall chrome, 3 wide six-sided, 4 shield, 5 none)
// tl tail lamps (4 round pair, 5 full-width bar); hd headlamps (1 round, 3 slim, 4 slim with running lights); wing big|duck|hoop|none; strake/vent side intakes
const LOOK={
testa:{p:{nose:.40,b:1.0,box:.8},gr:5,strake:1,tail:[.62,.14,.3,.075],tl:1},
f40:{p:{nose:.39,b:.95,box:.55},gr:5,wing:'hoop',vent:.16},
countach:{p:{nose:.34,b:1.3,box:1,tum:.5},gr:5,wing:'big',vent:.19},
diablo:{p:{nose:.38,b:1.2,box:.6},gr:5,wing:'big',vent:.18},
murci:{p:{nose:.42},gr:5,vent:.17},aventador:{p:{nose:.36,b:1.2,box:.9,tum:.48},gr:5,vent:.2,hd:3},
huracan:{p:{nose:.38,b:1.15,box:.75},gr:5,vent:.15,hd:4},revuelto:{p:{nose:.36,b:1.22,box:.95},gr:5,vent:.2,hd:3},gallardo:{p:{nose:.42,box:.7},gr:5,vent:.13},
f50:{gr:5,wing:'hoop',vent:.14},f360:{gr:5,tl:4,vent:.14},f430:{gr:5,tl:4,vent:.14},f458:{gr:5,tl:4,vent:.12,hd:4},f488:{gr:5,tl:4,vent:.2,hd:4},f8:{gr:5,tl:4,vent:.16,hd:3},f296:{gr:5,vent:.17,hd:3},
ghost:{p:{nose:.66,hood:.70,belt:.69,box:.8,tum:.2},gr:2},wraith:{p:{nose:.64,hood:.70,box:.6,tum:.3},gr:2},
conti:{hd:1,gr:3},
e30:{gr:1},e46:{gr:1},e92:{gr:1},f80:{gr:1},g80:{gr:1,grS:1.5},e39:{gr:1},f90:{gr:1},m4:{gr:1},m2:{gr:1},
rs3:{gr:3},rs4:{gr:3},rs6:{gr:3,grS:1.15},rs7:{gr:3},ttrs:{gr:3},a4c:{gr:4},giulia:{gr:4},
p911:{tl:5},p911t:{tl:5,wing:'duck'},gt3:{tl:5,wing:'big'},gt2:{tl:5,wing:'big'},rwb930:{tl:5,wing:'big'},
r32:{tl:4},r32g:{tl:4,wing:'duck'},r33:{tl:4},r34:{tl:4},r34g:{tl:4,wing:'big'},sti:{wing:'big'},evo:{wing:'big'},evox:{wing:'big'},supra:{wing:'big',tl:4},
ve:{gr:3},vf:{gr:3},hsv:{wing:'duck'},fpv:{wing:'duck'},monaro:{},p918:{gr:5,vent:.15},mc20:{gr:5,vent:.14},p1:{gr:5,wing:'hoop',vent:.18,hd:3},
m570:{gr:5,vent:.16,hd:3},m650:{gr:5,vent:.16},m720:{gr:5,vent:.18,hd:3},m750:{gr:5,vent:.18,hd:3},r8v8:{vent:.14,hd:4},r8v10:{vent:.15,hd:4},
sls:{p:{a:1.0},gr:3},amggt:{p:{a:.95},gr:3},ftype:{gr:3},xkr:{gr:3},vantage:{gr:3},db9:{gr:3},dbs:{gr:3},db11:{gr:3}};
const POP=new Set(['s13','mx5','rx7','f40','testa','countach','diablo','p944']), ROUND=new Set(['p911','p911t','gt3','gt2','cooper','jcw','elise','exige','g63','lc79','boxster','a110','patrol','mx5b','torana']),
WING=new Set(['sti','evo','evox','f40','gt3','gt2','supra','r32g','r33','r34','r34g','gt4','typer','exige','fpv','hsv','f50','ttrs','e30','cos']), SCOOP=new Set(['sti','cooper','fpv']);
const cat=(p,x)=>{ // monotone-ish smooth curve through [x,y] points, x ascending
  if(x<=p[0][0])return p[0][1];for(let i=0;i<p.length-1;i++){const[a,b]=[p[i],p[i+1]];if(x<=b[0]){const h=b[0]-a[0]||1e-6,t=(x-a[0])/h,s=(j)=>{const l=p[Math.max(0,j-1)],r=p[Math.min(p.length-1,j+1)];return(r[1]-l[1])/((r[0]-l[0])||1e-6)};const m0=s(i)*h*.8,m1=s(i+1)*h*.8,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*a[1]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*b[1]+(t3-t2)*m1}}return p.at(-1)[1]};
const lin=(p,x)=>{if(x<=p[0][0])return p[0][1];for(let i=0;i<p.length-1;i++)if(x<=p[i+1][0])return lerp(p[i][1],p[i+1][1],(x-p[i][0])/(p[i+1][0]-p[i][0]||1e-6));return p.at(-1)[1]};
const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export function spec(id){ // full shape description for one model
  const m=MODEL[id],R=seeded('shape'+id),tk={tbox:1,ttray:1,rigid:1,primeco:1,prime:1}[m.body];
  const K=LOOK[id]||{},st={...ST[tk?(m.body==='prime'?'bonnet':'cab'):m.body],...K.p}; let[L,W,H,wb]=m.dim;const s={m,id,st,truck:tk?m.body:null};
  const big=['rigid','prime','primeco'].includes(m.body);
  if(tk){s.full={L,W,H,wb};s.fA=wb/2;s.rA=-wb/2;if(big)s.fA=wb/2;s.R=big?.5:.40;L=m.body==='prime'?3.6:big?2.15:1.8;s.nz=s.fA+(m.body==='prime'?.75:big?1.25:1.05);s.tl=s.nz-L;s.clr=big?.42:.34;H=m.body==='prime'?2.85:m.body==='primeco'?3.35:big?2.75:2.15}
  else{const ov=L-wb;s.fA=wb/2;s.rA=-wb/2;s.nz=s.fA+ov*st.k;s.tl=s.nz-L;s.R=st.R*clamp(H/1.42,.94,1.06)*(st.mid?1.04:1);s.clr=st.clr}
  Object.assign(s,{L,W,H,wb});const yr=(m.y0+m.y1)/2;s.yr=yr;
  s.box=st.box??clamp(yr<1993?.7:yr<2000?.4:yr<2009?.25:.32);s.box=clamp(s.box+(R()-.5)*.12);
  s.co=s.fA-st.a+(R()-.5)*.06;if(tk&&m.body!=='prime')s.co=s.nz-.17;if(m.body==='van')s.co=s.nz-.5;s.rf=s.co-(tk&&m.body!=='prime'?.2:st.b);s.rr=st.rr(s);s.dk=st.dk(s);
  if(s.rr>s.rf-.25)s.rr=s.rf-.25;
  const j=n=>(R()-.5)*n;s.y={nose:H*(st.nose+j(.03)),hood:H*(st.hood+j(.012)),belt:H*st.belt,deck:H*(st.deck+j(.012)),tail:H*(st.tail+j(.018))};
  s.capF=lerp(.2,.07,s.box);s.capR=lerp(.16,.06,s.box);s.sweep=lerp(.3,.08,s.box)*(st.mid?1.15:1);s.taper=lerp(.12,.03,s.box)+j(.02);s.rake=j(.1)+(st.mid?.10:0);
  s.hump=(st.hump||0)+(m.cls===3||m.cls===6?.012:0);s.flare=lerp(.02,.012,s.box)+([3,6,8,7].includes(m.cls)?.012:0);
  s.tum=st.tum;s.K=K;s.crease=.6+R()*.12;s.spokes=['five','ten','mesh','turbine','five','ten'][Math.floor(R()*6)];
  if(m.cls===1&&!m.tags.includes('euro')||tk||m.body==='van')s.spokes='steel';
  // face, generic to era and type
  const hw=W/2;s.pop=POP.has(id);s.round=ROUND.has(id);const old=yr<1996,ly=s.y.nose-lerp(.085,.10,R())*(H/1.4);
  s.lampS=s.pop?9:s.round?1:old?2:yr>2012?4:3;
  const lh=s.round?.095:old?.062:yr>2012?lerp(.035,.05,R()):lerp(.05,.07,R()),lw=s.round?.095:old?.17:lerp(.125,.165,R());
  const tr=big?1.35:tk?1.15:1;
  s.head=[hw*(s.round?.71:.72),ly-(s.round?.03:0)-(tk?.22:0),lw*tr,lh*tr];s.hSl=s.round||old||tk?0:lerp(.05,.3,R())*(st.mid?1.4:1);
  s.grille=st.mid?[0,0,0]:[hw*lerp(.36,.5,R()),ly-.01-(tk?.18:0),old?.055:lerp(.055,.10,R())];s.gStyle=Math.floor(R()*4);
  if(tk||m.body==='boxsuv')s.grille[2]=.12*tr;
  s.intake=[hw*lerp(.5,.72,R()),s.clr+.14,lerp(.05,.075,R())*(H/1.4)*(st.mid?1.25:1)];
  s.tailL=[hw*lerp(.68,.74,R()),s.y.tail-lerp(.10,.13,R())*(H/1.4),lerp(.15,.24,R()),old?.07:lerp(.04,.075,R())];s.tS=Math.floor(R()*4);
  if(['hatch','wagon','suv','boxsuv','van','chatch'].includes(m.body))s.tailL=[hw*.83,s.y.tail-.07,.085,.11];
  s.lid=st.mid?[s.tl+.2,s.dk+.22]:[s.co+.05,s.nz-.26];s.door=[s.co-.12,st.doors===4?s.co-1.12:0,st.doors===4?Math.max(s.rA+.18,s.co-2.02):Math.max(s.co-1.32,s.rA+.36)];
  if(st.mid)s.door[2]=s.co-1.18;if(tk||m.body==='van')s.door=[s.co-.08,0,s.co-1.05];
  s.sideIn=st.mid&&!st.rearEng?[s.door[2]-.18,s.clr+.42,.10,.13]:null;
  s.wing=K.wing||WING.has(id);s.gType=K.gr||0;s.tType=K.tl||0;s.vent=st.mid?(K.vent||0):0;
  if(K.hd){s.lampS=K.hd;if(K.hd===1){s.round=true;s.head=[hw*.7,s.head[1]-.02,.095,.095]}else s.head[3]=.03}
  if(K.gr===5)s.grille=[0,0,0];
  if(K.gr===1)s.grille=[hw*.34*(K.grS||1),s.head[1]-.005,.06*(K.grS||1)];
  if(K.gr===2)s.grille=[hw*.34,s.head[1]-.02,.15];
  if(K.gr===3)s.grille=[hw*.42*(K.grS||1),s.head[1]-.09,.12*(K.grS||1)];
  if(K.gr===4)s.grille=[hw*.2,s.head[1]-.08,.12];
  if(K.tl===4)s.tailL=[hw*.66,s.tailL[1],.2,.075];
  if(K.tl===5)s.tailL=[0,s.tailL[1],hw*.86,.038];
  if(K.tail)s.tailL=[hw*K.tail[0]+.05,s.tailL[1],K.tail[2],K.tail[3]];
  if(s.sideIn&&s.vent)s.sideIn=[s.sideIn[0],s.sideIn[1],s.vent*.62,s.vent];
  s.strake=K.strake?[s.door[2]-.3,s.door[0]-.35,s.clr+.24,s.y.belt-.1]:null;s.scoop=SCOOP.has(id);
  s.top=x=>cat([[s.tl,s.y.tail],[Math.max(s.tl+.12,s.dk),s.y.deck],[s.dk*.4+s.co*.6-.5,s.y.belt],[s.co,s.y.hood],[lerp(s.co,s.nz,.62),lerp(s.y.hood,s.y.nose,.30)],[s.nz,s.y.nose]],x);
  s.bot=x=>s.clr+.03*ss(s.nz-.5,s.nz,x)+.05*ss(s.tl+.5,s.tl,x);
  const g=(x,a,w)=>Math.exp(-(((x-a)/w)**2));
  s.hw=x=>hw*(1-s.taper*ss(s.fA*.5,s.nz,x)**1.4-s.taper*.75*ss(s.rA*.6,s.tl,x)**1.5)-s.flare+s.flare*(g(x,s.fA,.42)+g(x,s.rA,.45));
  s.hum=x=>s.hump*(g(x,s.fA+.02,.5)+1.05*g(x,s.rA,.55));
  s.gx=x=>{let a=0;const pts=[[s.dk,s.top(s.dk)],[s.rr,H-.035],[(s.rr+s.rf)/2,H],[s.rf,H-.02],[s.co,s.top(s.co)]];for(let i=-6;i<=6;i++)a+=lin(pts,x+i*.022);return a/13};
  return s}
// ---- geometry
const SEC=[[0,.885,0,.93,0],[.14,.965,.09,.985,.05],[.45,1,.40,1,.4],[.62,.992,.62,1,.64],[.68,.978,.69,.99,.70],[.86,.948,.86,.965,.88],[1,.895,.955,.935,.965],[1.12,.82,.985,.88,.995],[1.45,.5,1,.55,1],[2,0,1,0,1]];
function sect(t,b,out){for(let i=0;i<SEC.length-1;i++){const A=SEC[i],B=SEC[i+1];if(t<=B[0]+1e-9){const P=SEC[Math.max(0,i-1)],Q=SEC[Math.min(SEC.length-1,i+2)],u=(t-A[0])/(B[0]-A[0]),f=j=>{const p=lerp(P[j],P[j+2],b),a=lerp(A[j],A[j+2],b),c=lerp(B[j],B[j+2],b),q=lerp(Q[j],Q[j+2],b);const h=B[0]-A[0],m0=(c-p)/((B[0]-P[0])||h)*h*.7,m1=(q-a)/((Q[0]-A[0])||h)*h*.7,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*a+(u3-2*u2+u)*m0+(-2*u3+3*u2)*c+(u3-u2)*m1};out[0]=f(1);out[1]=f(2);return out}}out[0]=0;out[1]=1;return out}
const TS=(()=>{const a=[];for(let i=0;i<=22;i++)a.push(i/22);for(let i=1;i<=13;i++)a.push(1+(i/13)**1.15);return a})();
const HALF=TS.length, RING=HALF*2-1;
function grid(rings,attrs){const n=rings.length,pos=new Float32Array(n*RING*3),at={};for(const k in attrs)at[k]=new Float32Array(n*RING);
  rings.forEach((r,i)=>r.forEach((p,j)=>{const q=(i*RING+j);pos.set(p.slice(0,3),q*3);let c=3;for(const k in at)at[k][q]=p[c++]}));
  const ix=[];for(let i=0;i<n-1;i++)for(let j=0;j<RING-1;j++){const a=i*RING+j,b=a+1,c=a+RING,d=c+1;ix.push(a,c,b,b,c,d)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));for(const k in at)g.setAttribute(k,new T.BufferAttribute(at[k],1));g.setIndex(ix);g.computeVertexNormals();return g}
function bodyGeo(s,kit){const rings=[],o=[0,0],x0=s.tl+s.capR,x1=s.nz-s.capF,N=104,w=kit==='wide'?.045:0;
  const g=(x,a,q)=>Math.exp(-(((x-a)/q)**2));
  const ring=(x,sc,dx)=>{const hw=s.hw(x)+w*(g(x,s.fA,.36)+g(x,s.rA,.4)),y0=s.bot(x),y1=s.top(x),yc=lerp(y0,y1,.52),r=[],hu=s.hum(x);
    for(let j=0;j<RING;j++){const h=j<HALF?j:RING-1-j,t=TS[h],sg=j<HALF?1:-1;sect(t,s.box,o);let z=o[0]*hw,y=lerp(y0,y1,o[1]);
      if(t>1)y+=.028*(1-(z/hw)**2)*(1-s.box*.5);y+=hu*ss(.62,.98,t)*(1-ss(1.05,1.42,t));if(Math.abs(t-s.crease)<.05)z+=.006;
      z*=sc;if(sc<1)y=y0+(y-y0)*sc;let X=x+dx;const f=ss(s.nz-1,s.nz-.05,X),b=ss(s.tl+.8,s.tl+.03,X),q=Math.min(1,Math.abs(z)/hw)**2.5;X-=s.sweep*q*f-s.sweep*.6*q*b;X+=(s.rake*(yc-y))*f;
      r.push([X,y,z*sg,t,hw,y1])}return r};
  const K=11;for(let k=K;k>=1;k--){const a=k/K*1.52,c=Math.cos(a);const sc=k===K?.004:c**.42;rings.push(ring(x0,sc,-s.capR*Math.sin(a)))}
  for(let i=0;i<=N;i++)rings.push(ring(lerp(x0,x1,i/N),1,0));
  for(let k=1;k<=K;k++){const a=k/K*1.52,c=Math.cos(a);const sc=k===K?.004:c**.42;rings.push(ring(x1,sc,s.capF*Math.sin(a)))}
  return grid(rings,{aT:1,aHw:1,aTop:1})}
function roofGeo(s){const rings=[],N=84;for(let i=0;i<=N;i++){const x=lerp(s.dk,s.co,i/N),top=s.gx(x),yb=s.top(x)-.03,h=Math.max(.002,top-yb),wB=s.hw(x)*lerp(.895,.93,s.box),tum=s.tum*lerp(1,.8,s.box),rad=Math.min(lerp(.13,.06,s.box),h*.55),r=[];
    const sl=(s.gx(x+.02)-s.gx(x-.02))/.04,cs=1/Math.hypot(1,sl),zc=wB-tum*(h-rad);
    for(let j=0;j<RING;j++){const k=j<HALF?j:RING-1-j,t=TS[k],sg=j<HALF?1:-1;let z,y;
      if(t<=.7){const u=t/.7;y=yb+(h-rad)*u;z=wB-tum*(h-rad)*u+.018*Math.sin(u*3.14)}
      else if(t<=1.15){const a=(t-.7)/.45*1.35;z=zc-rad*(1-Math.cos(a))-tum*rad*Math.sin(a)*.4;y=yb+h-rad+rad*Math.sin(a)}
      else{const a=1.35,z0=zc-rad*(1-Math.cos(a))-tum*rad*Math.sin(a)*.4,u=(t-1.15)/.85;z=z0*(1-u);y=yb+h-rad+rad*Math.sin(a)+Math.min(.022,h*.1)*(1-(1-u)**2)}
      const f=ss(s.rf-.15,s.co,x),b=ss(s.rr+.1,s.dk,x),q=(z/wB)**2;const X=x-(.17*(1-s.box*.55)*f-.10*(1-s.box*.5)*b)*q;
      const D=t<=1?(top-y)*cs:0,E=t>1.0?(wB-tum*h)-Math.abs(z):0;
      r.push([X,y,z*sg,t,t<=1?D:E,y-yb-.03,x])}rings.push(r)}
  return grid(rings,{aT:1,aD:1,aB:1,aX:1})}
// ---- shader
const NOISE=`
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.5+ns(p*2.1)*.3+ns(p*4.3)*.2;}
float aa(float d){return clamp(.5-d/clamp(fwidth(d),1e-4,.03),0.,1.);}
float rb(vec2 p,vec2 c,vec2 h,float r){vec2 q=abs(p-c)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float ln(float d,float w){return 1.-smoothstep(w,w+clamp(fwidth(d),.0008,.012)*1.5,abs(d));}`;
const WEATHER=`
uniform float uRust,uFade,uDirt,uScr,uSeed;
void weather(vec3 P,float up,float prone,inout vec3 c,inout float ro,inout float cc,inout float me){
 vec3 S=P+uSeed;float a=fb(S*3.2),b=fb(S*11.);
 float lum=dot(c,vec3(.3,.59,.11));float f=uFade*clamp(.45+a*.7+up*.25,0.,1.);
 c=mix(c,mix(vec3(lum),c,.45)*.82+.075,f);cc*=1.-f*.96;ro=mix(ro,.72,f);me*=1.-f*.8;
 float peel=smoothstep(1.42,1.5,uFade*.75+a*.75+up*.28);c=mix(c,vec3(.42,.42,.40),peel*.75);ro=mix(ro,.9,peel);
 float sc=smoothstep(.80,.86,ns(vec3(S.x*2.2,S.y*95.+S.x*9.*sin(uSeed),S.z*3.)))*step(.45,ns(S*2.3+7.));c=mix(c,vec3(.55),sc*uScr*.7);cc*=1.-sc*uScr;
 float r=a*.55+b*.45+prone*.30;float th=1.18-uRust*.72;float k=smoothstep(th,th+.05,r),halo=smoothstep(th-.09,th,r)*(1.-k);
 c=mix(c,c*vec3(.75,.55,.42),halo*step(.02,uRust));vec3 rc=mix(vec3(.10,.035,.014),vec3(.32,.12,.035),fb(S*34.));k*=step(.02,uRust);c=mix(c,rc,k);ro=mix(ro,.95,k);cc*=1.-k;me*=1.-k;
 float d=uDirt*clamp(.18+smoothstep(.85,.15,P.y)*.75+(b-.5)*.9+up*.12,0.,.92);c=mix(c,vec3(.20,.165,.12)*(.75+b*.5),d);ro=mix(ro,.93,d);cc*=1.-d;me*=1.-d;}`;
const V={'#include <common>':`#include <common>
attribute float aT;varying float vT;varying vec3 vP;varying vec3 vNo;`,'#include <begin_vertex>':`#include <begin_vertex>
vT=aT;vP=position;vNo=normal;`};
function inject(mat,u,{vHead='',vMain='',head='',mask='',post=''}){mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,u);
  sh.vertexShader=sh.vertexShader.replace('#include <common>',V['#include <common>']+vHead).replace('#include <begin_vertex>',V['#include <begin_vertex>']+vMain);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vT;varying vec3 vP;varying vec3 vNo;\n'+NOISE+WEATHER+head)
   .replace('#include <color_fragment>','#include <color_fragment>\nfloat gR=roughness,gC=1.,gM=metalness,gA=1.;vec3 gE=vec3(0.),gc=diffuseColor.rgb;\n'+mask+'\nif(gA<.02)discard;diffuseColor=vec4(gc,gA'+(mat.transparent?'*diffuseColor.a':'')+');')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=gM;')
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=gE;')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=gC;\n#endif')+post};
  mat.customProgramCacheKey=()=>mask.length+head.length+(mat.transparent?'t':'')+mat.side+(mat.isMeshPhysicalMaterial?'p':'s');return mat}
const BHEAD=`
varying float vHw,vTop;uniform vec3 uArch[4];uniform vec2 uLid,uDeck,uBed;uniform vec4 uDoor,uHead,uTail,uIn,uSide;uniform vec3 uGr,uEnds;uniform float uGT,uTT;uniform vec4 uStr;uniform float uHS,uTS,uGS,uSl,uLidOpen,uPart,uMisF,uMisR,uBrk,uBrkR,uLamp,uTrim,uPrim,uSill,uLidW;
float cut(){float d=1e3;for(int i=0;i<4;i++)if(uArch[i].z>0.)d=min(d,length(vP.xy-uArch[i].xy)-uArch[i].z);return d;}
float lidD(){float w=vHw*uLidW;return max(max(uLid.x-vP.x,vP.x-uLid.y),abs(vP.z)-w)+step(vT,1.02)*9.;}`;
const BMASK=`
vec3 P=vP;float az=abs(P.z),side=step(vT,1.),up=clamp(vNo.y,0.,1.);
float arch=cut();gA=min(gA,1.-aa(arch));
float L=lidD();if(uPart>.5)gA=min(gA,aa(L+.002));else gA=min(gA,1.-aa(L-.002)*uLidOpen);
if(vT>1.02){gA=min(gA,1.-aa(max(max(uDeck.x-P.x,P.x-uDeck.y),az-vHw*.80)));gA=min(gA,1.-aa(max(max(uBed.x-P.x,P.x-uBed.y),az-vHw*.84)));}
float nosed=P.x-uEnds.x,taild=uEnds.y-P.x;
float bf=max(-(nosed+.40),P.y-uHead.y+uHead.w+.02),br=max(-(taild+.36),P.y-uTail.y+uTail.w+.03);
gA=min(gA,1.-aa(bf)*uMisF);gA=min(gA,1.-aa(br)*uMisR);
float prim=uPrim*side*step(P.x,uDoor.x)*step(uDoor.y>0.?uDoor.y:uDoor.z,P.x)*step(0.,P.z);gc=mix(gc,vec3(.23,.235,.24),prim);gC*=1.-prim;gR=mix(gR,.8,prim);
float prone=smoothstep(.13,.0,arch)*.75+smoothstep(uSill+.22,uSill,P.y)*.8;
weather(P,up,prone,gc,gR,gC,gM);
float g=0.;const float w=.0028;
if(vT<=1.){float yo=step(uSill+.10,P.y);float bow=.05*(P.y-uSill)*(P.y-uSill);g=max(g,(ln(P.x-uDoor.x+bow,w)+(uDoor.y!=0.?ln(P.x-uDoor.y,w):0.)+ln(P.x-uDoor.z-smoothstep(uSill+.3,uSill+.1,P.y)*.1,w))*yo);
 g=max(g,ln(P.y-uSill-.10,w)*step(P.x,uDoor.x)*step(uDoor.z+.08,P.x));
 g=max(g,ln(nosed+.40,w)*step(P.y,uHead.y));g=max(g,ln(taild+.36,w)*step(P.y,uTail.y));
 g=max(g,ln(length(vec2(P.x-(uDoor.z-.34),P.y-vTop+.16))-.075,w)*step(P.z,0.));}
g=max(g,ln(L,w)*step(vT,9.)*(1.-uPart));
if(taild>-.6&&uEnds.z<.5){g=max(g,ln(az-vHw*.80,w)*step(1.02,vT)*step(P.x,uDeck.x-.02));}
gc*=1.-g*.93;gC*=1.-g;gR=mix(gR,.9,g);
float tr=aa(P.y-uSill-uTrim);gc=mix(gc,vec3(.018),tr);gC*=1.-tr;gR=mix(gR,.62,tr);gM*=1.-tr;
float blk=0.;
if(nosed>-.62&&vNo.x>-.2){ // front face
 vec2 q=vec2(az,P.y);
 float gi=aa(rb(q,vec2(0.,uIn.y),uIn.xz,.03));float mesh=step(.5,fract((P.z+P.y)*38.))+step(.5,fract((P.z-P.y)*38.));gc=mix(gc,vec3(.008+.016*mesh),gi);gC*=1.-gi;gR=mix(gR,.7,gi);gM*=1.-gi;
 if(uGr.x>0.){vec2 gq=q;
  float gd;if(uGT>.5&&uGT<1.5)gd=rb(gq,vec2(uGr.x*.56,uGr.y),vec2(uGr.x*.48,uGr.z),uGr.z*.75);
  else if(uGT>2.5&&uGT<3.5){float k=1.-.28*abs(P.y-uGr.y)/uGr.z;gd=rb(vec2(q.x/k,q.y),vec2(0.,uGr.y),uGr.xz,.02);}
  else if(uGT>3.5){float k=clamp(.55+.55*(P.y-uGr.y)/uGr.z,.08,1.);gd=rb(vec2(q.x/k,q.y),vec2(0.,uGr.y),uGr.xz,.015);}
  else gd=rb(gq,vec2(0.,uGr.y),uGr.xz,uGT>1.5?.008:min(.03,uGr.z*.8));
  float gg=aa(gd),b;b=uGT>1.5&&uGT<2.5?step(.45,fract(P.z*24.)):uGT>.5&&uGT<1.5?step(.6,fract(P.z*40.)):uGS<.5?step(.55,fract(P.y*34.)):uGS<1.5?step(.6,fract(P.z*30.)):uGS<2.5?max(step(.72,fract(P.y*42.)),step(.72,fract(P.z*42.))):step(.78,fract(P.y*22.));
  float chr=uGT>1.5&&uGT<2.5?1.:0.;gc=mix(gc,mix(vec3(.006),vec3(mix(.16,.72,chr)),b*mix(.8,1.,chr)),gg);gC*=1.-gg;gR=mix(gR,mix(.35,.15,chr),gg);gM=mix(gM,mix(.7*b,.95*b,chr),gg);float rim=ln(gd,.007+chr*.008);gc=mix(gc,vec3(.62),rim*.8);gM=mix(gM,1.,rim*.8);gR=mix(gR,.14,rim);}
 vec2 h=vec2(az,P.y-uSl*(az-uHead.x));float rr=uHS<1.5?uHead.w:min(uHead.w*.85,.045),hd=rb(h,uHead.xy,uHead.zw,rr);
 if(uHS>8.){float pl=ln(rb(vec2(az,P.y),uHead.xy+vec2(0.,.0),vec2(.16,.05),.01),.0025);gc*=1.-pl*.9;vec2 ip=vec2(az,P.y);float sg=aa(rb(ip,vec2(uHead.x,uIn.y+.15),vec2(.13,.022),.01));gc=mix(gc,vec3(.75,.28,.03),sg);gR=mix(gR,.12,sg);}
 else{float hi=aa(hd);vec2 l=(h-uHead.xy)/uHead.zw;vec3 lc=vec3(.05);float em=0.;
  if(uHS<1.5){float r=length(l);lc=mix(vec3(.75),vec3(.18),smoothstep(.0,.9,r));lc*=.7+.3*step(.5,fract(l.x*7.));em=smoothstep(.5,.0,r)*1.2;}
  else if(uHS<2.5){lc=vec3(.55)*(.55+.45*step(.45,fract(l.x*11.)));lc=mix(lc,vec3(.8,.32,.04),step(.62,l.x));em=smoothstep(.7,.0,abs(l.x+.25))*.8*step(l.x,.55);}
  else{float a=length((h-uHead.xy-vec2(uHead.z*.30,0.)))/uHead.w,b=length((h-uHead.xy+vec2(uHead.z*.32,0.)))/uHead.w;float c=min(a,b);lc=mix(vec3(.62),vec3(.035),smoothstep(.55,.72,abs(c-.62)*3.));lc=mix(lc,vec3(.25,.3,.36),smoothstep(.5,.3,c));em=smoothstep(.42,.05,c)*1.6;
   if(uHS>3.5){float dr=ln(hd+.012,.0045)*step(l.y,.15);em+=dr*2.6;lc+=dr;}}
  float bk=uBrk*step(0.,P.z);float cr=step(.62,ns(vec3(h*42.,1.)));lc=mix(lc,mix(vec3(.01),vec3(.30),cr*.5),bk);em*=1.-bk;
  gc=mix(gc,lc,hi);gR=mix(gR,mix(.09,.8,bk),hi);gM=mix(gM,.35,hi);gC=mix(gC,1.-bk,hi);gE+=vec3(1.,.97,.9)*em*hi*uLamp;float ed=ln(hd,.003);gc*=1.-ed*.85;}
}
if(taild>-.55&&vNo.x<.25){
 vec2 t=vec2(az,P.y);float td=rb(t,uTail.xy,uTail.zw,min(uTail.w*.6,.03)),ti=aa(td);vec2 l=(t-uTail.xy)/uTail.zw;vec3 tc=vec3(.30,.006,.008);float em=.12;
 if(uTT>3.5&&uTT<4.5){vec2 d1=vec2(az-(uTail.x+uTail.z*.5),P.y-uTail.y),d2=vec2(az-(uTail.x-uTail.z*.5),P.y-uTail.y);float r=min(length(d1),length(d2));td=r-uTail.w;ti=aa(td);float ring=ln(r-uTail.w*.62,.008);tc+=vec3(.55,0.,0.)*ring;em+=ring*1.3;}
 else if(uTT>4.5){ti=aa(rb(vec2(P.z,P.y),vec2(0.,uTail.y),uTail.zw,.02));float ln_=ln(P.y-uTail.y,.008);em+=ln_*1.2;tc+=vec3(.35,0.,0.)*ln_;}
 else if(uTS<.5){float r=ln(td+.018,.005);tc+=vec3(.5,.0,.0)*r;em+=r*1.4;tc=mix(tc,vec3(.6),step(abs(l.x+.55),.18)*step(abs(l.y),.45));}
 else if(uTS<1.5){float b=step(.35,fract(l.y*2.+.2));tc*=.45+b*.8;em+=b*.35;tc=mix(tc,vec3(.6,.2,.02),step(.45,l.y)*step(l.x,.3));}
 else if(uTS<2.5){float b=ln(l.y*uTail.w,.006)+ln(l.x*uTail.z+uTail.z*.7,.006);em+=b*1.3;tc*=.55;}
 else{float b=step(.5,fract(l.x*2.));tc=mix(tc,vec3(.34,.02,.01)*1.5,b);em+=b*.4;tc=mix(tc,vec3(.6),step(l.y,-.5)*step(l.x,-.2));}
 float bk=uBrkR*step(P.z,0.);tc=mix(tc,vec3(.02)+step(.7,ns(vec3(t*40.,2.)))*vec3(.3,0.,0.),bk);em*=1.-bk;
 gc=mix(gc,tc,ti);gR=mix(gR,.1,ti);gM*=1.-ti;gC=mix(gC,1.-bk,ti);gE+=vec3(1.,.03,.02)*em*ti*(.25+uLamp*.75);gc*=1.-ln(td,.003)*.8;
 float pr=aa(rb(t,vec2(0.,uTail.y-.02),vec2(.29,.085),.02))*step(.5,1.-uEnds.z);gc=mix(gc,gc*.45,pr*.8);
 float df=aa(rb(t,vec2(0.,uSill+.07),vec2(vHw*.62,.075),.02));gc=mix(gc,vec3(.014)+.03*step(.8,fract(az*9.)),df);gC*=1.-df;gR=mix(gR,.6,df);gM*=1.-df;}
if(uStr.w>0.&&vT<=1.){float a=aa(max(max(uStr.x-P.x,P.x-uStr.y),max(uStr.z-P.y,P.y-uStr.w)));float sl=step(.55,fract((P.y-uStr.z)*15.))*a;gc=mix(gc,vec3(.006),sl);gC*=1.-sl;gR=mix(gR,.8,sl);gM*=1.-sl;}
if(uSide.z>0.&&vT<=1.){float s=aa(rb(vec2(P.x+.35*(P.y-uSide.y),P.y),uSide.xy,uSide.zw,.05));gc=mix(gc,vec3(.007)+.02*step(.6,fract(P.y*26.)),s);gC*=1.-s;gR=mix(gR,.7,s);gM*=1.-s;}
`;
const GHEAD=`
varying float vD,vB,vX;uniform vec4 uWin;uniform vec3 uTopW;uniform vec2 uBP;uniform float uSoft,uEng,uCrk,uGlass,uRear;
float sm(float a,float b){float k=.05,h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}`;
const GMASK=`
vec3 P=vP;float up=clamp(vNo.y,0.,1.);float win;
if(vT<=1.){win=sm(sm(vD-.055,vB-.028),sm(uWin.x-vX,vX-uWin.y));}
else{float f=sm(vD-.045,min(vX-uTopW.x-.03,9.)),r=sm(vD-.05,uTopW.y-.02-vX);win=max(f,uRear>.5?r:-1.);if(vX>uTopW.x)win=min(win,uTopW.z-vX);}
float bp=vT<=1.?min(abs(vX-uBP.x),uBP.y!=0.?abs(vX-uBP.y):9.)-.030:9.;
float rearGone=uEng*step(vX,uTopW.y+.01);if(rearGone>.5&&vT>1.)discard;
if(uGlass>.5){float in_=aa(-win-.004);if(in_<.02)discard;
 float d=uDirt*(.35+fb(P*7.)*.5);gc=mix(vec3(.012,.016,.018),vec3(.24,.20,.15),d);gA=mix(1.,2.2,d);gR=mix(.02,.8,d);
 if(vT>1.&&vX>uTopW.x&&uCrk>.02){vec2 q=vec2(P.z-.28,(P.x-uTopW.x)*1.2-.38);float r=length(q),an=atan(q.y,q.x);float k=an*2.6+ns(vec3(q*5.,3.))*1.6;float c=smoothstep(.05,.0,abs(fract(k)-.5)*r*2.2)*smoothstep(.72*uCrk+.05,.1,r)+smoothstep(.012,.0,abs(r-.07-.02*sin(an*5.)))+smoothstep(.01,.0,abs(r-.16-.03*sin(an*7.)))*.7;gc=mix(gc,vec3(.85),clamp(c,0.,1.)*.8);gA=mix(gA,2.4,clamp(c,0.,1.));}
}else{gA=1.-aa(-win);
 weather(P,up,0.,gc,gR,gC,gM);
 float trim=smoothstep(-.021,-.018,win)*step(vT,9.);if(vT<=1.&&bp<0.&&win>-.02){gA=1.;trim=1.;}
 if(uSoft>.5&&!(vX>uTopW.x-.04)&&!(vT<=1.&&vX>uTopW.x)){gc=vec3(.022,.022,.024)*(.8+.4*ns(P*160.));gc=mix(gc,vec3(.2,.17,.13),uDirt*.5);gC=0.;gR=.95;gM=0.;}
 gc=mix(gc,vec3(.01),trim);gC*=1.-trim*.6;gR=mix(gR,.3,trim);gM*=1.-trim;}
`;
// ---- materials and small parts
const M_=(c,r=.5,m=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
const box=(w,h,d,r=.02)=>new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.1,h/2.1,d/2.1));
const mesh=(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;return o};
const tube=(pts,r,m,seg=40)=>mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),seg,r,10),m);
const cyl=(r1,r2,h,m,x,y,z,ax='y',n=24)=>mesh(new T.CylinderGeometry(r1,r2,h,n),m,x,y,z,ax==='z'?Math.PI/2:0,0,ax==='x'?Math.PI/2:0);
function spokeGeo(style,R){const g=[],bar=(n,w,d,tw=0,r0=.12,taper=1)=>{for(let i=0;i<n;i++){const sh=new T.Shape(),a=R*r0,b=R*.99,w2=w*taper;sh.moveTo(-w/2,a);sh.lineTo(w/2,a);sh.lineTo(w2/2+tw,b);sh.lineTo(-w2/2+tw,b);const e=new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelSize:R*.018,bevelThickness:R*.03,bevelSegments:2,steps:1,curveSegments:2});e.rotateZ(i/n*Math.PI*2);g.push(e)}};
  if(style==='five'||style==='deep')bar(5,R*.30,.025,0,.1,.72);else if(style==='ten')bar(10,R*.10,.024,0,.12,1.1);
  else if(style==='mesh'){bar(9,R*.055,.02,R*.32,.14);bar(9,R*.055,.02,-R*.32,.14)}
  else if(style==='turbine')bar(14,R*.085,.018,R*.24,.16,1.3);
  else{const sh=new T.Shape();sh.absarc(0,0,R*.99,0,6.3);for(let i=0;i<10;i++){const a=i/10*6.283,h=new T.Path();h.absarc(Math.cos(a)*R*.70,Math.sin(a)*R*.70,R*.10,0,6.3,true);sh.holes.push(h)}g.push(new T.ExtrudeGeometry(sh,{depth:.012,bevelEnabled:false,curveSegments:28}))}
  const hub=new T.CylinderGeometry(R*.19,R*.22,.04,24);hub.rotateX(Math.PI/2);hub.translate(0,0,.014);g.push(hub);
  for(let i=0;i<5;i++){const n=new T.CylinderGeometry(R*.028,R*.028,.03,6);n.rotateX(Math.PI/2);n.translate(Math.cos(i*1.2566)*R*.135,Math.sin(i*1.2566)*R*.135,.03);g.push(n)}
  return mergeGeometries(g.map(x=>{const y=x.index?x.toNonIndexed():x;for(const k of Object.keys(y.attributes))if(!['position','normal'].includes(k))y.deleteAttribute(k);return y}))}
function wheel(R,w,style,mats,tyre,low){const G=new T.Group(),rr=R*(style==='steel'?.66:low?.755:.72),p=[];const h=w/2;
  [[rr,-h*.82],[rr+.012,-h],[R*.93,-h*1.03],[R*.985,-h*.86],[R,-h*.6],[R,h*.6],[R*.985,h*.86],[R*.93,h*1.03],[rr+.012,h],[rr,h*.82]].forEach(q=>p.push(new T.Vector2(q[0],q[1])));
  const t=new T.LatheGeometry(p,48);t.rotateX(Math.PI/2);const ty=mesh(t,mats.tyre);G.add(ty);
  const gr=[];for(const z of[-.45,-.15,.15,.45]){const g=new T.TorusGeometry(R+.0005,.004,4,48);g.translate(0,0,z*h);gr.push(g)}
  if(tyre==='at')for(let i=0;i<34;i++){const b=new T.BoxGeometry(.028,.016,w*.88);b.translate(0,R+.002,0);b.rotateZ(i/34*6.283);gr.push(b)}
  G.add(mesh(mergeGeometries(gr.map(g=>g.toNonIndexed())),mats.tread));
  const b=[[rr*.93,-h*.8],[rr,-h*.82],[rr*.9,-h*.4],[rr*.9,h*.45],[rr*.955,h*.72],[rr+.004,h*.9],[rr*.965,h*.92]].map(q=>new T.Vector2(q[0],q[1])),bg=new T.LatheGeometry(b,48);bg.rotateX(Math.PI/2);const ba=mesh(bg,mats.rim);G.add(ba);
  const sp=mesh(spokeGeo(style,rr*.95),mats.rim,0,0,style==='deep'?h*.05:h*.42);G.add(sp);
  G.userData={spin:G,tyre:ty,rims:[ba,sp]};return G}
const helix=(r,h,n,wr)=>{class C extends T.Curve{getPoint(t){const a=t*n*6.283;return new T.Vector3(Math.cos(a)*r,t*h-h/2,Math.sin(a)*r)}}return new T.TubeGeometry(new C(),n*14,wr,6)};
function plateTex(txt){const c=document.createElement('canvas');c.width=256;c.height=92;const x=c.getContext('2d');x.fillStyle='#e8e4d4';x.fillRect(0,0,256,92);x.strokeStyle='#1c2430';x.lineWidth=5;x.strokeRect(5,5,246,82);x.fillStyle='#14202e';x.font='700 58px "Barlow Condensed",Arial Narrow,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt||'YARD 01',128,50);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
// ---- assemble
export function buildCar(c,opt={}){
  const s=spec(c.m),m=s.m,st=s.st,mods=c.mods||{},G=new T.Group(),B=new T.Group();G.add(B);
  const kit=mods.kit||'none',archR=s.R+(s.truck?.09:st.clr>.2?.075:.045);
  const U=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,{value:v}]));
  const W=U({uRust:0,uFade:0,uDirt:0,uScr:0,uSeed:(c.seed||1)%97});
  const arches=[new T.Vector3(s.fA,s.R,archR),s.truck?new T.Vector3(0,0,-1):new T.Vector3(s.rA,s.R,archR),new T.Vector3(0,0,-1),new T.Vector3(0,0,-1)];
  const bed=st.bed?[s.tl+.10,s.dk-.10]:[9,9];
  const ub={...W,...U({uArch:arches,uLid:new T.Vector2(...s.lid),uDeck:new T.Vector2(s.dk+.14,s.co-.10),uBed:new T.Vector2(...bed),uDoor:new T.Vector4(...s.door,0),uHead:new T.Vector4(s.head[0],s.head[1],s.head[2],s.head[3]),uTail:new T.Vector4(...s.tailL),uIn:new T.Vector4(s.intake[0],s.intake[1],s.intake[2],0),uSide:s.sideIn?new T.Vector4(...s.sideIn):new T.Vector4(),uGr:new T.Vector3(...s.grille),uEnds:new T.Vector3(s.nz,s.tl,st.mid||st.bed||['hatch','wagon','suv','van','boxsuv','chatch'].includes(m.body)||s.truck?1:0),uHS:s.lampS,uTS:s.truck?9:s.tS,uGS:s.gStyle,uSl:s.hSl,uLidOpen:0,uPart:0,uMisF:0,uMisR:0,uBrk:0,uBrkR:0,uLamp:1,uTrim:kit!=='none'?.085:st.clr>.2?.075:.035,uPrim:0,uSill:s.clr,uLidW:st.mid?.72:.80,uGT:s.gType,uTT:s.truck?0:s.tType,uStr:new T.Vector4(...(s.strake||[0,0,0,0]))})};
  if(s.truck)ub.uTail.value.set(0,-5,.01,.01);
  const V1={vHead:'attribute float aHw,aTop;varying float vHw,vTop;',vMain:'vHw=aHw;vTop=aTop;',head:BHEAD,mask:BMASK};
  const phys=o=>new T.MeshPhysicalMaterial({color:c.color,metalness:.45,roughness:.36,clearcoat:1,clearcoatRoughness:.035,alphaToCoverage:true,...o});
  const paint=inject(phys({}),ub,V1),paintLid=inject(phys({side:T.DoubleSide}),{...ub,uPart:{value:1}},V1);
  const inner=inject(new T.MeshStandardMaterial({color:'#17181a',roughness:.95,side:T.BackSide}),ub,{...V1,mask:BMASK.split('float prim=')[0]});
  const bg=bodyGeo(s,kit);const base=bg.attributes.position.array.slice();
  const body=mesh(bg,paint);B.add(body);const inM=mesh(bg,inner);inM.castShadow=false;B.add(inM);
  const lid=new T.Group(),lm=mesh(bg,paintLid);const hx=st.mid?s.lid[1]:s.lid[0],hy=s.top(hx);lid.position.set(hx,hy,0);lm.position.set(-hx,-hy,0);lm.castShadow=false;lid.add(lm);lid.visible=false;B.add(lid);
  // cabin
  const rg=roofGeo(s),rbase=rg.attributes.position.array.slice();const wB=st.winB?s.co-st.winB:s.dk+(['hatch','wagon','suv','boxsuv','chatch'].includes(m.body)?.16:.2);
  const ug={...W,...U({uWin:new T.Vector4(s.co-.10,s.truck?s.door[2]:wB,0,0),uTopW:new T.Vector3(s.rf,s.rr,s.co-.035),uBP:new T.Vector2(st.doors===4?s.door[1]:s.door[2]+.02,st.doors===4&&s.door[2]>wB+.12?s.door[2]-.02:0),uSoft:st.soft?1:0,uEng:0,uCrk:0,uGlass:0,uRear:s.truck||m.body==='van'?0:1})};
  if(st.doors===2&&!st.winB&&!s.truck&&(s.door[2]<wB+.1))ug.uBP.value.x=9;
  const V2={vHead:'attribute float aD,aB,aX;varying float vD,vB,vX;',vMain:'vD=aD;vB=aB;vX=aX;',head:GHEAD,mask:GMASK};
  const roofM=inject(phys({}),ug,V2),glassM=inject(new T.MeshPhysicalMaterial({color:'#0a0d0f',transparent:true,opacity:m.body==='van'||s.truck?.42:.5,roughness:.02,metalness:0,envMapIntensity:1.6,depthWrite:false,side:T.DoubleSide}),{...ug,uGlass:{value:1}},V2);
  const lin2=inject(new T.MeshStandardMaterial({color:'#4a4b4d',roughness:.95,side:T.BackSide}),ug,V2);
  const roof=mesh(rg,roofM);B.add(roof);const li=mesh(rg,lin2);li.castShadow=false;B.add(li);
  const gl=mesh(rg,glassM);gl.castShadow=false;gl.receiveShadow=false;gl.renderOrder=2;gl.scale.set(1,.9985,.995);B.add(gl);
  // shared materials, one per component so condition shows
  const cm={},cmat=(k,col,r,me)=>(cm[k]??=[]).push({m:M_(col,r,me),c:new T.Color(col),r,me})&&cm[k].at(-1).m;
  const black=M_('#0b0c0d',.7),dark=M_('#1a1c1e',.85),chrome=M_('#d5d9dc',.12,1),metal=cmat('susp','#5b6064',.5,.8);
  const tagAdd=(k,...o)=>o.forEach(x=>{x.traverse(y=>y.userData.comp=k);B.add(x)});
  // floor and wells
  const fl=new T.Shape(),n=30;for(let i=0;i<=n;i++){const x=lerp(s.tl+.32,s.nz-.42,i/n);fl[i?'lineTo':'moveTo'](x,s.hw(x)*.90-.02-(Math.abs(x-s.fA)<archR+.02||(!s.truck&&Math.abs(x-s.rA)<archR+.02)?.24:0))}for(let i=n;i>=0;i--){const x=lerp(s.tl+.32,s.nz-.42,i/n);fl.lineTo(x,-(s.hw(x)*.90-.02-(Math.abs(x-s.fA)<archR+.02||(!s.truck&&Math.abs(x-s.rA)<archR+.02)?.24:0)))}
  const fg=new T.ShapeGeometry(fl);fg.rotateX(Math.PI/2);const floor=mesh(fg,M_('#202326',.9,.1,{side:T.DoubleSide}),0,s.clr+.115,0);B.add(floor);
  for(const ax of s.truck?[s.fA]:[s.fA,s.rA])for(const z of[1,-1]){const w=new T.CylinderGeometry(archR+.012,archR+.012,.26,28,1,true,0,Math.PI);w.rotateX(Math.PI/2);w.rotateZ(Math.PI/2*-1+Math.PI/2);const o=mesh(w,M_('#0d0e0f',.95,0,{side:T.DoubleSide}),ax,s.R,z*(s.W/2-.17));o.rotation.z=Math.PI/2*0;o.castShadow=false;w.computeBoundingBox();if(w.boundingBox.min.y<-.05){o.rotation.z=Math.PI}B.add(o);
    const d=new T.CircleGeometry(archR+.012,28);B.add(mesh(d,M_('#0b0c0d',.95,0,{side:T.DoubleSide}),ax,s.R,z*(s.W/2-.30)))}
  // front and rear structure, seen when a bumper is missing
  B.add(mesh(box(.12,.12,s.W*.66,.02),metal,s.nz-.30,s.head[1]-.17,0),mesh(box(.10,.12,s.W*.66,.02),metal,s.tl+.28,s.y.tail-.33,0));
  // plates, handles, mirrors, exhaust tips, wipers
  const pt=M_('#fff',.5);pt.map=plateTex(c.plate);const plate=new T.PlaneGeometry(.37,.133);
  const fp=mesh(plate,pt,s.nz+.02+Math.max(0,s.rake)*.2,s.intake[1]+.045,0,0,Math.PI/2),rp=mesh(plate,pt,s.tl-.008,s.truck?s.clr+.2:s.tailL[1]-(['hatch','wagon','suv','van','boxsuv','chatch'].includes(m.body)?.16:.02),0,0,-Math.PI/2);if(!s.truck)B.add(fp,rp);else B.add(fp);
  const bodyC=M_(c.color,.32,.4);
  for(const z of[1,-1]){const mx=s.co-.30,my=s.top(mx)+.085,hz=s.hw(mx);if(s.truck){B.add(mesh(box(.09,.42,.2,.03),black,s.co+.02,my+.45,z*(hz+.16)))}else{const sh=new T.SphereGeometry(.1,20,14);sh.scale(.85,.62,1.05);B.add(mesh(sh,bodyC,mx,my,z*(hz+.055)));const gls=new T.CircleGeometry(.07,20);gls.scale(1.15,.72,1);B.add(mesh(gls,chrome,mx-.088,my,z*(hz+.062),0,-Math.PI/2));B.add(mesh(box(.05,.03,.14,.01),black,mx+.02,my-.055,z*(hz-.01)))}
    const dx=st.doors===4?[s.door[1]+.14,s.door[2]+.17]:[s.door[2]+.17];for(const x of dx)B.add(mesh(box(.17,.024,.025,.01),m.cls===1||st.clr>.2?black:bodyC,x,lerp(s.clr,s.top(x),.80),z*(s.hw(x)*.968+.004)))}
  const wm=black;for(const z of[.42,-.22])B.add(mesh(box(.018,.012,.52,.004),wm,s.co-.07,s.top(s.co)+.045,z*s.W*.5,0,.1,0));
  // interior
  const I=new T.Group();B.add(I);const seatC=mods.interior==='leather'?'#5a2d18':mods.interior==='race'?'#7d0a10':m.cls>=5&&m.cls<=8?'#231a16':'#2a2c30';
  const seat=cmat('interior',seatC,.75,0),trim=cmat('interior','#1b1c1f',.8,0),carpet=cmat('interior','#101113',1,0);
  const fy=s.clr+.13,sc=s.H>1.6?1.12:1,seatH=s.truck?s.clr+.62:st.clr>.2?.62:s.H>1.3?.43:.30;const rows=st.doors===4||['coupe','hatch','chatch','gt','ccoupe'].includes(m.body)?2:1;
  I.add(mesh(box(.03,s.top(s.co)-fy-.02,s.W*.8,.01),carpet,s.co-.06,(s.top(s.co)+fy)/2-.01,0));I.add(mesh(box(s.co-s.dk-.3,.03,s.W*.74),carpet,(s.co+s.dk)/2,fy+.02,0));
  for(let r=0;r<rows;r++)for(const z of r&&1?[.33,-.33]:[.36,-.36]){const sx=(s.truck?s.co-.85:s.co-1.12)-r*.82;if(sx<s.dk+.15)continue;const S=new T.Group();const w=r?.54:.5,nh=r?.46:.6,race=mods.interior==='race'&&!r;
    S.add(mesh(box(.5,.15,w,.06),seat,0,0,0),mesh(box(.13,nh,w,.06),seat,-.27,.30,0,0,0,.24));if(!r)S.add(mesh(box(.09,.16,.24,.04),seat,-.38,.68,0,0,0,.2));for(const q of[1,-1])S.add(mesh(box(.4,.1,.07,.03),trim,0,.08,q*w*.46),mesh(box(.12,nh*(race?.95:.75),.08,.03),race?seat:trim,-.235,.28,q*w*.47,0,0,.24));
    S.position.set(sx,seatH,z*(s.W/1.8));S.scale.multiplyScalar(s.H<1.3?.93:sc);I.add(S)}
  if(st.mid)I.add(mesh(box(.04,s.y.belt-fy+.1,s.W*.76,.02),carpet,s.co-1.56,(s.y.belt+fy)/2,0));const dx=s.co-.32,dy=s.top(s.co)-.04;I.add(mesh(box(.42,.24,s.W*.76,.09),trim,dx,dy-.07,0),mesh(box(.75,.2,.22,.05),trim,s.co-.95,seatH-.03,0));
  const dz=.36*(s.W/1.8);I.add(mesh(box(.12,.13,.36,.05),trim,dx-.17,dy+.045,dz)); // right-hand drive is -z facing forward, see below
  const RHD=c.lhd?-1:1,wz=dz*RHD;const sw=new T.Group();sw.add(mesh(new T.TorusGeometry(.175,.017,10,40),trim));for(const a of[0,2.2,4.08])sw.add(mesh(box(.03,.17,.02,.008),chrome,Math.sin(a+Math.PI)*.085,Math.cos(a+Math.PI)*.085,0,0,0,-a));sw.add(mesh(new T.CylinderGeometry(.05,.055,.04,20),trim,0,0,0,Math.PI/2));sw.position.set(dx-.32,dy+.03,wz);sw.rotation.order='YXZ';sw.rotation.set(-.38,-Math.PI/2,0);I.add(sw);
  const gc=document.createElement('canvas');gc.width=256;gc.height=96;{const x=gc.getContext('2d');x.fillStyle='#050607';x.fillRect(0,0,256,96);for(const[cx,r]of[[70,40],[186,40]]){x.strokeStyle='#dfe6ee';x.lineWidth=2;x.beginPath();x.arc(cx,50,r,2.4,7);x.stroke();for(let i=0;i<=8;i++){const a=2.4+i*.575;x.beginPath();x.moveTo(cx+Math.cos(a)*r,50+Math.sin(a)*r);x.lineTo(cx+Math.cos(a)*(r-7),50+Math.sin(a)*(r-7));x.stroke()}x.strokeStyle='#ff3b2e';x.lineWidth=4;x.beginPath();x.moveTo(cx,50);x.lineTo(cx-26,50+16);x.stroke()}}
  const gt=new T.CanvasTexture(gc);gt.colorSpace=T.SRGBColorSpace;const gm=new T.MeshBasicMaterial({map:gt});const gau=new T.Mesh(new T.PlaneGeometry(.29,.11),gm);gau.position.set(dx-.236,dy+.055,wz);gau.rotation.y=-Math.PI/2;I.add(gau);
  const scr=new T.Mesh(new T.PlaneGeometry(.2,.1),new T.MeshBasicMaterial({color:s.yr>2010?'#16314f':'#0c1210'}));scr.position.set(dx-.216,dy+.0,0);scr.rotation.y=-Math.PI/2;I.add(scr);
  I.add(cyl(.012,.016,.16,chrome,s.co-.86,seatH+.13,0),mesh(new T.SphereGeometry(.028,16,12),trim,s.co-.86,seatH+.22,0));
  for(const z of[1,-1])I.add(mesh(box(1.0,.38,.05,.03),trim,s.co-.72,s.y.belt-.28,z*s.W*.415),mesh(box(.42,.05,.09,.02),seat,s.co-.75,s.y.belt-.24,z*s.W*.395));
  // engine bay
  const E=new T.Group();E.userData.eng=1;B.add(E);const ex=st.mid?(st.rearEng?s.rA-.18:s.rA+.30):s.truck?s.fA:m.drive==='FWD'?s.fA+.02:s.fA+.02,ey=s.truck?s.clr+.5:Math.min(s.top(ex)-.36,s.clr+.42);
  const al=cmat('engine','#8f9599',.45,.75),iron=cmat('crank','#4a4e52',.6,.7),cov=cmat('head',['#8a1014','#22262b','#23457c','#6f747a'][Math.floor((c.seed||1)%4)],.4,.35),bel=cmat('timing','#141517',.8,0),tu=cmat('turbo','#a08d74',.42,.85),rad=cmat('radiator','#2b2f33',.6,.6),hose=cmat('cooling','#111315',.6,0),alt=cmat('alternator','#b4babd',.4,.8),bat=cmat('battery','#16181b',.6,0),fu=cmat('fuel','#9aa3a8',.35,.9),el=cmat('elec','#1d1f22',.7,0),sta=cmat('starter','#6d7377',.5,.8),pis=cmat('pistons','#b9bec2',.3,.9);
  const add=(k,...o)=>o.forEach(x=>{x.traverse(y=>y.userData.comp=k);E.add(x)});const vee=m.cyl>=8||m.cyl===6&&/V6/.test(m.engine),tr=m.drive==='FWD'||(st.mid&&!st.rearEng&&m.cyl<=4);const cy=vee?m.cyl/2:Math.max(3,m.cyl),len=Math.min(.78,.13*cy+.12);
  const En=new T.Group();En.position.set(ex,ey,0);if(tr)En.rotation.y=Math.PI/2;E.add(En);const ad=(k,...o)=>o.forEach(x=>{x.traverse(y=>y.userData.comp=k);En.add(x)});
  ad('engine',mesh(box(len,.26,.30,.03),al,0,-.05,0),mesh(box(len*.8,.12,.24,.03),iron,0,-.22,0));
  if(vee)for(const q of[1,-1]){const b=new T.Group();b.add(mesh(box(len,.17,.17,.02),al,0,.12,0),mesh(box(len*.96,.07,.16,.03),cov,0,.235,0));for(let i=0;i<cy;i++)b.add(cyl(.018,.018,.05,pis,(i-(cy-1)/2)*.125,.275,0));b.rotation.x=q*.72;b.position.z=q*.03;ad('head',b);for(let i=0;i<cy;i++)ad('fuel',tube([[(i-(cy-1)/2)*.125,.25,q*.02],[(i-(cy-1)/2)*.125,.30,q*.06],[(i-(cy-1)/2)*.125,.2,q*.13]],.022,fu,10))}
  else{ad('head',mesh(box(len,.14,.22,.02),al,0,.14,0),mesh(box(len*.98,.075,.20,.03),cov,0,.235,0));for(let i=0;i<cy;i++)ad('pistons',cyl(.02,.02,.05,pis,(i-(cy-1)/2)*(len*.84/cy),.28,0));for(let i=0;i<cy;i++){const x=(i-(cy-1)/2)*(len*.84/cy);ad('fuel',tube([[x,.15,.1],[x,.18,.22],[x,.05,.28]],.02,fu,10))}}
  ad('fuel',mesh(box(len*.9,.1,.13,.04),fu,0,vee?.31:.08,vee?0:.32));ad('timing',mesh(box(.05,.4,.26,.03),bel,len/2+.03,.03,0),cyl(.075,.075,.03,iron,len/2+.07,-.14,0,'x'),cyl(.04,.04,.03,iron,len/2+.07,.08,-.1,'x'));ad('alternator',cyl(.065,.065,.14,alt,len/2-.06,.02,vee?-.36:-.24,'x'));ad('starter',cyl(.045,.045,.2,sta,-len/2+.08,-.18,.2,'x'));
  if(m.turbo)for(const q of m.engine.includes('twin')?[1,-1]:[-1]){const t=new T.Group();t.add(mesh(new T.TorusGeometry(.07,.036,12,28),tu),cyl(.05,.05,.13,tu,0,0,.06,'z'),mesh(new T.TorusGeometry(.055,.03,12,28),al,0,0,.13),cyl(.036,.036,.1,al,0,0,.2,'z'));t.position.set(.08,.06,q*(vee?.42:.27));if(q>0)t.rotation.y=Math.PI;ad('turbo',t)}
  const fx=st.mid?ex-.0:s.nz-.36,bz=s.W*.36;const rx=s.truck?s.nz-.25:s.nz-(st.mid?.42:.34),ry=(s.clr+s.top(rx))/2;add('radiator',mesh(box(.05,Math.min(.4,s.top(rx)-s.clr-.14),s.W*.4,.01),rad,rx,ry,0),mesh(box(.055,.05,s.W*.42,.01),black,rx,ry+Math.min(.2,(s.top(rx)-s.clr-.14)/2),0));
  if(!st.mid)add('cooling',tube([[rx-.03,ry+.13,.18],[rx-.12,ry+.2,.16],[ex+.1,ey+.16,.1]],.022,hose),tube([[rx-.03,ry-.1,-.18],[rx-.14,ry-.06,-.2],[ex+.1,ey-.05,-.14]],.022,hose),mesh(box(.12,.15,.16,.03),M_('#c9ccc4',.4,0,{transparent:true,opacity:.85}),ex-.32,ey+.18,bz*.95));
  else add('cooling',tube([[ex+.2,ey+.1,.2],[ex+.4,ey,.35],[ex+.7,ey-.2,.38]],.022,hose),mesh(box(.12,.13,.13,.03),M_('#c9ccc4',.4),ex+.25,ey+.2,bz*.6));
  const bx=st.mid?ex-.32:ex-.28;add('battery',mesh(box(.24,.18,.17,.01),bat,bx,ey+.14,-bz*.95),cyl(.013,.013,.03,chrome,bx+.07,ey+.245,-bz*.95),cyl(.013,.013,.03,M_('#b51717',.5),bx-.07,ey+.245,-bz*.95));
  add('elec',mesh(box(.2,.09,.16,.02),el,ex+.22,ey+.22,-bz),tube([[ex+.2,ey+.2,-bz],[ex,ey+.29,-.2],[ex-.25,ey+.27,.1],[ex-.3,ey+.2,bz*.8]],.012,el));
  add('fuel',mesh(box(.26,.17,.22,.03),black,ex+.24,ey+.16,bz*.85),tube([[ex+.12,ey+.2,bz*.8],[ex,ey+.27,.3],[ex-.05,ey+.2,.22]],.035,black));
  if(!st.mid&&!s.truck)for(const z of[1,-1])E.add(cyl(.085,.1,.12,metal,s.fA-.06,s.top(s.fA)-.13,z*s.W*.36));
  // underbody
  const Un=new T.Group();B.add(Un);const uy=s.clr+.0,ua=(k,...o)=>o.forEach(x=>{x.traverse(y=>y.userData.comp=k);Un.add(x)});
  const exh=cmat('exhaust','#8d8a84',.5,.85),trn=cmat('trans','#7b8084',.5,.8),clu=cmat('clutch','#5d6265',.55,.8),dif=cmat('diff','#53585c',.55,.75),drv=cmat('driveshaft','#7d8286',.45,.85),shk=cmat('shocks',mods.susp&&mods.susp!=='0'?'#c9a216':'#2f3942',.5,.5),stg=cmat('steering','#6b7074',.5,.8),spr=cmat('susp',mods.susp&&mods.susp!=='0'?'#a30f14':'#3d4246',.5,.6);
  const long=!tr&&!st.mid;const tl=s.truck?-s.full.wb/2-.6:s.tl;
  ua('clutch',cyl(.17,.13,.16,clu,long?ex-.42:ex+(st.mid?-.05:0),uy+.12,long?0:.28,long?'x':'z'));ua('trans',cyl(.12,.085,.5,trn,long?ex-.72:ex-(st.mid?.25:.12),uy+.10,long?0:-.1,long?'x':'z'),mesh(box(.2,.14,.24,.03),trn,long?ex-.62:ex-.1,uy+.07,0));
  if(m.drive!=='FWD')ua('driveshaft',long||s.truck?cyl(.034,.034,Math.abs(ex-.97-s.rA),drv,(ex-.97+s.rA)/2,uy+.09,0,'x'):cyl(.03,.03,s.W*.7,drv,s.rA,s.R*.95,0,'z'));else ua('driveshaft',cyl(.025,.025,s.W*.75,drv,s.fA,s.R*.92,0,'z'));
  const df=new T.SphereGeometry(.13,20,14);df.scale(1.15,.95,1);ua('diff',mesh(df,dif,m.drive==='FWD'?s.fA-.15:s.rA,s.truck?s.R:uy+.12,m.drive==='FWD'?.1:0));if(m.drive!=='FWD')ua('driveshaft',cyl(.026,.026,s.W*.72,drv,s.rA,s.R*.9,0,'z'));
  if(!s.truck){const tz=s.W*.27,tips=mods.exhaust==='race'?[tz,-tz]:m.cls>=4||m.kw>200?[tz,-tz]:[tz],tr2=mods.exhaust==='race'?.055:mods.exhaust==='cat'?.045:m.kw>200?.038:.028;
    ua('exhaust',tube([[ex-.1,uy+.05,.2],[ex-.6,uy-.0,.2],[(s.fA+s.rA)/2,uy-.01,.2],[s.rA+.35,uy+.01,.22],[s.rA-.1,uy+.12,.36],[s.tl+.5,uy+.06,.4]],.03,exh,60),cyl(.075,.075,.42,exh,(s.fA+s.rA)/2-.1,uy-.005,.2,'x'),mesh(box(.24,.15,.52,.07),exh,s.tl+.42,uy+.07,tips.length>1?0:tz*.8));
    for(const z of tips){const o=tube([[s.tl+.4,uy+.07,z],[s.tl+.1,uy+.075,z]],tr2*.8,exh,4),t=new T.CylinderGeometry(tr2,tr2,.13,24,1,true);t.rotateZ(Math.PI/2);ua('exhaust',o,mesh(t,M_('#c9ced2',.15,1,{side:T.DoubleSide}),s.tl+.05,uy+.075,z))}
    ua('fuel',mesh(box(.42,.16,.75,.05),M_('#2a2d30',.8),s.rA+.52,uy+.10,-.12))}
  for(const ax of[s.fA,s.rA])for(const z of[1,-1]){const zz=z*(s.W/2-.24);ua('susp',mesh(box(.07,.045,.42,.02),metal,ax+.1,s.R*.62,zz-z*.16,0,z*.35),mesh(box(.07,.045,.42,.02),metal,ax-.1,s.R*.62,zz-z*.16,0,-z*.35));const h=Math.max(.24,Math.min(.4,s.top(ax)-s.R*.7-.14));if(!s.truck||ax>0)ua('shocks',cyl(.028,.028,h,shk,ax,s.R*.7+h/2,zz-z*.06));if(!s.truck||ax>0)ua('susp',mesh(helix(.055,h*.62,5,.0085),spr,ax,s.R*.7+h*.62,zz-z*.06));}
  ua('steering',cyl(.024,.024,s.W*.7,stg,s.fA-.16,s.R*.72,0,'z'));
  // wheels
  const rimC=mods.rim||'#b9bfc5',rimM=M_(rimC,.24,.9),tyM=M_('#121314',.88),trM=M_('#0a0b0b',.95),disc=cmat('brakes','#9ba1a5',.28,.95),cal=cmat('brakes',m.cls>=6&&m.cls<=9||m.kw>240?'#b3121a':'#44494d',.45,.4);
  const ws=mods.wheels&&mods.wheels!=='stock'?mods.wheels:s.spokes,tw=s.truck?.22:st.mid?.27:m.kw>200?.245:st.clr>.2?.25:.205;const wheels=[],hubs=[];
  const axles=s.truck?[[s.fA,0],[s.rA,1],...(['prime','primeco'].includes(m.body)?[[s.rA-1.25,1]]:m.body==='rigid'?[[s.rA-1.2,1]]:[])]:[[s.fA,0],[s.rA,0]];
  for(const[ax,dual]of axles)for(const z of[1,-1]){const o=(s.W/2)-tw/2-.018+(kit==='wide'?.035:0)+(mods.susp==='-2'?.01:0),H=new T.Group();H.position.set(ax,s.R,z*o);if(z<0)H.rotation.y=Math.PI;
    const w=wheel(s.R*(mods.tyres==='at'?1.03:1),tw,ws,{rim:rimM,tyre:tyM,tread:trM},mods.tyres,m.cls>=5||m.kw>200||(mods.wheels&&mods.wheels!=='stock'));H.add(w);
    if(dual){const w2=wheel(s.R,tw,'steel',{rim:rimM,tyre:tyM,tread:trM});w2.position.z=-tw-.04;H.add(w2)}
    const d=new T.Group();const dg=new T.CylinderGeometry(s.R*.56,s.R*.56,.026,40);dg.rotateX(Math.PI/2);d.add(mesh(dg,disc),mesh(box(.075,s.R*.52,.07,.02),cal,-s.R*.42,.02,.01));d.position.z=0;d.traverse(y=>y.userData.comp='brakes');H.add(d);G.add(H);wheels.push(w);hubs.push(H);w.traverse(y=>y.userData.comp='tyres')}
  // add-ons
  const fw=s.wing===true?'std':s.wing==='big'?'wing':s.wing==='duck'?'duck':s.wing==='hoop'?'std':null,sp=mods.spoiler&&mods.spoiler!=='none'?mods.spoiler:fw,ty=s.top(s.tl+.14),gate=['hatch','wagon','suv','boxsuv','chatch','van'].includes(m.body);
  if(sp&&!s.truck&&!st.bed){if(gate)B.add(mesh(box(.26,.035,s.W*.58,.015),bodyC,s.rr-.02,s.gx(s.rr)+.008,0,0,0,-.08));else if(sp==='lip'||sp==='duck')B.add(mesh(box(.18,sp==='duck'?.075:.03,s.W*.66,.015),bodyC,s.tl+.14,ty+(sp==='duck'?.03:.018),0,0,0,sp==='duck'?.3:.1));
    else{const h=sp==='wing'?.27:.15,cm=sp==='wing'?black:bodyC;B.add(mesh(box(.24,.024,s.W*(sp==='wing'?.9:.76),.01),cm,s.tl+.18,ty+h,0,0,0,.09));for(const z of[1,-1])B.add(mesh(box(.12,h,.02,.006),cm,s.tl+.24,ty+h/2,z*s.W*(sp==='wing'?.24:.33)),mesh(box(.27,sp==='wing'?.12:.05,.014,.004),cm,s.tl+.18,ty+h,z*s.W*(sp==='wing'?.45:.38)))}}
  if(s.scoop)lid.add(mesh(box(.4,.07,.5,.03),bodyC,.36,-.0+(s.top(hx+.36)-hy)+.045,0,0,0,-.1));const scF=s.scoop?mesh(box(.4,.07,.5,.03),bodyC,hx+.36,s.top(hx+.36)+.045,0,0,0,-.1):null;if(scF)B.add(scF);
  if(kit!=='none'){B.add(mesh(box(.24,.022,s.W*.8,.008),black,s.nz-.09,s.clr+.012,0));for(const z of[1,-1])B.add(mesh(box(s.fA-s.rA-archR*2-.06,.03,.1,.01),black,0,s.clr+.015,z*(s.W/2-.055)))}
  if(st.bed){const bl=M_('#1b1d20',.85,.1),x0=bed[0]-.05,x1=bed[1]+.05,hw=s.hw((x0+x1)/2)*.84,yb=st.clr>.2?s.clr+.36:s.clr+.33,yt=s.y.deck-.012;B.add(mesh(new T.BoxGeometry(x1-x0,.03,hw*2),bl,(x0+x1)/2,yb,0));for(const z of[1,-1])B.add(mesh(new T.BoxGeometry(x1-x0,yt-yb,.03),bl,(x0+x1)/2,(yt+yb)/2,z*hw));B.add(mesh(new T.BoxGeometry(.03,yt-yb,hw*2),bl,x0,(yt+yb)/2,0),mesh(new T.BoxGeometry(.03,yt-yb,hw*2),bl,x1,(yt+yb)/2,0));for(const z of[1,-1])B.add(mesh(box(x1-x0,.03,.07,.012),black,(x0+x1)/2,yt+.022,z*(hw+.035)))}
  if(s.truck){const F=s.full,ch=M_('#15171a',.7,.4),x0=s.rA-(['prime','primeco'].includes(m.body)?1.95:Math.max(1,F.L-F.wb-1.2)),x1=s.nz-.4,w=s.W;for(const z of[1,-1])B.add(mesh(box(x1-x0,.2,.08,.01),ch,(x0+x1)/2,s.R+.16,z*.42));for(const[ax]of axles)B.add(cyl(.06,.06,w*.8,ch,ax,s.R,0,'z'));
    const cr=s.tl-.08,top=s.R+.30;if(m.body==='tbox'||m.body==='rigid'){const bh=m.body==='rigid'?2.5:2.05,bm=cmat('panels','#d9dcdd',.5,.15);B.add(mesh(box(cr-x0,bh,w*1.01,.03),bm,(cr+x0)/2,top+.12+bh/2,0));for(let i=0;i<9;i++)for(const z of[1,-1])B.add(mesh(box(.03,bh*.96,.012,.004),bm,lerp(x0+.1,cr-.1,i/8),top+.12+bh/2,z*w*.507));B.add(mesh(box(.02,bh*.92,w*.9,.005),bm,x0-.006,top+.12+bh/2,0),mesh(box(.03,bh*.9,.02,.005),black,x0-.02,top+.12+bh/2,0),mesh(box(cr-x0-.6,.12,w*.992,.01),M_('#9c1117',.5),(cr+x0)/2,top+.55,0).translateY(0))}
    if(m.body==='ttray'){const al2=M_('#aeb4b8',.4,.8);B.add(mesh(box(cr-x0,.1,w*1.04,.01),al2,(cr+x0)/2,top+.09,0));for(const z of[1,-1])B.add(mesh(box(cr-x0,.36,.03,.01),al2,(cr+x0)/2,top+.32,z*w*.51));B.add(mesh(box(.03,.36,w*1.02,.01),al2,x0,top+.32,0));const hb=[];for(let i=0;i<7;i++)B.add(mesh(box(.04,.9,.04,.01),al2,cr-.02,top+.6,lerp(-w*.48,w*.48,i/6)));B.add(mesh(box(.05,.05,w,.01),al2,cr-.02,top+1.05,0))}
    if(['prime','primeco'].includes(m.body)){B.add(mesh(new T.CylinderGeometry(.48,.48,.08,32),M_('#222529',.5,.7),s.rA-.6,s.R+.36,0));for(const z of[1,-1]){B.add(cyl(.32,.32,1.2,chrome,s.tl+.0,s.R+.1,z*(w/2-.36),'x'));B.add(cyl(.075,.075,m.body==='prime'?2.5:.0001,chrome,s.tl-.12,s.R+1.6,z*(w/2-.2)));for(const ax of[s.rA,s.rA-1.25]){const g=new T.CylinderGeometry(s.R+.09,s.R+.09,tw*2.2,24,1,true,-.9,1.8);g.rotateX(Math.PI/2);const o=mesh(g,M_('#1a1c1f',.6,.3,{side:T.DoubleSide}),ax,s.R,z*(w/2-.26));B.add(o);g.computeBoundingBox();if(Math.abs(g.boundingBox.max.x)>Math.abs(g.boundingBox.max.y)-.02)o.rotation.z=Math.PI/2}}
      if(m.body==='prime')B.add(mesh(box(.14,.34,w*.96,.05),chrome,s.nz+.02,s.clr+.14,0))}
    const tlm=new T.MeshStandardMaterial({color:'#5a0508',emissive:'#ff1410',emissiveIntensity:.4});for(const z of[1,-1])B.add(mesh(box(.04,.1,.3,.01),tlm,x0-.02,s.R+.12,z*w*.36));s.tl2=x0}
  // dents push the shell inward around seeded points
  const dents=[];{const r=seeded('dent'+c.seed);for(let i=0;i<9;i++){const x=lerp(s.tl+.1,s.nz-.05,r()),top=r()<.22;dents.push({x,y:top?s.top(x):lerp(s.clr+.15,s.top(x)-.05,r()),z:(r()<.5?1:-1)*s.hw(x)*(top?r()*.6:1),r:lerp(.12,.34,r()),d:lerp(.025,.075,r())})}dents[0].x=s.nz-.02;dents[0].r=.42;dents[0].d=.12;dents[0].y=s.y.nose-.1}
  let last=-1;const dent=k=>{if(Math.abs(k-last)<.02)return;last=k;const p=bg.attributes.position,a=p.array,sd=(c.seed||1)*.37;for(let i=0;i<a.length;i+=3){let x=base[i],y=base[i+1],z=base[i+2];if(k>.01)for(let q=0;q<dents.length*Math.min(1,k+.15);q++){const D=dents[q|0],dx=x-D.x,dy=y-D.y,dz=z-D.z,e=(dx*dx+dy*dy+dz*dz)/(D.r*D.r);if(e<4){const f=Math.exp(-e*2.2)*D.d*k*(1+.35*Math.sin(x*31+sd)*Math.sin(y*37+z*23));if(q===0)x-=f*1.2;else{z-=Math.sign(z)*f;y-=f*.35}}}a[i]=x;a[i+1]=y;a[i+2]=z}p.needsUpdate=true;bg.computeVertexNormals()};
  const bnd={mudguard:0};
  // ---- condition to appearance
  const RC=new T.Color('#4a2512'),DC=new T.Color('#3a3228');
  function look(v){ // v: component condition map plus dirt; numbers may be mid-animation
    const g=k=>v[k]??80,dmg=(k,a,b)=>clamp((a-g(k))/(a-b));const stn=c.faults?.includes('rust')||m.y1<1996;
    W.uFade.value=dmg('paint',86,14);W.uScr.value=dmg('paint',90,30);W.uDirt.value=v.dirt??0;W.uRust.value=clamp(dmg('panels',stn?76:58,10)*(stn?1.05:.85));
    dent(dmg('panels',74,12));ub.uPrim.value=g('panels')<44&&c.seed%3?1:0;ub.uMisF.value=g('panels')<27&&!s.truck?1:0;ub.uMisR.value=g('panels')<20&&!s.truck?1:0;fp.visible=!ub.uMisF.value;rp.visible=!ub.uMisR.value;
    ub.uBrk.value=g('lights')<45?1:0;ub.uBrkR.value=g('lights')<34?1:0;ub.uLamp.value=clamp((g('lights')-20)/60)*(g('battery')<25?.05:1);ug.uCrk.value=g('glass')<58?dmg('glass',58,10)*.7+.3:0;
    for(const k in cm){const q=dmg(k,84,12);for(const o of cm[k]){o.m.color.copy(o.c).lerp(k==='interior'||k==='battery'||k==='elec'||k==='cooling'?DC:RC,q*.8);o.m.roughness=lerp(o.r,.95,q);o.m.metalness=lerp(o.me,.1,q)}}
    const wq=clamp(dmg('wheels',84,15)*.7+(v.dirt??0)*.5);rimM.color.set(rimC).lerp(DC,wq*.75);rimM.roughness=lerp(.24,.9,wq);rimM.metalness=lerp(.9,.25,wq);tyM.color.set('#121314').lerp(DC,(v.dirt??0)*.5+dmg('tyres',60,10)*.2);bodyC.color.set(col).lerp(DC,W.uDirt.value*.5+W.uFade.value*.2);bodyC.roughness=lerp(.32,.85,Math.max(W.uFade.value,W.uDirt.value));
    const flat=g('tyres')<22?1:0,miss=g('wheels')<16&&!s.truck?(c.seed%4):-1;wheels.forEach((w,i)=>{const f=flat&&i===(c.seed%4);w.userData.tyre.scale.set(1,f?.93:1,1);w.userData.tyre.position.y=f?-s.R*.06:0;w.visible=i!==miss});
    const drop=mods.susp?{'-1':-.03,'-2':-.058,'1':.055}[mods.susp]||0:0,sag=dmg('shocks',40,8)*-.018;B.position.y=drop+sag;B.rotation.x=(flat?.012*(c.seed%2?1:-1):0);B.rotation.z=dmg('susp',30,8)*.008}
  let col=c.color;
  G.traverse(o=>{if(o.isMesh)o.frustumCulled=false});
  const an={engine:[ex,ey+.05,0],head:[ex,ey+.27,.0],pistons:[ex+.12,ey+.31,.0],crank:[ex-.05,ey-.24,.0],timing:[ex+len/2+.08,ey+.08,0],turbo:[ex+.08,ey+.1,-.42],radiator:[rx,ry+.18,0],cooling:[rx-.12,ry+.18,.2],fuel:[ex,ey+.3,.2],alternator:[ex+len/2-.06,ey+.02,-.34],battery:[bx,ey+.24,-bz*.95],starter:[ex-len/2+.05,ey-.15,.26],elec:[ex+.22,ey+.27,-bz],lights:[s.nz-.06,s.head[1],s.head[0]],trans:[long?ex-.72:ex-.2,uy-.02,0],clutch:[long?ex-.42:ex,uy,0],diff:[m.drive==='FWD'?s.fA-.15:s.rA,uy,0],driveshaft:[(ex-.97+s.rA)/2,uy+.04,0],susp:[s.rA,s.R*.6,.5],shocks:[s.rA,s.R,-.55],brakes:[s.fA,s.R,s.W/2+.02],steering:[s.fA-.16,s.R*.6,.2],tyres:[s.rA,s.R*1.8,s.W/2],wheels:[s.rA,s.R,s.W/2+.02],exhaust:[s.tl+.4,uy,.1],panels:[s.door[0]-.4,lerp(s.clr,s.y.belt,.55),s.W/2],paint:[(s.rf+s.rr)/2,s.H,0],glass:[(s.co+s.rf)/2,(s.y.hood+s.H)/2+.03,-.2],interior:[s.co-1.0,s.y.belt-.1,.3]};
  G.userData={s,look,anchors:an,wheels,hubs,body:B,setColor(h){col=h;paint.color.set(h);paintLid.color.set(h);roofM.color.set(h);bodyC.color.set(h)},open(v){ub.uLidOpen.value=v>.01?1:0;lid.visible=v>.01&&!st.mid;if(scF)scF.visible=v<=.01;lid.rotation.z=(st.mid?-1:1)*v*1.05;ug.uEng.value=st.mid&&v>.01?1:0},dispose(){G.traverse(o=>{o.geometry?.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(q=>{q.map?.dispose();q.dispose()})})}};
  return G}
export {inject,WEATHER,NOISE};

// PEOPLE: original procedural bidders with faces, hair, clothes and a paddle arm.
// Each person is three merged meshes sharing one material, so a full crowd stays light on phones.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {seeded,lerp} from './core.js';
const SKIN=['#f1c9ab','#e5b18f','#d39a74','#b87a54','#8f5a3b','#643c28','#f0bfa0','#c98d66'],HAIR=['#17120f','#2b1c14','#4a2f1d','#7a5230','#b08a52','#8d8f92','#d3d5d6','#6b2f1a'];
const C=h=>new T.Color(h);
function paint(g,f){g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!['position','normal'].includes(k))g.deleteAttribute(k);const p=g.attributes.position,a=new Float32Array(p.count*3),c0=typeof f==='function'?null:C(f);for(let i=0;i<p.count;i++){const c=c0||f(p.getX(i),p.getY(i),p.getZ(i));a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}g.setAttribute('color',new T.BufferAttribute(a,3));return g}
// smooth tube through elliptical rings: [y, half width, half depth, forward offset, side offset]
function loft(R,seg=18,rows=22,pow=2){const v=[],ix=[],at=t=>{const f=t*(R.length-1),i=Math.min(R.length-2,Math.floor(f)),u=f-i,g=j=>{const a=R[Math.max(0,i-1)][j]||0,b=R[i][j]||0,c=R[i+1][j]||0,d=R[Math.min(R.length-1,i+2)][j]||0;return .5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u*u*u)};return[g(0),Math.max(.002,g(1)),Math.max(.002,g(2)),g(3),g(4)]};
  for(let r=0;r<=rows;r++){const[y,a,b,z,x]=at(r/rows);for(let s=0;s<=seg;s++){const q=s/seg*Math.PI*2,c=Math.cos(q),n=Math.sin(q),e=2/pow;v.push(x+a*Math.sign(c)*Math.abs(c)**e,y,z+b*Math.sign(n)*Math.abs(n)**e)}}
  for(let r=0;r<rows;r++)for(let s=0;s<seg;s++){const a=r*(seg+1)+s,b=a+seg+1;ix.push(a,b,a+1,b,b+1,a+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();
  const n=g.attributes.normal;for(let r=0;r<=rows;r++){const a=r*(seg+1),b=a+seg,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;for(const i of[a,b])n.setXYZ(i,x/l,y/l,z/l)}g.userData={at,pow,seg};return g}
// flat-edged clothing panel that hugs the front of a loft: used for shirts, ties and lapels
function panel(L,y0,y1,w0,w1,lift,rows=14,cols=10){const{at,pow}=L.userData,e=2/pow,v=[],ix=[];for(let r=0;r<=rows;r++){const y=lerp(y0,y1,r/rows),hw=lerp(w0,w1,r/rows);let lo=0,hi=1;for(let i=0;i<26;i++){const m=(lo+hi)/2;at(m)[0]<y?lo=m:hi=m}const[,a,b,z]=at(lo);for(let c=0;c<=cols;c++){const x=lerp(-hw,hw,c/cols),q=Math.min(.98,Math.abs(x/a)**(1/e));v.push(x,y,z+b*Math.sqrt(1-q*q)**e+lift)}}
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const a=r*(cols+1)+c,b=a+cols+1;ix.push(a,a+1,b,b,a+1,b+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return g}
const ball=(r,x,y,z,sx=1,sy=1,sz=1,w=14,h=10)=>{const g=new T.SphereGeometry(r,w,h);g.scale(sx,sy,sz);g.translate(x,y,z);return g};
const cap=(r,sx,sy,sz,x,y,z,end,rx=0)=>{const g=new T.SphereGeometry(r,22,12,0,Math.PI*2,0,end);g.scale(sx,sy,sz);g.rotateX(rx);g.translate(x,y,z);return g};
const limb=(a,b,r0,r1,seg=10)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),l=d.length(),g=loft([[-.02,r0*.6,r0*.6],[.02,r0,r0],[l*.45,lerp(r0,r1,.35)*1.03,lerp(r0,r1,.35)*1.03],[l,r1,r1],[l+.015,r1*.6,r1*.6]],seg,9);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));g.translate(...a);return g};
let MAT;const mat=()=>MAT??=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:0,envMapIntensity:.7,side:T.DoubleSide});
const WEAR={bargain:['hivis','flannel','hoodie'],dealer:['suit','blazer'],private:['knit','blazer','coat'],enthusiast:['tee','hoodie','flannel'],aggressive:['leather','polo'],crowd:['tee','flannel','hoodie','polo','knit','hivis','coat'],caller:['suit']};
// head outline: [height, half width, half depth, forward offset] from chin to crown
const headRings=(jaw,fem)=>[[-.108,.012,.020,.050],[-.098,jaw*.80,.052,.034],[-.072,jaw*1.06,.072,.020],[-.040,fem?.066:.071,.085,.010],[-.005,fem?.074:.077,.092,.002],[.040,.079,.097,-.004],[.085,.075,.094,-.009],[.118,.060,.076,-.012],[.138,.036,.047,-.014],[.147,.008,.010,-.014]];
const g2=(x,y,cx,cy,w,h)=>Math.exp(-(((x-cx)/w)**2)-(((y-cy)/h)**2));
// press eye sockets, a brow and a chin into the plain shape
function sculpt(g){const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);let z=p.getZ(i);if(z<.02)continue;const f=Math.min(1,(z-.02)/.04),ax=Math.abs(x);
    z+=f*(-.011*g2(ax,y,.031,.018,.017,.013)+.004*g2(ax,y,.030,.042,.028,.009)+.005*g2(x,y,0,-.088,.022,.016)+.003*g2(ax,y,.044,-.012,.018,.016)-.002*g2(x,y,0,-.038,.008,.014));p.setZ(i,z)}g.computeVertexNormals();
  const n=g.attributes.normal,row=g.userData.seg+1;for(let a=0;a<p.count;a+=row){const b=a+row-1,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l)}return g}
// hair and beards are a second skin lifted off the head wherever in(x,y,z) is positive
function shell(head,inside,thick,rough=0){const g=head.clone(),p=g.attributes.position,n=head.attributes.normal,d=new Float32Array(p.count);
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);d[i]=inside(x,y,z);const k=d[i]>0?Math.min(1,Math.sqrt(d[i]/.022)):0,t=k?thick(x,y,z)*k+rough*Math.sin(x*520+y*130)*Math.sin(y*410+z*370)*k:-.004;p.setXYZ(i,x+n.getX(i)*t,y+n.getY(i)*t,z+n.getZ(i)*t)}
  const ix=head.index.array,out=[];for(let i=0;i<ix.length;i+=3)if(d[ix[i]]>0||d[ix[i+1]]>0||d[ix[i+2]]>0)out.push(ix[i],ix[i+1],ix[i+2]);g.setIndex(out);g.computeVertexNormals();return g}
const curve=(pts,r,seg=14,sides=7)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q))),seg,r,sides,false);
const flap=pts=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));g.computeVertexNormals();return g};
export function makePerson(seed,type='crowd',fem=false,fine=false){const R=seeded('p'+seed+type),pk=a=>a[Math.floor(R()*a.length)],skin=C(pk(SKIN)),old=type==='private'?R()<.6:R()<.2,hairC=C(old?pk(['#8d8f92','#bfc1c4','#77726c']):pk(HAIR.slice(0,5).concat(HAIR[7]))),wear=pk(WEAR[type]||WEAR.crowd),W=fem?.89:lerp(.97,1.12,R()),belly=fem?0:R()<.35?.04:0;
  const top=C({hivis:pk(['#f47a12','#c9dc1c']),flannel:pk(['#8c1f22','#23457a','#2d5c39']),hoodie:pk(['#3a4048','#6d2230','#27405e','#5b5f63']),suit:pk(['#1f2a44','#2b2d33','#353b47']),blazer:pk(['#2c4874','#54493d','#454b52']),knit:pk(['#7a684f','#33554d','#883a40']),coat:pk(['#8a7355','#343a43']),tee:pk(['#22262b','#d8dadc','#a3131a','#1f58b0','#2f6b4f']),leather:'#1d1a17',polo:pk(['#23262b','#86141b','#1a549a'])}[wear]),shirt=C(pk(['#f2f4f5','#bcd2ea','#efe4e4'])),tie=C(pk(['#a11820','#1b4490','#2f5a37'])),pant=C(wear==='suit'?'#'+top.getHexString():pk(['#2b4166','#34373d','#5a4d38','#26324a'])),skinD=skin.clone().multiplyScalar(.82),lip=skin.clone().lerp(C('#a8413f'),fem?.62:.34),white=C('#f1eee9'),dark=C('#141210'),black=C('#0d0d0f'),browC=hairC.clone().multiplyScalar(old?.85:.75);
  const open=['suit','blazer','coat','leather'].includes(wear),long=!['tee','polo'].includes(wear);const cloth=(x,y,z)=>{ // clothing pattern by position
    if(wear==='hivis'){if(Math.abs(y-1.09)<.022||Math.abs(y-1.23)<.02||(Math.abs(Math.abs(x)-.10)<.02&&y>1.09))return C('#dfe4e6');return top}
    if(wear==='flannel'){const a=Math.sin(x*75)*.5+Math.sin(y*70)*.5;return top.clone().multiplyScalar(a>.45?1.45:a<-.45?.55:1)}
    if(wear==='knit')return top.clone().multiplyScalar(1+.07*Math.sin(x*260));
    return top};
  const B=[],A=[],H=[],add=(L,g,c)=>L.push(paint(g,c)),seg=fine?20:12;
  // legs, shoes, belt
  const shoe=C(pk(['#1b1c1f','#5a3a22','#e4e5e6','#6b4a2c']));
  for(const q of[1,-1]){add(B,loft([[.075,.050,.056,0,q*.092*W],[.28,.056,.064,-.004,q*.092*W],[.50,.062,.069,.008,q*.090*W],[.72,.080,.088,.004,q*.084*W],[.93,.090,.108,0,q*.070*W]],seg,14),pant);
    add(B,ball(.056,q*.096*W,.052,.035,.98,.85,1.85,seg,10),shoe);add(B,ball(.058,q*.096*W,.020,.037,1.0,.36,1.9,seg,8),shoe.getHSL({}).l>.6?C('#9a9ca0'):C('#0c0c0d'))}
  // torso with sloped shoulders that run into the arms
  const T0=fem?[[.86,.160,.118,0],[.95,.166,.124,-.004],[1.08,.128,.102,.004],[1.23,.152,.126,.016],[1.32,.172,.114,.008],[1.385,.170,.092,0],[1.43,.128,.074,-.004],[1.468,.056,.056,-.006]]:[[.86,.156,.112,0],[.95,.160,.116+belly,belly*.5],[1.09,.156,.110+belly,belly*.6],[1.24,.190,.126+belly*.4,.008],[1.33,.214,.118,.002],[1.395,.214,.096,-.004],[1.445,.160,.080,-.006],[1.482,.064,.062,-.008]];
  const torso=loft(T0.map(r=>[r[0],r[1]*W,r[2]*W,r[3]]),fine?48:28,fine?52:28,2.3);add(B,torso,cloth);
  if(!['suit','coat','hoodie','hivis'].includes(wear))add(B,loft([[.945,.163*W,(.121+belly)*W,belly*.5],[.975,.162*W,(.120+belly)*W,belly*.5]],seg*2,2,2.3),C('#191715'));
  const front=(y,lift=0)=>{let lo=0,hi=1;for(let i=0;i<22;i++){const m=(lo+hi)/2;torso.userData.at(m)[0]<y?lo=m:hi=m}const q=torso.userData.at(lo);return q[3]+q[2]+lift};
  if(open){const f=fem?.9:1;add(B,panel(torso,1.02,1.45,.012,.090*f,.003),top.clone().multiplyScalar(.66));add(B,panel(torso,1.06,1.452,.002,.066*f,.0058),wear==='leather'?C('#d5d7da'):shirt);
    for(const q of[1,-1]){const x0=q*.012,y0=1.06,x1=q*.070*f,y1=1.40,x2=q*.098*f,y2=1.34;add(B,flap([[x0,y0,front(y0,.009)],[x1,y1,front(y1,.011)],[x2,y2,front(y2,.010)]]),top.clone().multiplyScalar(1.25))}
    if(wear==='suit'){add(B,panel(torso,1.10,1.425,.024,.010,.011,8,4),tie);add(B,ball(.014,0,1.432,front(1.432,.010),1.1,.9,.6),tie.clone().multiplyScalar(.85))}
    for(const y of[1.02,.975])add(B,ball(.009,.018,y,front(y,.004),1,1,.5),black)}
  else if(wear!=='tee'&&wear!=='hoodie'){add(B,panel(torso,.98,1.44,.006,.006,.004,12,2),top.clone().multiplyScalar(.6));for(let k=0;k<4;k++){const y=1.04+k*.11;add(B,ball(.0075,0,y,front(y,.006),1,1,.5),C('#d8d6d0'))}}
  if(wear==='hoodie'){add(B,panel(torso,.97,1.09,.11,.085,.006,6,10),top.clone().multiplyScalar(.78));for(const q of[1,-1])add(B,curve([[q*.03,1.45,front(1.45,.012)],[q*.036,1.36,front(1.36,.012)],[q*.04,1.27,front(1.27,.012)]],.0045),white);add(B,ball(.085,0,1.44,-.075,1.15,.75,.75,seg,10),top.clone().multiplyScalar(.85))}
  // neck and collar
  add(B,loft([[1.43,.056,.058,-.008],[1.49,.047,.049,-.003],[1.56,.050,.052,.002]],seg,6),skin);
  if(open||wear==='polo'||wear==='flannel'){const cc=wear==='polo'||wear==='flannel'?top.clone().multiplyScalar(.8):shirt;add(B,loft([[1.452,.070,.068,-.006],[1.484,.057,.058,-.006],[1.498,.054,.055,-.006]],seg,5),cc);
    for(const q of[1,-1])add(B,flap([[q*.006,1.482,.056],[q*.060,1.486,.034],[q*.050,1.428,front(1.428,.014)]]),cc.clone().multiplyScalar(.93))}
  else add(B,new T.TorusGeometry(.056,.008,6,24).rotateX(Math.PI/2+.22).translate(0,1.470,-.004),top.clone().multiplyScalar(.7));
  // arms: left rests, right carries the paddle
  const sh=(fem?.166:.206)*W,pose=R();const sleeve=long?top:null;const el=[sh+.045,1.13,-.015],ha=pose<.4?[sh-.06,1.07,.20]:[sh+.046,.875,.04];
  const hand=(L,h,d,side)=>{const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,-1,0),d),put=(g,c)=>{g.applyQuaternion(q);g.translate(...h);add(L,g,c)};
    put(ball(.030,0,-.032,0,.66,1.15,1,10,8),skin);for(let k=0;k<4;k++){const z=(k-1.5)*.013,len=k===0||k===3?.031:.038;put(limb([-side*.001,-.052,z],[-side*.012,-.052-len,z*1.05],.0075,.0056,6),skin)}put(limb([0,-.022,.022],[-side*.012,-.060,.034],.0095,.0065,6),skin)};
  const arm=(L,s,e,h)=>{const side=Math.sign(s[0])||-1;add(L,ball(.055*W,s[0]-side*.008,s[1]-.006,s[2],1,1.05,.95,seg,10),cloth);
    add(L,limb(s,e,.055*W,.042*W,seg),(x,y,z)=>long||y>e[1]+.11?(wear==='hivis'?top:cloth(x+9,y,-1)):skin);add(L,ball(.041*W,e[0],e[1],e[2],1,1,1,10,8),sleeve||skin);add(L,limb(e,h,.042*W,.029*W,seg),sleeve||skin);
    const d=new T.Vector3(...h).sub(new T.Vector3(...e)).normalize();if(long)add(L,limb([h[0]-d.x*.028,h[1]-d.y*.028,h[2]-d.z*.028],h,.034*W,.034*W,seg),open?shirt:top.clone().multiplyScalar(.75));hand(L,h,d,side)};
  arm(B,[sh,1.368,0],el,ha);if(pose<.4)add(B,new T.BoxGeometry(.075,.145,.01).rotateX(-.7).translate(sh-.075,1.12,.268),black);
  arm(A,[0,0,0],[-.035,-.255,-.005],[-.02,-.40,.17]); // relative to right shoulder
  // head
  const hs=fem?.95:1,jaw=fem?.046:lerp(.055,.064,R()),HR=headRings(jaw,fem);
  const beard=!fem&&R()<(type==='enthusiast'?.6:.34),stubble=!fem&&!beard&&R()<.35,hat=type==='caller'?'':fem?(R()<.15?'cap':''):wear==='hivis'||type==='bargain'?pk(['cap','brim','']):type==='enthusiast'?pk(['cap','cap','']):type==='private'?pk(['brim','','']):R()<.2?'cap':'',style=fem?pk(['long','bob','bun']):hat?'short':pk(['short','short','crop','bald','side','quiff']);
  const hg=loft(HR,fine?56:30,fine?60:32);sculpt(hg);
  const blush=skin.clone().lerp(C('#d0594a'),fem?.22:.12),shade=skin.clone().lerp(hairC,.28);
  add(H,hg,(x,y,z)=>{if(z<.03)return skin;const ax=Math.abs(x);if(stubble&&y<-.028){const gap=g2(x,y,0,-.055,.028,.011);return skin.clone().lerp(shade,.7*Math.min(1,(-.028-y)/.025)*(1-gap))}const b=g2(ax,y,.046,-.016,.016,.012),e=g2(ax,y,.031,.022,.017,.012);return skin.clone().lerp(blush,b).lerp(skinD,e*.55)});
  if(beard)add(H,shell(hg,(x,y,z)=>{const ax=Math.abs(x),line=-.052+.062*Math.min(1,Math.max(0,(ax-.022)/.05))**2,mouth=1-((x/.026)**2+((y+.055)/.011)**2);return Math.min(line-y,z+.012,mouth>0?-mouth*.02:1)},(x,y)=>y<-.075?.009:.0055,.0012),hairC);
  // nose, eyes, brows, mouth, ears
  add(H,loft([[-.026,.0105,.010,.098],[-.014,.0095,.011,.097],[.004,.0068,.008,.092],[.028,.0055,.006,.085]],10,8),skin);add(H,ball(.0118,0,-.021,.103,1.05,.85,.9),skin.clone().lerp(blush,.5));
  for(const q of[1,-1]){add(H,ball(.0072,q*.0105,-.0245,.0975,1.1,.85,1),skin);add(H,ball(.0028,q*.0065,-.0295,.101,1.2,.6,1),skinD)}
  const iris=C(pk(['#4a2c18','#4a2c18','#3b2412','#2f5a78','#3f5a35']));
  for(const q of[1,-1]){const ex=q*.031,ey=.017,ez=.0785;add(H,ball(.0118,ex,ey,ez,1.18,.80,.62),white);add(H,ball(.0068,ex,ey-.0004,ez+.0062,1,1,.45),iris);add(H,ball(.0033,ex,ey-.0004,ez+.0090,1,1,.4),black);add(H,ball(.0015,ex+.0024,ey+.0024,ez+.0104,1,1,.5,8,6),C('#ffffff'));
    add(H,curve([[ex-.0150,ey+.0010,ez+.0042],[ex-.006,ey+.0086,ez+.0100],[ex+.006,ey+.0086,ez+.0100],[ex+.0150,ey+.0010,ez+.0042]],.0026),skinD);add(H,curve([[ex-.0142,ey+.0022,ez+.0060],[ex-.006,ey+.0078,ez+.0112],[ex+.006,ey+.0078,ez+.0112],[ex+.0145,ey+.0026,ez+.0060]],fem?.0016:.0010),dark);
    add(H,curve([[ex-.0135,ey-.0050,ez+.0045],[ex,ey-.0088,ez+.0078],[ex+.0135,ey-.0050,ez+.0045]],.0014),skin);
    const frown=type==='aggressive'?.006:0;add(H,curve([[q*.013,.0375-frown,.0945],[q*.030,.0435-frown*.3,.0925],[q*.047,.0385,.083]],fem?.0022:.0033),browC);
    add(H,ball(.020,q*(fem?.074:.077),.004,-.010,.42,1.2,.82),skin);add(H,ball(.010,q*(fem?.081:.084),.003,-.006,.3,1.15,.7),skinD)}
  const smile=type==='aggressive'?-.0015:type==='bargain'?0:.0042,mz=beard?.0968:.0928;
  add(H,curve([[-.023,-.0535+smile,mz-.006],[-.010,-.0548,mz],[0,-.0538,mz+.001],[.010,-.0548,mz],[.023,-.0535+smile,mz-.006]],fem?.0030:.0022),lip);add(H,ball(.012,0,-.0600,mz-.0035,1.45,fem?.42:.34,.55),lip.clone().lerp(skin,.2));add(H,curve([[-.021,-.0530+smile,mz-.0045],[0,-.0550,mz+.0028],[.021,-.0530+smile,mz-.0045]],.0008),lip.clone().multiplyScalar(.45));
  // hair
  if(style!=='bald'){const bun=style==='bun',lift=style==='crop'?.0045:fem?.012:.010;
    add(H,shell(hg,(x,y,z)=>{const ax=Math.abs(x),a=Math.atan2(ax,z+.008),part=style==='side'?.010*g2(x,0,.03,0,.02,1):0,   // a: 0 at the face, pi at the back
        line=a<.75?(fem?.082:.078)-.012*g2(ax,0,0,0,.03,1)+(style==='side'?x*.12:0):a<1.45?lerp((fem?.082:.078),fem?.020:.012,(a-.75)/.7):a<1.8?lerp(fem?.020:.012,.036,(a-1.45)/.35):lerp(.036,-.060,Math.min(1,(a-1.8)/.9));return hat?Math.min(y-line-part,(hat==='cap'?.072:.080)-y):y-line-part},
      (x,y,z)=>lift+(y>.09?(y-.09)*(style==='quiff'?.32*Math.max(0,z*14):style==='crop'?0:.08):0),style==='crop'?.0008:.0022),hairC)}
  if(style==='long'){add(H,loft([[-.215,.030,.016,-.062],[-.17,.074,.030,-.060],[-.07,.084,.046,-.052],[.03,.088,.064,-.040],[.09,.072,.060,-.034],[.125,.03,.03,-.03]],fine?32:20,20),hairC);for(const q of[1,-1])add(H,loft([[-.19,.006,.008,.012,q*.072],[-.13,.020,.022,.010,q*.078],[-.04,.018,.026,.010,q*.083],[.05,.016,.028,.012,q*.074],[.10,.008,.016,.012,q*.058]],12,16),hairC)}
  if(style==='bob'){add(H,loft([[-.085,.070,.036,-.044],[-.06,.090,.058,-.036],[.0,.094,.072,-.030],[.06,.086,.070,-.028],[.12,.04,.04,-.02]],fine?32:20,16),hairC);for(const q of[1,-1])add(H,loft([[-.082,.008,.014,.014,q*.070],[-.055,.019,.030,.008,q*.077],[.02,.016,.032,.010,q*.080],[.08,.010,.022,.016,q*.064]],12,12),hairC)}
  if(style==='bun'){add(H,ball(.046,0,.078,-.112,1,.92,.95,seg,12),hairC);add(H,new T.TorusGeometry(.026,.006,6,18).rotateX(-.6).translate(0,.070,-.098),dark)}
  if(fem&&R()<.6)for(const q of[1,-1])add(H,ball(.0058,q*.076,-.022,.000,1,1.2,1,8,6),C('#d9b45a'));
  if(hat){const hc=C(hat==='cap'?pk(['#23262b','#a3131a','#1b4490','#e4e6e8']):pk(['#6b4a2b','#8d7a5a','#3a342d']));if(hat==='cap'){add(H,cap(.1,.90,.90,1.11,0,.066,-.012,1.52,-.10),hc);const b=ball(.066,0,0,0,1.0,.10,1.05,20,8);b.rotateX(.16);b.translate(0,.072,.096);add(H,b,hc.clone().multiplyScalar(.82));add(H,ball(.008,0,.156,-.018,1,.6,1),hc)}else{add(H,loft([[.078,.092,.108,-.010],[.13,.080,.096,-.010],[.165,.070,.082,-.010],[.172,.02,.03,-.010]],24,10),hc);add(H,ball(.15,0,.080,-.008,1,.05,1.08,28,8),hc);add(H,loft([[.084,.093,.110,-.010],[.104,.0875,.1045,-.010]],24,2),black)}}
  const gl=type==='aggressive'?'sun':R()<(old?.5:.14)?'clear':'';if(gl)for(const q of[1,-1]){if(gl==='sun'){add(H,ball(.019,q*.033,.016,.0955,1.18,.78,.22),black);add(H,ball(.0028,q*.028,.022,.1002,2,.6,.3,8,6),C('#7d8aa0'))}else{const g=new T.TorusGeometry(.0195,.0019,6,24);g.scale(1.14,.84,1);g.translate(q*.032,.016,.099);add(H,g,dark)}add(H,curve([[q*.054,.022,.098],[q*.074,.022,.064],[q*.082,.012,-.008]],.0022,10,5),dark);if(q>0)add(H,curve([[-.011,.022,.100],[0,.027,.106],[.011,.022,.100]],.0022,8,5),dark)}
  const P=new T.Group(),m=mat(),mk=L=>{const o=new T.Mesh(mergeGeometries(L),m);o.castShadow=false;return o};const body=mk(B),armG=new T.Group(),armM=mk(A),head=mk(H);armG.position.set(-sh,1.368,0);armG.add(armM);head.position.set(0,1.618,.012);head.scale.setScalar(hs*1.12);P.add(body,armG,head);P.scale.setScalar(fem?lerp(.92,.99,R()):lerp(.97,1.06,R()));
  P.userData={arm:armG,head,ph:R()*6.28,up:0,goal:0,dispose(){for(const o of[body,armM,head])o.geometry.dispose();P.traverse(o=>{if(o.userData.own){o.material.map?.dispose();o.material.dispose();o.geometry.dispose()}})}};return P}
export function givePaddle(P,n,col){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#f6f7f8';x.fillRect(0,0,128,128);x.fillStyle=col;x.fillRect(0,0,128,24);x.fillStyle='#101418';x.font='800 68px "Barlow Condensed","Arial Narrow",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(n,64,79);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  const g=new T.Group(),h=new T.Mesh(new T.CylinderGeometry(.011,.011,.2,8),new T.MeshStandardMaterial({color:'#8a6a45',roughness:.7})),b=new T.Mesh(new T.PlaneGeometry(.24,.24),new T.MeshBasicMaterial({map:t,side:T.DoubleSide,color:'#dfe2e5'}));b.position.y=.2;h.userData.own=b.userData.own=1;g.add(h,b);g.position.set(-.02,-.41,.22);g.rotation.x=1.95;P.userData.arm.add(g);P.userData.paddle=g;g.visible=true}
export function animate(P,t,dt){const u=P.userData;u.up+=(u.goal-u.up)*Math.min(1,dt*7);u.arm.rotation.x=-u.up*2.35+Math.sin(t*1.1+u.ph)*.03*(1-u.up);u.arm.rotation.z=-u.up*.12;u.head.rotation.y=Math.sin(t*.55+u.ph)*.22*(1-u.up*.7);u.head.rotation.x=Math.sin(t*.8+u.ph*2)*.04;P.position.y=Math.max(0,Math.sin(t*1.3+u.ph))*.004}

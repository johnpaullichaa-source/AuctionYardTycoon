import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
// VIEWER: studio scene, 360 degree camera, repair animation, thumbnails and imported 3D models
import {BUNDLE} from './bundle.js';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {buildCar} from './car3d.js';
import {clamp,lerp} from './core.js';
import {makePerson,givePaddle,animate} from './people.js';
let R,scene,cam,ctl,env,car,cur,host,raf=0,pins,room={},onPick=null,view='threeq',camT=null,spin=true,sparks,tween=null,hoist,open=0,openT=0,lift=0,liftT=0,quality='high',cb=()=>{};
export const VIEWS={threeq:'Three-quarter',front:'Front',rear:'Rear',side:'Side',interior:'Interior',engine:'Engine bay',under:'Underbody'};
function envScene(){const s=new T.Scene();s.background=new T.Color('#0b0d10');const b=(w,h,d,x,y,z,c,i)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i)}));m.position.set(x,y,z);s.add(m)};
  b(40,.2,40,0,-3.2,0,'#17191c',1);b(9,.1,1.5,0,6,0,'#ffffff',13);b(9,.1,.7,0,5.6,-3.6,'#dfeaff',9);b(9,.1,.7,0,5.6,3.6,'#fff4e6',9);b(.1,3,8,-11,2.2,0,'#cfe0ff',2.4);b(.1,3,8,11,2.2,0,'#ffe9d6',2.4);b(12,1.2,.1,0,1.6,-10,'#4f86ff',2.2);b(12,1.2,.1,0,1.6,10,'#ffe2d6',1.0);b(40,5,.1,0,-.5,-14,'#22272e',1);b(40,5,.1,0,-.5,14,'#22272e',1);return s}
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
function buildRooms(){const std=(c,r=.8,m=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o}),add=(g,geo,mat,x,y,z,ry=0)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.y=ry;o.receiveShadow=true;g.add(o);return o};
  const conc=tex(1024,1024,(x,w,h)=>{x.fillStyle='#33373b';x.fillRect(0,0,w,h);for(let i=0;i<5000;i++){x.fillStyle=`rgba(${Math.random()<.5?'0,0,0':'190,200,210'},${Math.random()*.05})`;x.beginPath();x.arc(Math.random()*w,Math.random()*h,Math.random()*16,0,7);x.fill()}x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=2;for(const p of[256,768]){x.beginPath();x.moveTo(p,0);x.lineTo(p,h);x.moveTo(0,p);x.lineTo(w,p);x.stroke()}for(let i=0;i<9;i++){x.fillStyle='rgba(8,8,8,.16)';x.beginPath();x.ellipse(Math.random()*w,Math.random()*h,40+Math.random()*50,20+Math.random()*30,Math.random()*3,0,7);x.fill()}});
  const fl=new T.Mesh(new T.CircleGeometry(16,64),std('#9aa0a5',.5,.05,{map:conc,envMapIntensity:.22}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;scene.add(fl);room.floor=fl;
  const blob=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:tex(256,256,(x,w)=>{const g=x.createRadialGradient(128,128,20,128,128,128);g.addColorStop(0,'rgba(0,0,0,.85)');g.addColorStop(.6,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,w,w)})}));blob.rotation.x=-Math.PI/2;blob.position.y=.006;scene.add(blob);room.blob=blob;
  // workshop
  const w=new T.Group();room.shop=w;scene.add(w);const wall=tex(1024,512,(x,W,H)=>{x.fillStyle='#24282c';x.fillRect(0,0,W,H);for(let i=0;i<W;i+=16){x.fillStyle=i%32?'#292d32':'#1f2327';x.fillRect(i,0,8,H)}x.fillStyle='#7d1015';x.fillRect(0,350,W,16);x.fillStyle='#8b9299';x.fillRect(0,366,W,3)});wall.wrapS=T.RepeatWrapping;wall.repeat.x=2;
  for(const[x,z,r]of[[0,-7.5,0],[-9.5,0,Math.PI/2],[9.5,0,-Math.PI/2],[0,7.5,Math.PI]])add(w,new T.PlaneGeometry(x?15:19,5.2),std('#fff',.75,.25,{map:wall}),x,2.6,z,r);
  const lamp=new T.MeshBasicMaterial({color:'#f3f7ff'});for(const z of[-3.4,0,3.4])for(const x of[-3.6,3.6]){add(w,new T.BoxGeometry(2.6,.05,.16),lamp,x,4.9,z)}
  const chest=(x,z,c,ry)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;w.add(g);add(g,new T.BoxGeometry(1.5,1.15,.6),std(c,.35,.4),0,.68,0);for(let i=0;i<5;i++){add(g,new T.BoxGeometry(1.4,.17,.02),std(c,.3,.45),0,.24+i*.2,.31);add(g,new T.BoxGeometry(1.1,.018,.03),std('#cfd4d8',.2,1),0,.30+i*.2,.335)}add(g,new T.BoxGeometry(1.56,.05,.66),std('#15171a',.6),0,1.28,0)};
  chest(-5.2,-6.8,'#a10f15',0);chest(-3.5,-6.8,'#a10f15',0);chest(4.6,-6.8,'#123f96',0);chest(-8.9,2.5,'#22262b',Math.PI/2);
  const peg=tex(512,256,(x,W,H)=>{x.fillStyle='#3a3f45';x.fillRect(0,0,W,H);x.fillStyle='#262a2f';for(let i=8;i<W;i+=16)for(let j=8;j<H;j+=16)x.fillRect(i,j,3,3);x.strokeStyle='#c4cacf';x.lineWidth=8;x.lineCap='round';for(let i=0;i<11;i++){const l=170-i*9;x.beginPath();x.moveTo(36+i*28,36);x.lineTo(36+i*28,36+l);x.stroke();x.beginPath();x.arc(36+i*28,34,8,0,7);x.stroke()}x.fillStyle='#b3131a';for(let i=0;i<5;i++){x.fillRect(360+i*28,40,12,60);x.fillStyle='#c4cacf';x.fillRect(364+i*28,100,4,60);x.fillStyle='#b3131a'}});
  add(w,new T.PlaneGeometry(3.4,1.5),std('#fff',.7,.2,{map:peg}),-4.35,2.25,-7.46);
  const door=tex(512,512,(x,W,H)=>{x.fillStyle='#6d747b';x.fillRect(0,0,W,H);for(let i=0;i<H;i+=26){const g=x.createLinearGradient(0,i,0,i+26);g.addColorStop(0,'#868d94');g.addColorStop(1,'#4b5157');x.fillStyle=g;x.fillRect(0,i,W,25)}});add(w,new T.PlaneGeometry(4.2,3.6),std('#fff',.5,.5,{map:door}),.7,1.8,-7.45);
  const sign=(t,s,c)=>tex(1024,200,(x,W,H)=>{x.fillStyle='#0c0e10';x.fillRect(0,0,W,H);x.fillStyle=c;x.font='800 120px "Barlow Condensed","Arial Narrow",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,W/2,92);x.font='600 34px "Barlow Condensed",sans-serif';x.fillStyle='#aab2ba';x.fillText(s,W/2,170)});
  add(w,new T.PlaneGeometry(3.6,.7),new T.MeshBasicMaterial({map:sign('AUCTION YARD','BUY SMART. FIX FAST. SELL BIG.','#ff3a35')}),.7,4.25,-7.42);
  for(const x of[6.6,7.3,8])for(let i=0;i<4;i++){const t=new T.Mesh(new T.TorusGeometry(.26,.1,10,28),std('#131415',.9));t.rotation.x=Math.PI/2;t.position.set(x,.12+i*.21,-6.7);w.add(t)}
  // two-post hoist
  hoist=new T.Group();w.add(hoist);const ym=std('#c8a400',.5,.3);for(const z of[1,-1]){add(hoist,new T.BoxGeometry(.32,3.4,.26),std('#b0141a',.45,.4),-.1,1.7,z*1.75);const arm=new T.Group();for(const x of[.75,-.95]){const a=add(arm,new T.BoxGeometry(1.35,.07,.1),ym,x*.5-.1,0,z*1.2);a.rotation.y=(x>0?1:-1)*z*.62}hoist.add(arm);(hoist.userData.arms??=[]).push(arm)}hoist.visible=false;
  // auction hall
  const a=new T.Group();room.hall=a;scene.add(a);add(a,new T.PlaneGeometry(40,12),std('#0a0c10',1),0,5,-9);const stage=new T.Mesh(new T.CylinderGeometry(3.9,4,.05,80),std('#191c20',.3,.4));stage.position.y=-.024;stage.receiveShadow=true;a.add(stage);const ring=new T.Mesh(new T.TorusGeometry(3.95,.035,8,100),new T.MeshBasicMaterial({color:'#ff2b28'}));ring.rotation.x=Math.PI/2;ring.position.y=.03;a.add(ring);
  room.led=new T.Mesh(new T.PlaneGeometry(6.6,1.9),new T.MeshBasicMaterial({color:'#fff'}));room.led.position.set(-5.4,2.95,-6);room.led.rotation.y=.74;a.add(room.led);
  room.crowd=[];room.bidders=[];
}
// crowd: background people are built once, tonight's bidders stand in front with numbered paddles
const VIEW_A=-2.31;                                                    // direction the auction camera looks
function place(P,an,rad){P.position.set(Math.cos(an)*rad,0,Math.sin(an)*rad);P.rotation.y=Math.atan2(-Math.cos(an),-Math.sin(an));room.hall.add(P)}
const phone=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;
function fillCrowd(){if(room.crowd.length)return;const n=quality==='low'||phone?14:quality==='medium'?20:28;for(let i=0;i<n;i++){const row=i%2,k=Math.floor(i/2)/(n/2-1),P=makePerson('crowd'+i,'crowd',i%5<2);place(P,VIEW_A+lerp(-1.05,1.15,k)+(row?.05:0),row?7.2:6.3);room.crowd.push(P)}
  const c=makePerson('caller','caller');place(c,VIEW_A+.62,5.2);room.crowd.push(c);const w=new T.MeshStandardMaterial({color:'#4a2c1a',roughness:.5}),d=new T.Group();const a=new T.Mesh(new T.BoxGeometry(.62,1.05,.4),w),b=new T.Mesh(new T.BoxGeometry(.72,.05,.5),w);a.position.y=.52;b.position.set(0,1.08,0);b.rotation.x=.2;d.add(a,b);place(d,VIEW_A+.62,4.62)}
export function setBidders(list,colour){if(!R)return;fillCrowd();for(const b of room.bidders){room.hall.remove(b.P);b.P.userData.dispose()}room.bidders=list.map((b,i)=>{const P=makePerson(b.look,b.type,b.fem,quality!=='low');givePaddle(P,b.paddle,colour(b));place(P,VIEW_A+lerp(-.52,.40,list.length<2?.5:i/(list.length-1)),4.75);return{b,P}})}
export function lead(who){for(const x of room.bidders){x.P.userData.goal=x.b===who?1:0}}
export function headAt(b){const x=room.bidders.find(x=>x.b===b);if(!x||!host)return null;q3.set(0,1.86,0).applyMatrix4(x.P.matrixWorld).project(cam);return q3.z<1&&Math.abs(q3.x)<1.1?[(q3.x*.5+.5)*host.clientWidth,(-q3.y*.5+.5)*host.clientHeight,host.clientWidth]:null}
export const outBidder=l=>{for(const x of room.bidders)if(x.b.out)x.P.userData.goal=0};
const PC=new Map();let pscene,pcam;
export function faceOf(b,col='#38424d'){const k=b.look+b.type+b.fem;if(PC.has(k))return PC.get(k);if(!R)return'';if(!pscene){pscene=new T.Scene();pscene.environment=env;pscene.environmentIntensity=.55;const a=new T.DirectionalLight('#fff1e2',2.6);a.position.set(1.2,2.6,2.4);const c=new T.DirectionalLight('#8fb4ff',1.1);c.position.set(-2,1.8,-1);pscene.add(a,c);pcam=new T.PerspectiveCamera(13.5,1,.1,10)}
  const P=makePerson(b.look,b.type,b.fem,true);pscene.add(P);pscene.background=new T.Color(col);const y=1.585*P.scale.y;pcam.position.set(.34,y+.05,1.75);pcam.lookAt(0,y-.005,0);const u=shoot(pscene,pcam,144,144);pscene.remove(P);P.userData.dispose();PC.set(k,u);if(PC.size>80)PC.delete(PC.keys().next().value);return u}
export function setLed(big,small){if(!R)return;const t=tex(1024,296,(x,W,H)=>{x.fillStyle='#07090c';x.fillRect(0,0,W,H);x.fillStyle='#ff302c';x.fillRect(0,0,W,8);x.fillStyle='#1f6bff';x.fillRect(0,H-8,W,8);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';let z=150;do{x.font=`800 ${z}px "Barlow Condensed","Arial Narrow",sans-serif`;z-=6}while(z>40&&x.measureText(big).width>W-60);x.fillText(big,W/2,122);x.fillStyle='#aeb7c0';x.font='600 48px "Barlow Condensed",sans-serif';x.fillText(small,W/2,238)});room.led.material.map?.dispose();room.led.material.map=t;room.led.material.needsUpdate=true}
export function init(q,ready){quality=q;try{R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false})}catch{return false}
  R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.autoUpdate=false;R.shadowMap.type=T.PCFSoftShadowMap;scene=new T.Scene();scene.background=new T.Color('#0d0f12');scene.fog=new T.Fog('#0d0f12',11,24);
  const pm=new T.PMREMGenerator(R);env=pm.fromScene(envScene(),.012).texture;scene.environment=env;scene.environmentIntensity=.85;
  cam=new T.PerspectiveCamera(34,1,.04,60);ctl=new OrbitControls(cam,R.domElement);Object.assign(ctl,{enableDamping:true,dampingFactor:.08,enablePan:false,minDistance:.25,maxDistance:11,maxPolarAngle:1.56,autoRotateSpeed:.9});ctl.addEventListener('start',()=>{spin=false;camT=null});
  const key=new T.DirectionalLight('#fff6ea',2.2);key.position.set(3.5,7,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:16});key.shadow.bias=-.0006;key.shadow.normalBias=.03;scene.add(key);const rim=new T.DirectionalLight('#a9c4ff',.8);rim.position.set(-5,4,-5);scene.add(rim);room.under=new T.PointLight('#fff',0,8,1.2);room.under.position.set(0,.3,0);scene.add(room.under);room.cab=new T.PointLight('#fff',0,2.5,1.2);scene.add(room.cab);
  buildRooms();const sg=new T.BufferGeometry(),n=140;sg.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));sparks=new T.Points(sg,new T.PointsMaterial({color:'#ffb45a',size:.028,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));sparks.frustumCulled=false;sparks.visible=false;sparks.userData.v=Array.from({length:n},()=>({x:0,y:-9,z:0,vx:0,vy:0,vz:0}));scene.add(sparks);
  let dn;R.domElement.addEventListener('pointerdown',e=>dn=[e.clientX,e.clientY]);R.domElement.addEventListener('pointerup',e=>{if(!dn||!onPick||!car||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>6)return;const b=R.domElement.getBoundingClientRect(),rc=new T.Raycaster();rc.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);const h=rc.intersectObject(car,true).find(h=>h.object.userData.comp);if(h&&(view==='engine'||view==='under'))onPick(h.object.userData.comp)});
  R.domElement.setAttribute('aria-label','3D vehicle view. Drag to rotate, pinch or scroll to zoom.');R.domElement.tabIndex=0;return true}
export const ok=()=>!!R;
export function setQuality(q){quality=q;resize()}
export function mount(el,o={}){if(!R)return;host=el;el.prepend(R.domElement);pins=el.querySelector('.pins');onPick=o.onPick||null;room.shop.visible=o.room!=='hall';room.hall.visible=o.room==='hall';if(room.hall.visible)fillCrowd();for(const x of room.bidders)x.P.visible=!!o.sale;resize();cb=o.onFrame||(()=>{});if(!raf)loop()}
export function unmount(){host=null;onPick=null;R?.domElement.remove();cancelAnimationFrame(raf);raf=0}
function resize(){if(!host)return;const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;const p=Math.min(devicePixelRatio||1,quality==='high'?(phone?1.5:1.75):quality==='medium'?1.25:1);if(R.domElement._w===w&&R.domElement._h===h&&R.domElement._p===p)return;Object.assign(R.domElement,{_w:w,_h:h,_p:p});R.setPixelRatio(p);R.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}
const appearance=c=>({...c.comps,dirt:c.dirt});
// model key: the car's id, plus "!" for its wrecked copy
const variant=(c,v)=>BUNDLE[c.m]?.wreck&&!models.get(c.m)?.custom&&(v?.panels??c.comps.panels)<65?c.m+'!':c.m;
export function show(c,o={}){if(!R)return;const v=o.state||appearance(c),m=variant(c,v),k=c.id+JSON.stringify([c.mods,c.color,m,!!c.hidden]);
  if(cur?.k!==k||o.force){if(car){scene.remove(car);car.userData.dispose()}const src=models.has(m)?m:models.has(c.m)?c.m:null;car=c.hidden?covered(c):src?importedCar(c,src):buildCar(c);scene.add(car);
    // never flash the simple stand-in shape while the real model is still downloading
    const wait=!c.hidden&&!src&&wanted(m);car.visible=room.blob.visible=!wait;const from=o.animate?{...(o.from||cur?.v||v)}:null;cur={k,c,v:{...v}};if(wanted(m))need(m).then(()=>{if(cur?.k!==k)return;if(models.has(m))show(c,{...o,animate:false,force:true,view});else car.visible=room.blob.visible=true});if(m!==c.m&&wanted(c.m))need(c.m);tween=from?{a:from,b:{...v},t:0,d:o.ms||1800}:null;car.userData.look(from||v);const s=car.userData.s;room.blob.scale.set(((s.tl2?s.nz-s.tl2:s.L)+.5),s.W+.5,1);room.blob.position.x=s.tl2?(s.nz+s.tl2)/2:(s.nz+s.tl)/2;setView(o.view||'threeq',true)}
  else if(o.animate){tween={a:{...(o.from||cur.v)},b:{...v},t:0,d:o.ms||1800};cur.v={...v};car.userData.look(tween.a)}else{tween=null;cur.v={...v};car.userData.look(v)}}
export function peek(v){if(car)car.userData.look(v)}
const portrait=()=>cam.aspect<1.15;
export function setView(n,snap){if(!car)return;view=n;const s=car.userData.s,x0=s.tl2??s.tl,L=s.nz-x0,cx=(s.nz+x0)/2,f=Math.max(1,(portrait()?1.5:1.62)/cam.aspect)*(L/4.8),H=s.tl2?Math.max(s.H,2.6):s.H,ey=car.userData.anchors.engine,mid=s.st.mid&&!s.truck;
  const P={threeq:[[cx+4.5*f,1.55*f+.2,4.9*f],[cx,H*.42,0]],front:[[s.nz+5*f,1.1,.001],[cx,H*.42,0]],rear:[[x0-5*f,1.25,.3],[cx,H*.42,0]],side:[[cx,1.05,7.4*f],[cx,H*.44,0]],interior:[[s.co-1.28,s.y.belt+.24,.0],[s.co-.55,s.y.belt+.03,.05]],engine:[[ey[0]+(mid?-1.5:1.55)*Math.max(1,f*.72),ey[1]+1.45*Math.max(1,f*.72),.75],[ey[0],ey[1],0]],sale:[[cx+4.3*f,1.75+.1*f,4.75*f],[cx-.75,1.02,-.8]],under:[[s.nz+1.1*f,.22,.75],[cx+.1,1.62,0]]}[n];
  if(s.truck&&n==='interior')P[0]=[s.co-1.1,s.y.belt+.45,0],P[1]=[s.co-.3,s.y.belt+.2,.1];
  openT=n==='engine'?1:0;liftT=n==='under'?1.45:0;room.under.intensity=n==='under'?9:0;room.cab.intensity=n==='interior'?1.6:0;room.cab.position.set(s.co-.9,s.y.belt+.3,0);
  ctl.maxPolarAngle=n==='under'?3:1.56;ctl.minDistance=n==='interior'?.12:.5;cam.fov=n==='interior'?62:34;cam.updateProjectionMatrix();cam.near=n==='interior'?.03:.05;spin=n==='threeq';
  camT={p:new T.Vector3(...P[0]),t:new T.Vector3(...P[1])};if(snap){cam.position.copy(camT.p);ctl.target.copy(camT.t);camT=null;open=openT;lift=liftT}}
export const getView=()=>view;
export function burst(c,comp){if(!car||!R)return;const p=car.userData.anchors[comp]||[0,1,0];sparks.visible=true;sparks.userData.life=1.6;for(const v of sparks.userData.v)Object.assign(v,{x:p[0],y:p[1]+lift,z:p[2],vx:(Math.random()-.5)*2.4,vy:Math.random()*2.6,vz:(Math.random()-.5)*2.4,d:Math.random()*.9})}
export function hop(){}
let lt=0;const q3=new T.Vector3();
function step(dt){resize();if(camT){const k=1-Math.pow(.002,dt);cam.position.lerp(camT.p,k);ctl.target.lerp(camT.t,k);if(cam.position.distanceTo(camT.p)<.01)camT=null}
  ctl.autoRotate=spin&&!matchMedia('(prefers-reduced-motion:reduce)').matches;ctl.update();if(!car)return;const D=car.userData;const e=1-Math.pow(.01,dt);open=Math.abs(openT-open)<.004?openT:lerp(open,openT,e);lift=Math.abs(liftT-lift)<.003?liftT:lerp(lift,liftT,e);D.open(open);car.position.y=lift;hoist.visible=room.shop.visible&&lift>.02;hoist.userData.arms.forEach(a=>a.position.y=lift+D.s.clr-.02);room.blob.material.opacity=1-clamp(lift/1.2)*.7;
  if(tween){tween.t+=dt*1000;const k=clamp(tween.t/tween.d),kk=k*k*(3-2*k),v={};for(const c in tween.b)v[c]=lerp(tween.a[c]??tween.b[c],tween.b[c],kk);D.look(v);if(k>=1)tween=null}
  if(sparks.visible){const u=sparks.userData;u.life-=dt;const a=sparks.geometry.attributes.position;u.v.forEach((v,i)=>{if((v.d-=dt)<0){v.vy-=6*dt;v.x+=v.vx*dt;v.y+=v.vy*dt;v.z+=v.vz*dt}a.setXYZ(i,v.x,v.d<0?Math.max(.01,v.y):-9,v.z)});a.needsUpdate=true;if(u.life<0)sparks.visible=false}
  room.led.visible=cam.aspect>1.35&&host?.clientWidth>620;if(room.hall.visible){const t=performance.now()/1000;for(const g of room.crowd)animate(g,t,dt);for(const x of room.bidders)animate(x.P,t,dt)}
  if(pins){const w=host.clientWidth,h=host.clientHeight;for(const b of pins.children){const p=D.anchors[b.dataset.c];if(!p)continue;q3.set(p[0],p[1]+lift+(D.body?.position.y||0),p[2]).project(cam);b.style.transform=`translate(${(q3.x*.5+.5)*w}px,${(-q3.y*.5+.5)*h}px)`;b.style.display=q3.z<1&&Math.abs(q3.x)<.97&&Math.abs(q3.y)<.95?'':'none'}}}
let shadowKey='';
function shadows(){const k=car?[car.uuid,open.toFixed(3),lift.toFixed(3),room.shop.visible,view].join():'';if(k!==shadowKey||tween){shadowKey=k;R.shadowMap.needsUpdate=true}}
function loop(t=performance.now()){raf=requestAnimationFrame(loop);if(!host||document.hidden)return;const dt=Math.min(.05,(t-lt)/1000||.016);lt=t;step(dt);cb(dt);shadows();R.render(scene,cam)}
export function frame(){step(.016);shadows();R.render(scene,cam)} // single frame, used by tests
export const stats=()=>{R.info.autoReset=false;R.info.reset();R.render(scene,cam);const r={calls:R.info.render.calls,tris:R.info.render.triangles};R.info.autoReset=true;return r};
export const stop=()=>{cancelAnimationFrame(raf);raf=1};
// ---- thumbnails: small renders for cards
const TC=new Map();let tq=[],trt,tcv,tscene,tcam,busy=false;
export const thumbKey=c=>(c.hidden?'cover':c.m)+c.color+c.seed+JSON.stringify(c.mods)+['panels','paint','lights','glass','tyres','wheels'].map(k=>Math.round(c.comps[k]/6)).join('.')+Math.round(c.dirt*8)+(models.has(variant(c))?variant(c):'');
export function thumb(img,c){const m=variant(c);if(wanted(m)){need(m).then(()=>thumb(img,c));return}const k=thumbKey(c),h=TC.get(k);if(h){img.src=h;img.classList.add('in');return}if(!R)return;tq.push({img,c,k});if(!busy){busy=true;setTimeout(runQ,30)}}
function runQ(){const j=tq.shift();if(!j){busy=false;return}if(!j.img.isConnected){runQ();return}
  let u=TC.get(j.k);if(!u){u=snap(j.c);TC.set(j.k,u);if(TC.size>90)TC.delete(TC.keys().next().value)}j.img.src=u;j.img.classList.add('in');setTimeout(runQ,90)}
export function snap(c,w=phone?420:560,h=phone?240:320,ang='threeq',state){if(!tscene){tscene=new T.Scene();tscene.environment=env;tscene.environmentIntensity=1;tscene.background=null;const k=new T.DirectionalLight('#fff4e8',2);k.position.set(3,6,4);tscene.add(k);const f=new T.Mesh(new T.PlaneGeometry(1,1),room.blob.material.clone());f.material.opacity=1;f.rotation.x=-Math.PI/2;tscene.add(f);tscene.userData.f=f;tcam=new T.PerspectiveCamera(24,w/h,.1,60);}
  const m=variant(c,state),src=models.has(m)?m:models.has(c.m)?c.m:null,g=c.hidden?covered(c):src?importedCar(c,src):buildCar(c);g.userData.look(state||appearance(c));tscene.add(g);const s=g.userData.s,x0=s.tl2??s.tl,cx=(s.nz+x0)/2,L=s.nz-x0,H=s.tl2?Math.max(s.H,2.7):s.H,f=Math.max(L/4.75,H/1.9);tscene.userData.f.scale.set(L+.5,s.W+.5,1);tscene.userData.f.position.x=cx;tcam.aspect=w/h;tcam.updateProjectionMatrix();if(ang==='rear')tcam.position.set(cx-6.3*f,1.9*f,6.3*f);else tcam.position.set(cx+6.4*f,1.75*f,6.2*f);tcam.lookAt(cx,H*.46,0);
  const url=shoot(tscene,tcam,w,h);tscene.remove(g);g.userData.dispose();return url}
function shoot(sc,cm,w,h){trt??=new T.WebGLRenderTarget(w,h,{samples:4,colorSpace:T.SRGBColorSpace});tcv??=document.createElement('canvas');
  trt.setSize(w,h);const a=R.getClearAlpha(),pr=R.toneMapping;R.setRenderTarget(trt);R.setClearColor(0,0);R.clear();R.render(sc,cm);const px=new Uint8Array(w*h*4);R.readRenderTargetPixels(trt,0,0,w,h,px);R.setRenderTarget(null);R.setClearColor(0,a);tcv.width=w;tcv.height=h;const x=tcv.getContext('2d'),im=x.createImageData(w,h);
  const tm=v=>{v=v/255;v=v<=.04045?v/12.92:((v+.055)/1.055)**2.4;v*=1.15;v=(v*(2.51*v+.03))/(v*(2.43*v+.59)+.14);v=v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055;return v*255};LUT??=Uint8ClampedArray.from({length:256},(_,i)=>tm(i));
  for(let y=0;y<h;y++)for(let q=0;q<w;q++){const i=((h-1-y)*w+q)*4,o=(y*w+q)*4;im.data[o]=LUT[px[i]];im.data[o+1]=LUT[px[i+1]];im.data[o+2]=LUT[px[i+2]];im.data[o+3]=px[i+3]}x.putImageData(im,0,0);return tcv.toDataURL('image/webp',.86)}
let LUT;
// ---- imported models: the player supplies a licensed .glb per vehicle, kept in this browser only
export const models=new Map();
const loading=new Map(),failed=new Set();
// load a bundled model the first time a car needs it
const bid=m=>m.replace('!',''),wanted=m=>!!BUNDLE[bid(m)]&&!models.has(m)&&!failed.has(m);
function need(mid){const B=BUNDLE[bid(mid)],file=mid.endsWith('!')?B.wreck:B.file;let p=loading.get(file);if(!p){p=fetch(file).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(parse).then(g=>g.scene);loading.set(file,p)}
  return p.then(scene=>{if(!models.has(mid))models.set(mid,{scene,flip:!!B.flip,paint:B.paint,fix:B.fix})}).catch(e=>{console.warn('model',mid,e);failed.add(mid);loading.delete(file)})}const DB='ayt-models';
const idb=(mode,f)=>new Promise((res,rej)=>{const o=indexedDB.open(DB,1);o.onupgradeneeded=()=>o.result.createObjectStore('m');o.onerror=()=>rej(o.error);o.onsuccess=()=>{const t=o.result.transaction('m',mode),r=f(t.objectStore('m'));t.oncomplete=()=>{res(r?.result);o.result.close()};t.onerror=()=>rej(t.error)}});
function parse(buf){const L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);L.register(p=>{p.textureLoader=new T.TextureLoader(p.options.manager);return{name:'AYT_textures'}});return new Promise((a,b)=>L.parse(buf,'',a,b))}
export async function importModel(mid,file,flip){const buf=await file.arrayBuffer(),g=await parse(buf);models.set(mid,{scene:g.scene,flip:!!flip,custom:true});TC.clear();cur=null;try{await idb('readwrite',s=>s.put({buf,flip:!!flip},mid));return'saved'}catch{return'session'}}
export async function removeModel(mid){models.delete(mid);TC.clear();cur=null;try{await idb('readwrite',s=>s.delete(mid))}catch{}}
export async function loadModels(){try{const ks=await idb('readonly',s=>s.getAllKeys());for(const k of ks||[]){const v=await idb('readonly',s=>s.get(k));const g=await parse(v.buf);models.set(k,{scene:g.scene,flip:v.flip,custom:true})}if(ks?.length){TC.clear();cur=null}return ks?.length||0}catch{return 0}}
// an impounded car stays under a cover until you own it. Every cover is the same size, so it gives nothing away.
function covered(c){const g=buildCar(c);g.traverse(o=>{if(o.isMesh)o.visible=false});const s=g.userData.s,x=(s.nz+(s.tl2??s.tl))/2,G=new T.Group();
  const cloth=new T.MeshStandardMaterial({color:'#5d6b7c',roughness:.92}),dark=new T.MeshStandardMaterial({color:'#101113',roughness:.9});
  const add=(geo,mat,px,py,pz)=>{const o=new T.Mesh(geo,mat);o.position.set(px,py,pz);o.castShadow=o.receiveShadow=true;G.add(o)};
  add(new RoundedBoxGeometry(4.5,.72,1.88,4,.3),cloth,x,.6,0);add(new RoundedBoxGeometry(2.5,.72,1.62,5,.34),cloth,x-.2,1.04,0);
  for(const ax of[1.4,-1.4])for(const z of[.8,-.8]){const w=new T.CylinderGeometry(.31,.31,.22,24);w.rotateX(Math.PI/2);add(w,dark,x+ax,.31,z)}
  g.add(G);return g}
function importedCar(c,key=c.m){const base=buildCar(c),D=base.userData,s=D.s,src=models.get(key),G=new T.Group(),I=src.scene.clone(true);const z=(src.size??=new T.Box3().setFromObject(src.scene,true).getSize(new T.Vector3()));if(z.z>z.x)I.rotation.y=Math.PI/2;if(src.flip)I.rotation.y+=Math.PI;
  const w=new T.Group();w.add(I);w.updateMatrixWorld(true);const b2=(src.box??=new T.Box3().setFromObject(w,true)),z2=b2.getSize(new T.Vector3()),L=(s.tl2?s.nz-s.tl2:s.L),k=L/z2.x;w.scale.setScalar(k);w.position.set((s.nz+(s.tl2??s.tl))/2-(b2.min.x+b2.max.x)/2*k,-b2.min.y*k,-(b2.min.z+b2.max.z)/2*k);G.add(w);
  const ms=[];I.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.material=(Array.isArray(o.material)?o.material[0]:o.material).clone();if(src.paint&&o.material.name===src.paint){o.material.map=null;o.material.color.set(c.color);o.material.metalness=Math.min(o.material.metalness,.45);o.material.roughness=Math.max(o.material.roughness,.32)}const F=src.fix?.[o.material.name];if(F){const M=o.material;if(F.map===0)M.map=null;if(F.c)M.color.set(F.c);if(F.me!=null)M.metalness=F.me;if(F.r!=null)M.roughness=F.r;if(F.o!=null)M.opacity=F.o;if(F.e===0&&M.emissive){M.emissive.set(0);M.emissiveMap=null}}ms.push({m:o.material,c:o.material.color?.clone(),r:o.material.roughness??.5})}});const DC=new T.Color('#4a3d2c');
  base.visible=false;G.add(base);G.userData={...D,imported:true,look(v){D.look(v);const q=clamp((86-(v.paint??80))/72)*.45+(v.dirt||0)*.5;for(const o of ms){if(o.m.name==='wreck_crack')o.m.visible=(v.glass??100)<74;if(o.m.name==='wreck_scratch')o.m.visible=(v.paint??100)<74}for(const o of ms)if(o.c){o.m.color.copy(o.c).lerp(DC,clamp(q));o.m.roughness=lerp(o.r,.95,clamp(q))}},open(v){const inside=v>.4||view==='under';base.visible=inside;w.visible=!inside;D.open(v)}};return G}
export const preload=m=>wanted(m)?need(m):Promise.resolve();

// REPAIR SYSTEM: parts supply, compatibility, job quotes, queue and completion
import {G,rnd,chance,clamp,seeded,id,news,bays,up,car,aud,emit} from './core.js';
import {COMPS,GRADES,JOBTXT,CUSTOM,CUSTOM_NAMES,REPLACE_GRADES} from './parts.js';
import {MODEL,COLOURS} from './vehicles.js';
import {M,compsOf,seen,valueWith,modCost,restored,knownValue} from './valuation.js';
import {tx,invested} from './finance.js';
// ---- parts supply
export const sizeClass=m=>m.truck?'truck':m.exotic?'exotic':'car';
export const fitKey=(comp,m)=>COMPS[comp].uni?sizeClass(m):m.platform;
export const fits=(p,m)=>p.fit===fitKey(p.comp,m)&&(p.comp!=='turbo'||m.turbo);
export const partPrice=(comp,m,grade)=>{const pm=COMPS[comp].uni?({car:1,truck:2.2,exotic:4}[sizeClass(m)]*(sizeClass(m)==='car'?clamp(m.pm,.6,1.5):1)):m.pm;
  const g=GRADES[grade],disc=G.S.fx.disc>G.S.day?.8:1;return Math.max(10,Math.round(COMPS[comp].oem*pm*g.mult*disc/10)*10)};
export const partEta=(m,grade)=>{const e=GRADES[grade].eta;return m.exotic?2+e*4:m.truck||m.cls>=5?Math.ceil(e*1.5):e};
const wk=()=>Math.floor(G.S.day/4);
export const stockKey=(comp,m,grade)=>[wk(),comp,fitKey(comp,m),grade].join('|');
export function stock(comp,m,grade){const k=stockKey(comp,m,grade),r=seeded(G.S.seed+k)();const n=grade==='kit'?9:grade==='rebuild'?4:Math.floor(r*(m.rarity>=3?3.2:5.2)+(grade==='standard'||grade==='oem'?1:0));return Math.max(0,n-(G.S.bought[k]||0))}
export function buyPart(comp,m,grade,express){const base=partPrice(comp,m,grade),cost=Math.round(base*(express?1.25:1));
  if(stock(comp,m,grade)<1)return{err:'Out of stock. New stock arrives every 4 days.'};
  if(!tx('parts',-cost,`${GRADES[grade].name}: ${COMPS[comp].name} (${m.make} ${m.model})`))return{err:`You need ${aud(cost)} and have ${aud(G.S.cash)}.`};
  const k=stockKey(comp,m,grade);G.S.bought[k]=(G.S.bought[k]||0)+1;
  let eta=partEta(m,grade);if(express)eta=Math.ceil(eta/3);
  const p={id:id(),comp,grade,fit:fitKey(comp,m),label:COMPS[comp].uni?sizeClass(m)+' universal':m.make+' '+m.model,cost,q:Math.round(GRADES[grade].q+(grade==='used'?rnd(-14,12):0)),due:G.S.day+eta};
  (eta?G.S.orders:G.S.parts).push(p);return{part:p,eta}}
export const partSale=p=>Math.round(p.cost*0+COMPS[p.comp].oem*(p.pm||1)*(p.grade==='used'?.16*p.q/62:GRADES[p.grade].mult*.6)/10)*10;
export const reserved=p=>G.S.jobs.some(j=>j.part===p.id);
// ---- labour options
export const WORKERS={diy:{name:'Do it yourself',rate:18,speed:.7,q:-4},contract:{name:'Hire a mechanic',rate:80,speed:1.35,q:0},sublet:{name:'Send to a specialist',rate:155,speed:1.6,q:3}};
export function quote(c,comp,type,grade,who){ // everything needed to show or start a job
  const m=M(c),C=COMPS[comp],now=c.comps[comp],vis=seen(c)(comp);
  const st=who&&!WORKERS[who]?G.S.staff.find(s=>s.id===who):null, w=WORKERS[who]||{name:st?.name,rate:12,speed:st?.skill||1,q:0};
  const big=m.truck?1.3:m.exotic?1.5:1, spec=st&&st.spec===C.group?1.35:1;
  const hrs=(type==='repair'?C.hRep:type==='rebuild'?C.hNew*1.25:C.hNew)*big, need=type!=='repair'?C.need:'';
  const g=type==='repair'?'kit':type==='rebuild'?'rebuild':grade;
  const after=cur=>type==='repair'?clamp(cur+34+w.q,cur,80):clamp(GRADES[g].q+w.q+(spec>1?3:0),30,100);
  const labour=Math.round(hrs*w.rate*m.lab), part=partPrice(comp,m,g), get=seen(c);
  const v0=valueWith(c,get), v1=valueWith(c,k=>k===comp?after(vis):get(k));
  return{hrs,rate:w.speed*spec*(who==='diy'?8:9),days:Math.max(1,Math.ceil(hrs/(w.speed*spec*(who==='diy'?8:9)))),need,ok:!need||up(need)||who==='sublet',g,labour,part,after:Math.round(after(vis)),result:after,gain:v1-v0,total:labour+part,name:type==='repair'?(JOBTXT[comp]||'Repair '+C.name.toLowerCase()):(type==='rebuild'?'Rebuild ':'Replace ')+C.name.toLowerCase()};}
export const freePart=(c,comp,g)=>[...G.S.parts,...G.S.orders].find(p=>p.comp===comp&&p.grade===g&&fits(p,M(c))&&!reserved(p));
export function startJob(c,comp,type,grade,who,partId,express){
  const q=quote(c,comp,type,grade,who),S=G.S;
  if(!q.ok)return{err:'Your workshop cannot do this job yet. Use a specialist or buy the upgrade.'};
  if(S.jobs.some(j=>j.vid===c.id&&j.comp===comp))return{err:'That component already has a job booked.'};
  if(c.listed)return{err:'This vehicle is listed for sale. Remove the listing first.'};
  let p=partId&&[...S.parts,...S.orders].find(x=>x.id===partId);
  if(p&&(!fits(p,M(c))||p.comp!==comp))return{err:'That part does not fit this vehicle.'};
  const partCost=p?0:Math.round(q.part*(express?1.25:1));
  if(S.cash<q.labour+partCost)return{err:`This job needs ${aud(q.labour+partCost)} and you have ${aud(S.cash)}.`};
  if(!p){const r=buyPart(comp,M(c),q.g,express);if(r.err)return r;p=r.part}
  tx('labour',-q.labour,`${q.name}: ${title(c)}`);c.cost.labour+=q.labour;
  if(!c.before)c.before=snapshot(c);
  S.jobs.push({id:id(),vid:c.id,comp,type,grade:q.g,who,part:p.id,hrs:q.hrs,left:q.hrs,rate:q.rate,name:q.name});return{ok:1}}
export const title=c=>c.hidden?'Mystery car':`${c.year} ${M(c).make} ${M(c).model}`;
export const snapshot=c=>({comps:{...c.comps},dirt:c.dirt,color:c.color,mods:{...c.mods}});
export function jobStatus(j){const S=G.S,active=[...new Set(S.jobs.map(x=>x.vid))].slice(0,bays());
  if(S.orders.some(p=>p.id===j.part))return'Waiting for part, day '+S.orders.find(p=>p.id===j.part).due;
  if(!active.includes(j.vid))return'Waiting for a bay';
  if(j.who==='diy'||!WORKERS[j.who]){const f=S.jobs.find(x=>x.who===j.who&&!S.orders.some(p=>p.id===x.part)&&active.includes(x.vid));if(f!==j)return'Queued'}
  return'In progress'}
export function finish(j){const S=G.S,c=car(j.vid);S.jobs=S.jobs.filter(x=>x!==j);if(!c)return;
  const i=S.parts.findIndex(p=>p.id===j.part),p=S.parts[i];let to;
  if(i>=0){S.parts.splice(i,1);c.cost.parts+=p.cost}
  const old=c.comps[j.comp],w=WORKERS[j.who]||{q:0};
  to=j.type==='repair'?clamp(old+34+w.q,old,80):clamp((p?.q??90)+w.q,30,100);
  c.comps[j.comp]=c.app[j.comp]=Math.round(to);c.known[j.comp]=1;c.work++;
  if(j.comp==='engine'&&j.type!=='repair'){for(const k of['pistons','crank','head','timing'])c.comps[k]=c.app[k]=Math.max(c.comps[k],Math.round(to-4)),c.known[k]=1;if(j.type==='replace'){c.matching=false}}
  if(j.comp==='paint'&&j.type!=='repair'){c.paintOrig=false;if(j.color){c.color=j.color}}
  if(p?.grade==='perf'&&j.type==='replace')c.perf=(c.perf||0)+1;
  let extra='';if(j.type!=='replace'&&chance(.07)&&['engine','head','trans','panels'].includes(j.comp)){const k={engine:'crank',head:'pistons',trans:'clutch',panels:'susp'}[j.comp];if(c.comps[k]>45&&!(j.comp==='engine')){c.comps[k]=c.app[k]=Math.round(rnd(14,34));c.known[k]=1;extra=` While it was apart the mechanic found damage: ${COMPS[k].name.toLowerCase()}.`}}
  news(`${title(c)}: ${j.name.toLowerCase()} finished.${extra}`,extra?'down':'up');emit('jobdone',{c,j,extra})}
export function workDay(){const S=G.S,active=[...new Set(S.jobs.filter(j=>S.parts.some(p=>p.id===j.part)).map(x=>x.vid))].slice(0,bays());const budget={};
  for(const j of[...S.jobs]){if(!active.includes(j.vid)||!S.parts.some(p=>p.id===j.part))continue;
    const solo=j.who==='diy'||!WORKERS[j.who];const b=solo?(budget[j.who]??1):1;if(b<=0)continue;
    const doable=j.rate*b,used=Math.min(doable,j.left);j.left-=used;if(solo)budget[j.who]=b-used/j.rate;if(j.left<=.01)finish(j)}}
// Cheapest sensible fix for every weak component the player knows about
export function repairPlan(c,target=68){const get=seen(c),m=M(c),out=[];
  for(const k of compsOf(m)){const v=get(k);if(v>=target)continue;const opts=[];
    if(v+34>=target)opts.push(quote(c,k,'repair','kit','contract'));
    opts.push(quote(c,k,'replace','after',COMPS[k].need&&!up(COMPS[k].need)?'sublet':'contract'));
    const best=opts.sort((a,b)=>(b.gain-b.total)-(a.gain-a.total))[0];out.push({comp:k,...best,worth:best.gain>best.total})}
  return out}
// Risk rating from real game data: known faults, repair quotes, fees and market value
export function deal(c,price,fee=0){const plan=repairPlan(c),fix=plan.filter(p=>p.worth),get=seen(c),fixed=Object.fromEntries(fix.map(p=>[p.comp,p.after]));
  const cost=fix.reduce((a,p)=>a+p.total,0),val=valueWith(c,k=>fixed[k]??get(k)),sell=250+val*.06,profit=val-sell-cost-price-fee;
  const unk=compsOf(M(c)).filter(k=>!c.known[k]).length,m=profit/Math.max(1,price+fee+cost);
  const margin=m-unk*.004;return{plan,cost,val,sell,profit,unk,risk:margin>.12?'green':margin>-.01?'amber':'red'}}
export const RISK={green:'Likely profitable',amber:'Risky investment',red:'Potential loss'};
export function fitMod(c,key,i){const m=M(c),o=CUSTOM[key][i],cost=modCost(m,key,i);
  if(c.mods[key]===o[0])return{err:'Already fitted.'};if(!tx('custom',-cost,`${CUSTOM_NAMES[key]}: ${o[1]} on ${title(c)}`))return{err:`You need ${aud(cost)}.`};
  if(!c.before)c.before=snapshot(c);c.cost.custom+=cost;c.mods[key]=o[0];if(key==='wheels'&&i)c.comps.wheels=c.app.wheels=100,c.known.wheels=1;if(key==='tyres'&&i)c.comps.tyres=c.app.tyres=100,c.known.tyres=1;if(key==='interior'&&i)c.comps.interior=c.app.interior=100;if(key==='exhaust'&&i)c.comps.exhaust=c.app.exhaust=100;return{ok:1}}
export const detailCost=c=>Math.round(90*Math.sqrt(M(c).pm)/10)*10;
export function detail(c){const n=detailCost(c);if(!tx('labour',-n,'Wash and detail: '+title(c)))return{err:`You need ${aud(n)}.`};if(!c.before)c.before=snapshot(c);c.cost.labour+=n;c.dirt=0;for(const k of['interior','paint','wheels'])c.comps[k]=c.app[k]=Math.min(100,c.comps[k]+3);return{ok:1}}
// Wrecking: strip a car into used parts, sharing the car's cost across what comes off
export function strip(c){const m=M(c),fee=450*m.lab;if(G.S.jobs.some(j=>j.vid===c.id))return{err:'Finish or cancel its jobs first.'};if(!tx('labour',-fee,'Stripping '+title(c)))return{err:`Stripping costs ${aud(fee)}.`};c.cost.labour+=fee;
  const parts=[];for(const k of compsOf(m)){if(k==='paint'||c.comps[k]<34)continue;parts.push({id:id(),comp:k,grade:'used',fit:fitKey(k,m),label:COMPS[k].uni?sizeClass(m)+' universal':m.make+' '+m.model,q:Math.round(c.comps[k]*.92),pm:m.pm*(m.rarity>=2?1.35:1),due:0,cost:0})}
  const scrap=Math.round(m.value*.018+350),tot=parts.reduce((a,p)=>a+partSale(p),0)+scrap,inv=invested(c);let used=0;
  for(const p of parts){p.cost=Math.round(inv*partSale(p)/tot);used+=p.cost}
  G.S.cogs+=inv-used;tx('sale',scrap,'Scrap shell: '+title(c));G.S.parts.push(...parts);G.S.cars=G.S.cars.filter(x=>x!==c);
  news(`Stripped the ${title(c)} for ${parts.length} parts worth about ${aud(tot-scrap)}. The shell made ${aud(scrap)}.`,'up');return{ok:1,parts,tot,scrap}}
export function sellPart(p){if(reserved(p))return{err:'That part is booked for a job.'};const v=partSale(p);G.S.parts=G.S.parts.filter(x=>x!==p);G.S.cogs+=p.cost;tx('sale',v,`Sold part: ${COMPS[p.comp].name} (${p.label})`);return{ok:1,v}}

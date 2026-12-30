import * as P from './pro.js';
// AUCTION ENGINE: vehicle generation, yards, inspections and the live sale loop
import {G,rnd,ri,pick,chance,clamp,seeded,id,up,news,repLevel,roundTo,aud} from './core.js';
import {MODELS,MODEL,COLOURS} from './vehicles.js';
import {BUNDLE} from './bundle.js';
import {FAULTS,COMPS,EXTERNAL,LIMITS,LEVEL_LIMITS} from './parts.js';
import {M,compsOf,valueWith,trueValue,knownValue,avg} from './valuation.js';
import {tx,newCost,auctionFee} from './finance.js';
import {makeBidders,aiStep} from './ai.js';
import * as Ah from './house.js';
import {title} from './repair.js';
import * as H from './hard.js';
import {barnFind} from './extras.js';
import {stopAt,goodUpTo} from './easyfix.js';
const easy=()=>true;
const EDGE=.88; // simple game: rivals also price in what a car is worth once repaired
export const YARDS={
general:{name:'City auction yard',rep:1,n:6,txt:'Everyday cars and fleet clearances.',f:m=>[1,2].includes(m.cls)||m.cls===4&&chance(.3)},
import:{name:'Japanese import night',rep:1,n:5,txt:'Turbos, coupes and drift cars.',f:m=>m.cls===3||m.tags.includes('jdm')&&chance(.12)&&repLevel()>=4},
salvage:{name:'Salvage and wrecks',rep:1,n:5,txt:'Written-off and broken. Restore or strip for parts.',f:m=>m.cls<=4||repLevel()>=3&&[5,6].includes(m.cls),rough:1},
commercial:{name:'Truck and commercial',rep:2,n:5,txt:'Vans, trucks and prime movers.',f:m=>m.cls===10||m.tags.includes('diesel')&&chance(.4)},
euro:{name:'European sale',rep:3,n:5,txt:'German, British and French metal.',f:m=>[5,6].includes(m.cls)&&m.value<26e4||m.id==='giulia'||m.id==='xkr'},
exotic:{name:'Supercar gala',rep:5,n:4,txt:'Wealthy collectors, high reserves, huge repair bills.',f:m=>m.exotic&&m.cls!==9,special:'prestige'},
dream:{name:'Dream car auction',rep:9,n:3,txt:'The dearest cars in the country, and the toughest bidders.',f:m=>m.value>=4e5&&m.cls!==10,special:'dream',career:1},
collector:{name:'Collector vault',rep:7,n:3,txt:'Limited production. Provenance matters.',f:m=>m.cls===9,special:'prestige'},
prestige:{name:'Prestige auction',rep:4,n:6,txt:'Ferraris, Lamborghinis, Porsches and other luxury cars.',f:m=>m.cls!==9&&m.cls!==10&&m.value>=7e4,special:'prestige',career:1},
melb:{name:'Melbourne branch',rep:10,ah:14,n:4,txt:'Rarer cars, only for auction house owners.',f:m=>m.rarity>=3&&m.cls!==10&&!!BUNDLE[m.id],special:'melb',career:1}};
export const specialOf=l=>YARDS[l.yard]?.special;
const BODY={sedan:'sedan',csedan:'sedan',lux:'big luxury sedan',coupe:'coupe',ccoupe:'coupe',gt:'grand tourer',fastback:'coupe',hatch:'hatchback',chatch:'small hatchback',wagon:'wagon',suv:'4WD',boxsuv:'4WD',ute:'ute',dualcab:'dual cab ute',van:'van',super:'low sports car',wedge:'low sports car',midcoupe:'sports car',midroad:'convertible',roadster:'convertible'};
export const yardOpen=y=>YARDS[y].ah?Ah.level()>=YARDS[y].ah:repLevel()>=YARDS[y].rep;
const PL='ABCDEFGHJKLMNPRSTUVWXYZ';
export function makeCar(m,mean,faultP){const yr=ri(m.y0,m.y1),k=Math.max(800,m.km*rnd(.45,1.6)),comps={},app={},known={};
  for(const c of compsOf(m)){let v=clamp(mean+rnd(-20,20)+(chance(.12)?-22:0),6,99);
    if(!EXTERNAL.includes(c))v=Math.max(v,rnd(72,94));   // under the skin is sound unless the car has a real fault
    comps[c]=app[c]=Math.round(v)}
  const faults=[];if(chance(faultP)){const pool=Object.keys(FAULTS).filter(f=>(f!=='turbo'||m.turbo)&&Object.keys(FAULTS[f][1]).some(k=>k in comps)),n=chance(.28)?2:1;
    for(let i=0;i<n;i++){const f=pick(pool);if(faults.includes(f))continue;faults.push(f);for(const c in FAULTS[f][1])if(c in comps)comps[c]=Math.round(Math.min(comps[c],FAULTS[f][1][c]*rnd(.7,1.2)))}}
  for(const c of['paint','glass','lights','tyres','wheels'])known[c]=1;          // you can see these from the fence
  for(const c in known)app[c]=comps[c];
  if(!faults.includes('rust')&&!faults.includes('accident'))known.panels=1,known.interior=1;else known.interior=1;
  return{id:id(),m:m.id,year:yr,km:Math.round(k),color:BUNDLE[m.id]?.color||pick(m.exotic?COLOURS.filter(c=>c[0]!=='Champagne'):COLOURS)[1],rego:chance(.5)?ri(1,11):0,plate:pick(PL)+pick(PL)+pick(PL)+' '+ri(10,99)+pick(PL),comps,app,known,faults,hist:clamp(rnd(0,1)*(mean/65)),matching:chance(mean>55?.85:.6),paintOrig:chance(.5),dirt:clamp(1.15-mean/90+rnd(-.1,.2)),mods:{},cost:newCost(),seed:ri(1,1e6),work:0,before:null,bought:0}}
export function pickModel(f){const pool=MODELS.filter(m=>!m.tags.includes('legend')&&f(m));const w=pool.map(m=>[1,.8,.55,.34,.16,.06][m.rarity]*(BUNDLE[m.id]?3:1));let r=rnd(w.reduce((a,b)=>a+b,0));for(let i=0;i<pool.length;i++)if((r-=w[i])<=0)return pool[i];return pool[0]||MODEL.ba}
const inc=p=>(easy()?2:1)*step(p);
const step=p=>p<5e3?100:p<2e4?250:p<6e4?500:p<15e4?1e3:p<5e5?5e3:p<2e6?1e4:5e4;
export {inc};
export function makeLot(y,opt={}){const Y=YARDS[y]||YARDS.general,m=opt.model||pickModel(Y.f);
  const mean=opt.mean||(Y.rough?rnd(18,42):y==='exotic'||y==='collector'?rnd(48,90):pick([rnd(76,92),rnd(56,74),rnd(56,74),rnd(38,56)]));
  const c=makeCar(m,mean,opt.fault??(Y.rough?.7:.3)),as=Math.max(valueWith(c,k=>c.app[k]),easy()?goodUpTo(c)*EDGE:0);
  if(!opt.mean)H.maybeLemon(c,as);
  const start=roundTo(as*rnd(.42,.6),inc(as))||100;
  const lot={id:id(),yard:y,car:c,start,price:start,bids:0,ends:Date.now()+rnd(3.5,11)*6e4,insp:0,est:[roundTo(as*rnd(.88,.95),100),roundTo(as*rnd(1.05,1.14),100)],heat:rnd(.8,1.12),story:storyOf(c)};if(!opt.mean){P.maybeStolen(lot);P.maybeFake(lot)}return lot}
const storyOf=c=>{const m=M(c);return pick(c.km<m.km*.6?['One careful owner. Mostly garaged.','Low kilometres, books included.']:avg(c,k=>c.app[k])<45?['Sold as is. Does not run on site.','Been in a paddock since winter.','Insurance write-off, repairable.']:['Ex-fleet, serviced on time.','Owner upgrading. Drives well, they say.','Deceased estate. No history supplied.','Trade-in the dealer did not want.','Starts and drives. Some warning lights.'])};
// While money is tight, the city yard always has a few cars you can afford to buy and fix.
function starter(){const S=G.S;if(S.cash>=3e4)return;const ok=l=>stopAt(l.car).g>=Math.max(100,l.price*1.3);
  let have=S.lots.filter(l=>l.yard==='general'&&ok(l)).length;
  for(let i=0;i<150&&have<3;i++){const l=makeLot('general',{model:pickModel(m=>YARDS.general.f(m)&&m.value<Math.max(9e3,S.cash))});if(!ok(l))continue;l.starter=true;delete l.car.lemon;delete l.car.stolen;delete l.car.fake;   // rivals don't chase these as hard
    const k=S.lots.findIndex(x=>x.yard==='general'&&!x.live&&!x.rare&&!ok(x));if(k<0)S.lots.push(l);else S.lots[k]=l;have++}}
export function fillYards(){const S=G.S;for(const y in YARDS){if(!yardOpen(y)||YARDS[y].career&&S.mode!=='career')continue;const n=YARDS[y].n-S.lots.filter(l=>l.yard===y).length;for(let i=0;i<n;i++)S.lots.push(makeLot(y))}
  if(S.fx.rare){S.fx.rare=false;const m=pick(MODELS.filter(m=>m.rarity>=2&&m.value<Math.max(6e4,S.cash*1.6)&&m.cls!==10));const y=m.exotic&&yardOpen('exotic')?'exotic':m.tags.includes('jdm')?'import':'general';const l=makeLot(y,{model:m});l.rare=true;S.lots.unshift(l);news(`Rare find: a ${title(l.car)} just rolled into ${YARDS[y].name}.`,'up')}starter();legendLot();crownLot()}
// the legend: one rough, famous car. It keeps coming back until you have restored it.
function legendLot(){const S=G.S;if(!P.showOpen()||S.legendDone||[...S.cars,...(S.trophies||[]),...(S.room||[]),...(S.house||[]),...S.lots.map(l=>l.car)].some(c=>c.legend))return;
  const l=makeLot('dream',{model:MODEL.r34ff,mean:22,fault:1});l.car.legend=true;l.legend=true;l.story='The famous movie car. Sat in a shed for twenty years.';
  const as=valueWith(l.car,k=>l.car.app[k]);l.price=l.start=roundTo(as*.4,inc(as));l.est=[roundTo(as*.9,100),roundTo(as*1.1,100)];S.lots.unshift(l);news('The legend car is up at the Dream car auction.','up')}
// level 15: the one-off gold Chiron. It keeps coming back until you win it.
function crownLot(){const S=G.S;if(Ah.level()<15||S.crownDone)return;
  if([...S.cars,...(S.trophies||[]),...(S.room||[]),...(S.house||[])].some(c=>c.crown)){S.crownDone=true;return}if(S.lots.some(l=>l.car.crown))return;
  const l=makeLot('melb',{model:MODEL.chiron,mean:60,fault:1});l.car.crown=true;l.car.color='#c9a227';l.story='The only gold one ever made.';
  const as=valueWith(l.car,k=>l.car.app[k]);l.price=l.start=roundTo(as*.45,inc(as));l.est=[roundTo(as*.9,100),roundTo(as*1.1,100)];S.lots.unshift(l);news('The gold Chiron is up at the Melbourne branch.','up')}
// level 13: owners who want you to auction their car. Two a day.
export function consignments(){const S=G.S;if(Ah.level()<13)return[];
  if(S.ah.cday!==S.day){const who=['Ms Haddad','Mr Khoury','Dr Mansour','Mrs Al-Farsi','Sheikh Rashid','Mr Nasser','Ms Saab'].sort(()=>rnd()-.5);S.ah.cday=S.day;
    S.ah.consign=[0,1].map(i=>{const c=makeLot('prestige',{model:pickModel(m=>!!BUNDLE[m.id]&&m.value>=1e5&&m.cls!==10),mean:88,fault:0}).car;delete c.lemon;delete c.stolen;delete c.fake;
      return{id:id(),who:who[i],car:c,reserve:roundTo(trueValue(c)*rnd(.95,1.15),100)}})}
  return S.ah.consign}
export function orderImport(o){const S=G.S,ship=P.shipping(o.price);if(S.cash<o.price+ship)return{err:`You need ${aud(o.price+ship)}.`};
  const c=o.car;tx('purchase',-o.price,'Import: '+title(c));tx('fees',-ship,'Shipping: '+title(c));c.cost.purchase=o.price;c.cost.fee=ship;c.due=S.day+P.IMPORT_DAYS;(S.ship??=[]).push(c);S.offers.list=S.offers.list.filter(x=>x!==o);return{ok:1}}
export function importOffers(){const S=G.S;if(S.offers?.day!==S.day)S.offers={day:S.day,list:[0,1,2].map(()=>{const m=pickModel(m=>(m.tags.includes('jdm')||['Chevrolet','Dodge','Pontiac'].includes(m.make)||m.model.includes('Mustang'))&&m.value>=4e4),c=makeCar(m,rnd(55,80),.2);
    const price=roundTo(valueWith(c,k=>c.app[k])*rnd(.6,.75),100);if(chance(.2))c.dud=true;return{id:id(),car:c,price,from:m.tags.includes('jdm')?'Japan':'the United States'}})};return S.offers.list}
export function rotate(){const S=G.S,old=S.lots;S.lots=old.filter(l=>chance(.35)&&yardOpen(l.yard));old.filter(l=>!S.lots.includes(l)).forEach(dropInspection);S.lots.forEach(l=>l.ends=Date.now()+rnd(3,10)*6e4);fillYards();barnFind()}
export function tickLots(now=Date.now()){const S=G.S;let ch=false; // pre-bids arrive while lots wait for the hammer
  for(const l of[...S.lots]){if(l.live||l.nt)continue;const as=l._as||(l._as=valueWith(l.car,k=>l.car.app[k]));
    if(now>l.ends){S.lots=S.lots.filter(x=>x!==l);dropInspection(l);if(YARDS[l.yard]&&yardOpen(l.yard))S.lots.push(makeLot(l.yard));starter();ch=true}
    else if(chance(.02)&&l.price<as*.66*l.heat){l.price+=inc(l.price);l.bids++;ch=true}}return ch}
// ---- inspections before bidding
export const INSPECT=[{id:1,name:'Walk-around',base:90,p:.45,txt:'Quick look and a cold start'},{id:2,name:'Mechanical inspection',base:290,p:.8,txt:'Compression, scan tool and road test'},{id:3,name:'Specialist inspection',base:760,p:1,txt:'Everything checked on a hoist'}];
export const inspCost=(l,i)=>Math.round(i.base*(M(l.car).exotic?4:M(l.car).truck?1.6:1)*(1-up('diag')*.1)/10)*10;
export function inspectLot(l,lvl){const i=INSPECT[lvl-1],cost=inspCost(l,i);if(l.insp>=lvl)return{err:'Already done.'};if(!tx('inspection',-cost,`${i.name}: ${title(l.car)}`))return{err:`You need ${aud(cost)}.`};
  l.insp=lvl;l.car.cost.inspection+=cost;const p=Math.min(1,i.p+up('diag')*.06),found=[];
  for(const c in l.car.comps)if(!l.car.known[c]&&chance(p)){l.car.known[c]=1;if(l.car.comps[c]<l.car.app[c]-12)found.push(COMPS[c].name)}return{ok:1,found}}
// Money spent inspecting lots you do not buy is written off so the books always balance
export function dropInspection(l){const n=l.car.cost.inspection;if(n){G.S.totals.inspection+=n;G.S.totals.lost=(G.S.totals.lost||0)-n;l.car.cost.inspection=0}}
export function historyCheck(l){const c=l.car,n=H.checkPrice(M(c).value);if(c.checked)return{err:'Already checked.'};if(!tx('inspection',-n,'History check: '+title(c)))return{err:`You need ${aud(n)}.`};c.cost.inspection+=n;c.checked=true;if(c.lemon)c.lemonKnown=true;return{ok:1}}
export function fullCheck(l){const c=l.car,n=P.fullPrice(M(c).value);if(c.vetted)return{err:'Already done.'};if(!tx('inspection',-n,'Full inspection: '+title(c)))return{err:`You need ${aud(n)}.`};c.cost.inspection+=n;c.vetted=c.checked=true;if(c.lemon)c.lemonKnown=true;if(c.fake)c.fakeKnown=true;return{ok:1}}
// ---- live sale
export const bidLimit=()=>Math.max(LEVEL_LIMITS[repLevel()-1],LIMITS[up('limit')]);
export const maxBid=()=>{let p=Math.min(bidLimit(),(G.S.cash-150)/1.025);return Math.floor(p)};
export function openSale(l,mode='buy',reserve=0){const knew=l.car.lemonKnown,knewFake=l.car.fakeKnown;if(mode!=='sell')l.car.lemonKnown=l.car.fakeKnown=false;   // the room has not done your homework
  const as=mode==='sell'?trueValue(l.car):valueWith(l.car,k=>l.car.app[k]),worth=mode==='sell'?as:l.mystery?l.guess:Math.max(as*.8+trueValue(l.car)*.2,easy()?goodUpTo(l.car)*EDGE:0);
  l.live=true;const bidders=makeBidders(l,worth,mode);
  if(mode==='sell'&&l.yard==='house')Ah.heat(bidders,worth,l.car);
  if(mode!=='sell'&&!l.starter&&!l.mystery&&H.hard()){if(H.favourite()===M(l.car).body)for(const b of bidders)b.max*=1.07;   // they know what you like
    if(chance(.4)){const b=pick(bidders),cap=goodUpTo(l.car)*rnd(.92,1.08);if(b.max<cap){b.max=cap;b.push=true}}}   // and someone runs you up
  if(mode!=='sell'&&!l.starter&&!l.mystery)P.joinBidding(bidders,goodUpTo(l.car));
  if(mode!=='sell'&&l.yard==='dream')for(const b of bidders)b.max*=1.08;
  l.car.lemonKnown=knew;l.car.fakeKnown=knewFake;return{lot:l,mode,reserve,price:l.price,leader:null,bidders,t:14,limit:14,call:0,next:rnd(1,2),log:[{n:'Auctioneer',m:`Lot open: ${title(l.car)}. Who'll start me at ${aud(l.price)}?`}],auto:0,done:null,opened:false}}
export const nextBid=A=>A.leader||A.opened?A.price+inc(A.price):A.price;
export function bid(A,who,amt){A.price=amt;A.leader=who;A.opened=true;A.lot.price=amt;A.lot.bids++;A.t=A.limit=9;A.call=0;A.next=rnd(.7,2.4)*(who==='you'?1:.9);A.log.unshift({n:who==='you'?'You':who.name,m:aud(amt),k:who==='you'?'you':'ai'})}
export function playerBid(A,amt){if(A.done)return{err:'The hammer has fallen.'};if(A.leader==='you')return{err:'You already hold the high bid.'};if(amt<nextBid(A))return{err:`Bid at least ${aud(nextBid(A))}.`};
  if(amt>bidLimit())return{err:`Your bidder limit is ${aud(bidLimit())}. It goes up when you level up.`};if(amt>maxBid())return{err:`With fees you can bid up to ${aud(maxBid())}.`};bid(A,'you',Math.round(amt));return{ok:1}}
export function tickSale(A,dt){if(A.done)return null;let ev=null;A.t-=dt;A.next-=dt;
  if(A.auto&&A.leader!=='you'&&A.leader&&A.next<.9){const n=nextBid(A);if(n<=A.auto&&n<=maxBid()){bid(A,'you',n);return'you'}}
  if(A.next<=0&&A.t>.25){const r=aiStep(A,nextBid(A),inc(A.price));if(r){bid(A,r.who,r.amt);if(r.say)A.log[0].say=r.say;return'bid'}A.next=rnd(.8,2)}
  const c=A.t<2?2:A.t<4.5?1:0;if(c>A.call){A.call=c;A.log.unshift({n:'Auctioneer',m:c===1?`Going once at ${aud(A.price)}...`:'Going twice...'});ev='call'}
  if(A.t<=0){A.done=!A.leader?'passed':A.mode==='sell'?(A.price>=A.reserve?'sold':'reserve'):A.leader==='you'?'won':'lost';ev='hammer'}return ev}
export function settle(A){const S=G.S,l=A.lot;S.lots=S.lots.filter(x=>x!==l);
  if(A.done==='won'){const c=l.car,fee=auctionFee(A.price);tx('purchase',-A.price,title(c));tx('fees',-fee,'Buyer fee: '+title(c));c.cost.purchase=A.price;if(c.hidden){delete c.hidden;c.fromImpound=true}c.cost.fee=fee;c.bought=S.day;if(c.lemon){if(!c.lemonKnown)c.surprise=true;c.lemonKnown=true}H.noteBuy(M(c).body);S.cars.push(c);S.stats.bought++;news(`Bought the ${title(c)} for ${aud(A.price)}.`,'up');return c}
  dropInspection(l);if(YARDS[l.yard]&&!l.nt){S.lots.push(makeLot(l.yard));starter()}return null}

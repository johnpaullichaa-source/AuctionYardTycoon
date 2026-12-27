// EXTRAS: goals, buyer requests, barn finds, the growing yard and the trophy garage (career only)
import {G,aud,up,id,news,pick,chance,rnd,ri,repLevel,roundTo,parking} from './core.js';
import {MODELS,COLOURS} from './vehicles.js';
import {BUNDLE} from './bundle.js';
import {tx,pnl} from './finance.js';
import {M} from './valuation.js';
import {title} from './repair.js';
import * as E from './easyfix.js';
import * as Au from './auction.js';

const career=()=>G.S.mode==='career';
const ex=()=>{const S=G.S;S.trophies??=[];S.reqs??=[];return S.ex??={done:{},ute:0,barn:0,req:0}};
const bonus=(amt,note)=>{tx('bonus',amt,note);return{t:note,amt}};

// ---- goals
const best=()=>G.S.stats.best?.p||0, sold=()=>G.S.stats.sold||0;
const GOALS=[
 ['first','Sell your first car',500,sold,1],
 ['p2k','Make $2,000 profit on one car',1000,best,2000,1],
 ['s5','Sell 5 cars',1000,sold,5],
 ['ute','Sell a ute',1000,()=>ex().ute,1],
 ['req','Fill a buyer request',1000,()=>ex().req,1],
 ['barn','Sell a barn find',1500,()=>ex().barn,1],
 ['tro','Put a car in your trophy garage',500,()=>G.S.trophies.length,1],
 ['l4','Reach level 4',1500,repLevel,4],
 ['net20','Make $20,000 total profit',2000,()=>pnl().net,20000,1],
 ['p5k','Make $5,000 profit on one car',2000,best,5000,1],
 ['s15','Sell 15 cars',3000,sold,15],
 ['l7','Reach level 7',5000,repLevel,7],
 ['tro3','Keep 3 cars in your trophy garage',3000,()=>G.S.trophies.length,3],
 ['net100','Make $100,000 total profit',10000,()=>pnl().net,1e5,1]];
export function checkGoals(){if(!career())return[];const x=ex(),out=[];
 for(const[k,t,cash,now,need]of GOALS)if(!x.done[k]&&now()>=need){x.done[k]=1;out.push(bonus(cash,'Goal done: '+t));news(`Goal done: ${t}. ${aud(cash)} bonus.`,'up')}
 return out}

// ---- buyer requests
const BODY={ute:['ute','dualcab'],hatch:['hatch','chatch'],sedan:['sedan','csedan'],coupe:['coupe','ccoupe','fastback']};
const MAKES=['Holden','Ford','Toyota','Mazda','Nissan'];
const PAINTS=[['red','#b3060d'],['blue','#0a45c4'],['black','#08090b'],['white','#e9ebec']];
const PAY=[1000,1500,2000,3000,4000,6000,8000,12000,18000,25000];
const WHO=['Jess','Oliver','Minh','Aisha','Craig','Donna','Pete','Sanjay','Lucy','Marco','Tahlia','Greg'];
function newReq(){const t=pick(['body','body','make','colour']),b=PAY[repLevel()-1],r={id:id(),who:pick(WHO.filter(n=>!G.S.reqs.some(q=>q.who===n))),until:G.S.day+40,bonus:b};
 if(t==='make'){r.make=pick(MAKES);r.want=`a ${r.make}`}
 else{r.body=pick(Object.keys(BODY));r.want=`a ${r.body}`;if(t==='colour'){const[n,h]=pick(PAINTS);r.colour=h;r.want=`a ${n} ${r.body}`;r.bonus=roundTo(b*1.6,100)}}
 return r}
export function requests(){if(!career())return[];ex();const S=G.S;S.reqs=S.reqs.filter(r=>r.until>S.day);while(S.reqs.length<2)S.reqs.push(newReq());return S.reqs}
const noPaint=c=>BUNDLE[c.m]&&!BUNDLE[c.m].paint;
const matches=(r,c)=>{const m=M(c);return(!r.make||m.make===r.make)&&(!r.body||BODY[r.body].includes(m.body))&&(!r.colour||!noPaint(c)&&c.color===r.colour)};
export const wanted=c=>requests().find(r=>matches(r,c));

// ---- hot car of the week: one kind of car sells for extra
const HOT=[['utes',['ute','dualcab']],['sedans',['sedan','csedan','lux']],['hatchbacks',['hatch','chatch']],['coupes',['coupe','ccoupe','gt','fastback']],['4WDs',['suv','boxsuv']]];
export const HOT_PCT=.15;
export function hot(){if(!career())return null;const d=G.S.day-1,[name,bodies]=HOT[Math.floor(d/7)%HOT.length];return{name,bodies,left:7-d%7}}
export const isHot=c=>!c.hidden&&!!hot()?.bodies.includes(M(c).body);
// ---- roadworthy and rego: private buyers pay more for a car they can drive home
const SAFETY=['brakes','tyres','lights','glass','susp','shocks','steering'];
export const rwcCost=c=>M(c).truck?1100:650;
export const rwcFails=c=>SAFETY.filter(k=>k in c.comps&&c.comps[k]<60);
export function roadworthy(c){if(c.rwc)return{err:'Already done.'};if(rwcFails(c).length)return{err:'It would fail. Fix it first.'};const cost=rwcCost(c);
  if(!tx('labour',-cost,'Roadworthy and rego: '+title(c)))return{err:`You need ${aud(cost)}.`};c.cost.labour+=cost;c.rwc=true;c.rego=12;return{ok:1}}
// ---- selling: call before() while the car is still yours, then onSale() once it is sold
export const before=c=>({fixed:!E.fixList(c).length,req:career()&&wanted(c)});
export function onSale(c,price,profit,pre){if(!career())return[];const x=ex(),out=[];
 if(isHot(c))out.push(bonus(roundTo(price*HOT_PCT,100),'Hot car of the week'));
 if(['ute','dualcab'].includes(M(c).body))x.ute++;
 if(c.barn){x.barn++;if(pre.fixed)out.push(bonus(roundTo(price*.25,100),'Barn find premium'))}
 if(pre.req&&pre.fixed){x.req++;out.push(bonus(pre.req.bonus,`${pre.req.who} paid extra for ${pre.req.want}`));G.S.reqs=G.S.reqs.filter(r=>r!==pre.req);requests()}
 return[...out,...checkGoals()]}

// ---- barn finds: a rare, very rough car at a low price
export function barnFind(){const S=G.S;if(!career())return;ex();
 if(S.lots.some(l=>l.barn)||sold()<1||!(chance(.18)||!S.barnSeen))return;
 const cap=Math.max(18e3,S.cash*1.5),pool=m=>m.rarity>=1&&m.value<=cap&&!m.truck&&Au.YARDS.general.f(m);
 for(let i=0;i<60;i++){const l=Au.makeLot('general',{model:Au.pickModel(m=>pool(m)&&(!!BUNDLE[m.id]||i>30)),mean:rnd(20,34)});
  if(E.stopAt(l.car).g<l.price*1.15)continue;
  l.barn=l.starter=l.car.barn=true;l.story='Found under a tarp in a shed. It has not moved in years.';S.lots.unshift(l);S.barnSeen=true;news(`Barn find: a ${title(l.car)} just turned up.`,'up');return}}

// ---- the yard grows with your level
const YARD=[[1,'Tin shed'],[3,'Workshop'],[5,'Warehouse'],[7,'Showroom'],[9,'Grand showroom']];
export const yardStage=(l=repLevel())=>YARD.reduce((a,y,i)=>l>=y[0]?i:a,0);
export const yardName=l=>YARD[yardStage(l)][1];
const car=(x,c,y=92)=>`<g transform="translate(${x},${y})"><path d="M0 0v-7l8-2 7-8h18l9 8 9 2v7z" fill="${c}"/><circle cx="11" cy="1" r="5" fill="#111" stroke="#bbb"/><circle cx="41" cy="1" r="5" fill="#111" stroke="#bbb"/></g>`;
const win=(x,y,w,h,f='#ffe9a8')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" opacity=".9"/>`;
const sign=(x,y,w,t)=>`<rect x="${x}" y="${y}" width="${w}" height="16" rx="2" fill="#ed1c24"/><text x="${x+w/2}" y="${y+12}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff" font-family="Barlow,sans-serif">${t}</text>`;
const ART=[
 ()=>`<path d="M96 92V52l64-16 64 8v48z" fill="#6d6257"/>${[108,124,140,156,172,188,204].map(x=>`<path d="M${x} 50v42" stroke="#544b42" stroke-width="2"/>`).join('')}<rect x="135" y="60" width="46" height="32" fill="#1d1a17"/><path d="M96 52l64-16 64 8" stroke="#a5662f" stroke-width="4" fill="none"/>${car(30,'#8a6a52')}`,
 ()=>`<path d="M80 92V44l80-18 80 18v48z" fill="#4d5966"/><rect x="100" y="56" width="52" height="36" fill="#14171b"/><rect x="168" y="56" width="52" height="36" fill="#14171b"/>${[64,72,80].map(y=>`<path d="M168 ${y}h52" stroke="#66707c"/>`).join('')}${sign(130,34,60,'WORKSHOP')}${car(16,'#c9440a')}${car(101,'#777')}`,
 ()=>`<rect x="56" y="34" width="208" height="58" fill="#7a4238"/><path d="M56 34l26-12 26 12 26-12 26 12 26-12 26 12 26-12 26 12z" fill="#8d9096"/>${[70,104,138,172,206,240].map(x=>win(x,44,16,10)).join('')}${[72,136,200].map(x=>`<rect x="${x}" y="62" width="48" height="30" fill="#15181c"/>`).join('')}${car(72,'#0a45c4')}${car(200,'#b3060d')}${car(4,'#e8b800')}`,
 ()=>`<rect x="40" y="30" width="240" height="62" fill="#20262d"/><rect x="36" y="24" width="248" height="8" fill="#dfe3e8"/>${win(48,44,224,44,'#9fd0ff')}${[93,137,183,228].map(x=>`<path d="M${x} 44v44" stroke="#20262d" stroke-width="3"/>`).join('')}${car(52,'#b3060d',86)}${car(141,'#f1f2f3',86)}${car(231,'#0b1a3a',86)}${sign(120,8,80,'SHOWROOM')}`,
 ()=>`<rect x="24" y="34" width="272" height="58" fill="#14181d"/><rect x="82" y="14" width="156" height="24" fill="#20262d"/><rect x="20" y="30" width="280" height="6" fill="#e8b800"/>${win(32,44,256,44,'#bfe3ff')}${win(92,20,136,12,'#ffe9a8')}${[96,160,224].map(x=>`<path d="M${x} 44v44" stroke="#14181d" stroke-width="3"/>`).join('')}${car(38,'#b3060d',86)}${car(102,'#e8b800',86)}${car(166,'#f1f2f3',86)}${car(230,'#0a45c4',86)}${sign(112,0,96,'AUCTION YARD')}`];
export const yardBanner=()=>{const s=yardStage(),next=YARD[s+1];return`<div class="panel yard"><svg viewBox="0 0 320 104" role="img" aria-label="Your yard: ${YARD[s][1]}"><rect y="92" width="320" height="12" fill="#2b2f35"/>${ART[s]()}</svg><div class="row sp"><b>Your yard: ${YARD[s][1]}</b><small class="mut">${next?`${next[1]} at level ${next[0]}`:'Top of the game'}</small></div></div>`};

// ---- panels for the auction and car screens
export function boards(){if(!career())return'';const x=ex(),open=GOALS.filter(g=>!x.done[g[0]]).slice(0,3),R=requests();
 const goal=([,t,cash,now,need,money])=>{const n=Math.max(0,Math.min(need,Math.round(now())));return`<div class="row sp goal"><span>${t}<small>${money?aud(n)+' of '+aud(need):n+' of '+need}</small></span><b class="pos">+${aud(cash)}</b></div>`};
 return`<div class="boards">${open.length?`<details class="panel" data-board="goals"><summary>Goals: ${open[0][1]}</summary>${open.map(goal).join('')}</details>`:''}<details class="panel" data-board="buyers"><summary>Buyers want: ${R.map(r=>r.want).join(', ')}</summary>${R.map(r=>`<div class="row sp goal"><span>${r.who} wants ${r.want}<small>Fix it fully, then sell it. ${r.until-G.S.day} days left.</small></span><b class="pos">+${aud(r.bonus)}</b></div>`).join('')}</details></div>`}
export const carNotes=c=>{if(!career())return'';const r=wanted(c);return(c.barn?'<p class="warn">Barn find: sell it fully fixed for a 25% premium.</p>':'')+(r?`<p class="pos">${r.who} wants ${r.want}: ${aud(r.bonus)} extra when you sell it fully fixed.</p>`:'')};

// ---- trophy garage
export const TROPHY_SPOTS=6;
export function keep(c){const S=G.S;ex();if(!career()||S.trophies.length>=TROPHY_SPOTS||E.fixList(c).length||S.jobs.some(j=>j.vid===c.id))return false;S.cars=S.cars.filter(x=>x!==c);c.listed=null;delete c.ad;S.trophies.push(c);return true}
export function takeBack(cid){const S=G.S;ex();const c=S.trophies.find(c=>c.id===cid);if(!c||S.cars.length>=parking())return null;S.trophies=S.trophies.filter(x=>x!==c);S.cars.push(c);return c}
export const trophyList=pic=>{if(!career())return'';ex();const T=G.S.trophies;return`<div class="head mt"><h2>Trophy garage</h2><p>${T.length?`${T.length} of ${TROPHY_SPOTS} on display. They don't use a yard spot.`:'Keep your favourite cars here. Fix one up, then choose “Keep it” on its page.'}</p></div>${T.length?`<div class="grid">${T.map(c=>`<div class="card ez">${pic(c)}<div class="body"><h3>${title(c)}</h3><button class="btn" data-a="untrophy" data-v="${c.id}">Take it back to sell</button></div></div>`).join('')}</div>`:''}`};

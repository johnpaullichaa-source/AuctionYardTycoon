// GAME FLOW: new games, modes, day cycle, staff, save and load
import {G,rnd,ri,pick,chance,id,up,news,emit,aud,bays,staffMax,REP,repLevel} from './core.js';
import {initMarket,tickMarket,randomEvent,newContract} from './market.js';
import {fillYards,rotate,makeLot} from './auction.js';
import {tx,pnl} from './finance.js';
import {workDay} from './repair.js';
import {trueValue,compsOf,M,avg} from './valuation.js';
import {privateOffers} from './selling.js';
import {fixList,total,valueAfter,reveal} from './easyfix.js';
import {UPGRADES,GROUPS,COMPS} from './parts.js';
const KEY='auction-yard-tycoon-v1';
export const MODES={
career:{name:'Career',cash:1e4,txt:'Start with $10,000 and build an automotive empire. No time limit.'},
quick:{name:'Quick auction',cash:8e4,txt:'Eight lots, $80,000. Win cars for less than they are really worth.',lots:8},
resto:{name:'Restoration challenge',cash:45e3,txt:'Buy one wreck, restore it to 85% or better and sell it within 60 days.',cars:1,days:60},
profit:{name:'Profit challenge',cash:6e4,txt:'Three cars, 45 days. Make the biggest profit you can.',cars:3,days:45}};
export function newGame(mode='career'){const o=G.S?.set;
  G.S={v:1,mode,seed:ri(1,1e9),nextId:1,day:1,start:MODES[mode].cash,cash:MODES[mode].cash,loan:0,rep:mode==='profit'?80:0,cogs:0,cars:[],parts:[],orders:[],jobs:[],staff:[],hire:[],up:{},totals:{},ledger:[],lots:[],bought:{},contracts:[],sold:[],log:[],fx:{},stats:{sold:0,bought:0},worth:[],market:initMarket(),set:o||{sound:true,quality:'high'},over:null};
  if(mode==='quick'){for(let i=0;i<8;i++){const l=makeLot(pick(['general','import','general']));l.nt=1;G.S.lots.push(l)}}
  else if(mode==='resto'){for(let i=0;i<6;i++){const l=makeLot('salvage',{mean:rnd(24,44)});l.nt=1;G.S.lots.push(l)}}
  else fillYards();
  hirePool();news(mode==='career'?'Welcome to the yard. Buy something cheap, fix it well and sell it for more.':MODES[mode].txt);return G.S}
const N='Barry,Suze,Tran,Mick,Olga,Dean,Fatima,Leroy,Kirra,Jono,Anika,Sal'.split(',');
export function hirePool(){G.S.hire=[0,1,2].map(()=>{const skill=+rnd(.85,1.6).toFixed(2);return{id:id(),name:pick(N)+' '+pick('BCDFGHKLMPRSTW'.split(''))+'.',spec:pick(GROUPS),skill,wage:Math.round((120+skill*110)/10)*10}})}
export function hire(h){if(G.S.staff.length>=staffMax())return{err:'No room for more staff. Expand the workshop or staff facilities.'};G.S.staff.push(h);G.S.hire=G.S.hire.filter(x=>x!==h);return{ok:1}}
export function fire(s){if(G.S.jobs.some(j=>j.who===s.id))return{err:'Let them finish their jobs first.'};G.S.staff=G.S.staff.filter(x=>x!==s);return{ok:1}}
export const rent=()=>55+up('workshop')*45+up('storage')*15;
export function buyUpgrade(u){const l=up(u.id);if(u.rep&&repLevel()<u.rep)return{err:`Unlocks at level ${u.rep}.`};if(l>=u.max)return{err:'Fully upgraded.'};if(!tx('upgrade',-u.cost[l],`${u.name} level ${l+1}`))return{err:`You need ${aud(u.cost[l])}.`};G.S.up[u.id]=l+1;return{ok:1}}
export const loanMax=()=>Math.max(0,1e4+G.S.rep*250);
export function borrow(n){if(n>0){n=Math.min(n,loanMax()-G.S.loan);if(n<=0)return{err:'You are at your loan limit.'};G.S.loan+=n;tx('loan',n,'Bank loan')}else{n=Math.min(-n,G.S.loan,Math.max(0,G.S.cash));if(n<=0)return{err:'Nothing to repay.'};G.S.loan-=n;tx('loan',-n,'Loan repayment')}return{ok:1}}
export function nextDay(){const S=G.S;S.day++;
  const arrived=S.orders.filter(p=>p.due<=S.day);if(arrived.length){S.parts.push(...arrived);S.orders=S.orders.filter(p=>p.due>S.day);news(`${arrived.length} part${arrived.length>1?'s':''} arrived.`,'up')}
  workDay();
  tx('rent',-rent(),'Workshop rent and power',true);if(up('mechanic')&&!S.mechOff)tx('wages',-80,'Mechanic wages',true);const w=S.staff.reduce((a,s)=>a+s.wage,0);if(w)tx('wages',-w,'Staff wages',true);if(S.loan)tx('interest',-Math.ceil(S.loan*.0006),'Loan interest',true);
  for(const c of S.cars)if(c.rego&&S.day%30===0)c.rego--;
  tickMarket();if(S.mode==='career'||S.mode==='profit')randomEvent();

  if(S.mode==='career'||S.mode==='profit')rotate();
  S.contracts=S.contracts.filter(k=>k.until>=S.day);if(S.mode==='career'&&S.rep>=REP[2]&&S.contracts.length<3&&chance(.3)){newContract();news('A new customer contract is available.','up')}
  if(S.day%7===0)hirePool();
  S.worth.push(Math.round(S.cash-S.loan+S.cars.reduce((a,c)=>a+trueValue(c)*.92,0)));if(S.worth.length>120)S.worth.shift();
  checkEnd();save()}
export function checkEnd(){const S=G.S;if(S.over)return;const m=MODES[S.mode];
  if(S.mode==='quick'){if(!S.lots.length)finishMode()}
  else if(S.mode==='resto'){if(S.sold.length||S.day>m.days||(!S.lots.length&&!S.cars.length))finishMode()}
  else if(S.mode==='profit'){if(S.day>m.days||S.stats.bought>=3&&!S.cars.length)finishMode()}
  else if(S.cash<500&&!S.cars.length&&!S.trophies?.length&&!S.parts.length&&!S.orders.length&&S.loan>=loanMax()-100)S.over={title:'The bank has called',txt:'No cash, no stock and no credit left. Every tycoon has a story like this.',score:pnl().net,medal:''}}
export function finishMode(){const S=G.S;let score,txt,tiers;
  if(S.mode==='quick'){score=Math.round(S.cars.reduce((a,c)=>{reveal(c);const l=fixList(c);return a+Math.max(trueValue(c),valueAfter(c,l)-total(l))-Object.values(c.cost).reduce((x,y)=>x+y,0)},0)+(S.totals.lost||0));txt=`You won ${S.cars.length} of 8 cars. Score is what they are worth fixed up, less the repairs and what you paid.`;tiers=[1e3,5e3,1e4]}
  else if(S.mode==='quick'){score=Math.round(S.cars.reduce((a,c)=>a+trueValue(c)-Object.values(c.cost).reduce((x,y)=>x+y,0),0)+(S.totals.lost||0));txt=`You won ${S.cars.length} of 8 lots. Score is the true value of your cars, hidden faults included, less what you paid.`;tiers=[1e3,5e3,1e4]}
  else if(S.mode==='resto'){const c=S.sold[0],q=S.fx.q||0;score=c&&q>=85?c.profit:0;txt=c?(q>=85?`Restored to ${Math.round(q)}% and sold for ${aud(c.price)}.`:`You sold it at ${Math.round(q)}% condition. The target was 85%.`):'You did not sell a restored car in time.';tiers=[1,4e3,9e3]}
  else{score=pnl().net;txt=`${S.stats.sold} cars sold in ${Math.min(S.day,45)} days. Unsold stock does not count.`;tiers=[1,8e3,2e4]}
  const medal=score>=tiers[2]?'Gold':score>=tiers[1]?'Silver':score>=tiers[0]?'Bronze':'';let best=score;try{const k=KEY+'-best-'+S.mode;best=Math.max(score,+(localStorage.getItem(k)??-1e12));localStorage.setItem(k,best)}catch{}
  S.over={title:medal?medal+' medal':'No medal this time',txt,score,best,medal}}
export const bestOf=m=>{try{const v=localStorage.getItem(KEY+'-best-'+m);return v===null?null:+v}catch{return null}};
// ---- save system
const pack=()=>JSON.stringify(G.S,(k,v)=>k==='_as'||k==='live'?undefined:v);
export function save(){if(!G.S)return false;try{localStorage.setItem(KEY,pack());return true}catch{return false}}
export function hasSave(){try{const s=JSON.parse(localStorage.getItem(KEY));return s?{day:s.day,cash:s.cash,mode:s.mode}:null}catch{return null}}
const valid=s=>s&&s.v===1&&Array.isArray(s.cars)&&s.market&&typeof s.cash==='number';
function wake(s){G.S=s;s.lots.forEach(l=>{if(l.ends<Date.now()+6e4)l.ends=Date.now()+rnd(2,9)*6e4});return true}
export function load(raw){try{const s=raw||JSON.parse(localStorage.getItem(KEY));return valid(s)?wake(s):false}catch{return false}}
export const wipe=()=>{try{localStorage.removeItem(KEY)}catch{}};
export const exportCode=()=>btoa(unescape(encodeURIComponent(pack())));
export function importCode(t){try{const j=decodeURIComponent(escape(atob(t.trim())));if(/[<>]/.test(j))return false;const s=JSON.parse(j);return valid(s)?wake(s):false}catch{return false}}

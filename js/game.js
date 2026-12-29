import {parking} from './core.js';
import * as P from './pro.js';
import * as Ah from './house.js';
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
bargain:{name:'Bargain hunt',cash:2e4,txt:'Start with $20,000, take on the regulars and sell five cars. Score is your total profit.',cars:5},
rescue:{name:'Barn find rescue',cash:45e3,txt:'Buy one shed find, fix every last thing and sell it. Score is the profit on that car.',cars:1},
race:{name:'$10k to $50k',cash:1e4,txt:'Turn $10,000 into $50,000 in as few cars as you can.',target:5e4}};
// shed finds for the rescue challenge
function wrecks(){while(G.S.lots.length<6){const l=makeLot('salvage',{mean:rnd(24,44)});l.barn=true;l.story='Found under a tarp in a shed. It has not moved in years.';G.S.lots.push(l)}}
export function newGame(mode='career'){const o=G.S?.set;
  G.S={v:1,mode,seed:ri(1,1e9),nextId:1,day:1,start:MODES[mode].cash,cash:MODES[mode].cash,loan:0,rep:0,cogs:0,cars:[],parts:[],orders:[],jobs:[],staff:[],hire:[],up:{},totals:{},ledger:[],lots:[],bought:{},contracts:[],sold:[],log:[],fx:{},stats:{sold:0,bought:0},worth:[],market:initMarket(),set:o||{sound:true,quality:'high'},over:null};
  if(mode==='rescue')wrecks();else fillYards();
  hirePool();news(mode==='career'?'Welcome to the yard. Buy something cheap, fix it well and sell it for more.':MODES[mode].txt);return G.S}
const N='Barry,Suze,Tran,Mick,Olga,Dean,Fatima,Leroy,Kirra,Jono,Anika,Sal'.split(',');
export function hirePool(){G.S.hire=[0,1,2].map(()=>{const skill=+rnd(.85,1.6).toFixed(2);return{id:id(),name:pick(N)+' '+pick('BCDFGHKLMPRSTW'.split(''))+'.',spec:pick(GROUPS),skill,wage:Math.round((120+skill*110)/10)*10}})}
export function hire(h){if(G.S.staff.length>=staffMax())return{err:'No room for more staff. Expand the workshop or staff facilities.'};G.S.staff.push(h);G.S.hire=G.S.hire.filter(x=>x!==h);return{ok:1}}
export function fire(s){if(G.S.jobs.some(j=>j.who===s.id))return{err:'Let them finish their jobs first.'};G.S.staff=G.S.staff.filter(x=>x!==s);return{ok:1}}
export const rent=()=>55+up('workshop')*45+up('storage')*15;
export function buyUpgrade(u){const l=up(u.id);if(u.rep&&repLevel()<u.rep)return{err:`Unlocks at level ${u.rep}.`};if(l>=u.max)return{err:'Fully upgraded.'};if(!tx('upgrade',-u.cost[l],`${u.name} level ${l+1}`))return{err:`You need ${aud(u.cost[l])}.`};G.S.up[u.id]=l+1;return{ok:1}}
export const loanMax=()=>P.bankOpen()?P.bankLimit():Math.max(0,1e4+G.S.rep*250);
export function borrow(n){if(n>0){n=Math.min(n,loanMax()-G.S.loan);if(n<=0)return{err:'You are at your loan limit.'};G.S.loan+=n;tx('loan',n,'Bank loan')}else{n=Math.min(-n,G.S.loan,Math.max(0,G.S.cash));if(n<=0)return{err:'Nothing to repay.'};G.S.loan-=n;tx('loan',-n,'Loan repayment')}return{ok:1}}
export function nextDay(){const S=G.S;S.day++;
  const arrived=S.orders.filter(p=>p.due<=S.day);if(arrived.length){S.parts.push(...arrived);S.orders=S.orders.filter(p=>p.due>S.day);news(`${arrived.length} part${arrived.length>1?'s':''} arrived.`,'up')}
  workDay();
  P.newDay(parking());Ah.newDay();
  tx('rent',-rent(),'Workshop rent and power',true);if(up('mechanic')&&!S.mechOff)tx('wages',-80,'Mechanic wages',true);const w=S.staff.reduce((a,s)=>a+s.wage,0);if(w)tx('wages',-w,'Staff wages',true);if(S.loan)tx('interest',-P.interest(),'Loan interest',true);
  for(const c of S.cars)if(c.rego&&S.day%30===0)c.rego--;
  tickMarket();if(S.mode==='career')randomEvent();

  if(S.mode==='rescue'){S.lots=S.lots.filter(()=>chance(.35));wrecks()}else rotate();
  S.contracts=S.contracts.filter(k=>k.until>=S.day);if(S.mode==='career'&&S.rep>=REP[2]&&S.contracts.length<3&&chance(.3)){newContract();news('A new customer contract is available.','up')}
  if(S.day%7===0)hirePool();
  S.worth.push(Math.round(S.cash-S.loan+S.cars.reduce((a,c)=>a+trueValue(c)*.92,0)));if(S.worth.length>120)S.worth.shift();
  checkEnd();save()}
export function checkEnd(){const S=G.S;if(S.over||S.ah||S.room?.length||S.ship?.length)return;const m=MODES[S.mode],broke=S.cash<1500&&!S.cars.length&&!S.trophies?.length;
  if(S.mode==='bargain'){if(S.stats.sold>=m.cars||broke)finishMode()}
  else if(S.mode==='rescue'){if(S.stats.sold||broke)finishMode()}
  else if(S.mode==='race'){if(S.cash-S.loan>=m.target||broke)finishMode()}
  else if(S.cash<500&&!S.cars.length&&!S.trophies?.length&&!S.parts.length&&!S.orders.length&&S.loan>=loanMax()-100)S.over={title:'The bank has called',txt:'No cash, no stock and no credit left. Every tycoon has a story like this.',score:pnl().net,medal:''}}
export function finishMode(){const S=G.S,m=MODES[S.mode],n=S.stats.sold;let score,txt,medal='',low=false,done=true;
  const grade=(v,a,b,c)=>v>=c?'Gold':v>=b?'Silver':v>=a?'Bronze':'';
  if(S.mode==='bargain'){score=pnl().net;done=n>=m.cars;txt=done?'Five cars sold.':S.cash>=1500||S.cars.length?`You finished early after ${n} sale${n===1?'':'s'}.`:`You ran out of money after ${n} sale${n===1?'':'s'}.`;medal=done?grade(score,5e3,15e3,3e4):''}
  else if(S.mode==='rescue'){const c=S.sold[0];done=!!(c&&S.fx.perfect);score=done?c.profit:0;txt=done?`Brought back to life and sold for ${aud(c.price)}.`:c?'You sold it with work still to do. It had to be fixed completely.':S.cash>=1500||S.cars.length?'You finished before selling the car.':'You ran out of money.';medal=done?grade(score,1,4e3,9e3):''}
  else{low=true;done=S.cash-S.loan>=m.target;score=n;txt=done?`You reached ${aud(m.target)}.`:S.cash>=1500||S.cars.length?`You finished before reaching ${aud(m.target)}.`:`You ran out of money before reaching ${aud(m.target)}.`;medal=done?(n<=15?'Gold':n<=25?'Silver':'Bronze'):''}
  let best=null;try{const k=KEY+'-best-'+S.mode,old=localStorage.getItem(k);best=old===null?null:+old;if(done){best=best===null?score:(low?Math.min:Math.max)(score,best);localStorage.setItem(k,best)}}catch{}
  S.over={title:medal?medal+' medal':'No medal this time',txt,score,best,medal,low}}
export const bestOf=m=>{try{const v=localStorage.getItem(KEY+'-best-'+m);return v===null?null:+v}catch{return null}};
export const scoreText=(mode,v)=>mode==='race'?`${v} car${v===1?'':'s'}`:aud(v);
// ---- save system
const pack=()=>JSON.stringify(G.S,(k,v)=>k==='_as'||k==='live'?undefined:v);
const slot=mode=>mode==='career'?KEY:KEY+'-challenge';
export function save(){if(!G.S)return false;try{localStorage.setItem(slot(G.S.mode),pack());return true}catch{return false}}
export function hasSave(ch){try{const s=JSON.parse(localStorage.getItem(ch?KEY+'-challenge':KEY));return s&&MODES[s.mode]&&!s.over?{day:s.day,cash:s.cash,mode:s.mode}:null}catch{return null}}
const valid=s=>s&&s.v===1&&MODES[s.mode]&&Array.isArray(s.cars)&&s.market&&typeof s.cash==='number';
function wake(s){G.S=s;s.lots=s.lots.filter(l=>l.yard!=='impound'&&!(l.legend&&l.car.m==='torana'));s.lots.forEach(l=>{if(l.ends<Date.now()+6e4)l.ends=Date.now()+rnd(2,9)*6e4});return true}
export function load(raw,ch){try{const s=raw||JSON.parse(localStorage.getItem(ch?KEY+'-challenge':KEY));return valid(s)?wake(s):false}catch{return false}}
export const wipe=()=>{try{localStorage.removeItem(slot(G.S?.mode||'career'))}catch{}};
export const exportCode=()=>btoa(unescape(encodeURIComponent(pack())));
export function importCode(t){try{const j=decodeURIComponent(escape(atob(t.trim())));if(/[<>]/.test(j))return false;const s=JSON.parse(j);return valid(s)?wake(s):false}catch{return false}}

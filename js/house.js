// AUCTION HOUSE: bought with $50M after level 10. Your own sale floor, VIP orders and crew.
import {G,rnd,pick,chance,id,aud,roundTo,news} from './core.js';
import {MODELS,MODEL} from './vehicles.js';
import {BUNDLE} from './bundle.js';
import {tx} from './finance.js';
import {trueValue,M} from './valuation.js';
import {showOpen} from './pro.js';
export const PRICE=5e7,BONUS=1e6;
export const SIZES=[[5,0],[10,1e7],[20,2.5e7]];
export const CREW={mech:['Head mechanic',15e3,'Repairs cost 15% less.'],spot:['Spotter',1e4,'Warns you about fakes and stolen cars before you bid.']};
export const owned=()=>G.S.mode==='career'&&!!G.S.ah;
export const cars=()=>G.S.house??=[];
export const full=()=>cars().length>=G.S.ah.spots;
export const nextSize=()=>SIZES.find(s=>s[0]>G.S.ah.spots);
export function buy(){const S=G.S;if(S.ah)return{err:'You already own it.'};if(!showOpen())return{err:'Opens at level 10.'};
  if(!tx('upgrade',-PRICE,'Auction house'))return{err:`You need ${aud(PRICE)}.`};
  tx('bonus',BONUS,'Auction house opening bonus');S.ah={spots:SIZES[0][0],crew:{},vip:[]};S.house=[];addOrder();addOrder();news('Your auction house is open.','up');return{ok:1}}
export function expand(){const n=nextSize();if(!n)return{err:'Fully upgraded.'};if(!tx('upgrade',-n[1],`Auction house: ${n[0]} spots`))return{err:`You need ${aud(n[1])}.`};G.S.ah.spots=n[0];return{ok:1}}
// crew are paid each time you hold a sale
export const crewFee=()=>Object.keys(CREW).reduce((a,k)=>a+(G.S.ah?.crew[k]?CREW[k][1]:0),0);
export function payCrew(){const n=crewFee();if(n)tx('wages',-n,'Auction house crew',true)}
// ---- VIP orders: a rich buyer wants a certain make, or one exact car, and pays well over value
const WHO=['Sheikh Rashid','Ms Haddad','Dr Mansour','Mr Khoury','Mrs Al-Farsi','A Monaco collector','A film studio','A royal family buyer'];
const wanted=()=>MODELS.filter(m=>BUNDLE[m.id]&&m.value>=1e5&&!m.tags.includes('legend'));
export function addOrder(){const S=G.S,V=S.ah.vip;if(V.length>=3)return;const pool=wanted();if(!pool.length)return;
  const m=pick(pool),exact=chance(.4)||pool.filter(x=>x.make===m.make).length<2,o={id:id(),who:pick(WHO.filter(w=>!V.some(v=>v.who===w))),until:S.day+(exact?30:20),mult:+(exact?rnd(1.9,2.2):rnd(1.6,1.8)).toFixed(2)};
  if(exact)o.m=m.id;else o.make=m.make;V.push(o)}
export const wants=o=>o.m?`a ${MODEL[o.m].make} ${MODEL[o.m].model}`:`any ${o.make}`;
export const fits=(o,c)=>o.m?c.m===o.m:M(c).make===o.make;
export const offer=(o,c)=>roundTo(trueValue(c)*o.mult,100);
export function newDay(){const S=G.S;if(!S.ah)return;S.ah.vip=S.ah.vip.filter(o=>o.until>=S.day);if(chance(.4))addOrder()}
// bidders in your own rooms push harder than anywhere else
export function heat(bidders,worth){for(const b of bidders){b.max=worth*rnd(1,1.45);b.heat=1}}

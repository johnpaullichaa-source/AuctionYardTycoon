// SELLING: four channels plus contracts, private offers and reputation
import {G,rnd,pick,chance,clamp,id,news,aud,repLevel,emit} from './core.js';
import {M,trueValue,avg,compsOf} from './valuation.js';
import {tx,invested,carReport} from './finance.js';
import {title} from './repair.js';
import {owing} from './hard.js';
export const CHANNELS={
house:{name:'Your auction house',fee:v=>0},
public:{name:'Public auction',fee:v=>Math.min(250,80+v*.02)+v*.06,time:'Sells live tonight',ret:'75% to 105% of value',rep:1},
private:{name:'Private buyer',fee:v=>120,time:'1 to 12 days',ret:'85% to 105% of value',rep:1},
dealer:{name:'Dealer trade-in',fee:v=>0,time:'Instant',ret:'70% to 78% of value',rep:1},
enth:{name:'Enthusiast auction',fee:v=>400+v*.08,time:'Sells live tonight',ret:'90% to 130% of value',rep:2}};
export const enthOK=c=>{const m=M(c);return m.tags.some(t=>['jdm','muscle','collector','exotic','euro'].includes(t))&&avg(c,k=>c.comps[k])>=78};
export const dealerOffer=c=>Math.round(trueValue(c)*(.70+(c.seed%80)/1000)/50)*50;
export function sell(c,price,fee,how){const S=G.S;fee=Math.round(fee+owing(c));c.cost.sell=fee;tx('sale',price,`${how}: ${title(c)}`);if(fee)tx('sellfee',-fee,'Selling fee: '+title(c),true);
  const r=carReport(c,price),q=avg(c,k=>c.comps[k]);S.cogs+=r.inv;S.cars=S.cars.filter(x=>x!==c);S.jobs=S.jobs.filter(j=>j.vid!==c.id);
  const before=repLevel(),gain=Math.round(3+(q>80?8:q>65?4:0)+(c.work>=3?6:0)+M(c).rarity*2+(r.profit>0?Math.min(14,r.profit/1500):-3));S.rep=Math.max(0,S.rep+gain);
  S.stats.sold++;if(r.profit>(S.stats.best?.p??-1e9))S.stats.best={p:r.profit,t:title(c)};if(r.profit<(S.stats.worst?.p??1e9))S.stats.worst={p:r.profit,t:title(c)};
  S.sold.unshift({t:title(c),day:S.day,how,...r,m:c.m});S.sold.length=Math.min(S.sold.length,40);
  news(`Sold the ${title(c)} for ${aud(price)}. ${r.profit>=0?'Profit':'Loss'} ${aud(Math.abs(r.profit))}.`,r.profit>=0?'up':'down');
  const lv=repLevel();if(lv>before)news(`Reputation level ${lv} reached.`,'up');
  return{...r,gain,lv:lv>before?lv:0,title:title(c),how,car:c}}
export function listPrivate(c,ask){if(!tx('advert',-120,'Online listing: '+title(c)))return{err:'You need $120 to advertise.'};c.listed={ask:Math.round(ask),since:G.S.day,offers:[]};return{ok:1}}
const NM='Jess,Oliver,Minh,Aisha,Craig,Donna,Pete,Sanjay,Lucy,Marco,Tahlia,Greg'.split(',');
export function privateOffers(){for(const c of G.S.cars){const L=c.listed;if(!L)continue;const v=trueValue(c),r=L.ask/v;L.offers=L.offers.filter(o=>o.until>G.S.day);
  if(chance(clamp(1.35-r*.85,.04,.9))){const max=v*rnd(.84,1.07),amt=Math.min(L.ask,Math.round(max*rnd(.86,.98)/50)*50);L.offers.push({id:id(),n:pick(NM),amt,max,until:G.S.day+3});news(`${L.offers.at(-1).n} offered ${aud(amt)} for the ${title(c)}.`,'up')}}}
export function walkIn(){const c=pick(G.S.cars.filter(c=>!c.listed));if(!c)return;const v=trueValue(c);c.listed={ask:Math.round(v*1.05/50)*50,since:G.S.day,offers:[{id:id(),n:pick(NM),amt:Math.round(v*rnd(.9,1.08)/50)*50,max:v*1.1,until:G.S.day+3}],walk:1};news(`A walk-in buyer made an offer on the ${title(c)}.`,'up')}
export function counter(c,o,amt){if(amt<=o.max){o.amt=Math.round(amt);return'yes'}if(chance(.45)){c.listed.offers=c.listed.offers.filter(x=>x!==o);return'walk'}o.amt=Math.max(o.amt,Math.round(Math.min(o.max,o.amt*1.03)/50)*50);return'up'}
export const contractFit=(k,c)=>M(c).tags.includes(k.tag)&&avg(c,x=>c.comps[x])>=k.min&&Math.min(...compsOf(M(c)).map(x=>c.comps[x]))>=50;
export const contractPay=(k,c)=>Math.round(Math.min(trueValue(c),k.maxVal)*(1+k.prem)/50)*50;

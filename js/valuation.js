// VALUATION: one formula used for listings, AI bidders, risk ratings and sales
import {G,clamp,up} from './core.js';
import {MODEL} from './vehicles.js';
import {COMPS,COMP_IDS,CUSTOM,EXTERNAL} from './parts.js';
import {demand} from './market.js';
import {lemonFactor} from './hard.js';
export const M=c=>MODEL[c.m];
const NOT_EV=['head','pistons','crank','timing','turbo','fuel','radiator','clutch','exhaust','starter'];
export const compsOf=m=>COMP_IDS.filter(c=>(c!=='turbo'||m.turbo)&&!(m.ev&&NOT_EV.includes(c)));
const loss=x=>1-Math.pow(clamp(x/86),1.25);
export const seen=c=>k=>c.known[k]?c.comps[k]:c.app[k];           // what the player can actually see
export const avg=(c,get=seen(c),list=compsOf(M(c)))=>list.reduce((a,k)=>a+get(k),0)/list.length;
export function factors(c,get){const m=M(c),span=Math.max(1,m.y1-m.y0);
  const year=1+((c.year-m.y0)/span-.5)*(m.cls===9?.04:.2);
  const kmf=clamp(1.22-.24*Math.pow(c.km/m.km,.9),.55,1.24);
  let mech=1,body=1; for(const k of compsOf(m)){const f=1-COMPS[k].d*loss(get(k)); EXTERNAL.includes(k)?body*=f:mech*=f}
  const hist=.95+.1*c.hist, a=avg(c,get), low=Math.min(...compsOf(m).map(get));
  const resto=(low>=82&&a>=90?1.05+(m.rarity>=3?.05:0)+(m.rarity>=3&&up('resto')?.08:0):1);
  const orig=m.cls===9||m.cls===8?(c.matching?1.05:.86)*(c.paintOrig?1.05:1):1;
  return{base:m.value,year,km:kmf,mech,body,hist,resto,demand:demand(m),rarity:1+m.rarity*.008,orig,mods:modValue(c)};}
export function modCost(m,k,i){return Math.round(CUSTOM[k][i][2]*1100*Math.sqrt(m.pm)/50)*50}
export function modValue(c){const m=M(c);let v=0;for(const k in c.mods){const i=CUSTOM[k].findIndex(o=>o[0]===c.mods[k]);if(i>0)v+=modCost(m,k,i)}
  const love=m.cls===9?-.35:[3,4,6].includes(m.cls)||m.id==='xr6t'?1.12:m.tags.includes('ute')?.95:m.cls===8?.2:.5; return v*love;}
export function valueWith(c,get){const f=factors(c,get);
  return Math.max(f.base*.09,f.base*f.year*f.km*f.mech*f.body*f.hist*f.resto*f.demand*f.rarity*f.orig*lemonFactor(c)+f.mods);}
export const trueValue=c=>valueWith(c,k=>c.comps[k]);
export const knownValue=c=>valueWith(c,seen(c));
export const restored=(c,min=90)=>valueWith(c,k=>Math.max(min,seen(c)(k)));

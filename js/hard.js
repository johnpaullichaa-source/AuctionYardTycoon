// HARDER FROM LEVEL 4: lemons, cheap repairs that come back, and rivals who have noticed you
import {G,rnd,pick,chance,clamp,repLevel,up,aud} from './core.js';
export const FROM=4;
export const hard=()=>G.S.mode==='career'&&repLevel()>=FROM;
// ---- lemons
export const LEMONS={
clocked:{name:'Odometer wound back',k:.75,txt:'It has done far more than it shows. Worth about a quarter less.'},
writeoff:{name:'Repaired write-off',k:.7,txt:'It was written off and patched up. Worth about 30% less.'},
finance:{name:'Money owing',k:1,txt:'The owner never paid it off. You pay what is owing when you sell it.'}};
export function maybeLemon(c,value){if(!hard()||!chance(.2))return;const type=pick(['clocked','writeoff','finance']);
  c.lemon={type,owe:type==='finance'?Math.round(value*rnd(.12,.22)/50)*50:0}}
export const lemonFactor=c=>(c.lemon&&c.lemonKnown?LEMONS[c.lemon.type].k:1)*(c.fake&&c.fakeKnown?.4:1)*(c.legend?(c.m==='torana'?12:2):1);
export const owing=c=>c.lemon&&c.lemonKnown?c.lemon.owe:0;
export const lemonLine=c=>{const L=LEMONS[c.lemon.type];return c.lemon.type==='finance'?`${L.name}: ${aud(c.lemon.owe)}. ${L.txt}`:`${L.name}. ${L.txt}`};
export const checkPrice=value=>Math.round(clamp(value*.006,60,900)/10)*10;
// ---- cheap repairs
export const CHEAP=.65;
export const cheapPrice=n=>Math.round(n*CHEAP/10)*10;
export const failChance=n=>n?Math.min(.5,.22+.04*(n-1))*(up('mechanic')?.5:1):0;
// rolled as you sell: true means the buyer brings it back
export function comesBack(c){if(!c.cheap?.length||!chance(failChance(c.cheap.length)))return null;
  const ks=c.cheap;c.cheap=[];for(const k of ks)if(k in c.comps)c.comps[k]=c.app[k]=Math.round(rnd(40,58));c.listed=null;return ks}
export const returnCost=price=>Math.round((150+price*.03)/10)*10;
// ---- rivals
export const noteBuy=body=>{const t=G.S.taste??={};t[body]=(t[body]||0)+1};
export function favourite(){const e=Object.entries(G.S.taste||{}).sort((a,b)=>b[1]-a[1])[0];return e&&e[1]>=3?e[0]:null}
export const BODYNAME={sedan:'sedans',hatch:'hatchbacks',coupe:'coupes',ute:'utes',dualcab:'dual cabs',wagon:'wagons',suv:'4WDs',boxsuv:'4WDs',super:'supercars',gt:'sports cars',truck:'trucks',van:'vans',convertible:'convertibles'};

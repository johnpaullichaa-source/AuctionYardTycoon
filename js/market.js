// MARKET SIMULATION: demand indexes per segment, trends and random events
import {G,rnd,pick,chance,clamp,news,id,repLevel,aud,emit} from './core.js';
import {MODELS} from './vehicles.js';
import {COMPS,COMP_IDS} from './parts.js';
export const TAGS={budget:'Budget cars',muscle:'Aussie muscle',jdm:'Japanese performance',ute:'Utes',diesel:'Diesels and 4WDs',truck:'Trucks',euro:'European',exotic:'Exotics',collector:'Collector cars'};
export const initMarket=()=>{const m={},h={};for(const t in TAGS){m[t]={i:rnd(.94,1.07),t:0,days:0};h[t]=[m[t].i]}return{m,h,scarce:{}}};
export const demand=m=>{const M=G.S.market;let s=0;const tags=m.tags.filter(t=>M.m[t]);for(const t of tags)s+=M.m[t].i;return s/tags.length*(M.scarce[m.id]>G.S.day?1.14:1)};
const EV=[
['jdm','Japanese performance cars are booming after a viral drift series.',.022],['muscle','Classic Australian muscle is climbing at every sale.',.02],['ute','Utes are hot: tradies are buying before the new rules.',.018],['diesel','Diesel demand is up as mining towns restock.',.018],['truck','Freight boom: truck prices are rising.',.02],['euro','Cheap finance is lifting European prices.',.016],['exotic','Exotic buyers are back with new money.',.018],['collector','Overseas collectors are chasing Australian-delivered cars.',.02],
['jdm','A run of fake imports has scared JDM buyers.',-.02],['euro','Repair-cost horror stories are hurting European prices.',-.018],['ute','A flood of ex-fleet utes has hit the market.',-.018],['exotic','A luxury tax rumour is cooling exotic prices.',-.018],['truck','A freight slowdown is pulling truck prices back.',-.018]];
export function tickMarket(){const{m,h}=G.S.market;
  for(const t in m){const x=m[t];x.i=clamp(x.i*(1+rnd(-.011,.011)+x.t)+(1-x.i)*.012+(t==='collector'?.0006:0),.62,1.6);if(x.days>0&&--x.days===0)x.t=0;h[t].push(x.i);if(h[t].length>60)h[t].shift()}}
export function randomEvent(){const S=G.S; if(!chance(.34))return;
  const r=Math.random();
  if(r<.4){const e=pick(EV);S.market.m[e[0]].t=e[2];S.market.m[e[0]].days=8;news(e[1],e[2]>0?'up':'down')}
  else if(r<.52){S.fx.disc=S.day+3;news('Parts supplier sale: 20% off everything for 3 days.','up')}
  else if(r<.62){S.fx.rival=S.day+10;news('A rival workshop opened nearby. Expect more bidders for 10 days.','down')}
  else if(r<.69){for(const t in S.market.m)S.market.m[t].i*=rnd(.9,.96);news('Rates went up. Vehicle prices fell across the board.','down')}
  else if(r<.8){const m=pick(MODELS.filter(m=>m.rarity>=1));S.market.scarce[m.id]=S.day+14;news(`${m.make} ${m.model} is getting hard to find. Prices are up 14% for two weeks.`,'up')}
  else if(r<.9)S.fx.rare=true;
  else emit('walkin');}
export const TAGLIST=Object.keys(TAGS);
export function newContract(){const S=G.S;const pool=MODELS.filter(m=>m.value<(repLevel()<5?9e4:4e5)&&m.rarity<4);const m=pick(pool),tag=pick(m.tags.filter(t=>TAGS[t]));
  const min=pick([78,84,90]);S.contracts.push({id:id(),tag,min,maxVal:m.value*1.6,prem:rnd(.12,.24),until:S.day+Math.round(rnd(18,35)),who:pick(['Harbour Hire','Outback Tours','Kim Tran','Coastal Couriers','Davo Brennan','Priya Nair','Red Dirt Mining','The Motor Museum'])})}

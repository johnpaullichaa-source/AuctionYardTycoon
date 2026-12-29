// HIGHER LEVELS: bank loans (5), picky buyers (6), a rival dealer (7) and stolen cars (8)
import {G,rnd,ri,pick,chance,repLevel,aud,roundTo,id,news} from './core.js';
import {tx,invested} from './finance.js';
import {M,trueValue} from './valuation.js';
import {title} from './repair.js';
import {COLOURS} from './vehicles.js';
import {BUNDLE} from './bundle.js';
export const BANK_LV=5,PICKY_LV=6,RIVAL_LV=7,STOLEN_LV=8;
const at=n=>G.S.mode==='career'&&repLevel()>=n;
// ---- bank
export const bankOpen=()=>at(BANK_LV);
export const RATE=.01;
export const bankLimit=()=>[2e4,35e3,6e4,1e5,2e5,4e5][Math.min(5,Math.max(0,repLevel()-BANK_LV))];
export const interest=()=>Math.ceil((G.S.loan||0)*(bankOpen()?RATE:.0006));
// ---- picky buyers (private sales)
export const picky=()=>at(PICKY_LV);
const cname=h=>COLOURS.find(c=>c[1]===h)?.[0].toLowerCase();
// changes a new private buyer: what they will pay, and whether they walk away
export function fuss(c,b){if(!picky())return b;const say=t=>b.chat.push({t});
  const walk=t=>{b.state='gone';say(t);return b};
  if(c.cheap?.length&&chance(.5))return walk('My mate reckons some of that repair work is dodgy. I’ll leave it.');
  if(c.lemonKnown&&c.lemon?.type!=='finance'&&chance(.4))return walk('I looked up its history. Not for me, sorry.');
  const col=!(BUNDLE[c.m]&&!BUNDLE[c.m].paint)&&cname(c.color);if(!col)return b;const r=Math.random();
  if(r<.15)return walk(`Sorry, I can’t do ${col}. Good luck with it.`);
  if(r<.35){b.max=roundTo(b.max*.9,50);b.offer=Math.min(b.offer,roundTo(b.max*.9,50));b.chat[0].t=b.chat[0].t.replace(/\$[\d,]+/,aud(b.offer));say(`Not a fan of the ${col}, to be honest.`)}
  else if(r<.55){b.max=roundTo(b.max*1.1,50);say(`And I love it in ${col}.`)}
  return b}
// ---- rival dealer
export const RIVAL='Tariq';
export const rivalOn=()=>at(RIVAL_LV);
// he turns up to chase the better cars
export function joinBidding(bidders,cap){if(!rivalOn()||!chance(.4))return;
  bidders.push({name:RIVAL,rival:true,fem:false,look:RIVAL+'77',paddle:7,type:'aggressive',max:cap*rnd(.9,1.1),heat:1,out:false})}
// ---- stolen cars
export const stolenOn=()=>at(STOLEN_LV);
export function maybeStolen(l){if(!stolenOn()||l.car.lemon||!chance(.08))return;l.car.stolen=true;
  l.price=l.start=roundTo(l.start*.8,100)||100;l.story='Quick sale wanted. Paperwork to follow.'}
export const fullPrice=value=>Math.round(Math.min(2500,Math.max(300,value*.018))/10)*10;
// police take it as you try to sell it: the car and everything you spent are gone
export function seize(c){const S=G.S,n=invested(c);S.cogs+=n;S.cars=S.cars.filter(x=>x!==c);S.rep=Math.max(0,S.rep-10);news(`Police took the ${title(c)}. It was stolen.`,'down');return n}
// ---- fakes (8): a plain car dressed up as a rare one. The full inspection catches it.
export function maybeFake(l){const c=l.car,m=M(c);if(!stolenOn()||c.stolen||c.lemon||c.legend||(m.value<6e4&&m.rarity<3)||!chance(.12))return;c.fake=true}
// ---- overseas imports (9)
export const IMPORT_LV=9,SHOW_LV=10,IMPORT_DAYS=3;
export const importsOpen=()=>at(IMPORT_LV);
export const shipping=p=>roundTo(4000+p*.03,100);
export const arrived=c=>{const S=G.S;S.landed??=[];
  if(c.dud){for(const k in c.comps)if(chance(.5))c.comps[k]=c.app[k]=Math.max(8,c.comps[k]-ri(20,40));c.dirt=1}
  S.landed.push(`${title(c)}${c.dud?'. It is not as described: it is in worse shape than you were told.':'. It is as described.'}`);delete c.dud;c.bought=S.day;S.cars.push(c)};
// ---- showroom (10)
export const SPOTS=4;
export const showOpen=()=>at(SHOW_LV);
const WHO=['A collector','A museum buyer','A Dubai collector','A Sydney businessman','A car club president','An auction scout'];
// called every day: imports land, and collectors look around the showroom
export function newDay(room){const S=G.S;
  for(const c of[...(S.ship||[])])if(c.due<=S.day&&S.cars.length<room){S.ship=S.ship.filter(x=>x!==c);delete c.due;arrived(c);news(`Your import landed: ${title(c)}.`,'up')}
  for(const c of S.room||[]){delete c.offer;if(chance(.5))c.offer={who:pick(WHO),amt:roundTo(trueValue(c)*rnd(1.15,1.5),100)}}}
// ---- tycoon status: total profit
export const TYCOON=[[5e6,'Bronze Tycoon'],[1e7,'Silver Tycoon'],[2.5e7,'Gold Tycoon'],[5e7,'Super Tycoon'],[1e8,'Ultra Tycoon']];
// a trophy cup for each step, grey until you earn it
const METAL=[['#e0a06a','#a8652f','#6e3d17'],['#f4f7fa','#b9c1cb','#737d89'],['#ffe58a','#e8b416','#97700a'],['#c9ecff','#3aa9ee','#14679c'],['#ecd6ff','#a45cf0','#5b23a3']];
export const cup=(i,won)=>{const[a,b,c]=won?METAL[i]:['#4a515a','#353b43','#23282e'];return`<svg viewBox="0 0 80 96" role="img" aria-label="${TYCOON[i][1]} trophy${won?'':', not earned yet'}"><path d="M21 15H8v8c0 11 8 18 18 19M59 15h13v8c0 11-8 18-18 19" fill="none" stroke="${b}" stroke-width="5"/><path d="M19 8h42v22c0 15-9 25-21 25S19 45 19 30z" fill="${b}"/><path d="M26 13h8v19c0 7 2 12 5 16-8-2-13-9-13-18z" fill="${a}"/><rect x="17" y="6" width="46" height="6" rx="2" fill="${a}"/><path d="M35 54h10l2 16H33z" fill="${c}"/><rect x="25" y="69" width="30" height="7" rx="2" fill="${b}"/><rect x="19" y="76" width="42" height="16" rx="3" fill="#2a2f36"/><rect x="28" y="80" width="24" height="8" rx="1" fill="${a}"/><path d="M40 18l3 6 6.5.8-4.800 4.5 1.3 6.5-6-3.3-6 3.3 1.3-6.5-4.800-4.5 6.5-.8z" fill="${won?'#fff':c}" opacity=".9"/></svg>`};
export function tycoonCheck(net){const S=G.S;if(S.mode!=='career')return null;let got=null;
  while((S.tyc||0)<TYCOON.length&&net>=TYCOON[S.tyc||0][0]){got=TYCOON[S.tyc||0][1];S.tyc=(S.tyc||0)+1}return got}
export const noteFlip=(t,profit)=>{if(profit>0)G.S.flips=[...(G.S.flips||[]),{t,profit}].sort((a,b)=>b.profit-a.profit).slice(0,5)};
export const LEGEND_BONUS=5e5;

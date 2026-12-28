// HIGHER LEVELS: bank loans (5), picky buyers (6), a rival dealer (7) and stolen cars (8)
import {G,rnd,ri,pick,chance,repLevel,aud,roundTo,id,news} from './core.js';
import {tx,invested} from './finance.js';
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
export const ROUND=5;
export const rival=()=>G.S.duel??={sales:0,you:0,him:0,wins:0,losses:0};
const hisDeal=()=>[3e3,5e3,8e3,12e3][Math.min(3,Math.max(0,repLevel()-RIVAL_LV))];
export const prize=()=>5000*Math.max(1,repLevel()-RIVAL_LV+1);
// he turns up to chase the better cars
export function joinBidding(bidders,cap){if(!rivalOn()||!chance(.4))return;
  bidders.push({name:RIVAL,rival:true,fem:false,look:RIVAL+'77',paddle:7,type:'aggressive',max:cap*rnd(.9,1.1),heat:1,out:false})}
export const rivalTook=()=>{if(rivalOn())rival().him+=Math.round(hisDeal()*rnd(.3,.7))};
// after each of your sales; returns a result when the round ends
export function duelSale(profit){if(!rivalOn())return null;const d=rival();d.sales++;d.you+=Math.round(profit);d.him+=Math.round(hisDeal()*rnd(.5,1.4));
  if(d.sales<ROUND)return null;const won=d.you>d.him,res={won,you:d.you,him:d.him,prize:prize()};
  if(won){d.wins++;tx('bonus',res.prize,'Beat '+RIVAL);G.S.rep+=15}else{d.losses++;G.S.rep=Math.max(0,G.S.rep-15)}
  news(won?`You beat ${RIVAL} this round.`:`${RIVAL} beat you this round.`,won?'up':'down');d.sales=d.you=d.him=0;return res}
// ---- stolen cars
export const stolenOn=()=>at(STOLEN_LV);
export function maybeStolen(l){if(!stolenOn()||l.car.lemon||!chance(.08))return;l.car.stolen=true;
  l.price=l.start=roundTo(l.start*.8,100)||100;l.story='Quick sale wanted. Paperwork to follow.'}
export const fullPrice=value=>Math.round(Math.min(2500,Math.max(300,value*.018))/10)*10;
// police take it as you try to sell it: the car and everything you spent are gone
export function seize(c){const S=G.S,n=invested(c);S.cogs+=n;S.cars=S.cars.filter(x=>x!==c);S.rep=Math.max(0,S.rep-10);news(`Police took the ${title(c)}. It was stolen.`,'down');return n}

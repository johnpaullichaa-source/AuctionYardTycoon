// The hired mechanic, and listening to an engine before you bid
import {G,up,news,aud} from './core.js';
import {title} from './repair.js';
import * as E from './easyfix.js';
export const WAGE=80;
export const onDuty=()=>up('mechanic')>0&&!G.S.mechOff;
// fixes cars waiting in the yard, as long as some cash is left over
export function mechanicRun(skip){if(!onDuty())return[];const done=[];
  for(const c of G.S.cars){if(c.id===skip)continue;const l=E.fixList(c),n=E.total(l);if(!l.length||G.S.cash-n<500)continue;if(E.applyFix(c,l).ok){done.push(`${title(c)} (${aud(n)})`)}}
  if(done.length)news(`Your mechanic fixed: ${done.join(', ')}.`,'up');return done}
// a clue only: now and then an engine sounds better or worse than it is
export function listen(c){const low=ks=>Math.min(100,...ks.filter(k=>k in c.comps).map(k=>c.comps[k]));
  const q=low(['engine','head','pistons','crank','timing']);let lvl=q<20?3:q<45?2:q<74?1:0;
  const odd=(c.seed*7919)%100;if(lvl<3&&odd<15)lvl=Math.max(0,Math.min(2,lvl+(odd<8?-1:1)));
  const weak=low(['battery','starter'])<45;
  const text=['A smooth, steady idle.','A lumpy idle with the odd misfire.','A deep knock from the bottom of the engine.','It cranks and cranks but will not start.'][lvl];
  return{lvl,weak,text:(weak?'It is slow to crank. Then: ':'')+text}}

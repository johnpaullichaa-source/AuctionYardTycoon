// EASY FIX: turns 29 components into at most ten plain repair jobs with one price each
import {G,up,clamp,news} from './core.js';
import {COMPS,EXTERNAL} from './parts.js';
import {owing,cheapPrice} from './hard.js';
import {M,seen,valueWith,compsOf} from './valuation.js';
import {tx,invested,auctionFee} from './finance.js';
import {snapshot,title} from './repair.js';
export const OK=74, FIXED=91, TUNE=83;
export const JOBS=[
{id:'engine',name:'Engine',view:'engine',comps:['engine','head','pistons','crank','timing','turbo'],txt:['Badly damaged. Needs a rebuild.','Worn and leaking.','Needs a service.']},
{id:'cool',name:'Cooling and fuel',view:'engine',comps:['radiator','cooling','fuel'],txt:['Overheating or starved of fuel.','Leaks and weak pressure.','Hoses and filters due.']},
{id:'elec',name:'Electrics',view:'engine',comps:['alternator','battery','starter','elec'],txt:['Will not start reliably.','Warning lights and a weak battery.','Small electrical faults.']},
{id:'gear',name:'Gearbox and drive',view:'under',comps:['trans','clutch','diff','driveshaft'],txt:['Slipping and grinding.','Noisy and worn.','Fresh oil and adjustment.']},
{id:'ride',name:'Suspension, steering and brakes',view:'under',comps:['susp','shocks','steering','brakes','exhaust'],txt:['Unsafe to drive.','Worn bushes and pads.','Light wear.']},
{id:'wheel',name:'Tyres and wheels',view:'side',comps:['tyres','wheels'],txt:['Flat, bald or missing.','Worn tyres and scuffed rims.','Balance and tidy up.']},
{id:'body',name:'Dents and rust',view:'threeq',comps:['panels'],txt:['Serious rust or crash damage.','Several dented panels.','A few small dings.']},
{id:'paint',name:'Paint',view:'threeq',comps:['paint'],txt:['Peeling. Needs a full respray.','Faded and scratched.','Cut and polish.']},
{id:'glass',name:'Glass and lights',view:'front',comps:['glass','lights'],txt:['Cracked screen or broken lights.','Chips and cloudy lenses.','Light restore.']},
{id:'inside',name:'Interior',view:'interior',comps:['interior'],txt:['Torn and filthy.','Worn seats and trim.','Deep clean.']}];
const K=.8;                                             // shop pricing, tuned so a sensible buy makes money
function price(c,k,x){const m=M(c),C=COMPS[k],r=45*m.lab,p=C.oem*(C.uni?Math.min(m.pm,4):m.pm);
  return(x<45?p*.5+C.hNew*r:x<65?p*.26+C.hRep*r:p*.08+C.hRep*r*.4)*K*(1-.1*up('tools'))*(up('mechanic')?.9:1)*(G.S.ah?.crew.mech?.85:1)}
export function fixList(c,get=seen(c)){const m=M(c),out=[];
  for(const j of JOBS){const ks=j.comps.filter(k=>k in c.comps&&get(k)<OK&&!G.S.jobs.some(x=>x.vid===c.id&&x.comp===k));if(!ks.length)continue;
    let n=ks.reduce((a,k)=>a+price(c,k,get(k)),0);if(j.id==='engine')n=Math.min(n,price(c,'engine',10)*1.35+(ks.includes('turbo')?price(c,'turbo',get('turbo')):0));
    const lo=Math.min(...ks.map(get));out.push({...j,ks,lo,cost:Math.max(20,Math.round(n/10)*10),txt:j.txt[lo<45?0:lo<65?1:2]})}
  const all=new Set(out.flatMap(j=>j.ks));
  for(const j of out)j.gain=valueWith(c,k=>all.has(k)?FIXED:Math.max(TUNE,get(k)))-valueWith(c,k=>all.has(k)&&!j.ks.includes(k)?FIXED:get(k)); // what is lost by skipping this job
  return out}
export const total=l=>l.reduce((a,j)=>a+j.cost,0);
export const valueAfter=(c,list,get=seen(c))=>{const s=new Set(list.flatMap(j=>j.ks)),full=list.length>=fixList(c,get).length;return valueWith(c,k=>s.has(k)?FIXED:full?Math.max(TUNE,get(k)):get(k))} // doing every job adds a free tune-up;
export const net=v=>v*.94-250;                            // public auction money after fees
export const quick=c=>Math.round(valueWith(c,k=>c.comps[k])*.8/50)*50;
export function outlook(c){const l=fixList(c),cost=total(l),val=valueAfter(c,l),asis=valueWith(c,seen(c));return{list:l,cost,val,asis}}
// What you can tell from looking at a car: the outside and interior. The mechanicals seem fine until you scan it or own it.
export const look=c=>k=>c.known[k]?c.comps[k]:EXTERNAL.includes(k)?c.app[k]:TUNE;
export function estimate(c){const get=look(c),list=fixList(c,get);return{cost:total(list),val:valueAfter(c,list,get)}}
export const hasScanner=()=>G.S.mode!=='career'||!!(up('scanner')||up('scout'));
export const unscanned=c=>Object.keys(c.comps).some(k=>!EXTERNAL.includes(k)&&!c.known[k]);
export const scan=c=>{for(const k in c.comps)if(!EXTERNAL.includes(k)){c.known[k]=1;c.app[k]=c.comps[k]}};
export const faults=c=>fixList(c,look(c)).filter(j=>['engine','cool','elec','gear','ride'].includes(j.id));
export function goodUpTo(c){const o=outlook(c),unk=compsOf(M(c)).some(k=>!c.known[k]);const best=Math.max(net(o.val*.95)-o.cost,net(o.asis*.95))*(unk?.84:.88)-150-owing(c);return Math.max(0,Math.floor(best/1.025/100)*100)}
export function applyFix(c,list,cheap){const n=cheap?cheapPrice(total(list)):total(list);if(!list.length)return{err:'Pick at least one repair.'};if(G.S.cash<n)return{err:`You need $${(n-G.S.cash).toLocaleString('en-AU')} more. Untick a repair or sell another car.`};
  const full=list.length===fixList(c).length,parts=Math.round(n*.55);tx('parts',-parts,'Repair parts: '+title(c));tx('labour',-(n-parts),'Repair labour: '+title(c));c.cost.parts+=parts;c.cost.labour+=n-parts;c.before??=snapshot(c);c.listed=null;
  for(const j of list)for(const k of j.ks){if(k==='paint'&&c.comps[k]<45)c.paintOrig=false;c.comps[k]=c.app[k]=Math.max(FIXED,c.comps[k]);c.known[k]=1}
  if(full)for(const k in c.comps)c.comps[k]=c.app[k]=Math.max(TUNE,c.comps[k]);
  const ks=list.flatMap(j=>j.ks);c.cheap=(c.cheap||[]).filter(k=>!ks.includes(k));if(cheap)c.cheap.push(...list.map(j=>j.ks[0]));
  c.dirt=0;c.work+=list.length;news(`${title(c)}: ${list.length} repair${list.length>1?'s':''} finished.`,'up');return{ok:1,n}}
export const reveal=c=>{for(const k in c.comps){c.known[k]=1;c.app[k]=c.comps[k]}};
export const checkCost=c=>up('scout')?0:Math.max(50,Math.round(M(c).value*.008/10)*10);
export {invested,auctionFee};
// Highest sensible bid for this player: also keeps enough cash back to pay for the repairs
export function stopAt(c){const g=goodUpTo(c),unk=compsOf(M(c)).some(k=>!c.known[k]),cash=(G.S.cash-total(fixList(c))*(unk?1.2:1)-150)/1.025,b=Math.max(0,Math.floor(cash/100)*100);return{g:Math.min(g,b),poor:b<g}}
export function fitBudget(c){let left=G.S.cash;const keep=new Set();for(const j of fixList(c).sort((a,b)=>b.gain/b.cost-a.gain/a.cost))if(j.cost<=left){left-=j.cost;keep.add(j.id)}return keep}

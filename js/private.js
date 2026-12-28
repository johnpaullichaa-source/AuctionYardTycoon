// PRIVATE SALE: put a price on the car, then haggle with the people who message you
import {G,aud,id,pick,chance,rnd,ri,roundTo} from './core.js';
import {tx} from './finance.js';
import {fuss} from './pro.js';
import {trueValue} from './valuation.js';
import {title} from './repair.js';
export const AD_FEE=120;
const NAMES=['Shazza','Davo','Jess','Minh','Aisha','Craig','Donna','Pete','Sanjay','Lucy','Marco','Tahlia','Gazza','Bec','Robbo','Kev'];
// max = the most they will really pay, as a share of the car's value; first = opening offer as a share of that max
const TYPES={
 low:{max:[.68,.84],first:[.68,.82],patience:2,hi:['Is this still available? Cash today, {p}.','Mate, {p} and I pick it up tonight.','Would you swap for a jet ski? Or {p} cash.','What is your lowest? I can do {p}.']},
 haggler:{max:[.9,1.03],first:[.8,.9],patience:3,hi:['G’day, interested in the car. Would you take {p}?','Looks tidy. I have seen cheaper though. {p}?','My budget is tight. Could you do {p}?']},
 keen:{max:[.98,1.1],first:[.9,.96],patience:2,hi:['Love it! I have been looking for one of these. {p}?','This is exactly what I want. I can do {p} this weekend.','Beautiful car. Would {p} get it done?']}};
const to=n=>roundTo(n,50);
export const RWC_EXTRA=1.12;
const worth=c=>trueValue(c)*(c.rwc?RWC_EXTRA:1);
function buyer(c,type){const T=TYPES[type],v=worth(c),ask=c.ad.ask,max=to(v*rnd(...T.max)),offer=Math.min(to(max*rnd(...T.first)),ask),used=c.ad.buyers.map(b=>b.name);
  const fresh=T.hi.filter(h=>!c.ad.buyers.some(b=>b.line===h)),line=pick(fresh.length?fresh:T.hi);
  return{id:id(),line,name:pick(NAMES.filter(n=>!used.includes(n)))||pick(NAMES),max,offer,patience:T.patience,state:'open',chat:[{t:line.replace('{p}',aud(offer))}]}}
function arrive(c,n){const r=c.ad.ask/worth(c),mix=r<=1.02?['keen','haggler','keen','low']:r<=1.12?['haggler','keen','haggler','low']:r<=1.25?['haggler','low','low','keen']:['low','low','low','haggler'];
  for(let i=0;i<n;i++)c.ad.buyers.push(fuss(c,buyer(c,pick(mix))));c.ad.buyers=c.ad.buyers.slice(-4)}
export const priceIdeas=c=>{const v=worth(c);return[['Quick sale',to(v*.95)],['Fair price',to(v*1.06)],['Try your luck',to(v*1.2)]]};
export function list(c,ask){ask=to(ask);if(!(ask>=100))return{err:'Enter an asking price.'};if(!tx('advert',-AD_FEE,'Online ad: '+title(c)))return{err:`The ad costs ${aud(AD_FEE)}.`};
  c.ad={ask,buyers:[]};const r=ask/worth(c);arrive(c,r<=1.02?3:r<=1.15?ri(2,3):r<=1.3?ri(1,2):1);return{ok:1}}
export const unlist=c=>{delete c.ad};
export const waiting=c=>c.ad?.buyers.filter(b=>b.state!=='gone').length||0;
// call after a day has passed
export function moreMessages(c){c.ad.buyers=c.ad.buyers.filter(b=>b.state!=='gone');const r=c.ad.ask/worth(c);arrive(c,r>1.3?(chance(.5)?1:0):ri(1,2))}
export function reject(c,b){b.chat.push({me:1,t:'Sorry, no.'},{t:pick(['No worries. Good luck with it.','Fair enough, cheers.','Your loss, mate.'])});b.state='gone'}
export function counter(c,b,price){price=to(price);if(!(price>b.offer))return{err:`Ask for more than their ${aud(b.offer)}.`};
  b.chat.push({me:1,t:`I could do ${aud(price)}.`});b.rounds=(b.rounds||0)+1;
  if(price<=b.max){if(price<=b.offer*1.08||b.rounds>1||chance(.45)){b.offer=price;b.state='agreed';b.chat.push({t:pick([`Done. ${aud(price)} it is. I’ll bring the cash.`,`Alright, ${aud(price)}. Deal.`,`You drive a hard bargain. ${aud(price)}, sold.`])})}
    else{b.offer=to((b.offer+price)/2);b.chat.push({t:`Meet me in the middle? ${aud(b.offer)}.`})}}
  else if(b.rounds>=b.patience||price>b.max*1.3&&chance(.6)){b.state='gone';b.chat.push({t:pick(['Nah, too dear for me. All the best.','Way over my budget. I’ll pass.','Dreaming, mate.'])})}
  else{const n=to(b.offer+(b.max-b.offer)*(b.rounds>1?1:.6));if(n>b.offer){b.offer=n;b.chat.push({t:`Can’t stretch to that. Best I can do is ${aud(n)}.`})}else b.chat.push({t:`${aud(b.offer)} is all I’ve got.`})}
  return{ok:1}}

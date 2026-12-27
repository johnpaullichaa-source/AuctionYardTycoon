// AI BIDDING: five personalities with their own limits, timing and tells
import {G,rnd,ri,pick,chance,clamp} from './core.js';
import {M} from './valuation.js';
import {REGULARS,regularsFor} from './rivals.js';
export const TYPES={
bargain:{name:'Bargain hunter',lo:.52,hi:.76,pace:.5,col:'#8d99a6',say:["Only if it is cheap.", "I have seen better at the tip.", "That is near my limit.", "Come on, it needs tyres!", "Bit steep for that."],bye:"Too rich for me."},
dealer:{name:'Dealer',lo:.66,hi:.87,pace:.8,col:'#4c9dff',say:["I can retail that.", "Got a buyer for this one.", "Still money in it.", "I will take it off your hands.", "That will be gone by Monday."],bye:"No margin left. I am out."},
private:{name:'Private collector',lo:.72,hi:.98,pace:.55,col:'#d9b45a',say:["Been looking for one of these.", "I promised I would stop buying cars.", "It would suit my collection.", "Lovely thing, that.", "One more, then I am done."],bye:"I had better stop there."},
enthusiast:{name:'Enthusiast',lo:.7,hi:1.02,pace:.75,col:'#53d08c',say:["I had one in high school!", "Listen to that engine.", "That is coming home with me.", "You do not see many of those.", "Oh, I need this one."],bye:"Ah, that hurts. I am out."},
aggressive:{name:'Aggressive bidder',lo:.74,hi:1.12,pace:.95,col:'#ff5a4d',say:["Keep up.", "Not losing this one.", "Is that all you have got?", "Go home, mate.", "I can do this all night."],bye:"Fine. Have it."}};
const FEM=new Set('Fatima,Layla,Nour,Amira,Yasmin,Salma,Rania,Huda,Mariam'.split(','));
const F='Fatima,Ahmed,Yusuf,Nour,Hamza,Karim,Amira,Samir,Bilal,Ziad,Yasmin,Rami,Faris,Salma,Nabil,Mustafa,Rania,Hassan,Ibrahim,Huda,Walid,Mariam,Anwar,Layla'.split(','),R='Haddad,Khoury,Nasser,Mansour,Al-Rashid,Farah,Saleh,Aziz,Hamdan'.split(',');
export function makeBidders(l,worth,mode){const m=M(l.car),rich=m.value>15e4;let n=ri(2,6)+(G.S.fx.rival>G.S.day?1:0)+(m.rarity>=3?1:0);if(mode==='sell')n=ri(4,7)+(l.yard==='enth'?1:0);
  const names=[...(rich?R:F)].filter(n=>!REGULARS.some(r=>r.name===n)).sort(()=>Math.random()-.5),out=[];
  const regs=mode==='sell'?[]:regularsFor(l);n=Math.max(n,regs.length+1);
  for(let i=0;i<Math.min(n,8);i++){const fan=m.tags.some(t=>['jdm','muscle','exotic','collector'].includes(t));
    const type=pick(fan?['bargain','dealer','private','enthusiast','enthusiast','aggressive']:['bargain','bargain','dealer','dealer','private','aggressive']),T=TYPES[type];
    let f=rnd(T.lo,T.hi)*(mode==='sell'?1.04:1)*(l.yard==='enth'?rnd(1,1.16):1);if(l.starter&&mode!=='sell')f*=.82;const wild=!l.starter&&chance(.07);if(wild)f*=rnd(1.08,1.3);   // sometimes they simply overpay
    const nm=names[i%names.length],fem=rich?chance(.45):FEM.has(nm);
    out.push({name:rich?(chance(.2)?'Dr ':fem?'Ms ':'Mr ')+nm:nm,fem,look:nm+ri(1,9999),paddle:ri(101,489),type,max:worth*f,heat:1,out:false,wild})}
  regs.forEach((r,i)=>{const[lo,hi]=r.range(l.car,m),f=rnd(lo,hi)*(l.starter?.82:1);
    out[i]={name:r.name,reg:r.id,fem:!!r.fem,look:r.name+'-regular',paddle:ri(101,489),type:r.type,max:worth*f,heat:r.calm?1.001:1,out:false,wild:false}});return out}
export function aiStep(A,next,step){const live=A.bidders.filter(b=>b!==A.leader&&!b.out);
  for(const b of live)if(b.max<next){if(b.type!=='bargain'&&b.heat===1&&chance(b.type==='aggressive'?.4:.15)){b.heat=1.07;b.max*=1.07}if(b.max<next)b.out=true}
  const can=live.filter(b=>!b.out&&chance(TYPES[b.type].pace*(1.15-.5*clamp(next/b.max))));if(!can.length)return null;const b=pick(can);
  let amt=next;if(b.type==='aggressive'&&chance(.4)&&next+step*3<b.max)amt=next+step*ri(1,3);else if(b.type==='dealer'&&chance(.15)&&next+step<b.max)amt=next+step;
  return{who:b,amt,say:chance(.34)?pick(TYPES[b.type].say):''}}

// REGULARS: bidders you keep running into, each with a habit you can learn
import {G} from './core.js';
import {M} from './valuation.js';
const classic=(c,m)=>c.year<1990||m.tags.some(t=>['classic','collector','muscle'].includes(t));
export const REGULARS=[
 {id:'frank',name:'Khalid',role:'Dealer',type:'dealer',calm:true,range:()=>[.68,.85],often:()=>.4,tip:'Never overpays. Be patient and you can outlast him.'},
 {id:'jacko',name:'Tony',role:'Hothead',type:'aggressive',hot:true,range:()=>[.92,1.2],often:()=>.3,tip:'Chases cars and pays too much. Let him have the dear ones.'},
 {id:'elena',name:'Layla',role:'Classic collector',type:'private',fem:true,range:(c,m)=>classic(c,m)?[1,1.3]:[.5,.7],often:(c,m)=>classic(c,m)?.75:.12,tip:'Goes all out on classics. Easy to beat on anything modern.'},
 {id:'shazza',name:'Fatima',role:'Bargain hunter',type:'bargain',fem:true,range:()=>[.52,.74],often:()=>.35,tip:'Gives up early. You can beat her without going high.'},
 {id:'wei',name:'Omar',role:'Japanese car fan',type:'enthusiast',range:(c,m)=>m.tags.includes('jdm')?[.95,1.16]:[.62,.82],often:(c,m)=>m.tags.includes('jdm')?.75:.15,tip:'Fights hard for Japanese cars and not much else.'}];
const hash=s=>{let h=2166136261;for(const ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619);return(h>>>0)/4294967296};
// who turns up is fixed per lot, so the list you see is who you will bid against
export function regularsFor(l){if(!['career','bargain'].includes(G.S.mode))return[];const m=M(l.car);return REGULARS.filter(r=>!(l.starter&&r.hot)&&hash(`${l.id}.${l.car.seed}.${r.id}`)<r.often(l.car,m))}
const rec=id=>((G.S.riv??={})[id]??={seen:0,beat:0,lost:0});
export function recordSale(A){if(!['career','bargain'].includes(G.S.mode))return;for(const b of A.bidders){if(!b.reg)continue;const x=rec(b.reg);x.seen++;if(A.leader==='you')x.beat++;else if(A.leader===b)x.lost++}}
export function roomBox(l){const R=regularsFor(l);if(!R.length)return'';return`<div class="room"><b>Regulars bidding today</b>${R.map(r=>{const x=rec(r.id);return x.seen<2?`<p>${r.name}<small>${x.seen?'Seen once.':'New to you.'} Watch how they bid.</small></p>`:`<p>${r.name}, ${r.role.toLowerCase()}<small>${r.tip} You beat them ${x.beat}, they beat you ${x.lost}.</small></p>`}).join('')}</div>`}

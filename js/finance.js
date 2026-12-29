// FINANCIAL ENGINE: every dollar moves through tx(). Vehicle and part costs sit in stock until sold.
import {G,aud,emit} from './core.js';
import {trueValue} from './valuation.js';
export const canPay=n=>G.S.cash>=Math.round(n);
export function tx(cat,amt,note,force){ // amt<0 is spending; refuses to overspend unless forced (rent and wages)
  amt=Math.round(amt); if(amt<0&&!force&&G.S.cash+amt<0)return false;
  const S=G.S; S.cash+=amt; S.totals[cat]=(S.totals[cat]||0)+amt;
  S.ledger.unshift({day:S.day,cat,amt,note,bal:S.cash}); if(S.ledger.length>400)S.ledger.length=400;
  emit('cash',amt); return true;}
export const newCost=()=>({purchase:0,fee:0,inspection:0,parts:0,labour:0,custom:0,sell:0});
export const invested=c=>Object.values(c.cost).reduce((a,b)=>a+b,0);
export const auctionFee=p=>Math.round(Math.min(150,50+p*.01)+p*.025);        // $18,000 hammer price = $600
export const stockCars=()=>[...G.S.cars,...(G.S.trophies||[]),...(G.S.room||[]),...(G.S.house||[]),...(G.S.ship||[])].reduce((a,c)=>a+invested(c),0);
export const stockParts=()=>[...G.S.parts,...G.S.orders].reduce((a,p)=>a+p.cost,0);
export const upgradesSpent=()=>-(G.S.totals.upgrade||0);
export function pnl(){const t=G.S.totals,S=G.S;
  const revenue=t.sale||0, gross=revenue-S.cogs, opex=-((t.rent||0)+(t.wages||0)+(t.interest||0)+(t.advert||0)+(t.lost||0));
  const bonus=t.bonus||0;
  return{revenue,cogs:S.cogs,gross,opex,bonus,net:gross-opex+bonus};}
export function businessValue(){const S=G.S;
  return S.cash-S.loan+[...S.cars,...(S.trophies||[])].reduce((a,c)=>a+trueValue(c)*.92,0)+stockParts()*.7+upgradesSpent()*.6;}
// Must always be zero: cash equals opening balance plus everything recorded
export function reconcile(){const S=G.S,p=pnl();
  return Math.round(S.cash-(S.start+S.loan+p.net-stockCars()-stockParts()-upgradesSpent()));}
export function carReport(c,price){const inv=invested(c);return{rows:[['Purchase price',c.cost.purchase],['Auction fees',c.cost.fee],['Inspections',c.cost.inspection],['Repairs and labour',c.cost.labour],['Parts',c.cost.parts],['Customisation',c.cost.custom],['Selling fees',c.cost.sell]].filter(r=>r[1]),inv,price,profit:price-inv}}
export {aud};

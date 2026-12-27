// CORE: state container, helpers, AUD formatting
export const G={S:null};                       // G.S is the live game state
export const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
export const ri=(a,b)=>Math.floor(rnd(a,b+1)), pick=a=>a[Math.floor(Math.random()*a.length)], chance=p=>Math.random()<p;
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t;
export const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
export const seeded=s=>{let a=hash(s);return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
export const aud=n=>(n<0?'-':'')+'$'+Math.abs(Math.round(n)).toLocaleString('en-AU');
export const km=n=>Math.round(n).toLocaleString('en-AU')+' km';
export const roundTo=(n,s)=>Math.round(n/s)*s;
export const id=()=>'i'+(G.S.nextId++);
const subs={};
export const on=(e,f)=>(subs[e]??=[]).push(f), emit=(e,d)=>(subs[e]||[]).forEach(f=>f(d));
export const car=i=>G.S.cars.find(c=>c.id===i);
export const news=(txt,kind='')=>{G.S.log.unshift({day:G.S.day,txt,kind});G.S.log.length=Math.min(G.S.log.length,60)};
export const up=k=>G.S.up[k]||0;
export const REP=[0,30,80,160,280,450,700,1000,1400,2000];
export const repLevel=()=>{let l=1;REP.forEach((p,i)=>{if(G.S.rep>=p)l=i+1});return l};
export const parking=()=>4+up('storage')*4, bays=()=>1+up('bays'), staffMax=()=>1+up('staff')+up('workshop');

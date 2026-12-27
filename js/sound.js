// SOUND: small synthesised effects, no audio files
import {G} from './core.js';
let X;const on=()=>G.S?.set.sound!==false;
const ctx=()=>{try{X??=new(window.AudioContext||window.webkitAudioContext)();if(X.state==='suspended')X.resume();return X}catch{return null}};
function tone(f,t=.1,type='sine',v=.12,d=0,to){const c=ctx();if(!c)return;const o=c.createOscillator(),g=c.createGain(),s=c.currentTime+d;o.type=type;o.frequency.setValueAtTime(f,s);if(to)o.frequency.exponentialRampToValueAtTime(to,s+t);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0001,s+t);o.connect(g).connect(c.destination);o.start(s);o.stop(s+t)}
function noise(t=.1,v=.2,d=0,f=1800,q=1){const c=ctx();if(!c)return;const b=c.createBuffer(1,c.sampleRate*t,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length)**2;const s=c.createBufferSource(),g=c.createGain(),l=c.createBiquadFilter();l.type='bandpass';l.frequency.value=f;l.Q.value=q;g.gain.value=v;s.buffer=b;s.connect(l).connect(g).connect(c.destination);s.start(c.currentTime+d)}
const FX={click:()=>tone(520,.04,'square',.03),bid:()=>{tone(660,.08,'triangle',.12);tone(880,.1,'triangle',.1,.06)},ai:()=>tone(330,.09,'triangle',.09),call:()=>tone(240,.18,'sawtooth',.04),
gavel:()=>{for(const d of[0,.2]){noise(.09,.9,d,700,.8);tone(150,.12,'sine',.35,d,70)}},cash:()=>{noise(.05,.3,0,5000);tone(1320,.12,'sine',.1,.05);tone(1760,.22,'sine',.1,.13)},bad:()=>tone(200,.25,'sawtooth',.06,0,110),
wrench:()=>{for(let i=0;i<7;i++)noise(.03,.35,i*.055,3200,3)},weld:()=>{for(let i=0;i<12;i++)noise(.05,.16,i*.06+Math.random()*.03,5200,1)},spray:()=>noise(1.1,.22,0,6500,.6),up:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.18,'triangle',.1,i*.09)),engine:()=>{for(let i=0;i<14;i++)tone(58+i*3,.1,'sawtooth',.07,i*.06)}};
// lvl: 0 smooth, 1 misfiring, 2 knocking, 3 will not start
export function startEngine(lvl,weak){if(!on())return;try{const gap=weak?.3:.16,n=lvl===3?9:4;let t=0;
  for(let i=0;i<n;i++,t+=gap){noise(.09,.4,t,500,1);tone(95,gap*.7,'sawtooth',.09,t,weak?55:75)}
  if(lvl===3)return;tone(60,.45,'sawtooth',.16,t,130);t+=.45;
  for(let i=0;t<n*gap+3.6;i++){const miss=lvl===1&&Math.random()<.22,j=lvl===1?Math.random()*.035:0;
    if(!miss){tone(52,.085,'sawtooth',.17,t+j,38);noise(.05,.14,t+j,320,1)}
    if(lvl===2&&i%4===0){noise(.035,.9,t+.03,1500,6);tone(170,.06,'square',.14,t+.03,90)}t+=.068}}catch{}}
export const sfx=n=>{if(on())try{FX[n]?.()}catch{}};

// SOUND: small synthesised effects, no audio files
import {G} from './core.js';
let X;const on=()=>G.S?.set.sound!==false;
const ctx=()=>{try{X??=new(window.AudioContext||window.webkitAudioContext)();if(X.state==='suspended')X.resume();return X}catch{return null}};
function tone(f,t=.1,type='sine',v=.12,d=0,to){const c=ctx();if(!c)return;const o=c.createOscillator(),g=c.createGain(),s=c.currentTime+d;o.type=type;o.frequency.setValueAtTime(f,s);if(to)o.frequency.exponentialRampToValueAtTime(to,s+t);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0001,s+t);o.connect(g).connect(c.destination);o.start(s);o.stop(s+t)}
function noise(t=.1,v=.2,d=0,f=1800,q=1){const c=ctx();if(!c)return;const b=c.createBuffer(1,c.sampleRate*t,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length)**2;const s=c.createBufferSource(),g=c.createGain(),l=c.createBiquadFilter();l.type='bandpass';l.frequency.value=f;l.Q.value=q;g.gain.value=v;s.buffer=b;s.connect(l).connect(g).connect(c.destination);s.start(c.currentTime+d)}
const FX={click:()=>tone(520,.04,'square',.03),bid:()=>{tone(660,.08,'triangle',.12);tone(880,.1,'triangle',.1,.06)},ai:()=>tone(330,.09,'triangle',.09),call:()=>tone(240,.18,'sawtooth',.04),
gavel:()=>{for(const d of[0,.2]){noise(.09,.9,d,700,.8);tone(150,.12,'sine',.35,d,70)}},cash:()=>{noise(.05,.3,0,5000);tone(1320,.12,'sine',.1,.05);tone(1760,.22,'sine',.1,.13)},bad:()=>tone(200,.25,'sawtooth',.06,0,110),
wrench:()=>{for(let i=0;i<7;i++)noise(.03,.35,i*.055,3200,3)},weld:()=>{for(let i=0;i<12;i++)noise(.05,.16,i*.06+Math.random()*.03,5200,1)},spray:()=>noise(1.1,.22,0,6500,.6),up:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.18,'triangle',.1,i*.09)),engine:()=>{for(let i=0;i<14;i++)tone(58+i*3,.1,'sawtooth',.07,i*.06)}};
export const sfx=n=>{if(on())try{FX[n]?.()}catch{}};

// BOOT: start the 3D viewer, open the menu, keep saving
import * as V3 from './viewer.js';
import {render,toast,U,ACT} from './ui.js';
import {save} from './game.js';
import {G} from './core.js';
await Promise.race([document.fonts?.load('800 40px "Barlow Condensed"').catch(()=>{}),new Promise(r=>setTimeout(r,1500))]);
const small=Math.min(innerWidth,innerHeight)<600;
V3.init(small?'medium':'high');
render();
V3.loadModels().then(n=>{if(n)render()});
addEventListener('pagehide',()=>save());document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
window.__game={G,U,ACT,V3};

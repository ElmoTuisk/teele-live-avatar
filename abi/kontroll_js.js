// the browser's lip solver against the Python one:  deno run --allow-read abi/kontroll_js.js js_vord.json
import {Suu,liiguta} from '../teele/nagu.js';
const m=JSON.parse(Deno.readTextFileSync('mudel/teele.json')),b=Deno.readFileSync('mudel/teele.bin').buffer,TY={float32:Float32Array,uint16:Uint16Array,int16:Int16Array,uint8:Uint8Array},A={};for(const [k,[o,n,t]] of Object.entries(m.plokid))A[k]=new TY[t](b,o,n);
const s=new Suu(m,A);let mx=0,kus='',ms=0,c=0;for(const r of JSON.parse(Deno.readTextFileSync(Deno.args[0]))){const V={...r.sisse};for(const k of m.nimed)V[k]??=0;const t=performance.now();s.lahenda(V,r.seal);ms+=performance.now()-t;c++;for(const k of m.nimed){const d=Math.abs(V[k]-r.valja[k]);if(d>mx){mx=d;kus=k;}}}
console.log('largest slider difference',mx.toExponential(2),kus,'| lip solver ms',(ms/c).toFixed(2));
const pl=Object.entries(m.kujud).map(([k,[i,q]])=>[k,q,A['s'+i+'_i'],A['s'+i+'_d']]),o=new Float32Array(A.nahk_V.length),V=m.vaart.naerE;let t=performance.now();for(let i=0;i<60;i++)liiguta(A.nahk_V,o,V,0,pl);console.log('moving all skin points ms',((performance.now()-t)/60).toFixed(2));
console.log(Object.keys(m.ripsmed).filter(k=>k.startsWith('Sulg')).map(k=>JSON.stringify([k.slice(0,12),k.slice(12),k.charCodeAt(10)])).join(' '));

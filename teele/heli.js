// Sound: plays what Teele says, keeps the timed sounds for her mouth, and knows how loud she is at any moment.
import {TAHT} from './kone.js';
const VOK='AÄEIOÕÖUÜ';
// letters with times (ms) -> sounds for the mouth; double letters become one long sound, spaces and commas a pause
export function tahed(chars,start,dur,t0,cues,text){
 for(let i=0;i<chars.length;i++){
  const ch=chars[i],s=t0+start[i]/1000,d=dur[i]/1000;
  text?.push([s,ch]);
  const p=TAHT[ch.toLowerCase()];if(!p||!(d>0))continue;
  const e=s+Math.min(d,VOK.includes(p)?.30:.14),v=cues[cues.length-1];
  if(v&&v[2]===p&&s-v[1]<.05)v[1]=e;else cues.push([s,e,p]);
 }
}
export class Heli{
 constructor(){this.cues=[];this.text=[];this.env=[];this.kuni=0;this.src=new Set();this.ver=0;}
 get ctx(){
  if(!this._c){
   this._c=new AudioContext({latencyHint:'interactive'});this.v=this._c.createGain();this.v.connect(this._c.destination);
  }
  return this._c;
 }
 get lag(){const c=this._c;return c?(c.outputLatency||c.baseLatency||0):0;}      // how much later the sound leaves the speaker
 now(){return this._c?this._c.currentTime-this.lag:0;}                            // the moment that is being heard right now
 get raagib(){return this._c&&this.now()<this.kuni&&this.kuni>0;}
 lisa(pcm,rate,at){          // Float32 samples, played gaplessly after what is already queued; returns when they start
  const c=this.ctx,b=c.createBuffer(1,pcm.length,rate);b.copyToChannel(pcm,0);
  const s=c.createBufferSource();s.buffer=b;s.connect(this.v);
  const t=Math.max(this.kuni>c.currentTime?this.kuni:0,at||0,c.currentTime+.004);
  s.start(t);this.src.add(s);s.onended=()=>this.src.delete(s);this.kuni=t+b.duration;
  const h=Math.round(rate*.02);for(let i=0;i<pcm.length;i+=h){let q=0,n=Math.min(h,pcm.length-i);for(let j=0;j<n;j++)q+=pcm[i+j]**2;this.env.push([t+(i+n/2)/rate,Math.sqrt(q/n)]);}
  return t;
 }
 vali(t){                     // loudness 0..1.15 around time t
  const E=this.env;let v=0,w=1e-6;
  for(let i=E.length-1;i>=0;i--){const d=t-E[i][0];if(d>.16)break;if(d<-.16)continue;const k=Math.exp(-d*d/.0064);v+=k*E[i][1];w+=k;}
  return Math.min(1.15,v/w/.16)*(w>.01?1:0);
 }
 korista(t){                  // forget what is long gone
  if(this.cues.length>60&&this.cues[20][1]<t-1){this.cues.splice(0,20);this.ver++;}
  if(this.env.length>400&&this.env[200][0]<t-1)this.env.splice(0,200);
 }
 vaikus(ms=60){               // stop at once, without a click
  const c=this._c;if(!c)return;const t=c.currentTime,g=this.v;
  g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+ms/1000);
  const old=[...this.src];this.src.clear();this.v=c.createGain();this.v.connect(c.destination);
  setTimeout(()=>{for(const s of old)try{s.stop()}catch{};g.disconnect()},ms+20);
  const n=this.now();this.cues=this.cues.filter(q=>q[0]<n+.03).map(q=>[q[0],Math.min(q[1],n+.05),q[2]]);this.text=this.text.filter(q=>q[0]<n+.05);this.env=this.env.filter(q=>q[0]<n+.05);this.kuni=0;this.ver++;
 }
 summuta(on){if(this._c)this.v.gain.setTargetAtTime(on?.25:1,this._c.currentTime,.03);}
}

// Conversation with an ElevenLabs voice agent.  The page keeps the line open and measures every answer: from the last sound you made to the first sound of Teele.
import {tahed} from './heli.js';
const KOHALIK=['localhost','127.0.0.1'].includes(location.hostname);
export function aadress(s){
 s=s.trim();
 if(/^agent_[A-Za-z0-9_-]{6,120}$/.test(s)||/^[A-Za-z0-9]{17,45}$/.test(s))return 'wss://api.elevenlabs.io/v1/convai/conversation?agent_id='+encodeURIComponent(s);
 const u=new URL(s);
 if(KOHALIK&&u.protocol==='ws:'&&['localhost','127.0.0.1'].includes(u.hostname))return u.href;      // the practice agent on this computer
 if(u.protocol!=='wss:'||u.host!=='api.elevenlabs.io'||u.pathname!=='/v1/convai/conversation'||u.username||u.password)throw Error('aadress');
 return u.href;
}
const b64=b=>{let s='';const u=new Uint8Array(b);for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s);};
// letters that fell into the same 80 ms step (all but one of them have no length) share that step, so that no closing of the lips is lost
function jaga(s,d){
 const S=[...s],D=[...d];
 for(let i=0;i<s.length;){
  let j=i;while(j+1<s.length&&s[j+1]===s[i])j++;const n=j-i+1,k=d[j];
  if(n>1&&k>0)for(let q=0;q<n;q++){S[i+q]=s[i]+k*q/n;D[i+q]=k/n;}
  else if(!k)for(let q=0;q<n;q++){S[i+q]=s[i]-40*(n-q);D[i+q]=40;}
  i=j+1;
 }
 return [S,D];
}
export class Vestlus extends EventTarget{
 constructor(heli){super();this.h=heli;this.on=false;this.ajad=[];this.reset();}
 reset(){this.sinu=0;this.mura=.004;this.koneleb=false;this.vaike=0;this.ootab=0;this.barjaar=-1;this.puhver=[];this.rate=0;this.summ=false;this.jark=false;this.ootel=[];this.viimati=null;this.jutt=null;this.helis=this.tahis=0;}
 ytle(n,d){this.dispatchEvent(new CustomEvent(n,{detail:d}));}
 async alusta(url,mic=true){
  this.lopeta();this.reset();const k=this.k={};const c=this.h.ctx;await c.resume();
  const ws=this.ws=new WebSocket(url);this.on=true;      // the line is opened while the microphone question is still on screen
  ws.onmessage=e=>{if(this.k===k)this.teade(JSON.parse(e.data));};
  ws.onopen=()=>ws.send(JSON.stringify({type:'conversation_initiation_client_data'}));
  ws.onclose=e=>{if(this.k===k){const oli=this.rate;this.lopeta();this.ytle('lopp',/limit|quota|credit/i.test(e.reason)?'ElevenLabs ei luba praegu rohkem kõnesid. Vaata agendi kõnede piiri ja konto krediiti.':oli?'':'Agent ei vastanud. Kontrolli agendi ID-d ja seda, kas agent on avalik.');}};
  k.aeg=setTimeout(()=>{if(this.k===k&&!this.rate){this.lopeta();this.ytle('lopp','Agent ei vastanud 12 sekundi jooksul.');}},12000);
  if(!mic)return;
  let m;
  try{m=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1},video:false});}
  catch{if(this.k===k)this.ytle('mikrofonita');return;}
  if(this.k!==k){m.getTracks().forEach(t=>t.stop());return;}
  k.m=m;await c.audioWorklet.addModule(new URL('./mikrofon.js',import.meta.url));if(this.k!==k)return;
  const s=c.createMediaStreamSource(m),n=k.n=new AudioWorkletNode(c,'mikrofon',{numberOfOutputs:0});s.connect(n);n.port.onmessage=e=>{if(this.k===k)this.kuula(...e.data);};
  this.ytle('kuulen');
 }
 kuula(buf,v){                // 20 ms of your voice
  if(this.jark){this.puhver.length=0;return;}      // she is still in another call and hears nothing yet
  const t=performance.now(),open=this.ws.readyState===1&&this.rate;
  if(open){for(const p of this.puhver)this.ws.send(p);this.puhver.length=0;}
  const p=JSON.stringify({user_audio_chunk:b64(buf)});if(open)this.ws.send(p);else if(this.puhver.length<100)this.puhver.push(p);
  this.tase=v;this.mura+=(Math.min(v,.03)-this.mura)*(v<this.mura?.06:.0025);
  const haal=v>Math.max(.012,this.mura*3.2);
  if(haal){this.kd=(this.kd||0)+1;if(this.kd>=3){if(!this.koneleb){this.koneleb=true;this.ytle('sina');}this.sinu=t;this.ootab=0;}}
  else this.kd=0;
  if(this.koneleb&&!haal&&t-this.sinu>260){this.koneleb=false;if(!this.h.raagib)this.ootama(this.sinu);this.ytle('sinalopp');}
  const segab=this.koneleb&&this.h.raagib;if(segab!==this.summ){this.summ=segab;this.h.summuta(segab);}      // she lowers her voice the moment you start talking
 }
 ootama(t){this.ootab=t;}
 kirjuta(s){
  if(!this.on||this.ws.readyState!==1)return false;
  if(this.jark){this.ootel.push(s);this.ytle('tekst',{s,kirjas:true});return true;}
  if(this.h.raagib)this.h.vaikus();this.viimati={s,t:performance.now()};this.ws.send(JSON.stringify({type:'user_message',text:s}));this.ootama(performance.now());this.ytle('tekst',{s,kirjas:true});return true;
 }
 teade(m){
  const h=this.h;
  switch(m.type){
   case 'ping':this.ws.send(JSON.stringify({type:'pong',event_id:m.ping_event.event_id}));break;
   case 'conversation_initiation_metadata':{
    const d=m.conversation_initiation_metadata_event,r=/^pcm_(\d+)$/.exec(d.agent_output_audio_format||'');
    if(!r||(d.user_input_audio_format||'pcm_16000')!=='pcm_16000'){this.lopeta();this.ytle('lopp','Vali agendi seadetes sisendiks 16 kHz PCM ja väljundiks PCM.');return;}
    this.rate=+r[1];clearTimeout(this.k.aeg);this.ytle('valmis');break;}
   case 'queue_status':{                                 // the agent takes only so many calls at once; until it is our turn ElevenLabs sends waiting music
    const s=m.queue_status_event?.status;
    if(s==='waiting'){this.jark=true;if(this.viimati&&performance.now()-this.viimati.t<3000)this.ootel.push(this.viimati.s);this.viimati=null;this.ootab=0;this.koneleb=false;this.ytle('jarjekord');}
    else if(s==='admitted'){this.jark=false;this.ytle('liinil',this.ootel.length);for(const x of this.ootel.splice(0)){this.ws.send(JSON.stringify({type:'user_message',text:x}));this.ootama(performance.now());}}
    else if(s==='timed_out'){this.lopeta();this.ytle('lopp','Teele oli liiga kaua teises kõnes. Proovi hetke pärast uuesti.');}
    break;}
   case 'user_transcript':this.ytle('tekst',{s:m.user_transcription_event?.user_transcript||'',kirjas:false});break;
   case 'agent_response':this.ytle('vastus',m.agent_response_event?.agent_response||'');break;
   case 'agent_response_correction':{const c=m.agent_response_correction_event;if(c?.corrected_agent_response)this.ytle('parandus',{enne:c.original_agent_response||'',on:c.corrected_agent_response});break;}
   case 'audio':{
    const a=m.audio_event;if(!this.rate||this.jark||a.event_id<=this.barjaar)return;
    const raw=atob(a.audio_base_64),u=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)u[i]=raw.charCodeAt(i);
    const q=new Int16Array(u.buffer,0,u.length>>1),f=new Float32Array(q.length);for(let i=0;i<q.length;i++)f[i]=q[i]/32768;
    const uus=!h.raagib&&(!h.kuni||h.kuni<h.ctx.currentTime);const at=h.lisa(f,this.rate,uus?h.ctx.currentTime+.045:0);      // 45 ms head start: the lips move before the first sound
    if(a.event_id!==this.jutt){this.jutt=a.event_id;this.helis=this.tahis=0;}      // a new answer: both clocks start again
    const algus=this.helis;this.helis+=f.length/this.rate;
    if(uus){h.uus=at;h.text.length=0;
     if(this.ootab){const s=(performance.now()+(at-h.ctx.currentTime+h.lag)*1000-this.ootab)/1000;this.ootab=0;this.ajad.push(s);this.ytle('aeg',s);}
     this.ytle('raagib');}
    const l=a.alignment||a.normalized_alignment,s=l?.char_start_times_ms;
    if(l?.chars?.length&&s?.length===l.chars.length){
     const d=l.char_durations_ms||s.map((x,i,A)=>(A[i+1]??x+80)-x);
     // The v4 voices time the letters in steps of 80 ms and send them in pieces of another length than the sound: the letters then run on a clock of their own, from the start of the answer.
     // With the other voices the letter times start at the piece of sound they came with.
     const omaette=s.every(x=>x%40===0)&&d.every(x=>x%40===0);if(!omaette)this.tahis=algus;
     tahed(l.chars,...(omaette?jaga(s,d):[s,d]),at-algus+this.tahis,h.cues,h.text);this.tahis+=(s.at(-1)+d.at(-1))/1000;
    }
    h.ver++;break;}
   case 'interruption':this.barjaar=m.interruption_event.event_id;h.vaikus();this.summ=false;this.ytle('katkestus');break;
  }
 }
 lopeta(){const k=this.k;this.k=null;this.on=false;this.jark=false;this.ootel=[];this.ootab=0;this.koneleb=false;this.tase=0;if(!k)return;clearTimeout(k.aeg);k.n?.disconnect();k.m?.getTracks().forEach(t=>t.stop());if(this.ws?.readyState<2)this.ws.close();this.h.vaikus();}
}

// Teele's web page on this computer:  deno run --allow-net=127.0.0.1,api.elevenlabs.io --allow-read=. server.js      then open http://localhost:8770
// The address /harjutus is a practice agent.  It speaks the same language as an ElevenLabs agent, hears when you stop talking and answers with one of the two ready sound clips.
// It costs nothing, sends nothing out of this computer and shows how much time the page itself takes.  ?mudel=700 adds the time a real agent would need for thinking and for the voice (ms).
const PORT=8770,W=new URL('.',import.meta.url),TYYP={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',json:'application/json; charset=utf-8',wav:'audio/wav',mp4:'video/mp4',webp:'image/webp',jpg:'image/jpeg',png:'image/png',bin:'application/octet-stream',svg:'image/svg+xml'};
const klipp=async n=>{const w=await Deno.readFile(new URL('heli/'+n+'.wav',W)),d=new DataView(w.buffer);let p=12;while(String.fromCharCode(...w.subarray(p,p+4))!=='data')p+=8+d.getUint32(p+4,true);const len=d.getUint32(p+4,true);return {pcm:w.slice(p+8,p+8+len),rate:d.getUint32(24,true),...JSON.parse(await Deno.readTextFile(new URL('heli/'+n+'.json',W)))};};
const KL=[await klipp('tervitus'),await klipp('talv')];
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s);};
function harjutus(ws,mudel){
 const J=o=>{if(ws.readyState===1)ws.send(JSON.stringify(o));};
 let id=0,kord=0,koneleb=0,vaikus=0,mura=.004,raagib=null,oota=0;
 const vasta=()=>{
  const k=KL[kord++%2],e=++id,osa=Math.round(k.rate*.24)*2;raagib={e};let i=0;
  J({type:'agent_response',agent_response_event:{agent_response:k.tekst}});
  const saada=()=>{                                   // pieces of 0.24 s, faster than they are heard, each with its own letter times
   if(raagib?.e!==e||i>=k.pcm.length){if(raagib?.e===e)raagib=null;return;}
   const a=i/2/k.rate*1000,u=k.pcm.subarray(i,i+osa),b=a+u.length/2/k.rate*1000,ix=[...k.chars.keys()].filter(q=>k.char_start_times_ms[q]>=a&&k.char_start_times_ms[q]<b);
   J({type:'audio',audio_event:{audio_base_64:b64(u),event_id:e,alignment:{chars:ix.map(q=>k.chars[q]),char_start_times_ms:ix.map(q=>Math.round(k.char_start_times_ms[q]-a)),char_durations_ms:ix.map(q=>k.char_durations_ms[q])}}});
   i+=osa;setTimeout(saada,40);};
  saada();};
 const kysi=ms=>{clearTimeout(oota);oota=setTimeout(vasta,ms);};
 ws.onmessage=ev=>{
  const m=JSON.parse(ev.data);
  if(m.type==='conversation_initiation_client_data'){J({type:'conversation_initiation_metadata',conversation_initiation_metadata_event:{conversation_id:'harjutus',agent_output_audio_format:'pcm_24000',user_input_audio_format:'pcm_16000'}});return;}
  if(m.type==='user_message'){if(raagib){raagib=null;J({type:'interruption',interruption_event:{event_id:id}});}J({type:'user_transcript',user_transcription_event:{user_transcript:m.text}});kysi(mudel);return;}
  if(!m.user_audio_chunk)return;
  const r=atob(m.user_audio_chunk),q=new Int16Array(Uint8Array.from(r,c=>c.charCodeAt(0)).buffer);let s=0;for(const v of q)s+=(v/32768)**2;s=Math.sqrt(s/q.length);const ms=q.length/16;
  mura+=(Math.min(s,.03)-mura)*(s<mura?.06:.0025);
  if(s>Math.max(.014,mura*3.4)){koneleb+=ms;vaikus=0;if(koneleb>160){clearTimeout(oota);if(raagib){raagib=null;J({type:'interruption',interruption_event:{event_id:id}});}}}
  else{vaikus+=ms;if(vaikus>=480){if(koneleb>160)kysi(mudel);koneleb=0;}}      // half a second of silence means it is Teele's turn
 };
 ws.onclose=()=>{raagib=null;clearTimeout(oota);};
}
// ElevenLabs connection.  The API key is kept only in the memory of this program: it is not written to a file, not logged and never sent back to the page.  Closing the program forgets it.
// With the key the program asks ElevenLabs for a temporary call address (valid for 15 minutes); the page gets only that address.
const API=Deno.args.find(a=>/^--api=http:\/\/127\.0\.0\.1:\d+$/.test(a))?.slice(6)||'https://api.elevenlabs.io';      // --api=http://127.0.0.1:1234 is only for tests on this computer
let uhendus=null;
const vastus=(o,status=200)=>new Response(JSON.stringify(o),{status,headers:{'content-type':TYYP.json,'cache-control':'no-store'}});
async function koneaadress({agent,voti}){
 if(!voti)return {url:'wss://api.elevenlabs.io/v1/convai/conversation?agent_id='+encodeURIComponent(agent)};      // a public agent needs no key
 let r;try{r=await fetch(API+'/v1/convai/conversation/get-signed-url?agent_id='+encodeURIComponent(agent),{headers:{'xi-api-key':voti},signal:AbortSignal.timeout(10000)});}catch{return {viga:'ElevenLabsiga ei saanud ühendust. Kontrolli internetti ja proovi uuesti.'};}
 if(r.status===401||r.status===403){await r.body?.cancel();return {viga:'ElevenLabs ei võtnud API võtit vastu. Kontrolli, et võti on õige ja et sellel on agentide kasutamise õigus.',vali:'voti'};}
 if(r.status===404||r.status===422||r.status===400){await r.body?.cancel();return {viga:'Selle ID-ga agenti ei leitud sinu ElevenLabsi kontolt.',vali:'agent'};}
 if(!r.ok){await r.body?.cancel();return {viga:'ElevenLabs vastas veaga '+r.status+'. Proovi hetke pärast uuesti.'};}
 const u=(await r.json()).signed_url;try{const x=new URL(u);if(x.protocol==='wss:'&&/(^|\.)elevenlabs\.io$/.test(x.hostname))return {url:u};}catch{/* below */}
 return {viga:'ElevenLabs saatis tundmatu kõneaadressi.'};
}
async function uhendusePaaring(q){      // only this page may use it
 if(q.method==='GET')return vastus({agent:uhendus?.agent||'',voti:!!uhendus?.voti});
 if(!/^http:\/\/(localhost|127\.0\.0\.1):8770$/.test(q.headers.get('origin')||'')||!(q.headers.get('content-type')||'').startsWith('application/json'))return vastus({viga:'Keelatud.'},403);
 if(q.method==='DELETE'){uhendus=null;return vastus({});}
 if(q.method!=='POST')return vastus({viga:'Keelatud.'},405);
 let m;try{m=JSON.parse((await q.text()).slice(0,2000));}catch{return vastus({viga:'Vigane päring.'},400);}
 if(m.kone){if(!uhendus)return vastus({viga:'Ühenda kõigepealt ElevenLabs.'},409);const v=await koneaadress(uhendus);return vastus(v,v.url?200:502);}
 const agent=String(m.agent||'').trim(),voti=String(m.voti||'').trim();
 if(!/^(agent_)?[A-Za-z0-9_-]{16,120}$/.test(agent))return vastus({viga:'Agendi ID algab tavaliselt „agent_“ ja selle leiad ElevenLabsis agendi lehelt.',vali:'agent'},400);
 if(voti&&!/^[\x21-\x7e]{16,200}$/.test(voti))return vastus({viga:'API võtmes on tühik või tundmatu märk. Kopeeri see uuesti.',vali:'voti'},400);
 const v=await koneaadress({agent,voti});if(v.viga)return vastus(v,502);
 uhendus={agent,voti};return vastus({agent,voti:!!voti});
}
const vasta1=async q=>{
 const u=new URL(q.url);
 if(!/^(localhost|127\.0\.0\.1):8770$/.test(q.headers.get('host')||''))return new Response('',{status:421});
 if(u.pathname==='/uhendus')return uhendusePaaring(q);
 if(u.pathname==='/harjutus'&&q.headers.get('upgrade')==='websocket'){
  const o=q.headers.get('origin');if(o&&!/^http:\/\/(localhost|127\.0\.0\.1):8770$/.test(o))return new Response('',{status:403});
  const {socket,response}=Deno.upgradeWebSocket(q);harjutus(socket,Math.min(5000,Math.max(0,+u.searchParams.get('mudel')||0)));return response;}
 let p=decodeURIComponent(u.pathname);if(p.endsWith('/'))p+='index.html';if(p.includes('..')||p.includes('\\')||p==='/server.js')return new Response('',{status:400});
 try{const f=await Deno.readFile(new URL('.'+p,W));return new Response(f,{headers:{'content-type':TYYP[p.split('.').pop()]||'application/octet-stream','cache-control':'no-cache'}});}catch{return new Response('Ei leitud',{status:404});}
};
try{Deno.serve({port:PORT,hostname:'127.0.0.1',onListen:()=>console.log('Teele: http://localhost:'+PORT)},vasta1);}
catch(e){if(!(e instanceof Deno.errors.AddrInUse))throw e;console.log('Teele server juba töötab. Ava http://localhost:'+PORT);}

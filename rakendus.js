import {Heli,tahed} from './teele/heli.js';
import {Vestlus} from './teele/vestlus.js';
import {Lava} from './teele/lava.js';
const $=s=>document.querySelector(s),heli=new Heli(),v=new Vestlus(heli),el={mikk:$('#mikk'),olek:$('#olek'),tema:$('#tema'),kuul:$('#temaKuuldav'),tekst:$('#tekst')};
let lava,uh={agent:'',voti:false},server=true,olek='vaba',viimane=0,ootan=0,harjutus=false;
const sek=s=>s.toFixed(1).replace('.',',')+' s';

// ---- what she is doing right now
function seis(uus,tekst){
 olek=uus;lava.olek=uus;ootan=uus==='motleb'?performance.now():0;
 el.olek.textContent=tekst??{vaba:'',yhendab:'Helistan Teelele',kuulab:'Teele kuulab',sina:'Teele kuulab',motleb:'Teele mõtleb',raagib:''}[uus]??'';
 const k=v.on;el.mikk.firstElementChild.textContent=k?'Lõpeta kõne':server?'Räägi Teelega':'Kuula Teelet';el.mikk.toggleAttribute('data-kone',k);
 $('#uhendaNupp').textContent=uh.agent?'ElevenLabs on ühendatud':'Ühenda ElevenLabs';
}
const lahti=()=>innerWidth>innerHeight;

// ---- the chat above the text field: what you said or wrote, and what she answered
const read=$('#read');let ootel='',raagitud=false,elav=null,kirjutatud=null;
const lihtne=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
function rida(kes,s){
 const li=document.createElement('li'),b=document.createElement('b');li.className=kes;b.className='peidus';b.textContent=kes==='mina'?'Sina: ':'Teele: ';li.append(b,document.createElement('span'));
 li.lastChild.textContent=s;while(read.children.length>80)read.firstChild.remove();read.append(li);read.hidden=false;$('#koik').toggleAttribute('data-jutt',true);alla();return li;
}
const alla=()=>{read.scrollTop=read.scrollHeight;};
read.onscroll=()=>read.toggleAttribute('data-veel',read.scrollTop>4);
const puhas=()=>{read.replaceChildren();read.hidden=true;$('#koik').removeAttribute('data-jutt');ootel='';raagitud=false;elav=null;kirjutatud=null;};
const kuuldud=()=>{const n=heli.now();return heli.text.filter(q=>q[0]<=n).map(q=>q[1]).join('').trim();};
function teeleRida(katkes){                           // her answer goes into the chat when she has said it; if you cut in, only the part you heard
 const s=ootel,k=katkes?kuuldud():'';ootel='';if(katkes&&!heli.raagib)heli.text.length=0;if(!s||!(raagitud||heli.raagib)){raagitud=false;elav?.remove();elav=null;return;}
 const t=k&&k.length<s.length-2?k.replace(/[\s,;:]+$/,'')+'…':s,li=elav||rida('teele','');li.lastChild.textContent=t;li.algne=s;elav=null;raagitud=false;alla();
}

// ---- conversation
v.addEventListener('valmis',()=>seis('kuulab','Teele kuulab. Räägi või kirjuta talle.'));
v.addEventListener('mikrofonita',()=>seis(olek,'Mikrofoni ei saa kasutada. Luba see brauseri aadressiribalt või kirjuta Teelele.'));
v.addEventListener('jarjekord',()=>{heli.vaikus(20);seis('yhendab','Teele on teises kõnes. Oota hetk.');});
v.addEventListener('liinil',e=>seis(e.detail?'motleb':'kuulab'));
v.addEventListener('sina',()=>seis('sina'));
v.addEventListener('sinalopp',()=>seis(heli.raagib?'raagib':'motleb'));      // a cough does not stop her
v.addEventListener('tekst',e=>{
 const s=e.detail.s.trim();if(!s)return;
 if(e.detail.kirjas)kirjutatud={s:lihtne(s),t:performance.now()};else if(kirjutatud?.s===lihtne(s)&&performance.now()-kirjutatud.t<8000){kirjutatud=null;return;}      // the agent repeats what you typed; it is in the chat already
 teeleRida(true);const x=read.lastElementChild;
 if(!e.detail.kirjas&&x?.raagitud&&lihtne(s).startsWith(lihtne(x.lastChild.textContent))){x.lastChild.textContent=s;alla();}      // the same sentence, heard further
 else rida('mina',s).raagitud=!e.detail.kirjas;
 if(!heli.raagib&&!v.jark)seis('motleb');
});
v.addEventListener('parandus',e=>{const x=[...read.children].reverse().find(q=>q.algne&&q.algne===e.detail.enne);if(x){x.lastChild.textContent=e.detail.on;alla();}});
v.addEventListener('vastus',e=>{ootel=ootel?ootel+' '+e.detail:e.detail;el.kuul.textContent=e.detail;lava.kysib=/\?\s*$/.test(e.detail);});
v.addEventListener('aeg',e=>{viimane=e.detail;});
v.addEventListener('raagib',()=>{raagitud=true;seis('raagib',viimane?'Vastas '+sek(viimane)+' pärast':'');});
v.addEventListener('katkestus',()=>{teeleRida(true);seis('kuulab');});
v.addEventListener('lopp',e=>{viimane=0;teeleRida(true);seis('vaba',e.detail||'Kõne lõppes.');});
async function helista(url,harj){
 harjutus=harj;kinni();heli.vaikus(20);viimane=0;puhas();await heli.ctx.resume();
 v.alusta(url).catch(()=>{v.lopeta();seis('vaba','Kõnet ei saanud avada.');});seis('yhendab',harj?'Avan harjutusagendi':'Helistan Teelele');
}
async function kone(){
 if(v.on){teeleRida(true);v.lopeta();seis('vaba','Kõne lõppes.');return;}
 if(!uh.agent){ava();return;}
 heli.ctx.resume();
 try{const r=await paring('POST',{kone:1});if(!r.url)throw r;await helista(r.url,false);}catch(e){seis('vaba',e.viga||'Kõnet ei saanud avada.');}
}
el.mikk.onclick=()=>server?kone():document.querySelector('[data-klipp=tervitus]').click();      // without the server (for example on GitHub Pages) there are only the two ready-made clips
$('#kirjuta').onsubmit=async e=>{
 e.preventDefault();const s=el.tekst.value.trim();if(!s)return;
 if(!v.on){await kone();if(!v.on)return;await new Promise(r=>{const f=()=>{v.removeEventListener('valmis',f);v.removeEventListener('lopp',f);r();};v.addEventListener('valmis',f);v.addEventListener('lopp',f);});}
 if(v.kirjuta(s))el.tekst.value='';
};

// ---- ready-made clips
const klipid={};
for(const b of document.querySelectorAll('[data-klipp]'))b.onclick=async()=>{
 const n=b.dataset.klipp;if(v.on){v.lopeta();}heli.vaikus(20);const c=heli.ctx;await c.resume();
 const [h,j]=klipid[n]??=await Promise.all([fetch('heli/'+n+'.wav').then(r=>r.arrayBuffer()).then(a=>c.decodeAudioData(a)),fetch('heli/'+n+'.json').then(r=>r.json())]);
 heli.text.length=0;const t=heli.lisa(h.getChannelData(0),h.sampleRate,c.currentTime+.30);tahed(j.chars,j.char_start_times_ms,j.char_durations_ms,t,heli.cues,heli.text);heli.ver++;
 el.kuul.textContent=j.tekst;lava.kysib=false;lava.tervitab=n==='tervitus';seis('raagib','');
};

// ---- ElevenLabs connection screen
const vorm=$('#uhVorm'),viga=$('#uhViga'),agent=$('#agent'),voti=$('#voti');
async function paring(method,keha){const r=await fetch('/uhendus',{method,headers:keha?{'content-type':'application/json'}:{},body:keha&&JSON.stringify(keha)});return r.json();}
function ava(){
 if(v.on){v.lopeta();}agent.value=uh.agent;voti.value='';veateade('');voti.placeholder=uh.voti?'Võti on olemas. Uue sisestamisel vahetub see välja.':'';$('#unusta').hidden=!uh.agent;
 $('#uhendus').hidden=false;$('#koik').hidden=true;lava.klaas.koik=.92;agent.focus();
}
function kinni(){if($('#uhendus').hidden)return;$('#uhendus').hidden=true;$('#koik').hidden=false;lava.klaas.koik=0;voti.value='';el.mikk.focus({preventScroll:true});}
function veateade(s,vali){viga.textContent=s;for(const i of [agent,voti])i.toggleAttribute('aria-invalid',false);if(vali){const i=$('#'+vali);i.setAttribute('aria-invalid','true');i.focus();}}
vorm.onsubmit=async e=>{
 e.preventDefault();const n=vorm.querySelector('.pea');
 if(!agent.value.trim()){veateade('Sisesta agendi ID.','agent');return;}
 n.disabled=true;n.textContent='Kontrollin';veateade('');
 try{const r=await paring('POST',{agent:agent.value,voti:voti.value});if(r.viga){veateade(r.viga,r.vali);return;}uh=r;voti.value='';kinni();seis('vaba','ElevenLabs on ühendatud. Vajuta mikrofonil „Räägi Teelega“.');}
 catch{veateade('Teele server ei vasta. Ava leht failist „Ava Teele.cmd“.');}
 finally{n.disabled=false;n.textContent='Ühenda';}
};
$('#uhendaNupp').onclick=ava;$('#tagasi').onclick=kinni;
$('#unusta').onclick=async()=>{await paring('DELETE').catch(()=>{});uh={agent:'',voti:false};agent.value='';voti.value='';$('#unusta').hidden=true;voti.placeholder='';seis('vaba','');};
$('#naita').onclick=e=>{const on=voti.classList.toggle('nahtav');e.currentTarget.setAttribute('aria-pressed',on);e.currentTarget.textContent=on?'Peida':'Näita';};
$('#harjuta').onclick=()=>helista('ws://'+location.host+'/harjutus',true);
$('#uhendus').addEventListener('keydown',e=>{
 if(e.key==='Escape')kinni();
 if(e.key==='Tab'){const f=[...vorm.querySelectorAll('input,button')].filter(x=>!x.hidden&&!x.disabled),a=f[0],b=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();b.focus();}else if(!e.shiftKey&&document.activeElement===b){e.preventDefault();a.focus();}}
});

// ---- every frame: her words appear as she says them
let naidatud='';
function kaader(dt){
 const n=heli.now()+.06;let s='';
 if(heli.raagib||heli.text.length){let i=0;while(i<heli.text.length&&heli.text[i][0]<=n)i++;let j=i;while(j<heli.text.length&&heli.text[j][1]!==' ')j++;s=heli.text.slice(0,i?j:0).map(q=>q[1]).join('').trimStart();
  if(v.on&&ootel&&raagitud&&s&&!lahti()){elav||=rida('teele','');const x=elav.lastChild;if(x.textContent!==s){x.textContent=s;alla();}}      // narrow window: she speaks straight into the chat
  const L=s.match(/[^.!?]+[.!?]*\s*/g)||[];while(L.length>1&&L.join('').length>90)L.shift();s=L.join('');}
 if(s!==naidatud){naidatud=s;el.tema.textContent=s;}
 if(olek==='raagib'&&!heli.raagib&&heli.kuni&&n>heli.kuni+.1){heli.kuni=0;lava.lopetas();teeleRida(false);setTimeout(()=>{if(!heli.raagib)heli.text.length=0;},v.on?700:2600);seis(v.on?'kuulab':'vaba',v.on?undefined:'');}
}
try{
 lava=new Lava($('#aken'),heli,v);await lava.lae();lava.kaader=kaader;lava.kaivita();$('#laeb').hidden=true;$('#koik').hidden=false;
 uh=await paring('GET').catch(()=>{server=false;return uh;});document.body.toggleAttribute('data-naidis',!server);seis('vaba','');
}catch(e){console.error(e);$('#laeb').textContent='Teelet ei saanud laadida. See leht vajab brauserit, kus WebGL 2 on sisse lülitatud.';}
Object.assign(window,{teele:{lava,heli,v}});

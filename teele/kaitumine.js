// What a living person does without thinking: breathes, blinks, sways, looks at you, nods, answers a smile.  The movements and their sizes come from the video (Teele-10/kone10.py).
import {rada,suu} from './kone.js';
import {Pilk} from './pilk.js';
const {sin,PI,max,min,exp,sqrt,log,cos,random}=Math,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,sm=x=>{x=clamp(x);return x*x*(3-2*x);},gauss=()=>sqrt(-2*log(1-random()))*cos(2*PI*random());
const NIMED=['eyeBlink','eyeSquint','eyeLookDown','eyeLookIn','eyeWide','eyeLookOut','eyeLookUp','browDown','browOuterUp','mouthUpperUp','mouthLowerDown','mouthSmile','mouthDimple','mouthStretch','mouthPress','noseSneer','cheekSquint'],YKS=['browInnerUp','jawOpen','mouthClose','mouthRollUpper','mouthRollLower','mouthPucker','mouthFunnel','mouthLeft','mouthRight','mouthShrugLower'];
class Pehme{constructor(v,t){this.v=v;this.x=v;this.t=t;}samm(siht,dt){const k=1-exp(-dt/(this.t*.5));this.x+=(siht-this.x)*k;this.v+=(this.x-this.v)*k;return this.v;}}      // soft start and soft end
const RAAD=.121,ALUS={Left:[.23334506,.28829661,1],Right:[-.25296833,.28445920,-1]},LENS=[-.05,-6.133,.795],DEG=180/PI,nurk=(x,y,z)=>[Math.atan2(x,-y)*DEG,Math.atan2(z,Math.hypot(x,y))*DEG];
export function siht(M,cam,gx,gy,V,bl){                    // both eyes aimed exactly at the lens; gx, gy: degrees past it.  M: head matrix [r00..r22, t]
 const d=[cam[0]-M[9],cam[1]-M[10],cam[2]-M[11]],c=[0,1,2].map(i=>M[i]*d[0]+M[3+i]*d[1]+M[6+i]*d[2]);
 for(const s of ['Left','Right']){const [x0,z0,sg]=ALUS[s],[a0,b0]=nurk(LENS[0]-x0,LENS[1]+.85,LENS[2]-z0),[a,b]=nurk(c[0]-x0,c[1]+.85,c[2]-z0),o=RAAD*sin((a-a0+gx)/DEG)/.045*sg,z=RAAD*sin((b-b0+gy)/DEG);V['eyeLookOut'+s]=clamp(o);V['eyeLookIn'+s]=clamp(-o);V['eyeLookUp'+s]=clamp(z/.036);V['eyeLookDown'+s]=clamp(-z/.032)*(1-.9*bl);}
}
export function peamaatriks(pit,rol,yaw,tx,tz,C){           // degrees; turns around the top of the neck
 const a=pit/DEG,b=rol/DEG,c=yaw/DEG,ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),cc=cos(c),sc=sin(c),R=[cc*cb,cc*sb*sa-sc*ca,cc*sb*ca+sc*sa,sc*cb,sc*sb*sa+cc*ca,sc*sb*ca-cc*sa,-sb,cb*sa,cb*ca];
 return [...R,...[0,1,2].map(i=>C[i]-(R[i*3]*C[0]+R[i*3+1]*C[1]+R[i*3+2]*C[2])+(i===0?tx:i===2?tz:0))];
}
export class Kaitumine{
 constructor(heli){
  this.h=heli;this.t=random()*40;this.p={greet:new Pehme(0,.45),joy:new Pehme(0,.9),listen:new Pehme(0,.4),think:new Pehme(0,.3),talk:new Pehme(0,.25),ask:new Pehme(0,.3),loud:new Pehme(0,.12),sulev:new Pehme(0,.07),em:new Pehme(0,.12),hx:new Pehme(0,.34),hy:new Pehme(0,.34),pit:new Pehme(0,.07)};
  this.pilk=new Pilk();this.bt=1.4;this.b=null;this.noogud=[];this.ng=0;this.hx=0;this.hy=0;this.ver=-1;this.Q=[];this.olek='vaba';this.oa=0;this.naer=0;this.tervitus=0;this.V={};
 }
 noogu(a,d=0){this.noogud.push([this.t+d,a]);}
 pilguta(k=1,c=.08,h=.03,o=.17){if(!this.b)this.b=[this.t,k,c,h,o];}
 samm(dt,olek,kysib,kaamera,tsenter){
  const t=this.t+=dt,h=this.h,p=this.p,V=this.V,H=h.now()+.02,si=(f,q)=>sin(2*PI*f*t+q),raagib=h.raagib;for(const n of NIMED)V[n+'Left']=V[n+'Right']=0;for(const n of YKS)V[n]=0;const add=(n,v)=>{V[n+'Left']+=v;V[n+'Right']+=v;};
  if(olek!==this.olek){                                  // small reactions when something changes
   if(olek==='sina'){this.pilguta(.97);this.naer=0;}
   if(olek==='motleb'){if(random()<.6)this.noogu(1.3,.05);}
   if(olek==='raagib'&&this.olek==='motleb')this.pilguta(1,.07,.02,.15);
   this.olek=olek;this.oa=t;
  }
  const lk=raagib?h.vali(H):0,loud=p.loud.samm(lk,dt),em=clamp((loud-p.em.v)*2.6);p.em.samm(loud,dt);const talk=p.talk.samm(raagib?1:0,dt),listen=p.listen.samm(olek==='sina'||olek==='kuulab'?1:0,dt),think=p.think.samm(olek==='motleb'?1:0,dt),greet=p.greet.samm(t<this.tervitus?1:0,dt),joy=p.joy.samm(t>this.naer-1.3&&t<this.naer?1:0,dt),ask=p.ask.samm(raagib&&kysib&&h.kuni-H<1.1?.55:0,dt);
  // mouth from the sounds
  if(this.ver!==h.ver||h.cues.length!==this.nc){this.ver=h.ver;this.nc=h.cues.length;this.Q=rada(h.cues);}
  const s=suu(h.cues,this.Q,H,loud,V),y=1-.95*clamp(V.mouthPucker/.45);
  add('mouthSmile',y*(.12+.33*greet+.17*joy+.07*listen+.04*think+.08*ask));V.mouthSmileLeft*=1.11;add('cheekSquint',.05+.26*greet+.29*joy);add('eyeSquint',.07+.04*talk+.13*greet+.136*joy);add('mouthDimple',.02*greet+.04*joy);
  V.browInnerUp+=.07*greet+.15*ask+.10*listen+.04*joy+.07*em+.05*think;add('browOuterUp',.22*greet+.34*ask+.03*joy+.10*em+.05*listen);V.browOuterUpLeft*=1.15;add('browDown',.06*think);add('eyeWide',.10+.02*greet+.04*listen);
  V.jawOpen+=.022*think;add('mouthLowerDown',.02*think);
  const vaik=1-talk;add('mouthPress',vaik*.05*max(0,si(.19,.7)+.5*si(.37,2.1)));V.mouthLeft+=vaik*.05*max(0,si(.13,.2));V.mouthRight+=vaik*.05*max(0,-si(.13,.2));V.mouthRollLower+=vaik*.05*max(0,si(.16,3));
  const br=.5-.5*cos(2*PI*t/3.9);add('noseSneer',.02*br);
  // eyes: mostly with you, from one of your eyes to the other and to your mouth, sometimes away for a moment (pilk.js)
  const [gx,gy]=this.pilk.samm(t,olek,greet>.3||t>this.naer-1.6&&t<this.naer+.4,()=>this.pilguta(.95)),hx=p.hx.samm(this.pilk.pea[0],dt),hy=p.hy.samm(this.pilk.pea[1],dt);
  if(t>this.bt){this.bt=t+(raagib?1.6:2.2)+random()*2.9;this.pilguta(1,.08+random()*.02,.02+random()*.03,.15+random()*.07);if(random()<.12)this.bt=t+.42;}
  let bl=0;if(this.b){const [b,k,c,g,o]=this.b,u=t-b;bl=k*sm(min(u/c,(c+g+o-u)/o));if(u>c+g+o)this.b=null;}
  for(const q of ['Left','Right'])for(const k of ['eyeSquint','eyeWide'])V[k+q]*=1-.9*bl;add('eyeBlink',bl);
  // head
  if(raagib&&em>.45&&t>this.ng){this.ng=t+.75+random()*.9;this.noogu(1.2+random()*.8,.03);}
  if(olek==='sina'&&t>this.ng){this.ng=t+2.4+random()*2.6;this.noogu(1.1+random()*.6);}
  let n=0;this.noogud=this.noogud.filter(([a,k])=>{const u=t-a-.2;n+=k*exp(-.5*(u/.13)**2)-.4*k*exp(-.5*((u-.32)/.16)**2);return u<1.2;});
  const yaw=.8*si(.11,.4)+.45*si(.23,2)+.25*si(.41,1)+hx-1*ask,pit=3+p.pit.samm(.5*si(.13,1.1)+.3*si(.29,.2)-hy-1.3*greet+1.5*ask+n+talk*.5*si(.9,.3)*loud+.5*listen,dt),rol=.6*si(.09,2.2)+.3*si(.21,.5)+2.6*ask+1*joy-1*think+.5*listen;
  const sw=.006*si(.09,0),M=peamaatriks(pit,rol,yaw,sw,.010*br,tsenter);siht(M,kaamera,gx,gy,V,bl);
  for(const k in V)if(V[k]<0)V[k]=0;
  return {V,M,sulg:s.sulg,keel:[clamp(s.yles,0,2),s.selg,s.ette],keha:[sw*.9,.013*br,.12*rol/DEG],sway:[sw,.010*br],bl};
 }
}

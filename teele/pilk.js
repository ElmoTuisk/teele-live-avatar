// Where Teele looks.  Living eyes never rest on one point: they jump between your two eyes and your mouth, tremble a little inside every stop, and now and then leave you for a moment and come back, often with a blink.
// Degrees past the lens: x to her left, y up.  A jump takes 21 ms + 2.2 ms per degree, as in people.
const {min,max,hypot,random,sin}=Math,vahe=(a,b)=>a+random()*(b-a),mj=u=>{u=min(1,max(0,u));return u*u*u*(10+u*(6*u-15));};
//            seconds between looks away, how long, how far to the side, share of looks at the mouth
const VIIS={vaba:[4.5,9,.6,1.4,4,8,.12],kuulab:[7,13,.4,.8,3,5,.24],sina:[8,15,.35,.7,3,5,.30],motleb:[.2,.45,.7,1.5,5,8,.05],raagib:[3,6.5,.4,.9,3.5,6.5,.10]};
export class Pilk{
 constructor(){this.a=[0,0];this.b=[0,0];this.t0=-9;this.k=.03;this.jrg=.4;this.eemal=false;this.eemale=3;this.olek='vaba';this.silm=1;this.v=[0,0];this.pea=[0,0];this.suund=1;}
 hype(t,x,y,k){this.a=[...this.v];this.b=[x,y];this.t0=t;const d=hypot(x-this.a[0],y-this.a[1]);this.k=.021+.0022*d;this.jrg=t+k;return d;}
 naole(t,suu,k){                                    // one of your eyes, usually the other one than before, or your mouth
  this.eemal=false;let x,y;if(random()<suu){x=vahe(-.5,.5);y=vahe(-2.9,-2.1);}else{if(random()<.78)this.silm=-this.silm;x=this.silm*vahe(1.35,2.0);y=vahe(.1,.9);}return this.hype(t,x,y,k??vahe(.35,.75)+(random()<.3?vahe(.3,.9):0));}
 korvale(t,V){                                      // a short look past you
  this.eemal=true;if(random()<.6)this.suund=-this.suund;const x=this.suund*vahe(V[4],V[5]),y=this.olek==='motleb'?(random()<.6?vahe(1.5,3.2):vahe(-3.5,-2)):vahe(-3,1.6);return this.hype(t,x,y,vahe(V[2],V[3]));}
 samm(t,olek,rahulik,pilguta){                      // rahulik: she smiles or greets, so she stays with you
  const V=VIIS[olek]||VIIS.vaba;
  if(olek!==this.olek){this.olek=olek;this.eemale=t+vahe(V[0],V[1]);if(this.eemal&&olek!=='motleb'||olek==='sina'||olek==='raagib')this.jrg=min(this.jrg,t+.06);}
  if(t>this.jrg){let d;
   if(!this.eemal&&!rahulik&&t>this.eemale){d=this.korvale(t,V);this.eemale=t+vahe(V[0],V[1])+(olek==='motleb'?1:0);}
   else if(this.eemal&&random()<.35&&olek!=='sina'){d=this.hype(t,this.b[0]+vahe(-1.6,1.6),this.b[1]+vahe(-1,1),vahe(.25,.55));this.eemal=random()<.35;if(!this.eemal){this.jrg=t+.35;}}
   else d=this.naole(t,V[6]);
   if(d>4&&random()<.55)pilguta();}
  const u=mj((t-this.t0)/this.k);for(const i of [0,1])this.v[i]=this.a[i]+(this.b[i]-this.a[i])*u;
  const f=.32*(hypot(...this.b)>3.2?1:.35);this.pea=[this.b[0]*f,this.b[1]*f*.65];     // the head follows a look away a little, late and softly
  return [this.v[0]+.10*sin(t*4.1)+.07*sin(t*9.7+1),this.v[1]+.08*sin(t*3.3+2)+.05*sin(t*8.3)];
 }
}

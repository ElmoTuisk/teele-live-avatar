// Shape of the face at this moment: followers, round corners of the open mouth, closed lips (same rules as abi/suu_lahend.py), then every slider moves its points.
const c01=v=>v<0?0:v>1?1:v,st=(v,a,b)=>{const t=c01((v-a)/(b-a));return t*t*(3-2*t);},lim=(v,m)=>v<-m?-m:v>m?m:v;
const sile=a=>{const n=a.length,o=new Float64Array(n);for(let i=0;i<n;i++)o[i]=(a[i?i-1:0]+2*a[i]+a[i<n-1?i+1:n-1])/4;return o;};
export function jargijad(V){
 const j=V.jawOpen,p=V.mouthPucker,u=c01((p-.40)/.28);V['10 lõug kaasa']=j;V['10 suunurk']=Math.max(0,j-.04)*Math.max(0,1-1.6*p);V['10 ümar O']=Math.min(1,2*p)*Math.min(1.4,5*j)*(1-u);V['10 ümar U']=u*Math.min(1.2,10*j);
 for(const [s,q] of [['Left','V'],['Right','P']]){V['Laug • '+q]=V['eyeBlink'+s];V['10 naeratus '+s]=V['mouthSmile'+s];V['10 posk '+s]=V['cheekSquint'+s];V['10 naeruvolt '+s]=Math.min(1.1,1.8*Math.max(0,V['mouthSmile'+s]-.12)+.3*Math.max(0,V['cheekSquint'+s]-.05));}
 return V;
}
export class Suu{
 constructor(m,A){                                   // m: teele.json, A: number blocks
  const n=this.n=m.nimed,P=this.P=m.paare;this.B=A.huul_B;this.G=A.huul_G;this.Pk=A.huul_Pk;this.Pa=A.huul_Pa;this.Po=A.huul_Po;const f=t=>n.map((k,i)=>k.startsWith(t)?i:-1).filter(i=>i>=0);
  this.kor=f('10 suunurk korgus');this.kaa=f('10 suunurk kaader');this.kok=f('10 huuled kokku');this.VK=new Set([...this.kor,...this.kaa,...this.kok]);const B=this.B,x=this.x=new Float64Array(P);let a=1e9,b=-1e9;for(let i=0;i<P;i++){x[i]=(B[i*2]+B[(P+i)*2])/2;a=Math.min(a,x[i]);b=Math.max(b,x[i]);}
  this.xc=(a+b)/2;this.u=x.map(v=>Math.abs(v-this.xc)/((b-a)/2));this.kesk=[];for(let i=0;i<P;i++)if(Math.abs(B[i*2])<10.5)this.kesk.push(i);
  this.keskm=n.map((k,i)=>this.kesk.reduce((q,j)=>q+this.g(i,0,j,1)-this.g(i,1,j,1),0)/this.kesk.length);this.mc=n.indexOf('mouthClose');this.vaba=n.map(k=>!/^(10 suunurk|10 ümar|10 na|10 posk|mouthClose|Laug|eyeLook)/.test(k));
  this.jrk=[-1,1].map(sd=>[...x.keys()].filter(i=>Math.sign(x[i]-this.xc)===sd));
 }
 g(k,yl,i,c){return this.G[((k*2+yl)*this.P+i)*2+c];}
 lahenda(V,seal){
  jargijad(V);const {n,P,u,G,B}=this;let m=0;for(let k=0;k<n.length;k++)if(this.vaba[k]&&!this.VK.has(k)){const v=V[n[k]];if(v>1e-5)m+=c01(v)*this.keskm[k];}
  V.mouthClose=V.mouthClose*(1-seal)+seal*c01((m+.45)/-this.keskm[this.mc]);
  const zu=new Float64Array(P),zl=new Float64Array(P),xd=new Float64Array(P);for(let i=0;i<P;i++){zu[i]=B[i*2+1];zl[i]=B[(P+i)*2+1];xd[i]=(B[i*2]+B[(P+i)*2])/2;}
  for(let k=0;k<n.length;k++){if(this.VK.has(k))continue;const v=V[n[k]];if(!v||Math.abs(v)<1e-5)continue;const o=k*4*P;for(let i=0;i<P;i++){zu[i]+=v*G[o+i*2+1];zl[i]+=v*G[o+(P+i)*2+1];xd[i]+=v*(G[o+i*2]+G[o+(P+i)*2])/2;}}
  const mean=(a,l)=>{let s=0,c=0;for(let i=0;i<P;i++)if(u[i]<l){s+=a[i];c++;}return s/c;},gap=zu.map((v,i)=>v-zl[i]),mid=mean(gap,.30),on=st(mid,1.2,3)*(1-st(V.mouthPucker,.12,.40)),xm=mean(xd,.10),zu0=mean(zu,.12),zl0=mean(zl,.12),D=zu0-zl0,K=new Float64Array(P),W=new Float64Array(P);
  const kirj=(ids,M,a)=>ids.map((k,r)=>{let s=0;for(let i=0;i<P;i++)s+=M[r*P+i]*a[i];V[n[k]]=s;return s;}),maha=(ids,c)=>ids.forEach((k,r)=>{for(let i=0;i<P;i++)gap[i]-=c[r]*(this.g(k,1,i,1)-this.g(k,0,i,1));});
  if(on>.001){const lai=c01((V.mouthStretchLeft+V.mouthStretchRight)/2/.30),zc=zu0-(.44-.07*lai*(1-st(D,9.5,13)))*D;
   this.jrk.forEach((q,s)=>{const sd=s?1:-1;let mx=1e-6;for(const i of q)mx=Math.max(mx,(xd[i]-xm)*sd);for(const i of q){const ud=(xd[i]-xm)*sd/mx*(s?.98/.94:1),q_=c01(ud/.98),tu=zu0-(zu0-zc)*Math.pow(q_,3.4),tl=zl0+(zc-zl0)*(1-Math.pow(1-q_*q_,.62)),tail=.03*st(ud,.97,1),w=st(ud,.38,.60)*on,du=lim((tu-tail-zu[i])*w,3),dl=lim((tl+tail-zl[i])*w,3);K[i]=(du+dl)/2;W[i]=dl-du;}});
   kirj(this.kor,this.Pk,sile(K));maha(this.kaa,kirj(this.kaa,this.Pa,sile(W)));}
  else for(const k of [...this.kor,...this.kaa])V[n[k]]=0;
  const rest=1-st(mid,.5,2),need=gap.map((g,i)=>Math.min(2.2,Math.max(Math.max(0,g+.30)*rest,Math.max(0,g+.55)*seal)*Math.min(1,Math.max(.35,(1.02-u[i])/.06)))),pk=need.map((v,i)=>i&&i<P-1?Math.max(need[i-1],v,need[i+1]):v);maha(this.kok,kirj(this.kok,this.Po,sile(pk)));this.vahe=gap;return V;
 }
}
export function liiguta(alus,out,V,nimed,plokk){       // sliders -> points
 out.set(alus);
 for(const [k,s,I,Dl] of plokk){const v=V[k];if(!v||Math.abs(v)<1e-4)continue;const f=v*s/32767;for(let a=0,b=0;a<I.length;a++,b+=3){const j=I[a]*3;out[j]+=f*Dl[b];out[j+1]+=f*Dl[b+1];out[j+2]+=f*Dl[b+2];}}
}
const c1=c01;
export function suusisu(alus,out,V,K,liik,keelI,keelD){  // teeth, gums, tongue; K: tip up, back up, forward
 out.set(alus);const j=V.jawOpen,p=V.mouthPucker,n=keelI.length,a1=c1((j-.10)/.09);
 for(let s=0;s<3;s++){const v=K[s];if(Math.abs(v)>1e-4)for(let i=0,o=s*n*3;i<n;i++,o+=3){const q=keelI[i]*3;out[q]+=v*keelD[o];out[q+1]+=v*keelD[o+1];out[q+2]+=v*keelD[o+2];}}
 const kz=-a1*.00952,ky=.00762*a1*(1-Math.min(1,1.5*K[0])),hz=-a1*.00667-c1((j-.05)/.07)*Math.min(1,p/.45)*.02286,c=Math.cos(.423*j),s=Math.sin(.423*j),oy=-.153-.033*j,oz=.086-.028*j;
 for(let i=0;i<liik.length;i++){const l=liik[i];if(!l)continue;const q=i*3;let y=out[q+1]+.153,z=out[q+2]-.086;if(l===2)z+=hz;if(l===3){z+=kz;y+=ky;}out[q+1]=c*y-s*z+oy;out[q+2]=s*y+c*z+oz;}
}

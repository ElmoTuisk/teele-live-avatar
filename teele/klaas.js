// The window between you and Teele.  It is a cold evening on her side: the pane mists over when the connection screen is open and dries when it is closed.
const VS=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const NOISE=`float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return .5*nz(p)+.3*nz(p*2.1+7.)+.2*nz(p*4.3+3.);}`;
const UDU=`#version 300 es
precision highp float;uniform sampler2D u;uniform vec2 px;uniform vec4 puhu;uniform float dt,koik,kuiv,asp,t;out vec4 o;${NOISE}
void main(){vec2 q=gl_FragCoord.xy*px;float m=texture(u,q).r;float s=(texture(u,q+vec2(px.x,0)).r+texture(u,q-vec2(px.x,0)).r+texture(u,q+vec2(0,px.y)).r+texture(u,q-vec2(0,px.y)).r)*.25;
 vec2 d=(q-puhu.xy)*vec2(asp,1.);float n=fb(q*vec2(asp,1.)*5.+t*.02),r=length(d*vec2(.72,1.))+(n-.5)*.16;
 m+=(s-m)*min(1.,dt*1.2);
 m+=puhu.w*dt*smoothstep(puhu.z,puhu.z*.25,r)*(1.-m);                                   // breath
 m-=dt*kuiv*(.35+1.3*(1.-smoothstep(.25,.95,m)))*(.7+.6*n);                               // thin mist at the rim dries first
 m+=(koik-m)*step(.001,koik)*min(1.,dt*(1.6+1.4*n));                                       // the whole pane mists over on the connection screen
 o=vec4(clamp(m,0.,1.),0,0,1);}`;
const VAIKE=`#version 300 es
precision highp float;uniform sampler2D u;uniform vec2 px,d;out vec4 o;void main(){vec2 q=gl_FragCoord.xy*px;vec4 s=texture(u,q)*.227;s+=(texture(u,q+d*1.385)+texture(u,q-d*1.385))*.316;s+=(texture(u,q+d*3.231)+texture(u,q-d*3.231))*.0703;o=s;}`;
const LOPP=`#version 300 es
precision highp float;uniform sampler2D pilt,hagu,udu;uniform vec2 px;uniform float asp,t;out vec4 o;${NOISE}
void main(){vec2 q=gl_FragCoord.xy*px;vec3 c=texture(pilt,q).rgb;float m=texture(udu,q).r;
 if(m>.004){vec2 g=q*vec2(asp,1.);float tera=h(floor(g*620.))*.5+nz(g*260.)*.5,laik=fb(g*7.);
  float a=smoothstep(.02,.75,m+.16*(laik-.5)*step(.03,m));a*=.93+.07*tera;
  vec3 b=texture(hagu,q+(tera-.5)*.004).rgb;float l=dot(b,vec3(.3,.59,.11));vec3 u=mix(b,vec3(l),.25)*.52+vec3(.245,.262,.292)+(tera-.5)*.030;
  c=mix(c,u,a*.94);}
 o=vec4(c,1);}`;
export class Klaas{
 constructor(gl){
  this.gl=gl;const P=this.P={};const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x;};
  for(const [n,s] of [['udu',UDU],['vaike',VAIKE],['lopp',LOPP]]){const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,s));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));P[n]=p;p.u=new Proxy({},{get:(o,k)=>o[k]??=gl.getUniformLocation(p,k)});}
  this.vao=gl.createVertexArray();this.puhu=0;this.x=.22;this.y=.42;this.raadius=.44;this.koik=0;this.kuiv=.8;this.i=0;
 }
 siht(w,h,half){const gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);if(half)gl.texImage2D(gl.TEXTURE_2D,0,gl.R16F,w,h,0,gl.RED,gl.HALF_FLOAT,null);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
  const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);return {t,f,w,h};}
 suurus(w,h,dpr){if(this.w===w&&this.h===h)return;const gl=this.gl;for(const s of [...(this.U||[]),...(this.H||[])]){gl.deleteTexture(s.t);gl.deleteFramebuffer(s.f);}
  this.w=w;this.h=h;this.dpr=dpr;gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float');const u=360,v=Math.max(80,Math.round(u*w/h));this.U=[this.siht(v,u,1),this.siht(v,u,1)];const a=Math.round(w/8),b=Math.round(h/8);this.H=[this.siht(a,b),this.siht(a,b)];}
 joonista(pilt,dt,t){                                // pilt: texture with the finished picture of Teele
  const gl=this.gl,P=this.P,b=(p,...T)=>{gl.useProgram(p);T.forEach(([n,x],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x);gl.uniform1i(p.u[n],i);});},tee=(f,w,h)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,w,h);gl.drawArrays(gl.TRIANGLES,0,3);};
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindVertexArray(this.vao);
  let c,u=P.udu.u;const k=Math.min(6,Math.max(1,Math.ceil(dt/.05)));      // a slow frame is split, so the mist gathers at the same pace on every computer
  for(let i=0;i<k;i++){const a=this.U[this.i];c=this.U[this.i^=1];b(P.udu,['u',a.t]);gl.uniform2f(u.px,1/c.w,1/c.h);gl.uniform4f(u.puhu,this.x,this.y,this.raadius,this.puhu);gl.uniform1f(u.dt,Math.min(dt/k,.05));gl.uniform1f(u.koik,this.koik);gl.uniform1f(u.kuiv,this.kuiv);gl.uniform1f(u.asp,this.w/this.h);gl.uniform1f(u.t,t);tee(c.f,c.w,c.h);}
  const [A,B]=this.H,h=P.vaike.u;for(const [src,dst,x,y] of [[pilt,A,2/A.w,0],[A.t,B,0,2/A.h],[B.t,A,3.5/A.w,0],[A.t,B,0,3.5/A.h]]){b(P.vaike,['u',src]);gl.uniform2f(h.px,1/A.w,1/A.h);gl.uniform2f(h.d,x,y);tee(dst.f,A.w,A.h);}
  b(P.lopp,['pilt',pilt],['hagu',B.t],['udu',c.t]);u=P.lopp.u;gl.uniform2f(u.px,1/this.w,1/this.h);gl.uniform1f(u.asp,this.w/this.h);gl.uniform1f(u.t,t);tee(null,this.w,this.h);
 }
}

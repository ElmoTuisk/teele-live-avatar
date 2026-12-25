# The last step of the mouth for one or many frames at once: shapes that follow others, round corners of the open mouth, closed lips.  Same rules as Teele-10/kone10.py + kokku10.py, but nothing is stored per frame,
# so it also works live.  teele/nagu.js does exactly the same; abi/kontroll_suu.py compares the two.
import numpy as np
c01=lambda v:np.clip(v,0,1); st=lambda v,a,b:(lambda t:t*t*(3-2*t))(c01((v-a)/(b-a))); K3=np.array([1,2,1.])/4
sile=lambda A:np.apply_along_axis(lambda v:np.convolve(np.pad(v,1,mode='edge'),K3,'valid'),1,A)
def jargijad(V):      # shapes that follow others
    j,p=V['jawOpen'],V['mouthPucker']; u=c01((p-.40)/.28); V['10 lõug kaasa']=j; V['10 suunurk']=np.maximum(0,j-.04)*np.maximum(0,1-1.6*p); V['10 ümar O']=np.minimum(1,2*p)*np.minimum(1.4,5*j)*(1-u); V['10 ümar U']=u*np.minimum(1.2,10*j)
    for s,q in(('Left','V'),('Right','P')): V['Laug • '+q]=V['eyeBlink'+s]; V['10 naeratus '+s]=V['mouthSmile'+s]; V['10 posk '+s]=V['cheekSquint'+s]; V['10 naeruvolt '+s]=np.minimum(1.1,1.8*np.maximum(0,V['mouthSmile'+s]-.12)+.3*np.maximum(0,V['cheekSquint'+s]-.05))
    return V
class Suu:
    def __init__(s,names,B,G):      # B: rest place of the lip points (2,P,2): upper/lower, x/z in mm;  G: (shape,2,P,2) how each shape moves them, mm
        s.n=list(names); s.B=B; s.G=dict(zip(s.n,G)); x=B[:,:,0].mean(0); s.xc=(x.min()+x.max())/2; s.x=x; s.u=np.abs(x-s.xc)/((x.max()-x.min())/2)
        s.VK=[k for k in s.n if k.startswith('10 suunurk k') or k.startswith('10 huuled kokku')]; b=lambda t:[k for k in s.n if k.startswith(t)]; s.kor,s.kaa,s.kok=b('10 suunurk korgus'),b('10 suunurk kaader'),b('10 huuled kokku')
        s.Pk=np.linalg.pinv(np.stack([s.G[k][:,:,1].mean(0) for k in s.kor],1),rcond=.02); gz=lambda k:s.G[k][1,:,1]-s.G[k][0,:,1]; s.Ka=np.stack([gz(k) for k in s.kaa],1); s.Pa=np.linalg.pinv(s.Ka,rcond=.02); s.Ko=np.stack([gz(k) for k in s.kok],1); s.Po=np.linalg.pinv(s.Ko,rcond=.02)
        s.kesk=np.abs(B[0,:,0])<.10*105
    def lahenda(s,V,seal):      # V: value of every shape, arrays of length F
        F=len(seal); V=jargijad(V); seal=np.asarray(seal,'f8'); src=[k for k in s.n if k not in s.VK and k in V and np.abs(V[k]).max()>1e-5]
        # M and B: mouthClose takes away exactly the gap that the other sliders leave (jaw shape included)
        kaas=lambda k:s.G[k][0,:,1]-s.G[k][1,:,1]; m=sum(c01(V[k])*kaas(k)[s.kesk].mean() for k in src if not k.startswith(('10 suunurk','10 ümar','10 na','10 posk','mouthClose','Laug','eyeLook')))
        V['mouthClose']=V['mouthClose']*(1-seal)+seal*c01((m+.45)/-kaas('mouthClose')[s.kesk].mean()); src=list(dict.fromkeys(src+['mouthClose']))
        P=s.B[None]+sum(V[k][:,None,None,None]*s.G[k][None] for k in src); zu,zl=P[:,0,:,1],P[:,1,:,1]; xd=P[:,:,:,0].mean(1); gap=zu-zl; mid=gap[:,s.u<.30].mean(1)
        on=st(mid,1.2,3.)*(1-st(V['mouthPucker'],.12,.40)); m0=s.u<.12; xm=xd[:,s.u<.10].mean(1); zu0,zl0=zu[:,m0].mean(1),zl[:,m0].mean(1); D=zu0-zl0; ud=np.zeros_like(gap)
        for sd in(-1,1): q=np.where(np.sign(s.x-s.xc)==sd)[0]; X=(xd[:,q]-xm[:,None])*sd; ud[:,q]=X/X.max(1)[:,None]*(.98/.94 if sd>0 else 1)
        lai=c01((V['mouthStretchLeft']+V['mouthStretchRight'])/2/.30); phi=.44-.07*lai*(1-st(D,9.5,13.)); zc=zu0-phi*D; q_=c01(ud/.98); fu=q_**3.4; fl=1-(1-q_**2)**.62
        tu=zu0[:,None]-(zu0-zc)[:,None]*fu; tl=zl0[:,None]+(zc-zl0)[:,None]*fl; tail=.03*st(ud,.97,1.); w=st(ud,.38,.60)*on[:,None]; Du=np.clip((tu-tail-zu)*w,-3,3); Dl=np.clip((tl+tail-zl)*w,-3,3); koos=sile((Du+Dl)/2); vahe=sile(Dl-Du)
        a=koos@s.Pk.T; b=vahe@s.Pa.T; gap=gap-b@s.Ka.T
        rest=1-st(mid,.5,2.); need=np.maximum(np.clip(gap+.30,0,None)*rest[:,None],np.clip(gap+.55,0,None)*seal[:,None]); need*=np.clip((1.02-s.u)/.06,.35,1)[None]; need=np.minimum(need,2.2); pk=need.copy(); pk[:,1:-1]=np.maximum(np.maximum(need[:,:-2],need[:,2:]),need[:,1:-1]); c=sile(pk)@s.Po.T
        for K,A in((s.kor,a),(s.kaa,b),(s.kok,c)):
            for i,k in enumerate(K): V[k]=A[:,i]
        V['_vahe']=gap-c@s.Ko.T; return V

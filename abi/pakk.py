# puts the shape of Teele and the rendered pictures into a few small files for the browser:   python pakk.py kuju.npz pildid_dir ../mudel
import sys,os,json,re,numpy as np,cv2
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from olekud import OLEKUD,SUUD; from suu_lahend import Suu
kf,pd,out=sys.argv[1:4]; os.makedirs(out,exist_ok=True); z=np.load(kf); J=json.load(open(pd+'/olekud.json',encoding='utf-8')); KR=json.load(open(pd+'/krop.json')); W,H=3072,1728; M=np.array(J['M']); CY,CZ=-6.9,.05; FK=52/36.
osad=[]; pos=0; META={}
def lisa(nm,a):      # one block of numbers in the file
    global pos; a=np.ascontiguousarray(a); b=a.tobytes(); pad=(-len(b))%4; META[nm]=[pos,int(a.size),a.dtype.name]; osad.append(b+b'\0'*pad); pos+=len(b)+pad
def proj(w): d=w[:,1]-CY; return np.c_[(.5+FK*w[:,0]/d)*W,(.5-FK*16/9*(w[:,2]-CZ)/d)*H],d
names=[str(x) for x in z['nimed']]; V=z['pea_V']; T=z['pea_T']; mat=z['pea_mat']; kael=z['kael']; DL=np.stack([z['pea_d%03d'%i] for i in range(len(names))]); n=len(V)
maailm=lambda p,w: p+w[:,None]*(p@M[:3,:3].T+M[:3,3]-p)
def normaalid(p,T): f=np.cross(p[T[:,1]]-p[T[:,0]],p[T[:,2]]-p[T[:,0]]); N=np.zeros_like(p); [np.add.at(N,T[:,i],f) for i in range(3)]; return N/np.maximum(np.linalg.norm(N,axis=1),1e-12)[:,None]
BC=np.array([(a/6,b/6,1-(a+b)/6) for a in range(7) for b in range(7-a)])
def naha(p,Tr,s=.42):      # which points can the camera see: rough depth picture from sample points on every triangle
    q,d=proj(p); P=(BC@q[Tr].reshape(len(Tr),3,2))*s; Z=d[Tr]@BC.T; ix=np.round(P).astype(int); g=(int(W*s)+2,int(H*s)+2); ok=(ix[...,0]>=0)&(ix[...,0]<g[0])&(ix[...,1]>=0)&(ix[...,1]<g[1]); zb=np.full(g[0]*g[1],9e9); np.minimum.at(zb,(ix[...,1]*g[0]+ix[...,0])[ok],Z[ok]); zb=zb.reshape(g[1],g[0]); zb=cv2.erode(zb.astype('f4'),np.ones((2,2))); i=np.clip(np.round(q*s).astype(int),0,[g[0]-1,g[1]-1]); N=normaalid(p,Tr); v=np.array([0,CY,CZ])-p; v/=np.linalg.norm(v,axis=1)[:,None]; c=(N*v).sum(1); return q,d,(d<=zb[i[:,1],i[:,0]]+.018),c
sj=lambda t,a,b:(lambda x:x*x*(3-2*x))(np.clip((t-a)/(b-a),0,1))
# ---- skin and eyes
E=np.unique(np.sort(np.r_[T[:,:2],T[:,1:],T[:,[2,0]]],1),axis=0)
def siluma(a,k=2,mn=True):
    for _ in range(k):
        if mn: b=a.copy(); np.minimum.at(b,E[:,0],a[E[:,1]]); np.minimum.at(b,E[:,1],a[E[:,0]]); a=.5*a+.5*b
        s=np.zeros(n); c=np.zeros(n); np.add.at(s,E[:,0],a[E[:,1]]); np.add.at(s,E[:,1],a[E[:,0]]); np.add.at(c,E.ravel(),1); a=.5*a+.5*s/np.maximum(c,1)
    return a
UV=[]; VI=[]; ANY=np.zeros(n,bool); KP={}
for nm,_ in OLEKUD:
    v=np.array([J['vaart'][nm][k] for k in names]); p=maailm(V+np.tensordot(v,DL,1),kael); KP[nm]=p; q,d,vis,c=naha(p,T); UV.append(q); ANY|=vis&(c>-.05); VI.append(siluma(np.where(vis,sj(c,.02,.34)*.97+.03,0.),2))

for gy in(-7,0,7):      # what a turned or nodding head shows as well (behind the jaw, the back of the ears)
    for gx in(-3,4): a,b=np.radians(gx),np.radians(gy); Rk=np.array([[np.cos(b),-np.sin(b),0],[np.sin(b),np.cos(b),0],[0,0,1]])@np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]]); c0=np.array([0,-.153,-.324]); q,d,vis,c=naha(V+kael[:,None]*((V-c0)@Rk.T+c0-V),T); ANY|=vis&(c>-.05)
lou=(V[:,2]<-.36)&(V[:,1]>-.86); kaelal=lou&(np.asarray(kael).reshape(-1)<.80); VI=[np.where((kaelal&(v<.30))|(lou&~kaelal&(v<.12)),0,v) for v in VI]      # under the jaw: skin of the jaw borrows from the jaw, skin of the neck from the neck, so no second jaw line appears when the head moves
UV=np.stack(UV,1); VI=np.stack(VI,1); keep=ANY.copy()
# points no picture shows (inside of the lips, folds) borrow the place of their nearest seen neighbours, otherwise a teeth-coloured speck flashes there
ea,eb=np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]]; tehtud=VI.sum(1)>.02; nt=int((~tehtud).sum())
for k_ in range(80):
    f=tehtud[eb]&~tehtud[ea]&((kaelal[ea]==kaelal[eb])|(k_>=40))
    if not f.any():
        if k_<40: continue
        break
    a,b=ea[f],eb[f]; w=VI[b]+1e-6; sw=np.stack([np.bincount(a,w[:,i],n) for i in range(w.shape[1])],1); q_=np.unique(a)
    for j in(0,1): UV[q_,:,j]=np.stack([np.bincount(a,w[:,i]*UV[b,i,j],n) for i in range(w.shape[1])],1)[q_]/sw[q_]
    VI[q_]=np.maximum(sw[q_]/np.bincount(a,minlength=n)[q_][:,None]*.9,1e-6); VI[q_]*=np.maximum(1,.03/VI[q_].sum(1))[:,None]; tehtud[q_]=True
print('SKIN points without a picture',nt,'left',int((~tehtud).sum()))
for _ in range(5): k=keep.copy(); np.logical_or.at(k,E[:,0],keep[E[:,1]]); np.logical_or.at(k,E[:,1],keep[E[:,0]]); keep=k      # a little margin around everything the camera can see
hv=z['huul_B']; ti=keep[T].all(1); T2=T[ti]; mat=mat[ti]; ids=np.unique(T2); m=np.full(n,-1); m[ids]=np.arange(len(ids)); T2=m[T2]; N_=len(ids); assert N_<65536; order=np.argsort(mat,kind='stable'); T2,mat=T2[order],mat[order]
R=V+DL.shape[0]*0; lisa('nahk_V',V[ids].astype('f4')); lisa('nahk_w',kael[ids].astype('f4')); lisa('nahk_T',T2.astype('u2')); x0,y0,x1,y1=KR['nagu']; uv=(UV[ids]-[x0,y0])/[x1-x0,y1-y0]; lisa('nahk_uv',np.clip(np.round(np.clip(uv,0,1)*65535),0,65535).astype('u2'))
p0=KP['rahu'][ids]; yl=sj(V[ids][:,2],-.03,.13)      # 0: mouth half, 1: eye half of the face
lisa('nahk_vis',np.c_[np.round(VI[ids]*255),np.round(yl*255),np.zeros(N_)].astype('u1')); tot=0; SH={}
for i,k in enumerate(names):
    d=DL[i][ids]; a=np.linalg.norm(d,axis=1); j=np.where(a>1.2e-4)[0]      # smaller than 0.013 mm does not show
    if not len(j): continue
    s=float(np.abs(d).max()); lisa('s%d_i'%i,j.astype('u2')); lisa('s%d_d'%i,np.round(d[j]/s*32767).astype('i2')); SH[k]=[i,s,len(j)]; tot+=len(j)
silmT=int((mat==0).sum()); print('SKIN points',N_,'triangles',len(T2),'of them eyes',len(T2)-silmT,'moved numbers',tot)
q,_,vis,_=naha(KP['rahu'],T); ex=KR['silm']; IR={}
for sd,mi in(('V',1),('P',2)):
    c=np.array([dict(V=(.23334506,.28829661),P=(-.25296833,.28445920))[sd]]); g=J['pilk']; nm_='Left' if sd=='V' else 'Right'; sg=1 if sd=='V' else -1; e=np.array([c[0,0]+sg*.045*(g['eyeLookOut'+nm_]-g['eyeLookIn'+nm_]),0,c[0,1]+.036*g['eyeLookUp'+nm_]-.032*g['eyeLookDown'+nm_]]); ev=np.unique(z['pea_T'][z['pea_mat']==mi]); f=V[ev][V[ev][:,1]<np.median(V[ev][:,1])]; e[1]=f[np.argmin(np.hypot(f[:,0]-e[0],f[:,2]-e[2])),1]; pq,_=proj((e@M[:3,:3].T+M[:3,3])[None]); pr,_=proj(((e+[.052,0,0])@M[:3,:3].T+M[:3,3])[None]); IR[sd]=[float(pq[0,0]),float(pq[0,1]),float(pr[0,0]-pq[0,0]),*e.tolist()]
# ---- inside of the mouth
SUU=['Ülemised hambad','Alumised hambad','Ülaige','Alaige','Suulagi ja neel','Põse sisekülg','Põse sisekülg.001','Keel']; LP=z['loug_PI']
def Rx(a): c,s=np.cos(a),np.sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def loug(p,v):      # the jaw bone: p in head space with the jaw at rest (0, -.153, .086)
    a=v['jawOpen']; o=np.array([0,-.153,.086]); k=np.array([0,-.153-.033*a,.086-.028*a]); return (p-o)@Rx(.423*a).T+k
c1=lambda x:min(1,max(0,x)); alla=lambda v:-c1((v['jawOpen']-.10)/.09)*.00667-c1((v['jawOpen']-.05)/.07)*min(1,v['mouthPucker']/.45)*.02286
assert np.allclose(LP[:3,:3],np.eye(3),atol=1e-4),LP
rd=lambda nm:cv2.imread('%s/%s.png'%(pd,nm),-1)
kV=[];kT=[];liik=[];b=0;pp={k:[] for k in SUUD}; kd=z['Keel|d']; kn=[str(x) for x in z['Keel|nimed']]; print('KEEL',kn)
for q_ in SUU:
    v=z[q_+'|V']; t=z[q_+'|T']; kV.append(v); kT.append(t+b); b+=len(v); li={'Alumised hambad':2,'Alaige':1,'Keel':3}.get(q_,0); liik.append(np.full(len(v),li))
    for s in SUUD:
        a=J['vaart'][s]; p=v.copy()
        if li==3: w=[J['keel'][s][['Keeleots üles','Keele selg üles','Keel ette'].index(k)] for k in kn]; p=p+np.tensordot(w,kd,1); p[:,2]-=c1((a['jawOpen']-.10)/.09)*.00952; p[:,1]+=.00762*c1((a['jawOpen']-.10)/.09)*(1-min(1,1.5*J['keel'][s][0]))
        if li==2: p[:,2]+=alla(a)
        if li: p=loug(p,a)
        pp[s].append(p)
kV=np.vstack(kV); kT=np.vstack(kT); liik=np.concatenate(liik); u_=[]; vi=[]; x0,y0,x1,y1=KR['suu']
for s in SUUD: p=np.vstack(pp[s]); q,d,vis,c=naha(p@M[:3,:3].T+M[:3,3],kT,1.); u_.append((q-[x0,y0])/[x1-x0,y1-y0]); vi.append(np.where(vis&(np.abs(u_[-1]-.5).max(1)<.5),sj(np.abs(c),.02,.3),0))
u_=np.stack(u_,1); vi=np.stack(vi,1)
# points at the rim of what a picture shows count less, and what no picture shows takes the colour of its nearest seen neighbours
e_=np.unique(np.sort(np.r_[kT[:,:2],kT[:,1:],kT[:,::2]],1),axis=0); a_=np.r_[e_[:,0],e_[:,1]]; b_=np.r_[e_[:,1],e_[:,0]]; dg=np.maximum(np.bincount(a_,minlength=len(kV)),1); near=lambda f:np.stack([np.bincount(a_,f[b_,i],len(kV)) for i in range(f.shape[1])],1)/dg[:,None]
osa=near((vi>0).astype('f8')); vi=vi*osa**6; col=np.zeros((len(kV),3)); wt=np.zeros(len(kV))
for i,s in enumerate(SUUD): im=rd('s_'+s)[...,:3].astype('f4'); px=cv2.remap(im,(u_[:,i,0]*im.shape[1]-.5).astype('f4')[:,None],(u_[:,i,1]*im.shape[0]-.5).astype('f4')[:,None],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)[:,0]; w_=vi[:,i]*(osa[:,i]>.99); col+=px*w_[:,None]; wt+=w_
ok=wt>.02; col=np.where(ok[:,None],col/np.maximum(wt,1e-6)[:,None],0); c_=col*ok[:,None]; h_=ok.astype('f8')[:,None]
for _ in range(400): nc,nh=near(c_),near(h_); c_=np.where(ok[:,None],c_,nc); h_=np.where(ok[:,None],h_,nh)
col=np.where(h_>1e-6,c_/np.maximum(h_,1e-6),[8,9,20]); print('MOUTH colour from pictures %d, from neighbours %d of %d'%(ok.sum(),((h_[:,0]>1e-6)&~ok).sum(),len(kV))); kp=osa.max(1)[:,None]
for _ in range(6): kp=np.maximum(kp,near(kp))      # a few rows more than the pictures show, because the tongue and jaw move
kp=kp[:,0]>0; tk=kp[kT].any(1); kT=kT[tk]; kT=np.r_[kT,[[len(kV),len(kV)+1,len(kV)+2],[len(kV)+2,len(kV)+1,len(kV)+3]]]; kV=np.r_[kV,[[-.30,-.29,-.05],[.30,-.29,-.05],[-.30,-.29,-.51],[.30,-.29,-.51]]]; liik=np.r_[liik,[0]*4]; u_=np.concatenate([u_,np.zeros((4,)+u_.shape[1:])]); vi=np.concatenate([vi,np.zeros((4,vi.shape[1]))]); col=np.r_[col,[[8,9,20]]*4]      # a dark sheet deep in the throat, so the city never shines through a gap
ids2=np.unique(kT); m=np.full(len(kV),-1); m[ids2]=np.arange(len(ids2)); kT=m[kT]; lisa('suu_V',kV[ids2].astype('f4')); lisa('suu_T',kT.astype('u2')); lisa('suu_uv',np.round(np.clip(u_[ids2],0,1)*65535).astype('u2')); lisa('suu_vis',np.c_[np.round(vi[ids2]*255),np.zeros((len(ids2),2))].astype('u1')); lisa('suu_c',np.c_[np.round(col[ids2][:,::-1]),np.zeros(len(ids2))].astype('u1')); lisa('suu_liik',liik[ids2].astype('u1'))
kk=np.where(liik[ids2]==3)[0]; k0=len(kV)-4-len(z['Keel|V']); lisa('keel_i',kk.astype('u2')); lisa('keel_d',kd[[kn.index(k) for k in('Keeleots üles','Keele selg üles','Keel ette')]][:,ids2[kk]-k0].astype('f4')); print('MOUTH points',len(ids2),'triangles',len(kT))
# ---- lashes: the middle line of every hair
RI=sorted({k.split('|')[0] for k in z.files if 'ripsmed' in k}); rV=[];rR=[];rT=[];rS={};rb=0
rA=[]
for q_ in RI:
    v=z[q_+'|V']; t=z[q_+'|T']; lab=np.arange(len(v)); e=np.r_[t[:,:2],t[:,1:]]
    for _ in range(60):
        l2=lab.copy(); np.minimum.at(l2,e[:,0],lab[e[:,1]]); np.minimum.at(l2,e[:,1],lab[e[:,0]])
        if (l2==lab).all(): break
        lab=l2
    _,cn=np.unique(lab,return_counts=True); L=int(cn[0]); assert (cn==L).all() and (np.sort(lab)==lab).all(),(q_,cn[:5]); s_=len(v)//len(cn)
    f=len(t)/2/len(cn); k_=int(round(L-f)); ring=L//k_; ids3=np.arange(len(v)).reshape(len(cn),ring,k_); vl=[int(round(x)) for x in np.linspace(0,ring-1,min(ring,7))]; ids3=ids3[:,vl]; c=v[ids3].mean(2); rad=np.linalg.norm(v[ids3]-c[:,:,None],axis=3).mean(2); kn=[str(x) for x in z[q_+'|nimed']]; d=z[q_+'|d'][:,ids3].mean(3); kin=d[kn.index('Kinnitus foto 01')]; c=c+kin; h=len(c)*len(vl); rV.append(c.reshape(-1,3)); rR.append(rad.ravel()); rA.append(np.full(rad.size,int(q_.startswith(('Ala','10 ripsmed f'))),'u1')); g=np.arange(h).reshape(len(c),-1)+rb; rT.append(np.stack([g[:,:-1].ravel(),g[:,1:].ravel()],1)); ex_={str(a):(str(x),str(y)) for a,x,y in z[q_+'|juht']}
    for i,k in enumerate(kn):
        if k.startswith('Teele') or np.abs(d[i]).max()<2e-4: continue
        kood=k; dd=d[i].reshape(-1,3)
        if k=='Kinnitus foto 01': kood='eyeBlink'+('Left' if q_.endswith('V') else 'Right'); dd=-dd
        elif k.startswith('Sulgemine'):
            if 'Teele' in k: continue
        rS.setdefault(kood,[]).append((rb,dd))
    rb+=h
rV=np.vstack(rV); lisa('rips_V',rV.astype('f4')); lisa('rips_r',np.concatenate(rR).astype('f4')); lisa('rips_a',np.concatenate(rA)); lisa('rips_E',np.vstack(rT).astype('u2')); RS={}; assert rb<65536
for i,(k,l) in enumerate(rS.items()):
    A=np.zeros((rb,3)); [np.add.at(A,np.arange(a,a+len(d)),d) for a,d in l]; j=np.where(np.linalg.norm(A,axis=1)>1.2e-4)[0]; s=float(np.abs(A).max()); lisa('r%d_i'%i,j.astype('u2')); lisa('r%d_d'%i,np.round(A[j]/s*32767).astype('i2')); RS[k]=[i,s,len(j)]
print('LASHES sets',len(RI),'points',rb,'sliders',list(RS))
# ---- hair: a net in front of the skull that carries the hair picture
x0,y0,x1,y1=KR['juus']; gx,gy=49,57; X,Y=np.meshgrid(np.linspace(x0,x1,gx),np.linspace(y0,y1,gy)); q,d,vis,c=naha(KP['rahu'],T); s=.125; zb=np.full((int(H*s)+2,int(W*s)+2),9e9); f=vis&(c>.05)&(V[:,2]>-.75); i=np.round(q[f]*s).astype(int); ok=(i>=0).all(1)&(i[:,0]<zb.shape[1])&(i[:,1]<zb.shape[0]); np.minimum.at(zb,(i[ok,1],i[ok,0]),d[f][ok]); a=(zb<1e9).astype('f4'); zz=np.where(a>0,zb,0).astype('f4'); num,den=zz.copy(),a.copy()
for sg in(1.5,4,10,25,60): w=1e-3**(1 if sg>1.5 else 0); num+=w*cv2.GaussianBlur(zz,(0,0),sg)*(sg>1.5); den+=w*cv2.GaussianBlur(a,(0,0),sg)*(sg>1.5)
dz=cv2.GaussianBlur(num/np.maximum(den,1e-9),(0,0),3.); dz=cv2.remap(dz,(X*s).astype('f4'),(Y*s).astype('f4'),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)-.06; wx=(X/W-.5)*dz/FK; wz=-(Y/H-.5)*dz/(FK*16/9)+CZ; w=np.stack([wx,dz+CY,wz],2).reshape(-1,3); lisa('juus_V',((w-M[:3,3])@M[:3,:3]).astype('f4')); lisa('juus_uv',np.stack([(X-x0)/(x1-x0),(Y-y0)/(y1-y0)],2).reshape(-1,2).astype('f4')); g=np.arange(gx*gy).reshape(gy,gx); lisa('juus_T',np.r_[np.stack([g[:-1,:-1],g[1:,:-1],g[:-1,1:]],2).reshape(-1,3),np.stack([g[:-1,1:],g[1:,:-1],g[1:,1:]],2).reshape(-1,3)].astype('u2')); print('HAIR depth %.2f to %.2f'%(dz.min(),dz.max()))
# ---- lip line for the live lip rules
lisa('huul_B',z['huul_B'].astype('f4')); lisa('huul_G',z['huul_G'].astype('f4')); S_=Suu(names,z['huul_B'],z['huul_G']); [lisa('huul_'+k,a.astype('f4')) for k,a in(('Pk',S_.Pk),('Pa',S_.Pa),('Po',S_.Po))]
# ---- pictures
def taida(im):      # colour runs on outside the edge, so the rim of the moving face never picks up emptiness
    a=im[...,3].astype('f4')/255; a=cv2.erode((a>.985).astype('f4'),np.ones((3,3))); c=im[...,:3].astype('f4'); num,den=c*a[...,None],a.copy(); res=num/np.maximum(den,1e-6)[...,None]; hole=a<.5
    for sg in(2,5,12,30,80): w=cv2.GaussianBlur(a,(0,0),sg); f=cv2.GaussianBlur(num,(0,0),sg)/np.maximum(w,1e-6)[...,None]; u=hole&(w>.02); res[u]=f[u]; hole&=~u
    return np.clip(res,0,255).astype('u1')
def salv(nm,im,q=90): cv2.imwrite('%s/%s.webp'%(out,nm),im,[cv2.IMWRITE_WEBP_QUALITY,q]); return os.path.getsize('%s/%s.webp'%(out,nm))
tk=0
for nm,_ in OLEKUD: tk+=salv('n_'+nm,taida(rd('n_'+nm)),96)
for nm in SUUD: im=rd('s_'+nm); a=im[...,3:].astype('f4')/255; tk+=salv('s_'+nm,(im[...,:3]*a+np.array([9,10,24])*(1-a)).astype('u1'),95)
tk+=salv('silm',taida(rd('silm')),97); ALA=json.load(open(pd+'/ala.json')); linn=cv2.imdecode(np.fromfile(os.path.dirname(os.path.abspath(__file__))+'/../../Teele-uleandmine/viited/tallinn_pehme.png',np.uint8),cv2.IMREAD_COLOR); tk+=salv('taust',linn,92)
def juuksevarv(im):      # the colour which, laid over what is behind it at rest, gives exactly the full picture (see-through strands in front of a dark sky otherwise turn green)
    if not os.path.exists(pd+'/koos.png'): return im
    x0,y0,x1,y1=KR['juus']; X0,Y0,X1,Y1=KR['nagu']; a=ALA['taust']; sx=2*16/9/W*linn.shape[1]/(a[2]-a[0]); sy=2/H*linn.shape[0]/(a[3]-a[1]); X_,Y_=np.meshgrid(np.arange(W)*sx+(-16/9-a[0])*linn.shape[1]/(a[2]-a[0]),np.arange(H)*sy+(a[3]-1)*linn.shape[0]/(a[3]-a[1])); b=cv2.remap(linn,X_.astype('f4'),Y_.astype('f4'),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype('f4'); n_=rd('n_rahu'); e=n_[...,3:].astype('f4')/255; b[Y0:Y1,X0:X1]=n_[...,:3]*e+b[Y0:Y1,X0:X1]*(1-e); b=b[y0:y1,x0:x1]
    t=rd('koos')[...,:3].astype('f4'); a=im[...,3:].astype('f4')/255; c=im[...,:3].astype('f4'); d=t-b; k=np.clip((a-.02)/.06,0,1); k[1120-y0:]=0; vaja=np.maximum(d/np.maximum(255-b,1),-d/np.maximum(b,1)).max(2,keepdims=True)*1.03; a2=np.clip(np.maximum(a,vaja),0,1); a2=a+(a2-a)*k; r=np.clip(c*(1-k)+(b+d/np.maximum(a2,.004))*k,0,255); j=(a[...,0]>.05)&(a[...,0]<.95); print('HAIR colour changed by %.1f, cover by %.3f, picture error before %.2f after %.2f'%(np.abs(r-c)[j].mean(),np.abs(a2-a)[j].mean(),np.abs(c*a+b*(1-a)-t)[j].mean(),np.abs(r*a2+b*(1-a2)-t)[j].mean())); return np.dstack([r.astype('u1'),np.round(a2*255).astype('u1')])
for nm in('juus','mantel','krae'):      # colour of see-through strands runs on too, otherwise they get a grey edge
    im=rd(nm); im=juuksevarv(im) if nm=='juus' else im; a=im[...,3].astype('f4')/255; c=im[...,:3].astype('f4'); num=cv2.GaussianBlur(c*a[...,None],(0,0),4); f=num/np.maximum(cv2.GaussianBlur(a,(0,0),4),1e-4)[...,None]; k=np.clip(a*6,0,1)[...,None]
    if nm=='krae': h_,w_=a.shape; e=np.minimum(np.minimum(np.arange(w_),np.arange(w_)[::-1])[None],np.minimum(np.arange(h_),np.arange(h_)[::-1])[:,None]); im=np.dstack([im[...,:3],np.round(im[...,3]*np.clip(e/60,0,1)).astype('u1')])      # fades out at its border: the same coat is underneath
    tk+=salv(nm,np.dstack([np.clip(c*k+f*(1-k),0,255).astype('u1'),im[...,3]]),95)
open(out+'/teele.bin','wb').write(b''.join(osad)); json.dump(dict(plokid=META,kujud=SH,ripsmed=RS,nimed=names,olekud=[k for k,_ in OLEKUD],suud=SUUD,vaart={k:{q:round(x,5) for q,x in v.items() if abs(x)>1e-5} for k,v in J['vaart'].items()},krop=KR,alad=ALA,M=J['M'],silmT=silmT,silmV=int((mat==1).sum()),iiris=IR,paare=z['huul_B'].shape[1],W=W,H=H),open(out+'/teele.json','w',encoding='utf-8'),ensure_ascii=False); print('FILES numbers %.1f MB, pictures %.1f MB'%(pos/1e6,tk/1e6))

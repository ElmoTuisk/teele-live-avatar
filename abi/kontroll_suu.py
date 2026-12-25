# compares the live lip solver with the curves that were worked out for the video, frame by frame
import sys,numpy as np; sys.path.insert(0,__file__.replace('\\','/').rsplit('/',1)[0]); from suu_lahend import Suu
z=np.load(sys.argv[1]); k=np.load(sys.argv[2]); n=[str(x) for x in z['nimed']]; F=285; V={q:(z['kov_'+q].astype('f8') if 'kov_'+q in z.files else np.zeros(F)) for q in n}; ref={q:V[q].copy() for q in n}; seal=k['seal'][np.arange(F)*8]
s=Suu(n,z['huul_B'],z['huul_G']); print('modes',len(s.kor),len(s.kaa),len(s.kok)); W=s.lahenda({q:v.copy() for q,v in V.items() if q not in s.VK},seal)
print('mouthClose largest difference %.4f'%np.abs(W['mouthClose']-ref['mouthClose']).max())
def liik(X): return sum(X[q][:,None,None]*s.G[q][None,:,:,1] for q in s.VK+['mouthClose'])
a,b=liik(W),liik(ref); d=np.abs(a-b); print('lip points, height mm: mean difference %.3f, 99%% %.3f, largest %.3f at frame %d'%(d.mean(),np.percentile(d,99),d.max(),np.unravel_index(d.argmax(),d.shape)[0]+1))
g=lambda X:(lambda P:P[:,0]-P[:,1])(s.B[None,:,:,1]+sum((ref[q] if q not in s.VK+['mouthClose'] else X[q])[:,None,None]*s.G[q][None,:,:,1] for q in W if q in s.G)); G1,G0=g(W),g(ref); cl=(G0[:,s.u<.3].mean(1)<.3)
print('closed frames %d: widest gap mm video %.2f live %.2f'%(cl.sum(),G0[cl][:,s.u<.93].max(),G1[cl][:,s.u<.93].max())); m=seal>.99; print('M: widest gap video %.2f live %.2f'%(G0[m][:,s.u<.93].max(),G1[m][:,s.u<.93].max()))

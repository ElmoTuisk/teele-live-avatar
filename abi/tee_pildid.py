# picture layers for the browser, rendered with Cycles in the evening light of the video:   blender -b X.blend -P tee_pildid.py -- outdir kuju.npz samples [names]       never saves the .blend; finished pictures are skipped
#   mantel  coat, collar, microphone, hand (see-through around); krae  the collar, cut out where the neck is in front       juus  hair and earrings (the head cuts them)
#   n_X    skin in face X  s_X     inside of the mouth without the lips in front       silm  eyeballs without the lids in front
import bpy,sys,os,time,json,numpy as np
sys.dont_write_bytecode=True; H=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[H,H+'/../../Teele-uleandmine/skriptid',H+'/../../Teele-10']
from tl_gpu import gpu; from suu_lahend import Suu; from olekud import OLEKUD,SUUD; import silm10
av=sys.argv[sys.argv.index('--')+1:]; out,kuju,sp=av[:3]; ainult=av[3].split(',') if len(av)>3 else None; gpu(int(sp)); os.makedirs(out,exist_ok=True); D=bpy.data; S=bpy.context.scene; r=S.render; z=np.load(kuju)
S.frame_set(1); ns={}; exec(D.texts[S['valgus_skript']].as_string(),ns); ns['seade']('ohtu'); cam=D.objects['Eeter kaamera']; S.camera=cam; cam.data.lens=52; cam.location.z=.05
F=D.objects['FBHead']; sk=F.data.shape_keys; kb=sk.key_blocks; P=D.objects['Pea  ·  kalle']; Q=D.objects['Teele  ·  asukoht']; K=D.objects['Keel']; sk.animation_data.action=None; K.data.shape_keys.animation_data_clear()
for o in(P,Q): o.animation_data_clear()
Q.location=(0,0,0); P.rotation_euler=(np.radians(3.),0,0); bpy.context.view_layer.update(); M=np.array(F.matrix_world); PILK={k:float(v[0]) for k,v in silm10.siht(M,(cam.location.x,cam.location.y,.05)).items()}; print('PILK',PILK)
n=[str(x) for x in z['nimed']]; suu=Suu(n,z['huul_B'],z['huul_G']); KEEL=dict(A=(0,.12,.20),E=(0,.62,.62),I=(0,.60,.70),O=(0,.08,0),U=(0,.30,0),naerE=(0,.62,.62)); juhitud={d.data_path[12:-8] for d in sk.animation_data.drivers}; vaart={}
def olek(nm):
    C,seal=dict(OLEKUD)[nm]; V={k:np.zeros(1) for k in n if k not in suu.VK}; bl=C['eyeBlinkLeft']
    for k,v in C.items(): V[k]=np.array([float(v)])
    for k,v in PILK.items(): V[k]=np.array([v*(1-.9*bl) if 'Down' in k else v])
    W=suu.lahenda(V,np.array([float(seal)])); vaart[nm]={k:float(W[k][0]) for k in n}
    for k in n:
        if k not in juhitud: kb[k].slider_min=-10; kb[k].slider_max=10; kb[k].value=vaart[nm][k]
    for k,v in zip(('Keeleots üles','Keele selg üles','Keel ette'),KEEL.get(nm,(0,0,.25))): K.data.shape_keys.key_blocks[k].value=v
    bpy.context.view_layer.update()
for nm,_ in OLEKUD: olek(nm)
json.dump(dict(vaart=vaart,pilk=PILK,M=M.tolist(),keel=KEEL),open(out+'/olekud.json','w',encoding='utf-8'),ensure_ascii=False)
SUU=['Ülemised hambad','Alumised hambad','Ülaige','Alaige','Suulagi ja neel','Põse sisekülg','Põse sisekülg.001','Keel']; kaam={o.name:o.visible_camera for o in D.objects}
rips=[o.name for o in D.objects if 'ripsmed' in o.name]; kulm=['Kulm  ·  V','Kulm  ·  P']; nurk=['10 pisaranurk V','10 pisaranurk P']; under=lambda o:(o.name==F.name) or (o.parent is not None and under(o.parent))
pea=[o.name for o in D.objects if under(o)]; hall={'FBHead',*SUU,*rips,*kulm,*nurk}; juus=[o.name for o in D.objects if o.name not in hall and (o.name in pea or any('blond' in (m.name if m else '').lower() for m in getattr(o.data,'materials',[]) or []))]; taust=['Tallinna taust']+[o.name for o in D.objects if 'Õhtutuled' in ' '.join(c.name for c in o.users_collection) and o.type=='MESH']
teised=[o.name for o in D.objects if o.type in('MESH','CURVES','CURVE') and o.name not in hall and o.name not in juus and o.name not in taust]; print('JUUS',juus); print('TAUST',taust); print('KEHA',[(x,D.objects[x].hide_render) for x in teised])
# skin and eyes are one mesh: a camera ray may be told to look through one of them; light and shadow stay as they are
LABI={}
for i,m in enumerate(F.data.materials):
    nt=m.node_tree; o=[x for x in nt.nodes if x.type=='OUTPUT_MATERIAL' and x.is_active_output][0]; s=o.inputs['Surface']; src=s.links[0].from_socket; lp=nt.nodes.new('ShaderNodeLightPath'); mu=nt.nodes.new('ShaderNodeMath'); mu.operation='MULTIPLY'; mu.inputs[1].default_value=0; tr=nt.nodes.new('ShaderNodeBsdfTransparent'); mx=nt.nodes.new('ShaderNodeMixShader'); nt.links.new(lp.outputs['Is Camera Ray'],mu.inputs[0]); nt.links.new(mu.outputs[0],mx.inputs[0]); nt.links.new(src,mx.inputs[1]); nt.links.new(tr.outputs[0],mx.inputs[2]); nt.links.new(mx.outputs[0],s); LABI[i]=mu
def vaade(nahtav,holdout=(),nahk=0,silm=0):
    for o in D.objects:
        if o.type in('MESH','CURVES','CURVE'): o.visible_camera=kaam[o.name] and (o.name in nahtav or o.name in holdout); o.is_holdout=o.name in holdout
    LABI[0].inputs[1].default_value=nahk; LABI[1].inputs[1].default_value=LABI[2].inputs[1].default_value=silm
r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; r.image_settings.color_depth='8'; r.resolution_percentage=100; r.use_persistent_data=True; S.cycles.seed=7; S.cycles.use_animated_seed=False; W0,H0=3072,1728; KROP=dict(nagu=(1024,16,1024+1024,16+1504),suu=(1360,1040,1360+352,1040+264),silm=(1200,664,1200+672,664+152),juus=(936,0,936+1200,1360))
def render(nm,krop=None,w=W0,h=H0,lens=52.,labi=True):
    f='%s/%s.png'%(out,nm)
    if os.path.exists(f) or (ainult and nm not in ainult): return
    r.film_transparent=labi; r.resolution_x,r.resolution_y=w,h; cam.data.lens=lens; r.use_border=bool(krop); r.use_crop_to_border=bool(krop)
    if krop: x0,y0,x1,y1=krop; r.border_min_x,r.border_max_x=x0/w,x1/w; r.border_min_y,r.border_max_y=1-y1/h,1-y0/h
    t=time.time(); r.filepath=out+'/_osa.png'; bpy.ops.render.render(write_still=True); os.replace(out+'/_osa.png',f); print('PILT',nm,round(time.time()-t,1),flush=True)
json.dump(KROP,open(out+'/krop.json','w'))
# The coat with the microphone and the hand reaches far below the face pictures.  Areas are in half-heights of the face picture: x to the right, y up, 0 is its middle (the same numbers go to the page through ala.json).
ALA=dict(mantel=(-2.4,-3.0,2.4,-.1),krae=(-.8,-1.46,.8,-.1),taust=(-3.151,-1.823,3.151,1.722)); PPU=720      # taust: where the city picture viited/tallinn_pehme.png stands behind her; the packer takes the file itself
def render_ala(nm):
    f='%s/%s.png'%(out,nm)
    if os.path.exists(f) or (ainult and nm not in ainult): return
    x0,y0,x1,y1=ALA['mantel']; w,h=round((x1-x0)*PPU),round((y1-y0)*PPU); a=ALA[nm]; r.film_transparent=True; r.resolution_x,r.resolution_y=w,h; cam.data.lens=2*52*(16/9)/(x1-x0); cam.data.shift_y=(y0+y1)/2/(x1-x0)
    r.use_border=r.use_crop_to_border=nm!='mantel'; r.border_min_x,r.border_max_x=(a[0]-x0)/(x1-x0),(a[2]-x0)/(x1-x0); r.border_min_y,r.border_max_y=(a[1]-y0)/(y1-y0),(a[3]-y0)/(y1-y0)
    t=time.time(); r.filepath=out+'/_osa.png'; bpy.ops.render.render(write_still=True); os.replace(out+'/_osa.png',f); cam.data.shift_y=0; print('PILT',nm,round(time.time()-t,1),flush=True)
json.dump(dict(ALA,ppu=PPU),open(out+'/ala.json','w'))
from mikrofon10 import mikrofon; mikrofon(D); olek('rahu'); vaade(teised); render_ala('mantel'); vaade(teised,holdout=['FBHead']); render_ala('krae')      # krae: only what is in front of the neck
vaade(juus,holdout=['FBHead']); render('juus',KROP['juus'])
vaade(['FBHead',*nurk],nahk=1); render('silm',KROP['silm'])
for nm,_ in OLEKUD: olek(nm); vaade(['FBHead',*SUU,*kulm,*nurk]); render('n_'+nm,KROP['nagu'])
for nm in SUUD: olek(nm); vaade(SUU,nahk=1,silm=1); render('s_'+nm,KROP['suu'])
olek('rahu'); vaade([*taust,*teised,*juus,*hall]); render('koos',KROP['juus'],labi=False)      # everything together: from this the packer works out the true colour of see-through hair
print('PILDID valmis')

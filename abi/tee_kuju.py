# shape of Teele for the browser: rest position, how every slider moves it, neck, lip line.     blender -b -P tee_kuju.py -- Teele-10-speech.blend out.npz      (only reads the .blend)
import bpy,sys,os,numpy as np
from bpy_extras import anim_utils
from mathutils import Matrix,Euler
sys.dont_write_bytecode=True; f,out=sys.argv[sys.argv.index('--')+1:][:2]; SUU=['Ülemised hambad','Alumised hambad','Ülaige','Alaige','Suulagi ja neel','Põse sisekülg','Põse sisekülg.001','Keel']; SILM=['10 pisaranurk V','10 pisaranurk P']; R={}
with bpy.data.libraries.load(f,link=False) as (a,b): RIPS=sorted(n for n in a.objects if n.startswith('10 ripsmed') or 'aripsmed' in n); b.objects=[n for n in a.objects if n=='FBHead' or n in SUU+SILM+RIPS or n=='Eeter kaamera']
D=bpy.data; S=bpy.context.scene
for o in D.objects:
    if o.name not in S.collection.objects: S.collection.objects.link(o)
S.frame_set(1); F=D.objects['FBHead']; me=F.data; sk=me.shape_keys; kb=sk.key_blocks; H=os.path.normpath(os.path.dirname(os.path.abspath(__file__))+'/../../Teele-10/abi'); hv=np.load(H+'/huuled.npz'); get=lambda k:(lambda v:(k.data.foreach_get('co',v),v.reshape(-1,3))[1])(np.empty(len(k.data)*3,'f4')).astype('f8')
# stored curves of the video, to test the live rules against
b=anim_utils.action_get_channelbag_for_slot(sk.animation_data.action,sk.animation_data.action_slot); KF=285
for c in b.fcurves: R['kov_'+c.data_path[12:-8]]=np.array([c.evaluate(i+1) for i in range(KF)])
B=get(kb[0]); pu,pl=hv['pu'],hv['pl']; i=np.argsort(B[pu,0]); pu,pl=pu[i],pl[i]; stat={k.name:k.value for k in kb[1:] if k.name in('Teele • foto 01','Teele • 08 lõuajoon')}; B1=B+sum(v*(get(kb[k])-B) for k,v in stat.items()); names=[k.name for k in kb[1:] if k.name not in stat]
R['huul_B']=np.stack([B1[pu][:,[0,2]],B1[pl][:,[0,2]]])*105; R['huul_G']=np.stack([np.stack([(get(kb[k])-B)[q][:,[0,2]] for q in(pu,pl)]) for k in names])*105; R['nimed']=np.array(names)
sk.animation_data_clear(); P=D.objects['Pea  ·  kalle']; Q=D.objects['Teele  ·  asukoht']
for o in(P,Q): o.animation_data_clear(); o.location=o.location
Q.location=(0,0,0); Q.rotation_euler=(0,0,0); P.rotation_euler=(0,0,0); R['tsenter']=np.array(P.location)
def ev(o):
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); m=e.to_mesh(); q=np.empty(len(m.vertices)*3,'f4'); m.vertices.foreach_get('co',q); t=None
    if want: m.calc_loop_triangles(); t=np.empty(len(m.loop_triangles)*3,'i4'); m.loop_triangles.foreach_get('vertices',t); mi=np.empty(len(m.loop_triangles),'i4'); m.loop_triangles.foreach_get('material_index',mi); t=(t.reshape(-1,3),mi)
    e.to_mesh_clear(); return q.reshape(-1,3).astype('f8'),t
def nulli(o):
    if o.data.shape_keys:
        for k in o.data.shape_keys.key_blocks[1:]: k.value=stat.get(k.name,0.) if o is F else 0.
# the piece of skin that closes the mouth from the inside is there only while the lips are shut; here it is always left out, so every shape has the same points
g=[m for m in F.modifiers if m.type=='NODES'][0].node_group; n_=g.nodes; dl=n_['Peida sisepind']; print('SUUAVA',[(l.from_node.name,l.to_node.name,l.to_socket.name) for l in g.links]); sel=dl.inputs['Selection']; [g.links.remove(l) for l in list(sel.links)]; at=n_['Suuava']; g.links.new([q for q in at.outputs if q.enabled][0],sel)
nulli(F); bpy.context.view_layer.update(); want=True; V0,T0=ev(F); want=False; R['pea_V']=V0; R['pea_T'],R['pea_mat']=T0
for i,n in enumerate(names): kb[n].slider_max=10; kb[n].slider_min=-10; kb[n].value=1; bpy.context.view_layer.update(); q,_=ev(F); assert len(q)==len(V0),n; R['pea_d%03d'%i]=(q-V0).astype('f4'); kb[n].value=0
# neck: how much each point follows the head
P.rotation_euler=(np.radians(9),0,0); bpy.context.view_layer.update(); q,_=ev(F); M=np.array(F.matrix_world); w1=q@M[:3,:3].T+M[:3,3]; full=V0@M[:3,:3].T+M[:3,3]; d=full-V0; R['kael']=np.clip(((w1-V0)*d).sum(1)/np.maximum((d*d).sum(1),1e-9),0,1); P.rotation_euler=(0,0,0); bpy.context.view_layer.update()
print('NECK weight at z',[(z,round(float(R['kael'][np.abs(V0[:,2]-z)<.03].mean()),2)) for z in(-1.2,-1.,-.8,-.7,-.6,-.5,-.4)],'leftover mm %.3f'%(np.linalg.norm(w1-(V0+d*R['kael'][:,None]),axis=1).max()*105))
# other parts in the space of the head; lower teeth, lower gum and tongue in the space of the jaw (the jaw's own movement is worked out in the browser)
J=D.objects['Alalõug']; J.animation_data_clear(); J.location=(0,-.153,.086); J.rotation_euler=(0,0,0)
for n in SUU+SILM+RIPS:
    o=D.objects[n]; al=o.parent is J; ad=o.animation_data
    if ad: R['%s|valem'%n]=np.array([[d.data_path,str(d.array_index),d.driver.expression] for d in ad.drivers]); o.animation_data_clear()
    sk2=o.data.shape_keys
    if sk2 and sk2.animation_data: R['%s|juht'%n]=np.array([[d.data_path[12:-8],d.driver.expression,'|'.join(v.targets[0].data_path[12:-8] for v in d.driver.variables)] for d in sk2.animation_data.drivers]); sk2.animation_data_clear()
    nulli(o)
    if n=='Alumised hambad': o.location.z=.03
    if n=='Keel': o.location.y,o.location.z=-.008,.014
    if n in RIPS and 'Teele • foto 01' in [k.name for k in sk2.key_blocks]: sk2.key_blocks['Teele • foto 01'].value=1
    bpy.context.view_layer.update(); want=True; v,t=ev(o); want=False; M=np.array(o.matrix_world); R[n+'|V']=v@M[:3,:3].T+M[:3,3]; R[n+'|T']=t[0]; R[n+'|al']=np.array(al); R[n+'|hide']=np.array(o.hide_render)
    if sk2:
        kn=[k.name for k in sk2.key_blocks[1:]]; R[n+'|nimed']=np.array(kn); b0=get(sk2.key_blocks[0]); R[n+'|d']=np.stack([(get(sk2.key_blocks[k])-b0)@M[:3,:3].T for k in kn]).astype('f4'); print(n,'verts',len(v),'hidden',o.hide_render,'shapes',len(kn))
R['loug_M']=np.array(J.matrix_world); R['loug_PI']=np.array(J.matrix_parent_inverse); c=D.objects['Eeter kaamera']; R['kaamera']=np.array([*c.matrix_world.translation]); np.savez(out,**R); print('KUJU',len(V0),'points',len(names),'sliders','pairs on the lip line',len(pu))

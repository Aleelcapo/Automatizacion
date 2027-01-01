"""Foto de Cristiano y Garnacho en Blender (Cycles). Uso: python blender_escena.py carpeta salida.png porcentaje muestras"""
import sys,math,time,numpy as np,bpy
D=sys.argv[1]+'/';bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;f=lambda n,t='f4':np.fromfile(D+n,t).reshape(-1,3);gi=lambda v:np.c_[v[:,0],-v[:,2],v[:,1]]
CP,CT,FV=np.array([.03,1.58,3.08]),np.array([0,1.50,0]),31
z=(CP-CT)/np.linalg.norm(CP-CT);x=np.cross([0,1,0],z);x/=np.linalg.norm(x);y=np.cross(z,x);e=math.tan(math.radians(FV/2))
def uv(p):q=p-CP;w=-(q@z);return np.c_[(q@x)/w/e*16/9*.5+.5,(q@y)/w/e*.5+.5]
def nodos(n):m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;return m,t,t.nodes['Principled BSDF']
def pon(b,**k):
    for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
def ruido(t,esc,dis,ant=None,est=(1,1,1),det=3):
    c=t.nodes.new('ShaderNodeTexCoord');m=t.nodes.new('ShaderNodeMapping');m.inputs['Scale'].default_value=est;n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=esc;n.inputs['Detail'].default_value=det;b=t.nodes.new('ShaderNodeBump');b.inputs['Distance'].default_value=dis;b.inputs['Strength'].default_value=1
    t.links.new(c.outputs['Object'],m.inputs[0]);t.links.new(m.outputs[0],n.inputs['Vector']);t.links.new(n.outputs[0],b.inputs['Height'])
    if ant:t.links.new(ant.outputs[0],b.inputs['Normal'])
    return b
def material(n,i):
    m,t,b=nodos(n);im=t.nodes.new('ShaderNodeTexImage');im.image=bpy.data.images.load(D+f'{n}_c.png');im.interpolation='Cubic';t.links.new(im.outputs[0],b.inputs['Base Color'])
    if i<2:pon(b,Subsurface_Weight=.22 if i else .15,Subsurface_Scale=.0035,Roughness=.47,Specular_IOR_Level=.45);b.inputs['Subsurface Radius'].default_value=(1,.32,.16);h=ruido(t,900,.00018,ruido(t,160,.0004))
    elif i==2:pon(b,Roughness=.8,Specular_IOR_Level=.1);return m
    else:pon(b,Roughness=.78,Specular_IOR_Level=.25,Sheen_Weight=.08,Sheen_Roughness=.4);h=ruido(t,1500,.00022,ruido(t,7,.022 if i in(3,5) else .003,None,(1.6,1.6,.55),2),det=1)
    t.links.new(h.outputs[0],b.inputs['Normal']);return m
def obj(n,p,ix,m,nor=None,u=None):
    me=bpy.data.meshes.new(n);me.from_pydata(gi(p),[],ix.tolist());me.polygons.foreach_set('use_smooth',np.ones(len(ix),bool));me.materials.append(m)
    if u is not None:l=me.uv_layers.new();v=np.zeros(len(me.loops),'i4');me.loops.foreach_get('vertex_index',v);l.data.foreach_set('uv',u[v].astype('f4').ravel())
    me.update()
    if nor is not None:me.normals_split_custom_set_from_vertices(gi(nor))
    o=bpy.data.objects.new(n,me);s.collection.objects.link(o);return o
for q in('cris','garna'):
    for i in range(6):
        n=f'{q}{i}';p=f(n+'.pos')
        if i==2:p=p-.0016*f(n+'.nor')
        o=obj(n,p,f(n+'.ix','u4'),material(n,i),f(n+'.nor'),uv(p))
        if i==1:
            k=o.modifiers.new('s','SMOOTH');k.iterations=2;k.factor=.4
    H=np.load(D+q+'_pelo.npy');N,K=H.shape[:2];c=bpy.data.hair_curves.new(q+'h');c.add_curves([K]*N);c.attributes['position'].data.foreach_set('vector',gi(H.reshape(-1,3)).astype('f4').ravel())
    r=c.attributes.get('radius') or c.attributes.new('radius','FLOAT','POINT');r.data.foreach_set('value',np.tile(np.linspace(.00034,.00010,K),N).astype('f4'))
    m,t,_=nodos(q+'pelo');t.nodes.clear();h=t.nodes.new('ShaderNodeBsdfHairPrincipled');h.parametrization='MELANIN';h.inputs['Melanin'].default_value=.955 if q=='cris' else .82;h.inputs['Melanin Redness'].default_value=.25 if q=='cris' else .55;h.inputs['Roughness'].default_value=.28;h.inputs['Random Color'].default_value=.10;h.inputs['Random Roughness'].default_value=.3
    o=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(h.outputs[0],o.inputs[0]);c.materials.append(m);s.collection.objects.link(bpy.data.objects.new(q+'h',c))
# copa: plata pulida con dos filetes dorados
def metal(n,c,r):m,t,b=nodos(n);pon(b,Metallic=1,Roughness=r,Base_Color=(*c,1));return m
pl,oro=metal('plata',(.86,.87,.90),.13),metal('oro',(.95,.62,.20),.17);ne,_,b=nodos('base');pon(b,Base_Color=(.012,.010,.016,1),Roughness=.16)
P=np.array([[0,0],[.083,0],[.088,.006],[.088,.028],[.084,.034],[.062,.044],[.042,.058],[.030,.078],[.024,.105],[.025,.120],[.036,.126],[.036,.134],[.027,.140],[.045,.150],[.078,.175],[.100,.210],[.112,.250],[.119,.300],[.121,.345],[.123,.375],[.133,.392],[.131,.399],[.122,.398],[.112,.380],[.106,.300],[.07,.2],[0,.18]])
k=np.linspace(0,len(P)-1,400);j=np.clip(k.astype(int),0,len(P)-2);h=(k-j)[:,None];A=P[np.maximum(j-1,0)];B=P[j];C=P[j+1];E=P[np.minimum(j+2,len(P)-1)];Q=.5*(2*B+(C-A)*h*.8+(2*A-5*B+4*C-E)*h**2*.8+(3*B-A-3*C+E)*h**3*.8+(0))if 0 else B+(C-B)*(h*h*(3-2*h)*.25+h*.75)
def torno(n,Q,m,S=128):
    a=np.linspace(0,2*np.pi,S,endpoint=False);p=np.stack([np.outer(Q[:,0],np.sin(a)),np.repeat(Q[:,1:],S,1),np.outer(Q[:,0],np.cos(a))],-1).reshape(-1,3);i,l=np.meshgrid(np.arange(len(Q)-1),np.arange(S),indexing='ij');l2=(l+1)%S;F=np.stack([i*S+l,i*S+l2,(i+1)*S+l2,(i+1)*S+l],-1).reshape(-1,4);return obj(n,p*1.08+[0,1.0,.36],F,m)
c=torno('copa',Q,pl);c.data.materials.append(ne);c.data.polygons.foreach_set('material_index',np.repeat((Q[:-1,1]<.034)&(k[:-1]<5),128).astype('i4'))
for y0,w in((.300,.008),(.345,.0035)):
    rr=np.interp(y0,P[14:20,1],P[14:20,0]);a=np.linspace(0,np.pi,14);torno('filete',np.c_[rr-.0005+.0032*np.sin(a),y0-w*np.cos(a)],oro)
for sg in(-1,1):
    cu=bpy.data.curves.new('asa','CURVE');cu.dimensions='3D';cu.bevel_depth=.0125*1.08;cu.bevel_resolution=8;cu.resolution_u=24;sp=cu.splines.new('BEZIER');pts=[(.112,.362),(.165,.392),(.205,.345),(.195,.265),(.150,.205),(.090,.192)];sp.bezier_points.add(len(pts)-1)
    for b,(u,v) in zip(sp.bezier_points,pts):b.co=(u*sg*1.08,-.36,1+v*1.08);b.handle_left_type=b.handle_right_type='AUTO'
    cu.materials.append(pl);s.collection.objects.link(bpy.data.objects.new('asa',cu))
# noche de estadio alrededor (solo para reflejos y luz de relleno)
h,w=512,1024;v=np.linspace(-90,90,h)[:,None];u=np.linspace(0,360,w)[None];E=np.zeros((h,w,4),'f4');E[...,3]=1;cielo=(v>32);g=(v<-2);E[...,:3]=np.where(cielo[...,None],[.010,.018,.060],np.where(g[...,None],[.018,.030,.040],[.05,.06,.13]));rg=np.random.default_rng(1);pb=rg.random((h//4,w//4,3)).repeat(4,0).repeat(4,1);tri=(v>-1)&(v<28);E[...,:3]+=(tri[...,None]*pb**3*.22);foco=(np.abs(v-36)<3.2)&((u%30)<13);E[...,:3]+=foco[...,None]*np.array([9,10,13.])
E[...,:3]+=((g&(v>-12))[...,None])*np.array([.05,.10,.07])
for a0,a1,c in((52,64,(2.2,1.9,1.5)),(68,71,(1.6,1.4,1.2)),(118,126,(.7,.95,1.7)),(80,98,(.16,.19,.28))):E[...,:3]+=(((u>a0)&(u<a1)&(v>-62)&(v<22))[...,None])*np.array(c)
for i in range(11):a0=i*33+5;E[...,:3]+=(((u>a0)&(u<a0+9+5*(i%3))&(v>-58)&(v<14))[...,None])*np.array([[.55,.62,.80],[.85,.78,.66],[.30,.36,.50]][i%3])
im=bpy.data.images.new('cielo',w,h,float_buffer=True);im.pixels.foreach_set(E.ravel());W=bpy.data.worlds.new('w');s.world=W;W.use_nodes=True;t=W.node_tree;en=t.nodes.new('ShaderNodeTexEnvironment');en.image=im;t.links.new(en.outputs[0],t.nodes['Background'].inputs[0]);t.nodes['Background'].inputs[1].default_value=.9
def luz(p,a,en,c,t):
    d=bpy.data.lights.new('l','AREA');d.energy=en;d.color=c;d.size=t;o=bpy.data.objects.new('l',d);o.location=(p[0],-p[2],p[1]);s.collection.objects.link(o);import mathutils as mu;o.rotation_euler=(mu.Vector((a[0],-a[2],a[1]))-o.location).to_track_quat('-Z','Y').to_euler()
luz((1.7,2.6,3.4),(0,1.5,0),135,(1,.88,.74),1.5);luz((-2.4,1.9,2.9),(0,1.5,0),34,(.60,.72,1),2.0);luz((-1.9,2.7,-2.0),(-.2,1.5,0),60,(.50,.68,1),.8);luz((2.0,2.8,-2.1),(.3,1.5,0),60,(.80,.86,1),.8)
cd=bpy.data.cameras.new('c');cd.sensor_fit='VERTICAL';cd.angle=math.radians(FV);cd.clip_start=.05;c=bpy.data.objects.new('c',cd);import mathutils as mu;R=np.eye(4);R[:3,0],R[:3,1],R[:3,2],R[:3,3]=[gi(a[None])[0] for a in(x,y,z,CP)];c.matrix_world=mu.Matrix(R.tolist());s.collection.objects.link(c);s.camera=c
r=s.render;r.engine='CYCLES';r.resolution_x,r.resolution_y,r.resolution_percentage=1080,1920,int(sys.argv[3]);r.film_transparent=True;k=s.cycles;k.device='CPU';k.samples=int(sys.argv[4]);k.use_denoising=True;k.max_bounces=6;k.sample_clamp_indirect=4;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - High Contrast';s.view_settings.exposure=.05
r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA';r.filepath=sys.argv[2];t=time.time();bpy.ops.render.render(write_still=True);print('render',round(time.time()-t),'s')

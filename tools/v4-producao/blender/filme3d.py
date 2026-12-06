import bpy, math, sys, os
from mathutils import Vector
argv=sys.argv[sys.argv.index('--')+1:]
W,H,SAMP,OUT,U=int(argv[0]),int(argv[1]),int(argv[2]),argv[3],float(argv[4])
CENA=os.environ.get('CENA','fone')
IMG={'v':'/home/user/voluen-site/img/alerta-vitrine-celular.jpg','r':'/mnt/project-files/voluen-demo/testes/celular-registrar.png','m':'/home/user/voluen-site/img/alerta-vitrine-mapa.jpg'}
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=SAMP;sc.cycles.use_denoising=True
sc.cycles.max_bounces=6;sc.cycles.glossy_bounces=4
sc.render.resolution_x=W;sc.render.resolution_y=H;sc.render.filepath=OUT;sc.render.image_settings.file_format='PNG'
sc.view_settings.view_transform='Standard'
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True
bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(0.002,0.004,0.014,1)
def ease(x):x=max(0,min(1,x));return x*x*(3-2*x)
def mix(a,b,t):return a+(b-a)*t
def mat_ti():
    m=bpy.data.materials.new('ti');m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value=(0.6,0.64,0.7,1);p.inputs['Metallic'].default_value=1;p.inputs['Roughness'].default_value=0.28;p.inputs['Anisotropic'].default_value=0.6;return m
def mat_tela(imgs,mixf=None):
    m=bpy.data.materials.new('tela');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;p=n['Principled BSDF']
    p.inputs['Base Color'].default_value=(0,0,0,1);p.inputs['Roughness'].default_value=0.5;p.inputs['Specular IOR Level'].default_value=0.04
    tex=[]
    for f in imgs:
        t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(f);t.interpolation='Cubic';tex.append(t)
    out=tex[0].outputs['Color']
    if len(tex)>1:
        mx=n.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs['Factor'].default_value=mixf;l.new(tex[0].outputs['Color'],mx.inputs['A']);l.new(tex[1].outputs['Color'],mx.inputs['B']);out=mx.outputs['Result']
    l.new(out,p.inputs['Emission Color']);p.inputs['Emission Strength'].default_value=0.9
    return m
def caixa(sx,sy,sz,loc,mat,bev=0.03):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.active_object;o.scale=(sx,sy,sz)
    bpy.ops.object.transform_apply(scale=True);b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=6;bpy.ops.object.shade_smooth();o.data.materials.append(mat);return o
def plano(w_,h_,loc,mat):
    bpy.ops.mesh.primitive_plane_add(size=1,location=loc,rotation=(math.pi/2,0,0));o=bpy.context.active_object;o.scale=(w_,h_,1);bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(mat);return o
def uvfix(o):pass
ti=mat_ti()
root=bpy.data.objects.new('r',None);bpy.context.collection.objects.link(root)
if CENA=='fone':
    pw,ph=0.72,1.56
    f=caixa(pw+0.06,0.09,ph+0.06,(0,0,0),ti,0.06);f.parent=root
    s=plano(pw,ph,(0,-0.047,0),mat_tela([IMG['v'],IMG['r']],ease((U-0.42)/0.16)));s.parent=root
    yaw=mix(-28,14,ease(U))
    root.rotation_euler=(0,math.radians(0),math.radians(yaw))
    root.location=(0,0,0.04*math.sin(U*6.283))
    cam_loc=(0,-mix(5.2,3.9,ease(U)),0.15);look=Vector((0,0,0))
elif CENA=='mapa':
    pw,ph=3.2,2.0
    f=caixa(pw+0.08,0.07,ph+0.08,(0,0,0),ti,0.035);f.parent=root
    s=plano(pw,ph,(0,-0.037,0),mat_tela([IMG['m']]));s.parent=root
    yaw=mix(32,-10,ease(U*1.1));root.rotation_euler=(math.radians(-4),0,math.radians(yaw))
    z=ease((U-0.35)/0.6)
    look=Vector((mix(0,-0.45,z),0,mix(0,-0.3,z)));cam_loc=(mix(0.6,-0.1,z),-mix(7.2,4.0,z),mix(0.4,0.0,z))
else: # painel: foco na lista à direita
    pw,ph=3.2,2.0
    f=caixa(pw+0.08,0.07,ph+0.08,(0,0,0),ti,0.035);f.parent=root
    s=plano(pw,ph,(0,-0.037,0),mat_tela([IMG['m']]));s.parent=root
    root.rotation_euler=(math.radians(-3),0,math.radians(mix(-18,-6,ease(U))))
    look=Vector((mix(-0.45,0.62,ease(U)),0,mix(-0.3,-0.35,ease(U))));cam_loc=(mix(-0.1,0.9,ease(U)),-mix(4.0,3.4,ease(U)),0.0)
def area(loc,rot,size,en,col):
    bpy.ops.object.light_add(type='AREA',location=loc,rotation=rot);L=bpy.context.active_object;L.data.size=size;L.data.energy=en;L.data.color=col
area((-4,-4,3),(math.radians(60),0,math.radians(-40)),3,500,(0.85,0.93,1))
area((4,-2,1),(math.radians(80),0,math.radians(55)),2,300,(0.3,0.65,1))
area((0,-1,-3),(math.radians(-100),0,0),4,120,(0.2,0.5,1))
bpy.ops.object.camera_add(location=cam_loc);cam=bpy.context.active_object;cam.data.lens=55
cam.rotation_euler=(look-cam.location).to_track_quat('-Z','Y').to_euler();sc.camera=cam
bpy.ops.render.render(write_still=True)

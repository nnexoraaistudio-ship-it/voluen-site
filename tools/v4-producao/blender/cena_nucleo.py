import bpy, math, sys, os
from mathutils import Vector
argv=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
W,H,SAMP,OUT=int(argv[0]),int(argv[1]),int(argv[2]),argv[3]
FRAME=float(argv[4]) if len(argv)>4 else 0.55   # u 0..1
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=SAMP;sc.cycles.use_denoising=True
sc.cycles.max_bounces=8;sc.cycles.glossy_bounces=6;sc.cycles.transmission_bounces=8;sc.cycles.volume_bounces=1
sc.render.resolution_x=W;sc.render.resolution_y=H;sc.render.filepath=OUT;sc.render.image_settings.file_format='PNG'
sc.view_settings.view_transform='AgX' if 'AgX' in [x.identifier for x in bpy.types.ColorManagedViewSettings.bl_rna.properties['view_transform'].enum_items] else 'Filmic'
sc.view_settings.look='None'
sc.view_settings.exposure=0.0
# mundo: quase preto azulado
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True
bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(0.002,0.004,0.012,1);bg.inputs[1].default_value=1.0
def mat_ti(name,rough=0.32,tint=(0.62,0.66,0.72)):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links
    p=n['Principled BSDF'];p.inputs['Base Color'].default_value=(*tint,1);p.inputs['Metallic'].default_value=1.0;p.inputs['Roughness'].default_value=rough
    try:p.inputs['Anisotropic'].default_value=0.75;p.inputs['Anisotropic Rotation'].default_value=0.0
    except Exception as e:print('aniso',e)
    # escovado: ruído esticado em bump
    tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1,120,1)
    nz=n.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=60;nz.inputs['Detail'].default_value=8
    bm=n.new('ShaderNodeBump');bm.inputs['Strength'].default_value=0.08;bm.inputs['Distance'].default_value=0.01
    l.new(tc.outputs['Object'],mp.inputs['Vector']);l.new(mp.outputs['Vector'],nz.inputs['Vector']);l.new(nz.outputs['Fac'],bm.inputs['Height']);l.new(bm.outputs['Normal'],p.inputs['Normal'])
    rr=n.new('ShaderNodeMath');rr.operation='MULTIPLY_ADD';l.new(nz.outputs['Fac'],rr.inputs[0]);rr.inputs[1].default_value=0.12;rr.inputs[2].default_value=rough-0.05;l.new(rr.outputs[0],p.inputs['Roughness'])
    return m
def mat_vidro(name):
    m=bpy.data.materials.new(name);m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value=(0.85,0.95,1,1);p.inputs['Roughness'].default_value=0.02;p.inputs['IOR'].default_value=1.5
    p.inputs['Transmission Weight'].default_value=1.0;p.inputs['Specular IOR Level'].default_value=0.6
    return m
def mat_emit(name,col,st):
    m=bpy.data.materials.new(name);m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value=(*col,1);p.inputs['Emission Color'].default_value=(*col,1);p.inputs['Emission Strength'].default_value=st;return m
ti=mat_ti('ti');vidro=mat_vidro('vidro');azul=mat_emit('luz',(0.17,0.7,0.95),2.2)
def anel(R,r,rotx,roty,rotz,seg=128):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=seg,minor_segments=48,rotation=(rotx,roty,rotz))
    o=bpy.context.active_object;bpy.ops.object.shade_smooth();o.data.materials.append(ti);return o
t=FRAME*2*math.pi
rings=[]
rings.append(anel(1.55,0.075,math.radians(78),0,t))
rings.append(anel(1.2,0.06,math.radians(20),math.radians(35),-t))
rings.append(anel(0.88,0.05,math.radians(-40),0,t*2))
# núcleo de vidro com filamento
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.52,segments=96,ring_count=64);o=bpy.context.active_object;bpy.ops.object.shade_smooth();o.data.materials.append(vidro)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.3,segments=96,ring_count=64);c2=bpy.context.active_object;bpy.ops.object.shade_smooth();c2.data.materials.append(vidro)
bpy.ops.mesh.primitive_ico_sphere_add(radius=0.13,subdivisions=3);c=bpy.context.active_object;c.data.materials.append(azul);bpy.ops.object.shade_smooth()
bpy.ops.object.light_add(type='POINT',location=(0,0,0));pl=bpy.context.active_object;pl.data.energy=60;pl.data.color=(0.3,0.75,1);pl.data.shadow_soft_size=0.05
bpy.ops.mesh.primitive_torus_add(major_radius=0.36,minor_radius=0.008,major_segments=96,minor_segments=12,rotation=(math.radians(70),0,t*3));f=bpy.context.active_object;f.data.materials.append(azul)

import random
random.seed(7)
grp=bpy.data.objects.new('fluxo',None);bpy.context.collection.objects.link(grp)
fm=mat_emit('fio',(0.1,0.5,0.95),0.55)
for i in range(30):
    cu=bpy.data.curves.new('c%d'%i,'CURVE');cu.dimensions='3D';cu.bevel_depth=0.0016+random.random()*0.0016;cu.bevel_resolution=3
    sp=cu.splines.new('BEZIER');n=7;sp.bezier_points.add(n-1)
    a0=random.random()*6.283;rad=2.4+random.random()*3.2;y0=(random.random()-.5)*2.6;z0=(random.random()-.5)*2.0
    for k,bp in enumerate(sp.bezier_points):
        a=a0+k*0.55;r=rad+math.sin(k*1.3+i)*0.35
        bp.co=(math.cos(a)*r,(y0+math.sin(k*0.9+i)*0.5),math.sin(a)*r*0.7+z0);bp.handle_left_type=bp.handle_right_type='AUTO'
    ob=bpy.data.objects.new('f%d'%i,cu);bpy.context.collection.objects.link(ob);ob.data.materials.append(fm);ob.parent=grp
grp.rotation_euler=(0,0.9*t,0)

# luzes de estúdio
def area(loc,rot,size,en,col=(1,1,1)):
    bpy.ops.object.light_add(type='AREA',location=loc,rotation=rot);L=bpy.context.active_object;L.data.size=size;L.data.energy=en;L.data.color=col;return L
area((-3.5,-3,3),(math.radians(60),0,math.radians(-40)),2.5,420,(0.85,0.93,1))   # luz principal fria
area((4,-1.5,1.2),(math.radians(80),0,math.radians(60)),1.5,260,(0.25,0.65,1)) # recorte azul
area((0.5,3.5,2.5),(math.radians(-110),0,0),3,140,(1,1,1)) # contra-luz

wn=w.node_tree.nodes;wl=w.node_tree.links
vs=wn.new('ShaderNodeVolumeScatter');vs.inputs['Density'].default_value=0.012;vs.inputs['Anisotropy'].default_value=0.5;vs.inputs['Color'].default_value=(0.5,0.75,1,1)
pass
bpy.ops.object.light_add(type='SPOT',location=(-3.2,-2.0,6.5),rotation=(math.radians(150),0,math.radians(-25)));sp=bpy.context.active_object;sp.data.energy=0;sp.data.spot_size=math.radians(28);sp.data.spot_blend=0.8;sp.data.color=(0.6,0.82,1);sp.data.shadow_soft_size=0.3

# câmera
bpy.ops.object.camera_add(location=(0.4*math.sin(t),-(15.5 if H>W else 12.5)-0.6*math.sin(t+1),0.9+0.25*math.sin(t)));cam=bpy.context.active_object;cam.data.lens=70;cam.data.shift_x=(0 if H>W else -0.22);cam.data.shift_y=(-0.2 if H>W else 0.02);cam.data.dof.use_dof=True;cam.data.dof.focus_distance=(15.5 if H>W else 12.5);cam.data.dof.aperture_fstop=1.8
tgt=Vector((0,0,0));d=tgt-cam.location;cam.rotation_euler=d.to_track_quat('-Z','Y').to_euler();sc.camera=cam
os.makedirs(os.path.dirname(OUT),exist_ok=True)
import time;t0=time.time();bpy.ops.render.render(write_still=True);print('TEMPO',round(time.time()-t0,1))

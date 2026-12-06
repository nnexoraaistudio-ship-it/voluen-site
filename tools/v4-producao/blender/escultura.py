import bpy, math, sys, os
from mathutils import Vector
argv=sys.argv[sys.argv.index('--')+1:]
W,H,SAMP,OUT,U,FORMA=int(argv[0]),int(argv[1]),int(argv[2]),argv[3],float(argv[4]),os.environ.get('FORMA','pesquisa')
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=SAMP;sc.cycles.use_denoising=True
sc.cycles.max_bounces=8;sc.cycles.transmission_bounces=8;sc.cycles.glossy_bounces=6
sc.render.resolution_x=W;sc.render.resolution_y=H;sc.render.filepath=OUT;sc.render.film_transparent=True
sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA'
sc.view_settings.view_transform='AgX'
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True
bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(0.01,0.02,0.045,1);bg.inputs[1].default_value=1.0
def mat_ti(rough=0.3):
    m=bpy.data.materials.new('ti');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links
    p=n['Principled BSDF'];p.inputs['Base Color'].default_value=(0.62,0.66,0.72,1);p.inputs['Metallic'].default_value=1.0
    p.inputs['Anisotropic'].default_value=0.7
    tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1,120,1)
    nz=n.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=60;nz.inputs['Detail'].default_value=8
    bm=n.new('ShaderNodeBump');bm.inputs['Strength'].default_value=0.08;bm.inputs['Distance'].default_value=0.01
    l.new(tc.outputs['Object'],mp.inputs['Vector']);l.new(mp.outputs['Vector'],nz.inputs['Vector']);l.new(nz.outputs['Fac'],bm.inputs['Height']);l.new(bm.outputs['Normal'],p.inputs['Normal'])
    rr=n.new('ShaderNodeMath');rr.operation='MULTIPLY_ADD';l.new(nz.outputs['Fac'],rr.inputs[0]);rr.inputs[1].default_value=0.12;rr.inputs[2].default_value=rough-0.05;l.new(rr.outputs[0],p.inputs['Roughness'])
    return m
def mat_vidro(tint=(0.85,0.95,1)):
    m=bpy.data.materials.new('vidro');m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value=(*tint,1);p.inputs['Roughness'].default_value=0.02;p.inputs['IOR'].default_value=1.5;p.inputs['Transmission Weight'].default_value=1.0
    return m
def mat_luz(st=2.5):
    m=bpy.data.materials.new('luz');m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value=(0.17,0.7,0.95,1);p.inputs['Emission Color'].default_value=(0.17,0.7,0.95,1);p.inputs['Emission Strength'].default_value=st;return m
ti,vidro,luz=mat_ti(),mat_vidro(),mat_luz()
def smooth(o,mat):
    bpy.ops.object.shade_smooth();o.data.materials.append(mat);return o
def fio(pts,r,mat,fechado=False):
    cu=bpy.data.curves.new('c','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=6;cu.resolution_u=24
    sp=cu.splines.new('POLY');sp.points.add(len(pts)-1)
    for p,q in zip(sp.points,pts):p.co=(q[0],q[1],q[2],1)
    sp.use_cyclic_u=fechado
    ob=bpy.data.objects.new('f',cu);bpy.context.collection.objects.link(ob);ob.data.materials.append(mat);return ob
root=bpy.data.objects.new('raiz',None);bpy.context.collection.objects.link(root)
def filho(o):o.parent=root
if FORMA=='pesquisa':
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1.0,segments=96,ring_count=64);o=smooth(bpy.context.active_object,vidro);filho(o)
    bpy.ops.mesh.primitive_ico_sphere_add(radius=1.04,subdivisions=2);o=bpy.context.active_object;m=o.modifiers.new('w','WIREFRAME');m.thickness=0.018;m.use_replace=True;bpy.ops.object.shade_smooth();o.data.materials.append(ti);filho(o)
    for v in o.data.vertices:
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.045,segments=24,ring_count=12,location=v.co);smooth(bpy.context.active_object,ti);filho(bpy.context.active_object)
    bpy.ops.mesh.primitive_ico_sphere_add(radius=0.2,subdivisions=3);smooth(bpy.context.active_object,luz);filho(bpy.context.active_object)
elif FORMA=='conhecimento':
    for i in range(5):
        z=-0.8+i*0.4;rot=i*0.3;s=1.1-i*0.05
        bpy.ops.mesh.primitive_cube_add(size=2*s,location=(0,0,z),rotation=(0,0,rot));o=bpy.context.active_object;o.scale=(1,1,0.03/s)
        bv=o.modifiers.new('b','BEVEL');bv.width=0.02;bv.segments=3;smooth(o,vidro);filho(o)
        bpy.ops.mesh.primitive_cube_add(size=2*s*1.005,location=(0,0,z),rotation=(0,0,rot));o2=bpy.context.active_object;o2.scale=(1,1,0.032/s)
        wm=o2.modifiers.new('w','WIREFRAME');wm.thickness=0.025;wm.use_replace=True;smooth(o2,ti);filho(o2)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.015,depth=2.0,location=(0,0,0));smooth(bpy.context.active_object,luz);filho(bpy.context.active_object)
elif FORMA=='engenharia':
    n=6;rings=7;pts=[]
    for i in range(rings):
        y=-1.1+i*(2.2/(rings-1));r=0.8+0.22*math.cos(i*1.0);tw=i*0.45
        ring=[(math.cos(tw+k/n*6.283)*r,math.sin(tw+k/n*6.283)*r,y) for k in range(n)]
        pts.append(ring);filho(fio(ring,0.035,ti,True))
    for i in range(rings-1):
        for k in range(n):
            filho(fio([pts[i][k],pts[i+1][k]],0.02,ti));filho(fio([pts[i][k],pts[i+1][(k+1)%n]],0.014,ti))
    for i in range(rings):
        for p in pts[i]:
            bpy.ops.mesh.primitive_uv_sphere_add(radius=0.055,segments=24,ring_count=12,location=p);smooth(bpy.context.active_object,ti);filho(bpy.context.active_object)
    filho(fio([(0,0,-1.1),(0,0,1.1)],0.012,luz))
else: # inovacao: nó trifólio de titânio com anel de vidro
    pts=[]
    for k in range(240):
        a=k/240*6.283;pts.append(((math.sin(a)+2*math.sin(2*a))*0.36,(math.cos(a)-2*math.cos(2*a))*0.36,-math.sin(3*a)*0.36))
    filho(fio(pts,0.115,ti,True))
    filho(fio([(p[0]*1.0,p[1]*1.0,p[2]*1.0) for p in pts],0.02,luz,True))
    bpy.ops.mesh.primitive_torus_add(major_radius=1.45,minor_radius=0.02,major_segments=128,minor_segments=16,rotation=(1.2,0,0));smooth(bpy.context.active_object,vidro);filho(bpy.context.active_object)
root.rotation_euler=(math.radians(-18),math.radians(8),U*2*math.pi)
def area(loc,rot,size,en,col):
    bpy.ops.object.light_add(type='AREA',location=loc,rotation=rot);L=bpy.context.active_object;L.data.size=size;L.data.energy=en;L.data.color=col
area((-4,-3,4),(math.radians(55),0,math.radians(-40)),3,500,(0.85,0.93,1))
area((4.5,-1,1.5),(math.radians(80),0,math.radians(60)),2,300,(0.3,0.65,1))
area((0,4,3),(math.radians(-115),0,0),3,200,(1,1,1))
bpy.ops.object.camera_add(location=(0,-6.4,1.0));cam=bpy.context.active_object;cam.data.lens=70
cam.rotation_euler=(Vector((0,0,0))-cam.location).to_track_quat('-Z','Y').to_euler();sc.camera=cam
bpy.ops.render.render(write_still=True)

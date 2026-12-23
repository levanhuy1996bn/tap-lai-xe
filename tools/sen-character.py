"""Blender 4.3 -b -t 2 -P tools/sen-character.py -- SOURCE_DIR OUTPUT.glb"""
import sys
from pathlib import Path
from math import sin, cos, pi, exp
from mathutils.bvhtree import BVHTree
import bpy
import numpy as np

folder, output = map(Path, sys.argv[sys.argv.index('--')+1:])
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
material = bpy.data.materials.new('Silk')
material.use_nodes = True
material.use_backface_culling = False
nodes = material.node_tree.nodes
shader = nodes.get('Principled BSDF')
shader.inputs['Roughness'].default_value = .73
color = nodes.new('ShaderNodeVertexColor')
color.layer_name = 'Dye'
material.node_tree.links.new(color.outputs[0], shader.inputs['Base Color'])
parts = {}
red, trim, silk, hair, skin = 'aa102e','f5b751','fff5e2','20151a','e5aa88'

def part(name, origin=(0,0,0)):
    global points, faces, colors
    points, faces, colors = [], [], []
    parts[name] = (origin,points,faces,colors)

def vertex(p,c):
    points.append(p)
    colors.append(tuple(bytes.fromhex(c)) if isinstance(c,str) else c)
    return len(points)-1

def loft(rows,c,n=24,fold=0):
    # Each row gives height, width radius, depth radius and horizontal centre.
    for j,(h,w,d,x,y) in enumerate(rows):
        for i in range(n):
            a=i*2*pi/n
            r=1+fold*cos(10*a)
            k=vertex((x+w*cos(a)*r,y+d*sin(a)*r,h),c)
            if j:
                b=k+1 if i<n-1 else k-n+1
                faces.append((k-n,b-n,b,k))

def oval(x,y,z,w,d,h,c,n=12):
    loft([(z+h*sin(a),w*cos(a),d*cos(a),x,y) for a in
          [(i/8-.5)*pi for i in range(9)]],c,n)

def curve(path,r,c):
    for a,b in zip(path,path[1:]):
        axis=np.subtract(b,a)
        side=np.cross(axis,[0,1,0])
        side=side*r/np.linalg.norm(side)
        up=np.cross(side,axis)/np.linalg.norm(axis)
        for p in [a,b]:
            for i in range(5):
                t=i*2*pi/5
                vertex(p+side*cos(t)+up*sin(t),c)
        for i in range(5):
            k=len(points)-10+i
            b=len(points)-10+(i+1)%5
            faces.append((k,b,b+5,k+5))

# Bake only the visible head UVs to vertex colours. No body atlas is shipped.
part('Head',(0,0,1.409))
lines=(folder/'base.obj').read_text().splitlines()
verts=np.array([list(map(float,l.split()[1:4])) for l in lines if l.startswith('v ')])
uv=[tuple(map(float,l.split()[1:3])) for l in lines if l.startswith('vt ')]
for l in (folder/'asian-female-young.target').read_text().splitlines():
    if l and l[0].isdigit():
        i,*delta=l.split()
        verts[int(i)]+=np.array(delta,float)
image=bpy.data.images.load(str(folder/'face.png'))
w,h=image.size
image.colorspace_settings.name='Non-Color'
pixels=np.empty(4*w*h,dtype='f')
image.pixels.foreach_get(pixels)
pixels=pixels.reshape(h,w,4)
index={}
for l in lines:
    if l.startswith('g '): group=l.split()[1]
    if not l.startswith('f ') or group!='body':continue
    poly=[tuple(int(x)-1 for x in el.split('/')[:2]) for el in l.split()[1:]]
    if min(verts[i,1] for i,t in poly)<4.18:continue
    face=[]
    for i,t in poly:
        if i not in index:
            x,y,z=verts[i]
            u,v=uv[t]
            rgb=pixels[int(v*(h-1)),int(u*(w-1)),:3]
            if z>1.1:
                y+=.052*exp(-((abs(x)-.221)/.125)**2-((y-5.16)/.145)**2)
                if abs(x)<.22 and 5.05<y<5.26:
                    tint=exp(-((y-5.155)/.065)**2-(x/.195)**6)
                    rgb=rgb*[1,1-.23*tint,1-.17*tint]
                rgb=rgb*[.98,.94,.92]
            index[i]=vertex((x*.105,(.34-z)*.105,.91+y*.105),np.clip(rgb*255,0,255))
        face.append(index[i])
    faces.append(face)

surface=BVHTree.FromPolygons(points,faces)
for s in [-1,1]:
    start=len(points)
    for i in range(17):
        a=i/16
        x=s*(.012+.037*a)
        h=1.532+.005*sin(pi*a)-.002*a
        for side in [-1,1]:
            p=surface.ray_cast((x,-.2,h+side*.0021*(1-a**3)),(0,1,0))[0]
            vertex((p.x,p.y-.0009,p.z),'432825')
        k=start+i*2
        if i:faces.append((k-2,k-1,k+1,k))
    x=s*.029
    oval(x,-.080,1.518,.014,.013,.013,'faf1e9',20)
    oval(x,-.092,1.518,.006,.002,.006,'311912')
    oval(x-.001,-.094,1.52,.001,.001,.001,'ffffff')
    oval(.073*s,-.01,1.465,.005,.005,.008,trim)
    loft([(1.24,.004,.009,.058*s,.072),(1.32,.028,.044,.066*s,.052),
          (1.46,.021,.046,.066*s,.006),(1.56,.014,.042,.064*s,-.005),
          (1.59,.011,.037,.049*s,-.01)],hair,24,.062)
    for i in range(5):
        curve([(s*.066,-.026-i*.006,1.565),(s*(.062+i*.001),-.046,1.51),
               (s*(.069+i*.001),-.04,1.445),(s*(.062+i*.002),-.022,1.397)],.0012,hair)
    oval(.066*s,-.023,1.544,.013,.045,.048,hair)
    curve([(.122*s,-.014,1.57),(.072*s,-.047,1.484),(.034*s,-.067,1.411),(0,-.066,1.409)],.003,'8d153b')
oval(0,.042,1.441,.081,.054,.214,hair,24)
oval(0,-.006,1.57,.082,.086,.078,hair,32)
# Palm leaf cone, bound rim and concentric bamboo hoops.
loft([(1.572,.226,.226,0,0),(1.721,.001,.001,0,0)],'ecc981',64,.005)
for i in range(16):
    r=.226-i*.014
    z=1.572+i*.014*.659
    loft([(z-.002,r+.001,r+.001,0,0),(z+.001,r+.001,r+.001,0,0)],'ab6b27',64)
for i in range(32):
    a=i*pi/16
    curve([(0,0,1.721),(.226*cos(a),.226*sin(a),1.572)],.00055,'ffe7aa')

part('Tunic')
rows=[(.26,.211,.167),(.56,.198,.142),(.84,.178,.124),(.94,.164,.112),
      (1.05,.121,.088),(1.12,.127,.092),(1.21,.158,.125),(1.255,.164,.119),
      (1.305,.172,.093),(1.35,.174,.073),(1.384,.067,.063),(1.39,.055,.054),(1.426,.054,.054)]
loft([(z,w,d,0,0) for z,w,d in rows],red,48,.019)
for z,w,d in [rows[0],rows[-1]]:
    loft([(z+j,w+.002,d+.002,0,0) for j in [0,.005]],trim,48,.019)
# Gold apricot blossoms along the shoulder seam and hem.
flower_start=len(points)
previous=None
for j in range(15):
    z=.31+j*.041 if j<9 else 1.117+.044*(j-9)
    x=.084+.046*sin(j*1.23) if j<9 else -.105+.025*sin(j)
    w,d=[np.interp(z,[r[0] for r in rows],[r[k] for r in rows]) for k in [1,2]]
    y=-d*(1-(x/w)**2)**.5-.003
    if previous and j!=9:
        curve([previous,(x,y-.001,z)],.0017,trim)
    previous=(x,y-.001,z)
    r=.009+.005*sin(8*j)
    for k in range(5):
        dx=r*sin(k*2*pi/5)
        oval(x+dx,y+dx*x*d*d/(-y*w*w),z+r*cos(k*2*pi/5),r*.78,.003,r*.78,trim if j%3 else 'ffdebc',6)
    oval(x,y-.003,z,r*.48,.003,r*.48,'ffe5a0',6)
for s,label in [(-1,'R'),(1,'L')]:
    part('Sleeve'+label,(s*.159,0,1.316))
    loft([(z,w,w*1.1,s*x,y) for z,w,x,y in [
        (.832,.034,.229,-.066),(.98,.038,.215,-.023),(1.075,.037,.207,0),
        (1.23,.049,.186,0),(1.316,.052,.157,0),(1.35,.033,.15,0),(1.36,.001,.15,0)]],red)
    loft([(z,.035,.039,s*.229,-.066) for z in [.832,.84]],trim)
    oval(.23*s,-.075,.804,.022,.031,.052,skin)
    for i in range(4):
        oval(.23*s,-.098+i*.015,.754,.009,.008,.039-.005*abs(i-1),skin,8)
    oval(.211*s,-.097,.792,.009,.013,.031,skin,8)
    part('Silk'+label,(s*.084,0,.902))
    loft([(z,r,d,s*x,0) for z,r,d,x in [(.055,.091,.109,.105),(.29,.084,.098,.099),(.84,.076,.089,.079)]],silk,32,.055)
    oval(s*.105,-.042,.041,.044,.115,.041,'4b2124',20)
    oval(s*.105,-.044,.017,.045,.116,.016,'2c1417',20)

for name,(origin,points,faces,colors) in parts.items():
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(np.array(points)-origin,[],faces)
    mesh.update()
    mesh.polygons.foreach_set('use_smooth',[True]*len(mesh.polygons))
    attr=mesh.color_attributes.new(name='Dye',type='BYTE_COLOR',domain='POINT')
    for e,c in zip(attr.data,colors):e.color_srgb=(*np.array(c)/255,1)
    mesh.materials.append(material)
    pivot=bpy.data.objects.new(name,None)
    scene.collection.objects.link(pivot)
    pivot.location=origin
    for lod,ratio in enumerate([1,.36,.23]):
        level=mesh
        if name=='Tunic' and lod:
            import bmesh
            level=mesh.copy()
            bm=bmesh.new()
            bm.from_mesh(level)
            bmesh.ops.delete(bm,geom=list(bm.verts)[flower_start:],context='VERTS')
            bm.to_mesh(level)
            bm.free()
        obj=bpy.data.objects.new(f'{name}_LOD{lod}',level)
        scene.collection.objects.link(obj)
        obj.parent=pivot
        if lod:
            decimate=obj.modifiers.new('Reduce','DECIMATE')
            # Preserve continuous garment panels next to disconnected trim.
            decimate.ratio=ratio if name=='Head' else (
                (.76 if lod==1 else .43) if name=='Tunic' else
                (.86 if lod==1 else .64))
            decimate.use_collapse_triangulate=True
bpy.ops.export_scene.gltf(filepath=str(output),export_format='GLB',export_yup=True,
                          export_apply=True,export_animations=False,export_vertex_color='ACTIVE')

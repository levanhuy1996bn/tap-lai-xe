"""Bake original valley scenery into one self-contained glTF 2 asset. Requires Pillow and numpy."""
from pathlib import Path
from io import BytesIO
from math import sin,cos,pi
import json,random,struct
import numpy as np
from PIL import Image,ImageDraw

rng=np.random.default_rng(921)
rand=random.Random(913)
U=rand.uniform
data=bytearray()
doc=dict(asset=dict(version='2.0',generator='VNL scenery baker'),scene=0,scenes=[dict(nodes=[])],
         nodes=[],meshes=[],materials=[],images=[],textures=[],bufferViews=[],accessors=[])

def view(blob):
    data.extend(bytes(-len(data)%4))
    doc['bufferViews'].append(dict(buffer=0,byteOffset=len(data),byteLength=len(blob)))
    data.extend(blob)
    return len(doc['bufferViews'])-1

def accessor(values,kind):
    integer=kind=='SCALAR'
    a=np.asarray(values,dtype='<u2' if integer else '<f4')
    assert np.isfinite(a).all()
    desc=dict(bufferView=view(a.tobytes()),componentType=5123 if integer else 5126,
              count=len(a),type=kind)
    if kind=='VEC3':
        desc.update(min=a.min(axis=0).tolist(),max=a.max(axis=0).tolist())
    doc['accessors'].append(desc)
    return len(doc['accessors'])-1

def material(name,image,cut=False):
    stream=BytesIO()
    image.save(stream,'PNG' if cut else 'JPEG',quality=89,optimize=True)
    n=len(doc['images'])
    doc['images'].append(dict(bufferView=view(stream.getvalue()),mimeType='image/png' if cut else 'image/jpeg'))
    doc['textures'].append(dict(source=n))
    mat=dict(name=name,pbrMetallicRoughness=dict(baseColorTexture=dict(index=n),metallicFactor=0,roughnessFactor=.86))
    if cut: mat.update(alphaMode='MASK',alphaCutoff=.39,doubleSided=True)
    doc['materials'].append(mat)
    return n

def noise(size,sx,sy):
    return np.asarray(Image.fromarray(rng.standard_normal((sy,sx)).astype('f')).resize((size,size),Image.Resampling.BICUBIC))
def rgb(a):
    return Image.fromarray(np.clip(a,0,255).astype('uint8'))
def grain(size):
    return sum(noise(size,j,j)*k for j,k in [(8,.35),(32,.3),(84,.28),(size,.44)])
plaster=material('Limewash',rgb((215+grain(256)*17)[:,:,None]*np.ones(3)))
bark=material('Bark',rgb((132+32*noise(256,100,13)+22*grain(256))[:,:,None]*[1,.815,.65]))
# Closely spaced curved clay pantiles, with a shadow at the overlap.
y,x=np.indices((256,256))
tile=176+32*np.cos(x*pi/16)+grain(256)*16-53*np.exp(-(y%32)/3)
roof=material('FiredClay',rgb(tile[:,:,None]*[1,.47,.31]))
# Karst: correlated deposits, eroded streaks and vegetation in damp crevices.
n=768
wall=grain(n)
groove=noise(n,140,9)+.42*noise(n,280,34)
grey=(146+wall*32+groove*17)[:,:,None]*[1,.986,.917]
moss=np.clip(noise(n,14,9)+.7*wall+.45*groove-.21,0,1)[:,:,None]
stone=material('Limestone',rgb(grey*(1-moss)+moss*(79+wall*27)[:,:,None]*[.77,1,.52]))
green=material('Forest',rgb((91+grain(512)*37)[:,:,None]*[.74,1,.48]))

# Twig cutouts retain gaps between sprays. RGB at transparent pixels stays green for mipmaps.
im=Image.new('RGBA',(512,512),(62,96,27,0))
draw=ImageDraw.Draw(im)
def stem(p,q,width):
    draw.line([p,q],fill=(96,78,40,255),width=width)
def spray(x,y,a,length,depth):
    end=(x+length*cos(a),y+length*sin(a))
    stem((x,y),end,depth+1)
    if depth:
        for j in range(5):
            f=.22+j*.18
            spray(x+f*length*cos(a),y+f*length*sin(a),a+(-1)**j*U(.42,1.16),length*U(.39,.56),depth-1)
    else:
        for j in range(8):
            t=U(0,1)
            u=x+t*length*cos(a)
            v=y+t*length*sin(a)
            b=a+U(-1.26,1.26)
            l=U(10,22)
            k=U(.73,1.32)
            pts=[(u+l*(i*cos(b)-j*sin(b)),v+l*(i*sin(b)+j*cos(b))) for i,j in [(0,0),(.38,-.28),(.8,-.19),(1,0),(.65,.25),(.3,.2)]]
            draw.polygon(pts,fill=(int(k*106),int(k*154),int(k*61),255))
            stem((u,v),pts[3],1)
for angle in [-2.09,-1.58,-1.04]:
    spray(256,511,angle,252,3)
leaf=material('Canopy',im.quantize(96).convert('RGBA'),True)

def unit(v):return v/max(np.linalg.norm(v),1e-10)
class Mesh:
    def __init__(self):
        self.p=[];self.n=[];self.uv=[];self.c=[];self.i=[]
    def face(self,points,tint,uv=None,normal=None):
        start=len(self.p)
        if normal is None:normal=unit(np.cross(points[1]-points[0],points[2]-points[0]))
        self.p.extend(points);self.n.extend([normal]*len(points))
        self.c.extend([np.array(tint)**2.2]*len(points))
        self.uv.extend((uv or [(0,1),(1,1),(1,0),(0,0)])[:len(points)])
        self.i.extend([start,start+1,start+2])
        if len(points)==4:self.i.extend([start,start+2,start+3])
    def save(self,name,mat):
        assert len(self.p)<65536
        attrs=dict(POSITION=accessor(self.p,'VEC3'),NORMAL=accessor(self.n,'VEC3'),
                   TEXCOORD_0=accessor(self.uv,'VEC2'),COLOR_0=accessor(self.c,'VEC3'))
        primitive=dict(attributes=attrs,indices=accessor(self.i,'SCALAR'),material=mat)
        n=len(doc['nodes'])
        doc['nodes'].append(dict(name=name,mesh=n))
        doc['meshes'].append(dict(name=name,primitives=[primitive]))
        doc['scenes'][0]['nodes'].append(n)

def branch(mesh,p,q,r,s):
    axis=unit(q-p)
    u=unit(np.cross(axis,[0,0,1]))
    v=np.cross(axis,u)
    for i in range(7):
        a,b=i*2*pi/7,(i+1)*2*pi/7
        f,g=u*cos(a)+v*sin(a),u*cos(b)+v*sin(b)
        mesh.face([p+r*f,p+r*g,q+s*g,q+s*f],[.79]*3,normal=unit(f+g))

def tree():
    wood,foliage=Mesh(),Mesh()
    base=np.array([0,-.38,0])
    fork=np.array([.09,2.26,.12])
    branch(wood,base,fork,.245,.166)
    for j in range(11):
        angle=j*2.4
        length=U(1.65,2.68)*(1-j/16)
        tip=np.array([cos(angle)*length,3.26+j*.257,sin(angle)*length])
        elbow=fork*.55+tip*.45+[0,.66,0]
        branch(wood,fork,elbow,.115,.073)
        branch(wood,elbow,tip,.073,.034)
        for i in range(6):
            a=i*2.39+j
            target=tip+np.array([cos(a)*U(.4,1.09),U(.07,1.02),sin(a)*U(.4,1.09)])
            branch(wood,tip,target,.038,.008)
            for k in range(8):
                theta=U(0,2*pi)
                right=np.array([cos(theta),0,sin(theta)])*U(.58,.91)
                slope=U(-.34,1.27)
                up=np.array([-sin(theta)*cos(slope),sin(slope),cos(theta)*cos(slope)])*U(1.02,1.62)
                p=target+np.array([U(-.24,.24),U(-.28,.3),U(-.26,.26)])-up*.26
                brightness=U(.81,1.12)*(.74+.26*(j/10))
                foliage.face([p-right,p+right,p+right+up,p-right+up],[brightness,brightness,brightness*.89],normal=unit(target-fork+[0,1,0]))
    wood.save('TreeWood',bark)
    foliage.save('TreeLeaves',leaf)
tree()

# Veneer and satin brass share a tile across all six houses.
gy,gx=np.indices((256,256))
vein=np.sin(.44*gx+2.7*np.sin(gy*.044+gx*.08)+noise(256,48,5)*2)
oak=material('Oak',rgb((202+vein*14+noise(256,110,5)*38+grain(256)*8)[:,:,None]*[1,.85,.66]))
doc['materials'][oak]['pbrMetallicRoughness']['roughnessFactor']=.53
lamp=material('Lantern',Image.new('RGB',(4,4),'#ffdf9c'))
doc['materials'][lamp]['emissiveFactor']=[1,.57,.19]

def house(style):
    stucco,tiles,joinery,lights=Mesh(),Mesh(),Mesh(),Mesh()
    def box(color,x,y,z,w,h,d,angle=0,mat=stucco,tilt=0):
        if mat is stucco and color is timber:
            mat=joinery
            color=[.76,.58,.45]
        basis=np.array([[1,0,0],[0,cos(angle),sin(angle)],[0,-sin(angle),cos(angle)]])
        if tilt:basis=basis@np.array([[cos(tilt),sin(tilt),0],[-sin(tilt),cos(tilt),0],[0,0,1]])
        for i in range(3):
            for sign in [-1,1]:
                j,k=(i+1)%3,(i+2)%3
                spans=basis*np.array([w,h,d])[:,None]*.5
                center=[x,y,z]+sign*spans[i]
                ps=[center+a*spans[j]*sign+b*spans[k] for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]]
                s,t=np.linalg.norm(spans[j]),np.linalg.norm(spans[k])
                mat.face(ps,color,[(0,t),(s,t),(s,0),(0,0)])
    name=['Home','Loft','Court','Shop','Garden','Studio'][style]
    style0=style
    style=style%4
    cream=[[1,.89,.66],[.83,.96,1],[.82,.96,.79],[1,.82,.74]][style]
    ivory=[1,.99,.91]
    timber=[.41,.25,.16]
    iron=[.24,.36,.34]
    glass=[.29,.49,.55]
    gate,door=Mesh(),Mesh()
    tall=style in (1,3)
    def painting(x,y,z,theme):
        # Hand-authored landscape panels, using colour layers on one mesh.
        box(timber,x,y,z,.98,1.25,.06)
        box(ivory,x,y,z+.035,.9,1.17,.025)
        warm=theme%2
        box([1,.8,.58] if warm else [.72,.89,.94],x,y,z+.05,.79,1.06,.01)
        def triangle(points,color,depth):
            stucco.face([np.array([x+u,y+v,z+depth]) for u,v in points],color)
        sx=-.15+.12*(theme%3)
        for j in range(20):
            def rim(k):return (sx+.113*cos(k*pi/10),.28+.113*sin(k*pi/10))
            triangle([(sx,.28),rim(j),rim(j+1)],[1,.42,.21] if warm else [1,.98,.75],.059)
        for layer,col in enumerate([[.54,.65,.67],[.25,.51,.48],[.1,.31,.34]]):
            def ridge(k):
                return (-.39+k*.065,.11-.164*layer+.12*sin(k*.7+theme+layer)+.028*cos(k*2))
            for k in range(12):
                a,b=ridge(k),ridge(k+1)
                bottom=-.49
                stucco.face([np.array([x+u,y+v,z+.063+layer*.004]) for u,v in [(a[0],bottom),(b[0],bottom),b,a]],col)
        for k in range(4):
            box([1,.81,.49],x+sx,y-.31-.042*k,z+.079,.16-.027*k,.009,.004)
    for side in [-1,1]:
        box(timber,side*3.76,.25,-1.27,.08,.19,4.52)
        box(ivory,side*3.73,3.19,-1.27,.14,.14,4.52)
    box(timber,0,.25,-3.4,7.55,.19,.07)
    box(ivory,0,3.19,-3.38,7.55,.14,.14)
    # Open courtyard, floor, outer shell and separate sliding leaves
    box([.77,.71,.64],0,.02,0,8.94,.24,7.68)
    box(ivory,0,.14,-1.2,8,.04,4.9)
    box(cream,0,1.78,-3.55,8,3.34,.18)
    box(cream,0,3,1.1,2,.78,.18)
    for s in [-1,1]:
        box(cream,s*3.9,1.78,-1.2,.2,3.34,4.7)
        box(cream,s*2.45,1.78,1.1,3.1,3.34,.18)
        box(cream,s*4.29,.61,0,.18,1.14,7.6)
        box(cream,s*2.7,.49,3.65,3.28,.78,.2)
        for x in [1.13,4.28]:
            box(cream,s*x,1.03,3.65,.25,1.9,.29)
            box(ivory,s*x,1.99,3.65,.34,.12,.36)
        for i in range(12):box(iron,s*(1.34+i*.25),1.12,3.65,.05,.58,.05)
        box(iron,s*2.7,1.43,3.65,3.1,.08,.08)
        for k in range(2 if tall else 1):
            x=s*(2.68 if style==2 else 2.39)
            z=1.22 if not k else .4
            y=1.86+k*3.15
            box(timber,x,y,z,1.84,1.67,.1)
            box(glass,x,y,z+.06,1.67,1.49,.04)
            for j in range(-2,3):box(ivory,x+j*.38,y,z+.1,.044,1.5,.06)
            box(ivory,x,y-.88,z+.09,2,.13,.38)
            if style in (0,2):
                for a in [-1,1]:
                    for j in range(8):box(iron,x+a*1.11,y-.72+j*.2,z+.09,.37,.18,.13)
        box(timber,s*.91,1.38,1.21,.12,2.58,.14)
        box(timber,s*(3.52 if style!=2 else 2.21),1.6,2.04,.15,3,.15)
    for i in range(13):box(iron if style%2 else timber,i*.16-.96,1,3.46,.115,1.7,.07,mat=gate)
    for y in [.34,1.68]:box(iron,0,y,3.46,2.06,.1,.1,mat=gate)
    box(timber,0,1.39,1.07,1.82,2.5,.09,mat=door)
    for x in [-.43,.43]:
        box(glass,x,1.84,1.13,.68,1.08,.04,mat=door)
        box([.65,.41,.25],x,.74,1.13,.68,.79,.04,mat=door)
    box([1,.79,.32],-.7,1.24,1.17,.09,.3,.09,mat=door)
    # Recessed cornice, fluted pilasters, tiled path and porch lighting.
    brass=[.92,.68,.32]
    accent=[[.32,.43,.35],[.19,.34,.39],[.56,.34,.19],[.65,.23,.14],[.34,.45,.21],[.23,.29,.37]][style0]
    def plant(x,y,z,r):
        box([.74,.39,.24],x,y+.34*r,z,.84*r,.68*r,.73*r)
        box(ivory,x,y+.66*r,z,.9*r,.1*r,.8*r)
        for i in range(17):
            a=i*2.4
            d=np.array([cos(a),0,sin(a)])
            w=np.array([-sin(a),0,cos(a)])*.23*r
            root=np.array([x,y+.69*r,z])
            tip=root+r*(d*(.48+.22*(i%3))+np.array([0,1.23-(i%5)*.2,0]))
            mid=(root+tip)/2+[0,.23*r,0]
            for side in [-1,1]:
                stucco.face([root,mid+w*side,tip,mid-w*side],[.27+.055*(i%4),.48+.06*(i%5),.19])
        for i in range(5):
            box([[1,.42,.22],[1,.71,.15],[1,.52,.65]][style0%3],x+.45*r*cos(i*2.4),y+(1.55+.23*sin(i))*r,z+.43*r*sin(i*2.4),.18*r,.18*r,.18*r)
    for side in [-1,1]:
        x=side*1.13
        box(accent,x,1.17,3.815,.18,1.28,.046)
        box(iron,x,2.11,3.65,.26,.08,.26)
        box(ivory,x,2.27,3.65,.18,.26,.18,mat=lights)
        box(iron,x,2.43,3.65,.29,.065,.29)
        box(accent,side*2.7,.7,3.765,2.8,.085,.045)
        box(ivory,side*2.77,.91,3.65,2.97,.11,.31)
        box(timber,side*1.01,1.46,1.234,.09,2.77,.19)
        for j in range(6):
            box(accent,side*(3.66-j*.072),1.78,1.23,.037,2.97,.1)
        if tall:
            plant(side*2.97,3.48,1.6,.63)
            box(timber,side*2.4,5.98,.64,2.42,.11,.55)
            box(iron,side*3.69,5,.47,.15,3.1,.21)
    box(accent,0,3.31,2.12,8.1,.11,.17)
    box(timber,0,2.83,1.31,2.31,.14,.31)
    for i in range(4):
        box([.89,.85,.78],0,.147,1.53+i*.53,1.8,.012,.49)
    # Furnishings along side walls, leave central aisle clear
    sign=1 if style<2 else -1
    if not tall:
        box(timber,-sign*3.37,1.08,-2.5,.7,1.87,1.56)
        for y in [.4,1,1.6]:box(cream,-sign*2.99,y,-2.5,.06,.49,1.4)
        box(iron,sign*3,.44,-1.8,1.22,.55,2.66)
        box(cream,sign*3.5,.94,-1.8,.27,.81,2.66)
        box(timber,0,1.7,-3.39,1.95,1.33,.1)
        box(glass,0,1.7,-3.32,1.77,1.14,.06)
        # Slatted window, woven mat, cushions, framed print and book spines
        for x in [-.31,.31]:box(timber,x,1.7,-3.27,.045,1.2,.05)
        for x in [-1.06,1.06]:
            box(cream,x,1.69,-3.23,.35,1.57,.13)
            box(timber,x,1.52,-3.15,.37,.08,.05)
        painting(sign*1.97,1.96,-3.41,style0)
        box(timber,0,2.52,-3.25,2.63,.06,.08)
        rug=[[.65,.27,.19],[.19,.54,.57],[.51,.62,.36],[.81,.46,.23]][style]
        box(rug,0,.17,-1.04,3.18,.016,2.48)
        for z in [-2.15,.07]:box(ivory,0,.183,z,3,.012,.035)
        for x in [-1.42,1.42]:box(ivory,x,.183,-1.04,.035,.012,2.26)
        for z in [-2.68,-1.8,-.92]:
            box(cream,sign*2.91,.75,z,.93,.18,.84)
            box(rug,sign*3.21,1,z,.24,.42,.73)
        for y in [.4,1,1.6]:
            for i in range(7):
                h=.24+((i+style)%4)*.05
                box([iron,rug,timber,glass][(i+style)%4],-sign*2.92,y-.22+h*.5,-3.02+i*.16,.12,h,.13)
        box(ivory,0,3.39,-1.2,8.25,.2,5)
    else:
        # 18 oak treads, stairwell cut out of the slab and guardrail above
        box(ivory,0,3.39,-.37,8.1,.2,3.1)
        for side in [-1,1]:
            box(ivory,side*3.11,3.39,-2.8,1.88,.2,1.76)
            box(cream,side*3.68,4.96,-1.56,.18,3.1,3.79)
        box(cream,0,4.96,-3.4,7.5,3.1,.18)
        box(cream,0,4.96,.27,7.5,3.1,.15)
        for i in range(18):
            x=-2.16+(i+.5)*.24
            h=(i+1)*3.33/18
            box(timber,x,.16+h/2,-2.72,.24,h,1.22)
            box([.89,.64,.42],x,.15+h,-2.72,.26,.035,1.24)
            box(iron,x,3.96,-1.98,.04,.93,.04)
            if i%2==0:box(timber,x,.62+h,-2.13,.046,.94,.046)
        box([.68,.42,.25],0,2.85,-2.13,5.44,.095,.095,tilt=np.arctan2(3.33,4.32))
        box(timber,0,4.45,-1.98,4.4,.08,.09)
        # Flush storage doors follow the rise of the stair inside its footprint.
        for i in range(6):
            x=-1.79+i*.72
            h=.42+i*.555
            box(timber,x,.16+h*.5,-2.082,.7,h,.05)
            box(accent,x,.16+h*.5,-2.049,.59,h-.12,.024)
            box(brass,x+.23,.2+min(.84,h*.5),-2.02,.036,.135,.04)
        for i in range(8):
            box(timber,2.55+i*.15,1.84,-3.41,.091,3.14,.07)
        painting(.6,2.32,-3.42,style0)
        painting(-1,2.32,-3.42,style0+1)
        for y in [.16,3.49]:
            box(iron,0,y+.012,-.66,3.48,.02,1.77)
            for dx in [-1.65,1.65]:box(cream,dx,y+.026,-.66,.05,.012,1.71)
        # Ground floor sideboard, gallery, daybed or breakfast counter
        box(timber,-3.33,.67,-.53,.71,1,1.8)
        for i in range(3):
            box(cream,-2.955,.65,-1.12+i*.59,.04,.82,.53)
            box(iron,-2.92,.86,-1.12+i*.59,.05,.05,.16)
        box(iron,3.17,.46,-.58,1.04,.61,1.95)
        box(cream,3.17,.81,-.58,1.05,.13,2.02)
        for i in [-1,1]:box(timber,3.54,1.13,-.58+i*.49,.18,.53,.88)
        plant(-3.31,1.17,-1,.38)
        for z in [-1.44,.32]:box(accent,3.18,.92,z,1.03,.51,.15)
        for i in range(3):
            box(accent,3.46,1.16,-1.15+i*.57,.26,.65,.54)
            box([.91,.63,.35] if i!=1 else cream,3.21,1.09,-1.15+i*.57,.18,.42,.38,tilt=-.27)
        for y in [.16,3.49]:
            for x in [-1.52,1.52]:box(brass,x,y+.03,-.66,.021,.013,1.68)
            for i in range(11):
                box(accent,(i-5)*.25,y+.032,-.63,.14,.009,1.55)
        for i in range(3):
            painting(i*1.3-1.3,5.1,-3.27,style0+i)
        if style0==5:
            for i in range(4):
                box(iron,-2.75,3.81+i*.51,-.7,1.2,.08,1.57)
                for k in range(6):
                    box([timber,cream,ivory][k%3],-2.24,4.06+i*.51,-1.34+k*.24,.24,.34,.18)
        elif style0==3:
            box(timber,-2.71,3.98,-.84,1.5,.98,1.74)
            box(ivory,-2.71,4.5,-.84,1.59,.09,1.82)
            for i in range(7):box([iron,timber,cream][i%3],-3.2,4.76,-1.52+i*.16,.33,.42,.13)
        else:
            box(timber,-2.71,3.69,-.85,1.5,.4,1.71)
            box(ivory,-2.71,3.95,-.85,1.48,.2,1.68)
            box(iron,-2.71,4.09,-1.1,1.49,.1,1.15)
            # Slatted headboard, bedside sconces and a folded runner.
            box(timber,-2.71,4.09,.093,1.64,1.21,.12)
            for i in range(9):
                box(accent,-3.39+.17*i,4.31,.015,.14,.68,.052)
            for x in [-3.07,-2.36]:box(cream,x,4.17,-.28,.6,.22,.37,-.26)
            box([.82,.46,.23],-2.71,4.16,-1.25,1.51,.05,.35)
            for z in [-1.41,-1.09]:box(ivory,-2.71,4.19,z,1.5,.015,.021)
            for x in [-3.42,-2]:
                box(timber,x,4.92,.08,.17,.39,.11)
                box(ivory,x,4.93,-.025,.13,.25,.13,mat=lights)
            painting(-2.7,5.35,.108,style0+1)
            # A shallow framed screen on the end wall leaves the stair landing free.
            box(timber,-3.545,5.12,-.98,.07,1.62,1.67)
            box(glass,-3.498,5.12,-.98,.03,1.45,1.53)
            for i in range(4):box(ivory,-3.47,5.12,-1.71+i*.49,.045,1.51,.032)
            box(timber,-3.465,5.43,-.98,.04,.04,1.5)
            box(ivory,-3.435,4.33,-.98,.22,.066,1.8)
            for z in [-1.69,-.27]:box(cream,-3.398,5.16,z,.12,1.73,.28)
            plant(-3.39,4.38,-1.29,.225)
        box(timber,3.13,4.43,-.67,.69,1.89,1.49)
        for z in [-1,-.34]:box(cream,2.76,4.41,z,.05,1.69,.59)
        box(ivory,0,3.37,.99,8.16,.2,2.58)
        for j in range(22):box(iron,j*.35-3.68,3.93,2.16,.055,.94,.055)
        box(iron,0,4.42,2.16,7.63,.09,.1)
        box(ivory,0,6.53,-1.58,8,.24,4.36)
        if style==1:box(cream,-1.81,7.04,-2,3.38,.94,2.92)
    if not tall:
        box([1]*3,0,3.13,1.65,8.38 if style==0 else 5,.14,1.4,.22,tiles)
    if style0>=4:
        for i in range(7):
            box(timber,-3.3+i*1.1,3.04,1.83,.09,.11,1.46)
        for x in [-3,3]:
            box([.65,.29,.19],x,.43,2.82,1.29,.56,.46)
            for j in range(5):
                box([.28,.54,.22],x-.48+j*.24,.8,2.82,.23,.32,.32)
                box([1,.58,.21],x-.48+j*.24,1,2.82,.13,.14,.15)
        if tall:
            for i in range(7):box(timber,2.4+i*.18,5.43,1.78,.065,2.07,.1)
            box(cream,0,6.7,.91,8.12,.29,2.55)
        else:box(cream,0,3.68,-1.2,8,.48,4.7)
    elif style in (0,3):
        h=6.64 if tall else 3.46
        for s in [-1,1]:
            box([1]*3,0,h+.65,-1.22+s*1.35,8.86,.17,3.06,s*.44,tiles)
            pts=[np.array([s*4,h,-1.22+s*z]) for z in [-2.65,2.65]]+[np.array([s*4,h+1.3,-1.22])]
            stucco.face([pts[0],pts[2],pts[1]],cream)
        box([1]*3,0,h+1.36,-1.22,8.9,.18,.22,mat=tiles)
    if style==2:
        box(cream,0,3.71,-1.19,7.99,.56,4.75)
        for s in [-1,1]:box([1]*3,s*1.06,2.4,3.64,2.31,.14,.81,mat=tiles)
    # Ceiling pendants above the rug and a reading light above the cabinet.
    for y in ([3.26,6.36] if tall else [3.27]):
        box(iron,0,y-.14,-.58,.037,.29,.037)
        box(timber,0,y-.3,-.58,.76,.1,.46)
        box(ivory,0,y-.39,-.58,.65,.12,.35,mat=lights)
    if tall:
        for i in range(7):box(timber,3.5,4.52,-1.87-i*.21,.1,1.95,.12)
        plant(3.15,5.39,-.84,.41)
    joinery.save(name+'Oak',oak)
    lights.save(name+'Light',lamp)
    for m,suffix in [(stucco,'Walls'),(gate,'Gate'),(door,'Door')]:m.save(name+suffix,plaster)
    if tiles.p:tiles.save(name+'Tiles',roof)
for style in range(6):house(style)

def karst():
    cliff,cover=Mesh(),Mesh()
    rows,cols=54,108
    theta=np.linspace(0,2*pi,cols+1)
    y=np.linspace(0,1,rows+1)[:,None]
    n=theta+.08*np.sin(6*y+theta*2)
    f=(1+.14*np.sin(4*n)+.09*np.sin(7*n+1)+.047*np.sin(19*n+4*y)+.038*np.cos(32*n+8*y))
    r=f*(1-y**3.7)**.54*(1+.033*np.sin(26*y+theta*3))
    xyz=np.stack([r*np.cos(theta)+.12*y,y*(1+.04*np.sin(6*n)*(1-y**8)),r*np.sin(theta)*.87],axis=-1)
    normals=np.cross(np.gradient(xyz,axis=0),np.gradient(xyz,axis=1))
    normals/=np.maximum(np.linalg.norm(normals,axis=-1,keepdims=True),1e-9)
    normals[-1]=[0,1,0]
    for i in range(rows):
        for j in range(cols):
            mesh=cover if normals[i,j,1]>.3+.15*sin(j*.75) or i>rows*.9 else cliff
            start=len(mesh.p)
            for a,b in [(i,j),(i+1,j),(i+1,j+1),(i,j+1)]:
                mesh.p.append(xyz[a,b])
                mesh.n.append(normals[a,b])
                mesh.uv.append([b/cols*4,a/rows*1.5])
                mesh.c.append([.48+.51*a/rows]*3)
            mesh.i.extend([start,start+1,start+2,start,start+2,start+3])
    cliff.save('KarstRock',stone)
    cover.save('KarstForest',green)
karst()
data.extend(bytes(-len(data)%4))
doc['buffers']=[dict(byteLength=len(data))]
meta=json.dumps(doc,separators=(',',':')).encode()
meta+=b' '*(-len(meta)%4)
target=Path(__file__).resolve().parents[1]/'src'/'valley.glb'
target.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(meta)+len(data),len(meta),b'JSON')+meta+struct.pack('<I4s',len(data),b'BIN\0')+data)
print(target,target.stat().st_size)
print('Next: node tools/pack-models.mjs',target)

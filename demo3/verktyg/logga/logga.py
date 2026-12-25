# Ritar loggan på startbilden i 3D (Blender som pythonpaket: pip install bpy shapely fonttools).   python3 verktyg/logga/logga.py 2000 110 /tmp/logga-stor.png
# Kör sedan efter.py, som lägger på glöd och glimtar och sparar src/logga.webp
import bpy, sys, math, os
from mathutils import Vector, Matrix
HAR=os.path.dirname(os.path.abspath(__file__)); arg=sys.argv[1:]; W=int(arg[0]) if arg else 900; SAMP=int(arg[1]) if len(arg)>1 else 24; UT=arg[2] if len(arg)>2 else '/tmp/logga-stor.png'
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
def hexc(h): return [((int(h[i:i+2],16)/255+.055)/1.055)**2.4 if int(h[i:i+2],16)/255>.04045 else int(h[i:i+2],16)/255/12.92 for i in (1,3,5)]+[1]
def mat(namn, ramp=None, farg=None, metall=0, grov=.2, em=0, coat=0):
    m=bpy.data.materials.new(namn); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; b=next(n for n in N if n.type=='BSDF_PRINCIPLED')
    b.inputs['Metallic'].default_value=metall; b.inputs['Roughness'].default_value=grov; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.04
    if ramp:
        a=N.new('ShaderNodeAttribute'); a.attribute_name='hojd'; r=N.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
        while len(e)>1: e.remove(e[-1])
        e[0].position=ramp[0][0]; e[0].color=hexc(ramp[0][1])
        for p,h in ramp[1:]: q=e.new(p); q.color=hexc(h)
        L.new(a.outputs['Fac'],r.inputs['Fac']); L.new(r.outputs['Color'],b.inputs['Base Color']); L.new(r.outputs['Color'],b.inputs['Emission Color'])
    else: b.inputs['Base Color'].default_value=hexc(farg); b.inputs['Emission Color'].default_value=hexc(farg)
    b.inputs['Emission Strength'].default_value=em
    if not ramp: b.inputs['Specular IOR Level'].default_value=.22   # svart ska vara svart, med bara en tunn glans i kanten
    return m
# krom-känsla: ljus topp, en skarp horisont och ljusare igen längst ner
ALMA=mat('alma',[(0,'#2a5cf0'),(.20,'#1238c0'),(.455,'#050f58'),(.475,'#2f62f4'),(.74,'#0f2cae'),(1,'#6d95ff')],em=.30,grov=.15,coat=1)
LUNA=mat('luna',[(0,'#a24ef4'),(.20,'#7020d6'),(.455,'#320878'),(.475,'#ac66ff'),(.74,'#6818ca'),(1,'#d0a8ff')],em=.30,grov=.15,coat=1)
OCH=mat('och',[(0,'#d9d4ff'),(.455,'#9a92e6'),(.475,'#ffffff'),(1,'#ffffff')],em=.42,grov=.16,coat=1)
KANT=mat('kant',farg='#010103',grov=.30,coat=.35)
MORK=mat('mork',farg='#010102',grov=.6)
SIDA=mat('sida',farg='#010103',grov=.42,coat=.15)
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from shapely.geometry import Polygon, Point
from shapely.ops import unary_union
_t=TTFont(os.path.join(HAR,'typsnitt.ttf')); _g=_t.getGlyphSet(); _c=_t.getBestCmap(); UPM=_t['head'].unitsPerEm
_t2=TTFont(os.path.join(HAR,'och.ttf')); _g2=_t2.getGlyphSet(); _c2=_t2.getBestCmap()
def form(c):
    G,C,UPM=(_g2,_c2,_t2['head'].unitsPerEm*1.08) if c=='&' else (_g,_c,_t['head'].unitsPerEm); p=DecomposingRecordingPen(G); G[C[ord(c)]].draw(p); R=[]; cur=[]
    for op,a in p.value:
        if op=='moveTo': cur=[a[0]]
        elif op=='lineTo': cur.append(a[0])
        elif op=='qCurveTo':
            pts=list(a); p0=cur[-1]
            for k in range(len(pts)-1):
                c1=pts[k]; e=pts[k+1] if k==len(pts)-2 else ((pts[k][0]+pts[k+1][0])/2,(pts[k][1]+pts[k+1][1])/2)
                for u in [q/8 for q in range(1,9)]: cur.append(((1-u)**2*p0[0]+2*u*(1-u)*c1[0]+u*u*e[0],(1-u)**2*p0[1]+2*u*(1-u)*c1[1]+u*u*e[1]))
                p0=e
        elif op=='curveTo':
            p0=cur[-1]; c1,c2,e=a
            for u in [q/12 for q in range(1,13)]: cur.append(tuple((1-u)**3*p0[z]+3*u*(1-u)**2*c1[z]+3*u*u*(1-u)*c2[z]+u**3*e[z] for z in (0,1)))
        elif op=='closePath': R.append(cur)
    R=[Polygon([(x/UPM,y/UPM) for x,y in r]).buffer(0) for r in R if len(r)>2]; R.sort(key=lambda q:-q.area); ut=None
    for q in R: ut=q if ut is None else ut.difference(q) if ut.contains(q.representative_point()) else ut.union(q)
    return ut
FORM={c:form(c) for c in 'ALMUN&'}
def bokstav(c, off, ext, bev, z, m, M, res=5, rund=None):
    g=FORM[c].buffer(off,join_style='round',quad_segs=10)
    if off>.05: g=unary_union([Polygon(q.exterior,[h for h in q.interiors if Polygon(h).area>.012]) for q in (g.geoms if hasattr(g,'geoms') else [g])])
    g=g.buffer(-.012,join_style='round').buffer(.012,join_style='round',quad_segs=6).simplify(.0012)
    cu=bpy.data.curves.new(c,'CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=ext; cu.bevel_depth=bev; cu.bevel_resolution=res; cu.offset=-bev
    for q in (g.geoms if hasattr(g,'geoms') else [g]):
        for ring in [q.exterior,*q.interiors]:
            K=list(ring.coords)[:-1]; sp=cu.splines.new('POLY'); sp.points.add(len(K)-1); sp.use_cyclic_u=True
            for i,(X,Y) in enumerate(K): sp.points[i].co=(X,Y,0,1)
    o=bpy.data.objects.new(c,cu); sc.collection.objects.link(o); bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
    n=bpy.data.objects.new(c,me); sc.collection.objects.link(n); me.materials.clear(); me.materials.append(m); y0,y1=FORM[c].bounds[1]-off,FORM[c].bounds[3]+off
    a=me.attributes.new('hojd','FLOAT','POINT')
    for i,v in enumerate(me.vertices): a.data[i].value=max(0,min(1,(v.co.y-y0)/(y1-y0)+(v.co.x-.3)*.10))
    for p in me.polygons: p.use_smooth=abs(p.normal.z)<.999
    n.matrix_world=M@Matrix.Translation((0,0,z)); return n
def bredd(c): b=FORM[c].bounds; return b[0],b[2]
# bokstav, storlek, vridning, höjd, material
ORD=[('A',1.26,6,-.03,ALMA),('L',1.12,-3,.03,ALMA),('M',1.08,3,.05,ALMA),('A',1.06,-3,.07,ALMA),('&',.90,-5,.12,OCH),('L',1.12,3,.06,LUNA),('U',1.07,-3,.05,LUNA),('N',1.10,3,.03,LUNA),('A',1.28,-6,-.04,LUNA)]
x=0; P=[]
for i,(c,s,r,y,m) in enumerate(ORD):
    a,b=bredd(c); P.append((c,s,r,y,m,x-a*s,a,b)); x+=(b-a)*s+(.105 if c!='&' and i+1<len(ORD) and ORD[i+1][0]!='&' else .035)
B=x-.105
for c,s,r,y,m,px,a,b in P:
    mx=(a+b)/2; u=(px+mx*s-B/2)/(B/2); y0=y-.18*u*u+.0
    M=Matrix.Translation((px+mx*s-B/2,y0,.34 if c=='&' else 0))@Matrix.Rotation(math.radians(-14*u),4,'Y')@Matrix.Rotation(math.radians(r*.7-3.5*u),4,'Z')@Matrix.Scale(s,4)@Matrix.Shear('XZ',4,(0,0)) @ Matrix(((1,.10,0,0),(0,1,0,0),(0,0,1,0),(0,0,0,1)))@Matrix.Translation((-mx,0,0))
    bokstav(c,.004,.03,.036,.125,m,M,8)           # ansiktet
    bokstav(c,.058,.05,.034,.02,KANT,M,7)        # svarta kanten
    bokstav(c,.086,.17,.022,-.22,SIDA,M,4)       # kroppen, som syns underifrån
    bokstav(c,.124,.10,.018,-.44,MORK,M,4)       # mörk kontur
# ljus: varmt från elden nedanför, svalt från himlen, och två långa ytor som speglar sig i kanterna
def yta(pos, mot, st, farg, sx, sy):
    l=bpy.data.lights.new('l','AREA'); l.energy=st; l.color=hexc(farg)[:3]; l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; o=bpy.data.objects.new('l',l); sc.collection.objects.link(o); o.location=pos; o.rotation_euler=(Vector(mot)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
yta((0,4.6,3.2),(0,.4,0),170,'#d8e4ff',9,1.2); yta((0,-3.6,2.6),(0,.3,0),26,'#8a7cff',9,1.4); yta((-6.5,1.5,3),(-1,.4,0),150,'#4fdcff',2,4); yta((6.5,1.5,3),(1,.4,0),150,'#ff5ad8',2,4); yta((0,1.2,8),(0,.4,0),22,'#ffffff',6,2.2)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree; bg=next(n for n in nt.nodes if n.type=='BACKGROUND'); tc=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); cr=nt.nodes.new('ShaderNodeValToRGB'); mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value=-1
nt.links.new(tc.outputs['Generated'],sp.inputs[0]); nt.links.new(sp.outputs['Y'],mr.inputs[0]); nt.links.new(mr.outputs[0],cr.inputs[0]); nt.links.new(cr.outputs[0],bg.inputs[0]); e=cr.color_ramp.elements; e[0].color=hexc('#0a0820'); e[1].color=hexc('#2a1a6a'); q=e.new(.47); q.color=hexc('#6a62c8'); q=e.new(.53); q.color=hexc('#7a6ad8'); bg.inputs[1].default_value=.55
ca=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',ca); sc.collection.objects.link(co); sc.camera=co; ca.lens=62; ca.sensor_width=36; co.location=(0,-2.6,13.2 * B/7.2); co.rotation_euler=(Vector((0,.33,0))-co.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SAMP; sc.cycles.use_denoising=True; sc.cycles.max_bounces=5; sc.render.film_transparent=True; sc.render.resolution_x=W; sc.render.resolution_y=int(W*.30); sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Standard'; sc.render.filepath=UT; sc.render.threads_mode='AUTO'
print('B',B); bpy.ops.render.render(write_still=True)

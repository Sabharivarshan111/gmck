from pathlib import Path
import bpy as b, math
from math import *
b.ops.wm.read_factory_settings(use_empty=True)
mats={}
def material(col):
 if col not in mats:
  m=b.data.materials.new(col);m.use_nodes=True;bs=m.node_tree.nodes.get("Principled BSDF");bs.inputs['Base Color'].default_value=tuple((int(col[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,);bs.inputs['Roughness'].default_value=.34
  if col in ['66fffb','dbff67','ffd964']:bs.inputs['Emission Color'].default_value=bs.inputs['Base Color'].default_value;bs.inputs['Emission Strength'].default_value=1.1
  mats[col]=m
 return mats[col]
def end(o,col):
 o.data.materials.append(material(col))
 for p in o.data.polygons:p.use_smooth=True
 return o
def ball(loc,size,col):
 b.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,location=loc);o=b.context.object;o.scale=size;return end(o,col)
def rod(a,z,sz,col):
 from mathutils import Vector
 a,z=Vector(a),Vector(z)
 b.ops.mesh.primitive_cylinder_add(vertices=8,depth=(z-a).length,radius=sz,location=(a+z)/2);o=b.context.object;o.rotation_euler=(z-a).to_track_quat('Z','Y').to_euler();return end(o,col)
def save(name):
 b.ops.object.select_all(action='SELECT');b.ops.object.transform_apply(location=True,rotation=True,scale=True);b.ops.object.join();b.ops.export_scene.gltf(filepath=str(Path(__file__).with_name(name+'.glb')),export_format='GLB',export_yup=True);b.ops.object.delete()
ball((0,0,0),(.52,1,.44),'e2f1ff')
ball((0,.22,.27),(.4,.6,.3),'13396b')
ball((0,.27,.33),(.33,.52,.26),'3086c2')
ball((0,-.62,0),(.38,.46,.36),'172960')
for x in [-1,1]:
 o=ball((x*.54,-.02,-.04),(.72,.33,.12),'72abff');o.rotation_euler.z=-x*.53
 ball((x*.88,-.36,0),(.23,.57,.23),'193563');ball((x*.88,-.27,.03),(.24,.49,.22),'f2fbff')
 ball((x*.88,-.86,0),(.17,.14,.17),'66fffb')
 ball((x*.88,-.28,.20),(.11,.2,.072),'f85067')
ball((0,-1,0),(.28,.12,.25),'66fffb')
save('pilot')
v=[];faces=[]
n=28
for i in range(17):
 t=pi*i/16;r=sin(t)
 for j in range(n):
  a=2*pi*j/n;v.append((r*cos(a),r*sin(a),cos(t)*(.14+.67*r*r)))
  if i:
   k=(i-1)*n+j;l=(i-1)*n+(j+1)%n;faces.append((k,k+n,l+n,l))
mesh=b.data.meshes.new('disc');mesh.from_pydata(v,[],faces);mesh.update();o=b.data.objects.new('Erythrocyte',mesh);b.context.collection.objects.link(o);b.context.view_layer.objects.active=o;end(o,'fd3354')
save('disc')
ball((0,0,0),(.76,.76,.76),'84cd2a')
for j in range(18):
 z=1-2*(j+.5)/18;r=sqrt(1-z*z);a=j*2.4
 p=(r*cos(a),r*sin(a),z)
 rod(tuple(x*.65 for x in p),p,.064,'8cc32f');ball(p,(.135,)*3,'dbff67')
save('germ')
b.ops.mesh.primitive_torus_add(major_radius=.8,minor_radius=.095,major_segments=32,minor_segments=8,rotation=(pi/2,0,0));end(b.context.object,'66fffb')
for j in range(4):
 a=pi/2*j;ball((cos(a)*.82,0,sin(a)*.82),(.18,.12,.18),'ffd964')
save('gate')

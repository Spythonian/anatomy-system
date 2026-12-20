"""Run inside Blender after assembly; detects non-coplanar surface crossings only."""
import bpy,json
from pathlib import Path
from mathutils.bvhtree import BVHTree
from mathutils.geometry import intersect_ray_tri
root=Path.cwd();out=root/'docs/modules/01-anatomical-assets/evidence/assembly-v1'
bpy.ops.wm.open_mainfile(filepath=str(root/'third-party/bodyparts3d/prepared/assembly-v1/assembly.blend'),load_ui=False,use_scripts=False)
objects=[o for o in bpy.context.scene.objects if o.type=='MESH'];geometry={}
for o in objects:
 o.data.calc_loop_triangles();v=[o.matrix_world@x.co for x in o.data.vertices];t=[tuple(x.vertices) for x in o.data.loop_triangles];geometry[o.name]=(v,t,BVHTree.FromPolygons(v,t,all_triangles=True))
def crossing(a,b):
 for tri,target in [(a,b),(b,a)]:
  for i in range(3):
   start,end=tri[i],tri[(i+1)%3];direction=end-start
   if direction.length<1e-10:continue
   hit=intersect_ray_tri(*target,direction.normalized(),start,True)
   if hit is not None and 1e-8<(hit-start).length<direction.length-1e-8:return True
 return False
result=[]
for i,a in enumerate(objects):
 av,at,ab=geometry[a.name]
 for b in objects[i+1:]:
  bv,bt,bb=geometry[b.name];pairs=ab.overlap(bb);count=0
  for x,y in pairs:
   if crossing([av[n] for n in at[x]],[bv[n] for n in bt[y]]):count+=1
  if pairs:result.append({'a':a['sourceMeshId'],'b':b['sourceMeshId'],'bvhCandidateTrianglePairs':len(pairs),'nonCoplanarCrossingTrianglePairs':count})
(out/'surface-intersections.json').write_text(json.dumps({'method':'BVH candidate pairs followed by edge/triangle segment tests; coplanar overlap, tangency, containment and self-intersection not classified. A crossing is not automatically an anatomical error. No repair applied.','pairs':result},indent=2))
print(result)

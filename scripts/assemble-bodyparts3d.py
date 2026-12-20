"""Run with Blender --background --factory-startup --disable-autoexec --python this-file.
Evaluation assembly only: original OBJ files are never modified.
"""
import bpy,bmesh,json,re,hashlib,time,math
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
ROOT=Path.cwd();SRC=ROOT/'third-party/bodyparts3d/source';OUT=ROOT/'third-party/bodyparts3d/prepared/assembly-v1';OUT.mkdir(parents=True,exist_ok=True)
EVID=ROOT/'docs/modules/01-anatomical-assets/evidence/assembly-v1';EVID.mkdir(parents=True,exist_ok=True)
CREDIT='BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International'
SOURCE='https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html';LICENSE='https://creativecommons.org/licenses/by/4.0/'
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene;scene.unit_settings.system='METRIC';scene.unit_settings.scale_length=1
assembly=bpy.data.objects.new('BodyParts3D_evaluation_samples',None);scene.collection.objects.link(assembly)
assembly['copyright']=CREDIT;assembly['license']=LICENSE;assembly['validation']='technical evaluation only; anatomy unreviewed'
materials={};report=[];objects=[]
layers={}
for name in ['skin','bone-samples','muscle-samples','organ-samples','other-substructure-samples']:
 group=bpy.data.objects.new(name,None);scene.collection.objects.link(group);group.parent=assembly;group['layerId']=name;group['validationStatus']='partial source samples; not a complete anatomical system';layers[name]=group
for path in sorted(SRC.glob('*.obj')):
 data=path.read_bytes();text=data.decode();meta={k.strip():v.strip() for k,v in re.findall(r'^# ([^:\n]+)\s*:\s*(.*)$',text,re.M)}
 vertices=[];normals=[];faces=[];face_normals=[];face_mats=[];current='unassigned';mtllib=[]
 for line in text.splitlines():
  tokens=line.split()
  if not tokens:continue
  if tokens[0]=='v':vertices.append(tuple(float(x)*.001 for x in tokens[1:4]))
  elif tokens[0]=='vn':normals.append(tuple(float(x) for x in tokens[1:4]))
  elif tokens[0]=='mtllib':mtllib.extend(tokens[1:])
  elif tokens[0]=='usemtl':current=' '.join(tokens[1:])
  elif tokens[0]=='f':
   parts=[x.split('/') for x in tokens[1:]];faces.append([int(x[0])-1 for x in parts]);face_normals.append([int(x[2])-1 if len(x)>2 and x[2] else None for x in parts]);face_mats.append(current)
 fid=path.stem;concept=meta.get('Concept ID','unknown');label=meta.get('English name',fid)
 mesh=bpy.data.meshes.new(fid);mesh.from_pydata(vertices,[],faces);mesh.update()
 material_names=list(dict.fromkeys(face_mats))
 for name in material_names:
  if name not in materials:
   mat=bpy.data.materials.new(name);mat.diffuse_color=(.55,.61,.63,1);mat.use_nodes=True;mat.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.55,.61,.63,1);materials[name]=mat
  mesh.materials.append(materials[name])
 for poly,name in zip(mesh.polygons,face_mats):poly.material_index=material_names.index(name);poly.use_smooth=True
 if all(n is not None for face in face_normals for n in face):mesh.normals_split_custom_set([normals[n] for face in face_normals for n in face])
 obj=bpy.data.objects.new(f'{fid}__{label}',mesh);scene.collection.objects.link(obj);layer='skin' if fid=='FJ2810' else 'bone-samples' if fid in ['FJ3259','FJ3365'] else 'muscle-samples' if fid=='FJ1512' else 'organ-samples' if fid in ['FJ1895','FJ2561','FJ2564','FJ3145','FJ3147'] else 'other-substructure-samples'
 obj.parent=layers[layer];objects.append(obj)
 memberships=[]
 coverage=json.loads((ROOT/'docs/modules/01-anatomical-assets/evidence/coverage.json').read_text())
 for c in coverage:
  if fid in c['elementIds'] and c['conceptId'] not in [x['conceptId'] for x in memberships]:memberships.append({'conceptId':c['conceptId'],'name':c['name']})
 props={'layerId':layer,'sourceMeshId':fid,'anatomicalId':f'bp3d:{concept}','representationId':meta.get('Representation ID',''),'anatomicalName':label,'source':SOURCE,'license':LICENSE,'attribution':CREDIT,'sourceSha256':hashlib.sha256(data).hexdigest(),'sourceUnits':'mm','processing':'Coordinates multiplied by 0.001 mm→m; no recentering, decimation or invented anatomy; custom normals retained; neutral fallback for unresolved source material','validationStatus':'evaluation-only; anatomical review pending','sourceMaterialNames':json.dumps(material_names),'publisherMemberships':json.dumps(memberships)}
 for k,v in props.items():obj[k]=v
 bm=bmesh.new();bm.from_mesh(mesh);bm.normal_update()
 minv=[min(v[a] for v in vertices) for a in range(3)];maxv=[max(v[a] for v in vertices) for a in range(3)]
 report.append({**props,'objectName':obj.name,'vertices':len(mesh.vertices),'polygons':len(mesh.polygons),'triangles':sum(len(p.vertices)-2 for p in mesh.polygons),'boundsMeters':[minv,maxv],'dimensionsMeters':[maxv[i]-minv[i] for i in range(3)],'boundaryEdges':sum(e.is_boundary for e in bm.edges),'nonManifoldEdges':sum(not e.is_manifold for e in bm.edges),'zeroAreaFaces':sum(f.calc_area()<1e-14 for f in bm.faces),'sourceMtllib':mtllib,'sourceMaterialsResolved':False,'sourceHeader':meta})
 bm.free()
# Broad-phase candidate overlaps are flags, not confirmed anatomical errors.
overlap=[]
for i,a in enumerate(objects):
 amin,amax=report[i]['boundsMeters']
 for j in range(i+1,len(objects)):
  bmin,bmax=report[j]['boundsMeters']
  if all(amin[k]<=bmax[k] and bmin[k]<=amax[k] for k in range(3)):overlap.append([a['sourceMeshId'],objects[j]['sourceMeshId']])
# Verify each object can be selected/hidden/restored independently.
for obj in objects:
 for other in objects:other.select_set(False)
 obj.select_set(True);assert [o.name for o in bpy.context.selected_objects]==[obj.name]
 obj.hide_render=True;assert obj.hide_render;obj.hide_render=False
# Export baseline and losslessly compact glTF: shared materials and indexed vertices, no quantization.
bpy.ops.object.select_all(action='DESELECT');assembly.select_set(True)
for obj in objects:obj.select_set(True)
for group in layers.values():group.select_set(True)
exports=[]
for name,extras in [('assembly-baseline.glb',True),('assembly-compact.glb',True),('skin.glb',True),('internal-samples.glb',True)]:
 start=time.perf_counter();target=OUT/name
 for obj in objects:obj.select_set(name not in ['skin.glb','internal-samples.glb'] or (obj['sourceMeshId']=='FJ2810')==(name=='skin.glb'))
 bpy.ops.export_scene.gltf(filepath=str(target),export_format='GLB',use_selection=True,export_extras=extras,export_yup=True,export_normals=True,export_materials='EXPORT',export_texcoords=(name=='assembly-baseline.glb'),export_tangents=False,export_animations=False)
 exports.append({'file':str(target.relative_to(ROOT)),'bytes':target.stat().st_size,'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'exportSeconds':time.perf_counter()-start})
# Save editable source assembly before presentation cameras/lights.
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'assembly.blend'))
result={'blenderVersion':bpy.app.version_string,'sourceUnits':'mm from OBJ headers','workingUnits':'meters','axisHandling':'source XYZ preserved in Blender; glTF exporter converts Blender Z-up to glTF Y-up','anatomicalOrientation':'negative source X corresponds to source-labeled right femur/kidney; posterior/anterior and anatomical proportions require review','objects':report,'aabbOverlapCandidates':overlap,'overlapInterpretation':'bounding-box overlap only; neither confirmed mesh penetration nor anatomical error','independentSelectionHideRestore':True,'exports':exports}
(EVID/'blender-inspection.json').write_text(json.dumps(result,indent=2))
# Neutral validation renders: no claim of realistic source materials.
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=12;scene.render.resolution_x=800;scene.render.resolution_y=1000;scene.render.resolution_percentage=100
scene.world.color=(.15,.15,.15)
camdata=bpy.data.cameras.new('Validation_camera');cam=bpy.data.objects.new('Validation_camera',camdata);scene.collection.objects.link(cam);scene.camera=cam;camdata.type='ORTHO';camdata.ortho_scale=1.95
for loc,power,size in [((2,-3,4),700,4),((-2,1,2),500,3)]:
 light=bpy.data.lights.new('Validation_light','AREA');light.energy=power;light.shape='DISK';light.size=size;o=bpy.data.objects.new(light.name,light);scene.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector((0,0,.8))-o.location).to_track_quat('-Z','Y').to_euler()
for name,position,skin in [('front-skin',(0,-4,.8),True),('front-internal',(0,-4,.8),False),('side-internal',(4,0,.8),False)]:
 cam.location=position;cam.rotation_euler=(Vector((0,-.08,.8))-cam.location).to_track_quat('-Z','Y').to_euler()
 for obj in objects:obj.hide_render=obj['sourceMeshId']=='FJ2810' and not skin
 scene.render.filepath=str(EVID/(name+'.png'));bpy.ops.render.render(write_still=True)
print('ASSEMBLY_VALIDATION_FINISHED')

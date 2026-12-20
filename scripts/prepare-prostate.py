"""Blender preparation of the retained publisher prostate component; no anatomical repair."""
import bpy, bmesh, json, re, hashlib
from pathlib import Path
root=Path.cwd();source=root/'third-party/bodyparts3d/acquisitions/partof-v1/meshes/FJ3139.obj'
acquisition=json.loads((root/'docs/modules/01-anatomical-assets/evidence/subsets-v2/partof-archive-acquisition.json').read_text())
original=next(r for r in acquisition['meshes'] if r['sourceMeshId']=='FJ3139')
raw=source.read_bytes();assert hashlib.sha256(raw).hexdigest()==original['sourceSha256']
metadata=original['header'];assert metadata['Concept ID']=='FMA9600' and metadata['English name']=='Prostate'
vertices=[];normals=[];faces=[];face_normals=[]
for line in raw.decode().splitlines():
 tokens=line.split()
 if not tokens:continue
 if tokens[0]=='v':vertices.append(tuple(float(x)*.001 for x in tokens[1:4]))
 elif tokens[0]=='vn':normals.append(tuple(float(x) for x in tokens[1:4]))
 elif tokens[0]=='f':
  parts=[x.split('/') for x in tokens[1:]];faces.append([int(x[0])-1 for x in parts]);face_normals.append([int(x[2])-1 if len(x)>2 and x[2] else None for x in parts])
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
mesh=bpy.data.meshes.new('FJ3139');mesh.from_pydata(vertices,[],faces);mesh.update()
for polygon in mesh.polygons:polygon.use_smooth=True
assert all(n is not None for face in face_normals for n in face)
mesh.normals_split_custom_set([normals[n] for face in face_normals for n in face])
material=bpy.data.materials.new('Neutral unresolved source appearance');material.diffuse_color=(.55,.61,.63,1);material.use_nodes=True;material.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.55,.61,.63,1);mesh.materials.append(material)
obj=bpy.data.objects.new('partof:FJ3139__Prostate',mesh);bpy.context.collection.objects.link(obj)
props={'layerId':'prostate','sourceMeshId':'FJ3139','sourceTree':'partof','sourceArchiveSha256':acquisition['sha256'],'sourceArchiveUrl':acquisition['url'],'meshIdentity':'partof:FJ3139','groupIds':'["prostate"]','anatomicalId':'bp3d:FMA9600','representationId':metadata['Representation ID'],'anatomicalName':'Prostate','source':'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html','license':'https://creativecommons.org/licenses/by/4.0/','attribution':'BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International','sourceSha256':original['sourceSha256'],'sourceUnits':'mm','processing':'Coordinates multiplied by 0.001 mm to m; glTF Y-up axis conversion; no recentering, decimation or anatomical repair; original normals retained; neutral material for unavailable source appearance','validationStatus':'Engineering preview; qualified anatomical and combined-placement acceptance pending'}
for key,value in props.items():obj[key]=value
bpy.context.view_layer.objects.active=obj;obj.select_set(True)
out=root/'third-party/bodyparts3d/prepared/systems-v4';out.mkdir(parents=True,exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(out/'prostate.glb'),export_format='GLB',use_selection=True,export_extras=True,export_yup=True,export_normals=True,export_materials='EXPORT',export_texcoords=False,export_tangents=False,export_animations=False)
bm=bmesh.new();bm.from_mesh(mesh)
report={'date':'2026-12-20','blenderVersion':bpy.app.version_string,'source':original,'archiveUrl':acquisition['url'],'archiveSha256':acquisition['sha256'],'properties':props,'vertices':len(vertices),'triangles':sum(len(face)-2 for face in faces),'sourceBoundsMeters':[[min(v[a] for v in vertices) for a in range(3)],[max(v[a] for v in vertices) for a in range(3)]],'boundaryEdges':sum(e.is_boundary for e in bm.edges),'nonManifoldEdges':sum(not e.is_manifold for e in bm.edges),'zeroAreaFaces':sum(f.calc_area()<1e-14 for f in bm.faces),'anatomicalAcceptance':'pending','coverage':'One prostate component only; neither a complete reproductive system nor representative coverage of sex/anatomical variation'}
bm.free();(out/'PROVENANCE.json').write_text(json.dumps(report,indent=2)+'\n');(root/'docs/modules/04-body-systems/evidence/prostate-preparation.json').write_text(json.dumps(report,indent=2)+'\n')
print('PROSTATE_PREPARED')

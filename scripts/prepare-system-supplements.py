"""Prepare retained BodyParts3D triangles in existing glTF world coordinates; no repair."""
import json, struct, hashlib
from pathlib import Path
root=Path.cwd(); evidence=root/'docs/modules/01-anatomical-assets/evidence/subsets-v2'
acq=json.loads((evidence/'partof-archive-acquisition.json').read_text())
out=root/'third-party/bodyparts3d/prepared/system-supplements';out.mkdir(parents=True,exist_ok=True)
reports=[]
for name,ids in {'respiratory-airways':['FJ2541','FJ2450','FJ2539'],'urinary-tract':['FJ3144','FJ3146','FJ3148','FJ3149'],'external-nose-components':['FJ2554','FJ2555','FJ2556','FJ2558']}.items():
 doc={'asset':{'version':'2.0','copyright':'BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International'},'scene':0,'scenes':[{'nodes':[]}],'nodes':[],'meshes':[],'accessors':[],'bufferViews':[],'materials':[{'doubleSided':True,'pbrMetallicRoughness':{'baseColorFactor':[.55,.61,.63,1],'metallicFactor':0,'roughnessFactor':.6}}]};payload=bytearray()
 def accessor(values,kind,component):
  flat=[x for v in values for x in v] if kind=='VEC3' else values
  data=struct.pack('<'+('f' if component==5126 else 'I')*len(flat),*flat);offset=len(payload);payload.extend(data)
  doc['bufferViews'].append({'buffer':0,'byteOffset':offset,'byteLength':len(data)})
  a={'bufferView':len(doc['bufferViews'])-1,'componentType':component,'count':len(values),'type':kind}
  if kind=='VEC3':a.update(min=[min(v[i] for v in values) for i in range(3)],max=[max(v[i] for v in values) for i in range(3)])
  doc['accessors'].append(a);return len(doc['accessors'])-1
 for fid in ids:
  source=next(m for m in acq['meshes'] if m['sourceMeshId']==fid);raw=(root/source['file']).read_bytes();assert hashlib.sha256(raw).hexdigest()==source['sourceSha256']
  vertices=[];normals=[];faces=[]
  for line in raw.decode().splitlines():
   t=line.split()
   if not t:continue
   if t[0] in ['v','vn']:
    x,y,z=map(float,t[1:4]);(vertices if t[0]=='v' else normals).append((x*.001,z*.001,-y*.001) if t[0]=='v' else (x,z,-y))
   elif t[0]=='f':
    assert len(t)==4,'Non-triangle requires reviewed triangulation'
    faces.append([tuple(int(n) if n else 0 for n in v.split('/')) for v in t[1:]])
  points=[];ns=[];indices=[];lookup={}
  for face in faces:
   for corner in face:
    assert len(corner)==3 and corner[2]>0
    key=(corner[0],corner[2])
    if key not in lookup:lookup[key]=len(points);points.append(vertices[key[0]-1]);ns.append(normals[key[1]-1])
    indices.append(lookup[key])
  h=source['header'];extra={'meshIdentity':'partof:'+fid,'sourceMeshId':fid,'sourceTree':'partof','anatomicalId':'bp3d:'+h['Concept ID'],'anatomicalName':h['English name'],'sourceSha256':source['sourceSha256'],'sourceArchiveSha256':acq['sha256'],'sourceArchiveUrl':acq['url'],'license':'https://creativecommons.org/licenses/by/4.0/','attribution':doc['asset']['copyright'],'validationStatus':'Engineering preview; anatomical acceptance pending'}
  attrs={'POSITION':accessor(points,'VEC3',5126),'NORMAL':accessor(ns,'VEC3',5126)};index=accessor(indices,'SCALAR',5125)
  doc['meshes'].append({'primitives':[{'attributes':attrs,'indices':index,'material':0}]});doc['nodes'].append({'name':'partof:'+fid+'__'+h['English name'],'mesh':len(doc['meshes'])-1,'extras':extra});doc['scenes'][0]['nodes'].append(len(doc['nodes'])-1)
  reports.append({**extra,'assetId':name,'sourceFile':source['file'],'triangles':len(faces),'boundsMeters':[[min(v[i] for v in vertices) for i in range(3)],[max(v[i] for v in vertices) for i in range(3)]],'processing':'mm to m; (x,y,z) to (x,z,-y), matching existing Blender glTF; original triangle indices and corner normals retained; no recentering or repair'})
 doc['buffers']=[{'byteLength':len(payload)}];j=json.dumps(doc,separators=(',',':')).encode();j+=b' '*((-len(j))%4)
 glb=struct.pack('<III',0x46546c67,2,28+len(j)+len(payload))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(payload),0x004e4942)+payload
 (out/(name+'.glb')).write_bytes(glb)
(out/'PROVENANCE.json').write_text(json.dumps(reports,indent=2)+'\n')
print('Prepared',len(reports),'retained source meshes')

"""Read-only Release 3 respiratory cohort integrity and exact-weld topology audit."""
from pathlib import Path
import json,hashlib
import numpy as np
root=Path.cwd();src=root/'third-party/bodyparts3d/acquisitions/release3-lungs';out=root/'docs/lung-surface-acquisition/release3/same-release';out.mkdir(exist_ok=True)
acq=json.loads((src/'ACQUISITION.json').read_text());records={Path(r['file']).stem:r for r in acq['records']};names=dict(l.split('\t',1) for l in (src/'parts_list_e.txt').read_text().splitlines() if '\t' in l)
ids=['FMA7333','FMA7383','FMA7337','FMA7370','FMA7371','FMA7394','FMA7409','FMA13295'];result=[]
for id in ids:
 path=src/(id+'.obj');sha=hashlib.sha256(path.read_bytes()).hexdigest();assert sha==records[id]['sha256'];v=[];f=[]
 for l in path.read_text().splitlines():
  t=l.split()
  if not t:continue
  if t[0]=='v':v.append(list(map(float,t[1:4])))
  if t[0]=='f':f.append([int(p.split('/')[0])-1 for p in t[1:]])
 assert all(len(x)==3 for x in f);v=np.array(v);f=np.array(f);assert np.isfinite(v).all()
 unique,ix=np.unique(v,axis=0,return_inverse=True);welded=ix[f];edges=np.sort(np.concatenate([welded[:,[0,1]],welded[:,[1,2]],welded[:,[2,0]]]),axis=1);_,c=np.unique(edges,axis=0,return_counts=True)
 result.append({'id':id,'anatomicalId':'bp3d:'+id,'publisherName':names[id],'sourceFile':str(path.relative_to(root)),'sha256':sha,'triangles':len(f),'vertices':len(v),'exactWeldedVertices':len(unique),'boundaryEdgesExactWeld':int((c==1).sum()),'nonManifoldEdgesExactWeld':int((c>2).sum()),'zeroAreaTriangles':int((np.linalg.norm(np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]),axis=1)==0).sum()),'boundsSourceMm':[v.min(0).tolist(),v.max(0).tolist()]})
report={'cohort':'BodyParts3D Release 3.0, official 20110915 archive, 99% reduction','identity':'Original FMA identities retained; separate mesh representation keys would be release3:<FMA ID>. No runtime records added.','registration':'Native source XYZ coordinates retained for every mesh; identity transform between cohort members. Viewer applies the same global (x,z,-y) axis conversion to every mesh. No per-organ fitting.','records':result,'runtimeIntegrated':False}
(out/'cohort.json').write_text(json.dumps(report,indent=2)+'\n')
baseline=json.loads((out.parent.parent/'pre-acquisition-hashes.json').read_text());assert all(hashlib.sha256((root/p).read_bytes()).hexdigest()==h for p,h in baseline.items());(out/'preservation.json').write_text(json.dumps({'checkedFiles':len(baseline),'changedFiles':[]},indent=2)+'\n')
print([(r['id'],r['boundaryEdgesExactWeld'],r['nonManifoldEdgesExactWeld']) for r in result])

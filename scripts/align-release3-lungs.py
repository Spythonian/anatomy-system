"""Measure registration using unchanged airway models; candidate remains quarantined."""
import json
from pathlib import Path
import numpy as np
root=Path('third-party/bodyparts3d/acquisitions/release3-lungs')
def points(path):return np.unique(np.array([[float(x) for x in l.split()[1:4]] for l in Path(path).read_text().splitlines() if l.startswith('v ')]),axis=0)
def nearest(a,b):
 ids=[];ds=[]
 for i in range(0,len(a),128):
  d=((a[i:i+128,None,:]-b[None,:,:])**2).sum(2);j=d.argmin(1);ids.extend(j);ds.extend(np.sqrt(d[np.arange(len(j)),j]))
 return np.array(ids),np.array(ds)
a=points(root/'FMA7394.obj');b=points('third-party/bodyparts3d/acquisitions/partof-v1/meshes/FJ2541.obj')
R=np.eye(3);t=b.mean(0)-a.mean(0)
for _ in range(25):
 transformed=a@R.T+t;j,dist=nearest(transformed,b);keep=dist<np.quantile(dist,.85)
 x=a[keep];y=b[j[keep]];xc=x.mean(0);yc=y.mean(0);u,s,vt=np.linalg.svd((x-xc).T@(y-yc));rotation=vt.T@u.T
 if np.linalg.det(rotation)<0:vt[-1]*=-1;rotation=vt.T@u.T
 R=rotation;t=yc-xc@R.T
_,d=nearest(a@R.T+t,b)
out=Path('docs/lung-surface-acquisition/release3');out.mkdir(exist_ok=True)
report={'method':'Trimmed rigid ICP of tracheal surface vertices; no scale, reflection or deformation. Diagnostic only; independent bronchial/diaphragm relationships require verification.','rotation':R.tolist(),'translationMm':t.tolist(),'tracheaResidualMm':{'median':float(np.median(d)),'p95':float(np.quantile(d,.95)),'max':float(d.max())},'scale':1,'accepted':False}
(out/'registration.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,indent=2))

reg=json.load(open('docs/lung-surface-acquisition/release3/registration.json'));R=np.array(reg['rotation']);t=np.array(reg['translationMm']);base=Path('third-party/bodyparts3d/acquisitions/partof-v1/meshes');rng=np.random.default_rng(42)
def sample(x):return x[rng.choice(len(x),min(2500,len(x)),replace=False)]
ref=[]
for name in ['right-lung','left-lung']:
 m=json.load(open('public/data/anatomy/'+name+'.json'));names={r['id']:r['name'] for r in m['records']}
 for b in m['bindings']:
  if 'bronch' in names[b['recordId']].lower():ref.append(points(base/(b['sourceMeshId']+'.obj')))
ref=np.unique(np.concatenate(ref),axis=0);source=points(root/'FMA7409.obj')@R.T+t
for name,a,b in [('bronchialTree',source,ref),('diaphragm',points(root/'FMA13295.obj')@R.T+t,points(base/'FJ3131.obj'))]:
 _,d=nearest(sample(a),b);_,e=nearest(sample(b),a);reg[name+'IndependentResidualMm']={'candidateToReferenceMedian':float(np.median(d)),'candidateToReferenceP95':float(np.quantile(d,.95)),'referenceToCandidateMedian':float(np.median(e)),'referenceToCandidateP95':float(np.quantile(e,.95))};print(name,reg[name+'IndependentResidualMm'],flush=True)
Path('docs/lung-surface-acquisition/release3/registration.json').write_text(json.dumps(reg,indent=2)+'\n')

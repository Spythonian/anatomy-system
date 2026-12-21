"""Diagnostic balanced multi-region registration. No runtime assets are modified.
Landmarks below are reproducible geometric proxies, not expert annotated landmarks.
Engineering screen fixed before optimization: each landmark <=5 mm, all bidirectional
surface p95 <=5 mm; scale [0.9,1.1]. Passing still requires anatomical review.
"""
import json,hashlib
from pathlib import Path
import numpy as np
ROOT=Path.cwd();old=ROOT/'third-party/bodyparts3d/acquisitions/release3-lungs';new=ROOT/'third-party/bodyparts3d/acquisitions/partof-v1/meshes';out=ROOT/'docs/lung-surface-acquisition/release3/multilandmark';out.mkdir(exist_ok=True)
def points(path):return np.unique(np.array([[float(x) for x in l.split()[1:4]] for l in Path(path).read_text().splitlines() if l.startswith('v ')]),axis=0)
def nearest(a,b):
 ds=[]
 for i in range(0,len(a),96):
  d=((a[i:i+96,None,:]-b[None,:,:])**2).sum(2);ds.extend(np.sqrt(d.min(1)))
 return np.array(ds)
def summary(d):return {'median':float(np.median(d)),'p95':float(np.quantile(d,.95)),'max':float(np.max(d))}
A={k:points(old/f) for k,f in [('trachea','FMA7394.obj'),('bronchi','FMA7409.obj'),('diaphragm','FMA13295.obj')]}
B={'trachea':points(new/'FJ2541.obj'),'diaphragm':points(new/'FJ3131.obj')}
branches=[]
for asset in ['right-lung','left-lung']:
 m=json.loads((ROOT/f'public/data/anatomy/{asset}.json').read_text());names={r['id']:r['name'] for r in m['records']}
 for b in m['bindings']:
  if 'bronch' in names[b['recordId']].lower():branches.append(points(new/(b['sourceMeshId']+'.obj')))
# Include the existing main bronchi as well as distal trees in comparison.
branches += [points(new/(f+'.obj')) for f in ['FJ2450','FJ2539']]
B['bronchi']=np.unique(np.concatenate(branches),axis=0)
landmarks=[]
used={k:{g:set() for g in A} for k in ['source','target']}
def pair(name,group,selector):
 a=selector(A[group]);b=selector(B[group]);assert len(a)>4 and len(b)>4
 used['source'][group].update(map(tuple,a));used['target'][group].update(map(tuple,b))
 landmarks.append({'name':name,'group':group,'source':a.mean(0).tolist(),'target':b.mean(0).tolist(),'sourceVertices':len(a),'targetVertices':len(b)})
for q,name in [(0,'inferior'),(1,'superior')]:
 pair('Tracheal '+name+' end centroid','trachea',lambda p,q=q:p[p[:,2]<=np.quantile(p[:,2],.04)] if q==0 else p[p[:,2]>=np.quantile(p[:,2],.96)])
# Main-tree inlet and left/right peripheral extents are stable spatial descriptors,
# not claimed to be corresponding individual branch bifurcations.
pair('Bronchial tree superior inlet centroid','bronchi',lambda p:p[p[:,2]>=np.quantile(p[:,2],.98)])
for side,sign in [('right',-1),('left',1)]:
 def half(p,sign=sign):return p[p[:,0]*sign>10]
 pair(side+' bronchial lateral extent centroid','bronchi',lambda p,sign=sign:half(p,sign)[half(p,sign)[:,0]*sign>=np.quantile(half(p,sign)[:,0]*sign,.96)])
 pair(side+' diaphragm superior cap centroid','diaphragm',lambda p,sign=sign:half(p,sign)[half(p,sign)[:,2]>=np.quantile(half(p,sign)[:,2],.95)])
 pair(side+' diaphragm lateral rim centroid','diaphragm',lambda p,sign=sign:half(p,sign)[half(p,sign)[:,0]*sign>=np.quantile(half(p,sign)[:,0]*sign,.96)])
 pair(side+' diaphragm anterior rim centroid','diaphragm',lambda p,sign=sign:half(p,sign)[half(p,sign)[:,1]<=np.quantile(half(p,sign)[:,1],.04)])
x=np.array([p['source'] for p in landmarks]);y=np.array([p['target'] for p in landmarks]);counts={g:sum(p['group']==g for p in landmarks) for g in A};w=np.array([1/counts[p['group']] for p in landmarks]);w/=w.sum()
xc=(x*w[:,None]).sum(0);yc=(y*w[:,None]).sum(0);u,s,vt=np.linalg.svd(((x-xc)*w[:,None]).T@(y-yc));fix=np.eye(3);fix[-1,-1]=np.linalg.det(vt.T@u.T);R=vt.T@fix@u.T
scale=float(np.sum(s*np.diag(fix))/np.sum(w*np.sum((x-xc)**2,axis=1)));bounded=float(np.clip(scale,.9,1.1))
prior=json.loads((out.parent/'registration.json').read_text())
models={'tracheaOnly':{'rotation':prior['rotation'],'translationMm':prior['translationMm'],'scale':1}}
for name,k in [('balancedRigid',1),('balancedSimilarity',bounded)]:models[name]={'rotation':R.tolist(),'translationMm':(yc-k*xc@R.T).tolist(),'scale':k}
# Deterministic surface sample: not used in landmark optimization. Neither exact
# closest-triangle nor manually homologous landmark measurements are claimed.
rng=np.random.default_rng(20261220)
samples={}
for k,d in [('source',A),('target',B)]:
 samples[k]={}
 for g,p in d.items():
  held=p[np.array([tuple(v) not in used[k][g] for v in p])];assert len(held)>100
  samples[k][g]=held[rng.choice(len(held),min(2000,len(held)),replace=False)]
for name,m in models.items():
 r=np.array(m['rotation']);t=np.array(m['translationMm']);k=m['scale'];errors=np.linalg.norm(k*x@r.T+t-y,axis=1);m['landmarkResidualsMm']=errors.tolist();m['landmarkSummaryMm']=summary(errors);m['surfaceChecksMm']={}
 for g in A:
  forward=nearest(k*samples['source'][g]@r.T+t,B[g]);back=nearest(samples['target'][g],k*A[g]@r.T+t)
  m['surfaceChecksMm'][g]={'candidateToExisting':summary(forward),'existingToCandidate':summary(back)}
 m['passesEngineeringScreen']=bool(errors.max()<=5 and all(v[d]['p95']<=5 for v in m['surfaceChecksMm'].values() for d in v))
 print(name,'landmark',m['landmarkSummaryMm'],'surfaces', {g:round(v['candidateToExisting']['p95'],2) for g,v in m['surfaceChecksMm'].items()},flush=True)
report={'units':'mm in original source XYZ','method':'Weighted Kabsch / uniform similarity fit with equal total weight per organ group; no reflection, shear or per-lobe transform','landmarkStatus':'Geometric surface-region centroid proxies; not expert-annotated homologous landmarks','landmarks':landmarks,'validationSampling':'Deterministic samples exclude vertices used to compute region-centroid proxies; same source meshes, not independent specimens.','unconstrainedSimilarityScale':scale,'screen':{'maxLandmarkResidualMm':5,'maxBidirectionalSurfaceP95Mm':5,'uniformScaleBounds':[.9,1.1],'status':'Conservative engineering screen, not a clinical accuracy standard; defined in script before fitting'},'models':models,'integrationAccepted':False,'decision':'No integration unless engineering screen and anatomical relationships pass. Automated proxies alone cannot provide anatomical approval.'}
(out/'alignment.json').write_text(json.dumps(report,indent=2)+'\n')
baseline=json.loads((out.parent.parent/'pre-acquisition-hashes.json').read_text());changed=[p for p,h in baseline.items() if hashlib.sha256((ROOT/p).read_bytes()).hexdigest()!=h];assert not changed
(out/'preservation.json').write_text(json.dumps({'checkedFiles':len(baseline),'changedFiles':changed},indent=2)+'\n')

"""Inspect the quarantined original STL; never modifies runtime assets or fits anatomy."""
from pathlib import Path
import zipfile,io,json,hashlib,struct
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
root=Path.cwd();out=root/'docs/lung-surface-acquisition';out.mkdir(exist_ok=True)
archive=root/'third-party/lungs-normal-study.zip';blob=archive.read_bytes()
with zipfile.ZipFile(io.BytesIO(blob)) as outer:
 assert outer.testzip() is None
 nested=outer.read('source/lung2.zip')
with zipfile.ZipFile(io.BytesIO(nested)) as inner:
 assert inner.testzip() is None
 raw=inner.read('lung2.stl');members=inner.namelist()
quarantine=root/'third-party/lung-candidate';quarantine.mkdir(exist_ok=True)
(quarantine/'lung2.stl').write_bytes(raw)
n=struct.unpack('<I',raw[80:84])[0];assert len(raw)==84+50*n
tri=np.frombuffer(raw,offset=84,count=n,dtype=np.dtype([('normal','<f4',(3,)),('p','<f4',(3,3)),('attribute','<u2')]))
p=tri['p'];assert np.isfinite(p).all()
vertices,inverse=np.unique(p.reshape(-1,3),axis=0,return_inverse=True);faces=inverse.reshape(-1,3)
edges=np.sort(np.concatenate([faces[:,[0,1]],faces[:,[1,2]],faces[:,[2,0]]]),axis=1)
u,counts=np.unique(edges,axis=0,return_counts=True)
parent=np.arange(len(vertices))
def find(a):
 while parent[a]!=a:
  parent[a]=parent[parent[a]];a=parent[a]
 return a
for a,b in u:
 a=find(a);b=find(b)
 if a!=b:parent[b]=a
labels=np.array([find(i) for i in range(len(vertices))]);roots,sizes=np.unique(labels,return_counts=True)
order=np.argsort(-sizes);components=[]
faceLabels=labels[faces[:,0]]
for k in order[:12]:
 q=vertices[labels==roots[k]]
 components.append({'vertices':int(sizes[k]),'triangles':int(np.count_nonzero(faceLabels==roots[k])),'boundsSourceUnits':[q.min(0).tolist(),q.max(0).tolist()]})
# Existing source coordinates are mm, held in Blender XYZ before glTF axis conversion.
base=root/'third-party/bodyparts3d/acquisitions/partof-v1/meshes'
ref=[]
for asset in ['right-lung','left-lung','respiratory-airways']:
 manifest=json.loads((root/f'public/data/anatomy/{asset}.json').read_text())
 for binding in manifest['bindings']:
  path=base/(binding['sourceMeshId']+'.obj')
  for line in path.read_text().splitlines():
   if line.startswith('v '):ref.append([float(x) for x in line.split()[1:4]])
ref=np.array(ref);rmin=ref.min(0);rmax=ref.max(0);vmin=vertices.min(0);vmax=vertices.max(0)
span=vmax-vmin;rspan=rmax-rmin
intersection=np.maximum(0,np.minimum(vmax,rmax)-np.maximum(vmin,rmin));overlap=float(np.prod(intersection))
# Three diagnostic projections of actual source samples, with no manual fitting.
fig,axes=plt.subplots(2,3,figsize=(13,8));rng=np.random.default_rng(0)
for row,(points,title) in enumerate([(vertices,'Candidate STL (units/axes unspecified)'),(ref,'BodyParts3D lungs and proximal airways (mm)')]):
 sample=points[rng.choice(len(points),min(45000,len(points)),replace=False)]
 for ax,(i,j) in zip(axes[row],[(0,1),(0,2),(1,2)]):
  ax.scatter(sample[:,i],sample[:,j],s=.12,alpha=.35,color='#bd665d' if row==0 else '#3e7083',rasterized=True);ax.set_aspect('equal');ax.set_xlabel('XYZ'[i]);ax.set_ylabel('XYZ'[j]);ax.set_title(title,fontsize=9)
fig.tight_layout();fig.savefig(out/'source-coordinate-comparison.png',dpi=150);plt.close(fig)
report={'archive':str(archive.relative_to(root)),'archiveSha256':hashlib.sha256(blob).hexdigest(),'nestedArchiveSha256':hashlib.sha256(nested).hexdigest(),'sourceFile':'third-party/lung-candidate/lung2.stl','sourceSha256':hashlib.sha256(raw).hexdigest(),'archiveCrcVerified':True,'packageMembers':members,'stlHeader':raw[:80].rstrip(b'\0').decode(),'triangles':n,'uniqueVerticesExact':len(vertices),'finiteCoordinates':True,'boundsSourceUnits':[vmin.tolist(),vmax.tolist()],'dimensionsSourceUnits':span.tolist(),'edgeIncidence':{'boundary':int(np.count_nonzero(counts==1)),'nonManifold':int(np.count_nonzero(counts>2))},'zeroAreaTriangles':int(np.count_nonzero(np.linalg.norm(np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]),axis=1)==0)),'connectedComponentsExactVertexWelding':len(roots),'largestComponents':components,'reference':{'units':'mm','coordinates':'Original source XYZ, before (x,z,-y) glTF conversion','bounds':[rmin.tolist(),rmax.tolist()],'dimensions':rspan.tolist()},'registration':{'nativeCoordinateAabbOverlapVolume':overlap,'candidateToReferenceSpanRatios':(span/rspan).tolist(),'sharedCoordinateFrameEstablished':False,'unitsSpecified':False,'anatomicalLandmarksSpecified':False,'transformApplied':None,'note':'AABB/extent diagnostics only. Similar bounding boxes or a fitted affine transform cannot validate anatomical registration across specimens.'},'semantics':'Publisher author describes intrapulmonary air segmentation, not segmented pleural tissue.','decision':'Not suitable for integration as validated lung tissue surfaces at this checkpoint.','runtimeChanges':False}
(out/'geometry-inspection.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))

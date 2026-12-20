import io,json,zipfile,csv,math,hashlib,zlib
from urllib.request import urlopen,Request
from pathlib import Path
p=Path('docs/modules/01-anatomical-assets/evidence');out=Path('third-party/bodyparts3d/source');out.mkdir(parents=True,exist_ok=True)
url='https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/isa_BP3D_4.0_obj_99.zip'
class Remote(io.RawIOBase):
 def __init__(self):
  self.pos=0
  with urlopen(Request(url,method='HEAD'),timeout=30) as r:
   self.size=int(r.headers['Content-Length'])
   (p/'archive-http-metadata.json').write_text(json.dumps({'url':url,'contentLength':self.size,'etag':r.headers.get('ETag'),'lastModified':r.headers.get('Last-Modified')},indent=2))
 def seekable(self):return True
 def seek(self,offset,whence=0):
  self.pos=offset if whence==0 else self.pos+offset if whence==1 else self.size+offset
  return self.pos
 def tell(self):return self.pos
 def read(self,n=-1):
  n=min(n if n>=0 else self.size-self.pos,self.size-self.pos)
  if n<=0:return b''
  req=Request(url,headers={'Range':f'bytes={self.pos}-{self.pos+n-1}'})
  with urlopen(req,timeout=60) as r:
   if r.status!=206:raise RuntimeError('Server did not honor range request')
   data=r.read()
  self.pos+=len(data);return data
for name in ['partof_parts_list_e.txt','partof_element_parts.txt']:
 with urlopen('https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/'+name,timeout=45) as r:(p/name).write_bytes(r.read())
rows=list(csv.DictReader((p/'partof_parts_list_e.txt').open(),delimiter='\t'))
print('partof columns',rows[0],flush=True)
z=zipfile.ZipFile(Remote());infos=z.infolist();(p/'archive-inventory.json').write_text(json.dumps([{'name':i.filename,'bytes':i.file_size,'compressedBytes':i.compress_size,'crc32':f'{i.CRC:08x}'} for i in infos],indent=2))
print('archive entries',len(infos),flush=True)
# Select samples by publisher labels rather than inferred mesh naming.
wanted={'skin','heart','liver','brain','right lung','left lung','stomach','right kidney','left kidney','spleen','pancreas','right femur','left femur','short head of right biceps brachii','skeletal system','muscular system'}
allrows=list(csv.DictReader((p/'isa_parts_list_e.txt').open(),delimiter='\t'))+rows
mapping=list(csv.DictReader((p/'isa_element_parts.txt').open(),delimiter='\t'))+list(csv.DictReader((p/'partof_element_parts.txt').open(),delimiter='\t'))
coverage=[];selected={}
for r in allrows:
 if r['en'] not in wanted:continue
 ids=sorted(set(m['element file id'] for m in mapping if m['concept id']==r['concept id']))
 files=[i for i in infos if Path(i.filename).stem in ids and i.filename.endswith('.obj')]
 coverage.append({'name':r['en'],'conceptId':r['concept id'],'representationId':r['representation id'],'elementIds':ids,'availableObjCount':len(files)})
 if files:
  # One representative mesh per named target, not proof of complete compound organ.
  i=files[0];selected[i.filename]=i
(p/'coverage.json').write_text(json.dumps(coverage,indent=2))
report=[]
for name,i in selected.items():
 dest=out/Path(name).name
 data=dest.read_bytes() if dest.exists() else z.read(name)
 if zlib.crc32(data)!=i.CRC:raise RuntimeError('CRC mismatch: '+name)
 dest.write_bytes(data)
 vertices=[];faces=[]
 for line in data.decode().splitlines():
  v=line.split()
  if not v:continue
  if v[0]=='v':vertices.append([float(x) for x in v[1:4]])
  elif v[0]=='f':faces.append([int(x.split('/')[0]) for x in v[1:]])
 report.append({'file':str(dest),'sourceEntry':name,'sha256':hashlib.sha256(data).hexdigest(),'bytes':len(data),'vertices':len(vertices),'faces':len(faces),'triangles':sum(len(f)-2 for f in faces),'finiteCoordinates':all(math.isfinite(c) for v in vertices for c in v),'validPositiveIndices':all(1<=x<=len(vertices) for f in faces for x in f),'boundsMin':[min(v[a] for v in vertices) for a in range(3)],'boundsMax':[max(v[a] for v in vertices) for a in range(3)]})
 (p/'mesh-inspection.json').write_text(json.dumps(report,indent=2))
 print('inspected',name,len(vertices),flush=True)
(p/'mesh-inspection.json').write_text(json.dumps(report,indent=2))

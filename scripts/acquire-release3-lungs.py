import io,zipfile,urllib.request,json,hashlib
from pathlib import Path
base='https://dbarchive.biosciencedbc.jp/data/bodyparts3d/20110915/'
url=base+'BodyParts3D_3.0_obj_99.zip';out=Path('third-party/bodyparts3d/acquisitions/release3-lungs');out.mkdir(exist_ok=True)
r=urllib.request.urlopen(urllib.request.Request(url,method='HEAD'),timeout=45);size=int(r.headers['Content-Length']);etag=r.headers.get('ETag')
class Remote(io.RawIOBase):
 def __init__(self):self.pos=0
 def seekable(self):return True
 def readable(self):return True
 def tell(self):return self.pos
 def seek(self,n,whence=0):self.pos=n if whence==0 else self.pos+n if whence==1 else size+n;return self.pos
 def read(self,n=-1):
  if n<0:n=size-self.pos
  if not n:return b''
  end=min(size,self.pos+n)-1;headers={'Range':f'bytes={self.pos}-{end}'}
  if etag:headers['If-Match']=etag
  with urllib.request.urlopen(urllib.request.Request(url,headers=headers),timeout=60) as r:
   assert r.status==206,(r.status,r.headers)
   data=r.read();assert len(data)==end-self.pos+1
  self.pos+=len(data);return data
with zipfile.ZipFile(Remote()) as z:
 names=z.namelist();(out/'zip-directory.json').write_text(json.dumps(names,indent=2))
 targets=[n for n in names if any(x in n for x in ['FMA7333.obj','FMA7383.obj','FMA7337.obj','FMA7370.obj','FMA7371.obj','FMA7394.obj','FMA7204.obj','FMA7409.obj','FMA13295.obj'])]
 print('targets',targets,flush=True);records=[]
 for name in targets:
  p=out/Path(name).name;data=p.read_bytes() if p.exists() else z.read(name);p.write_bytes(data);records.append({'entry':name,'file':str(p),'sha256':hashlib.sha256(data).hexdigest(),'bytes':len(data)});print(name,len(data),flush=True)
(out/'ACQUISITION.json').write_text(json.dumps({'url':url,'archiveBytes':size,'etag':etag,'method':'HTTP byte ranges; ZIP directory and selected entries; zipfile validates each entry CRC; complete archive not retained','records':records},indent=2)+'\n')

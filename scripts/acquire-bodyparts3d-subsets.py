"""Acquire a frozen PART-OF archive with validated HTTP byte ranges; never mix tree namespaces."""
import csv,json,hashlib,zipfile,re,time,sys
from urllib.request import urlopen,Request
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor,as_completed
tree=sys.argv[1] if len(sys.argv)>1 else 'partof'
assert tree in ['isa','partof']
root=Path.cwd();out=root/f'third-party/bodyparts3d/acquisitions/{tree}-v1';out.mkdir(parents=True,exist_ok=True)
ev=root/'docs/modules/01-anatomical-assets/evidence/subsets-v2';ev.mkdir(parents=True,exist_ok=True)
base='https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/';url=base+f'{tree}_BP3D_4.0_obj_99.zip'
with urlopen(Request(url,method='HEAD'),timeout=45) as r:size=int(r.headers['Content-Length']);etag=r.headers.get('ETag');modified=r.headers.get('Last-Modified')
parts=out/'chunks';parts.mkdir(exist_ok=True);step=2*1024*1024
# Conditional ranges prevent accidentally joining revisions of mutable LATEST.
def fetch(start):
 end=min(start+step,size)-1;p=parts/f'{start:012d}'
 if p.exists() and p.stat().st_size==end-start+1:return p
 for attempt in range(4):
  try:
   with urlopen(Request(url,headers={'Range':f'bytes={start}-{end}','If-Match':etag}),timeout=90) as r:
    assert r.status==206 and r.headers['Content-Range'].startswith(f'bytes {start}-{end}/')
    data=r.read();assert len(data)==end-start+1
   p.write_bytes(data);return p
  except Exception:
   if attempt==3:raise
   time.sleep(2)
with ThreadPoolExecutor(max_workers=8) as pool:
 for future in as_completed([pool.submit(fetch,n) for n in range(0,size,step)]):print('chunk',future.result().name,flush=True)
archive=out/f'{tree}_BP3D_4.0_obj_99.zip'
with archive.open('wb') as f:
 for start in range(0,size,step):f.write((parts/f'{start:012d}').read_bytes())
with zipfile.ZipFile(archive) as z:
 assert z.testzip() is None
 # Keep a separate raw tree namespace; never overwrite ISA samples.
 destination=out/'meshes';destination.mkdir(exist_ok=True);headers=[]
 for name in z.namelist():
  if not name.endswith('.obj'):continue
  data=z.read(name);fid=Path(name).stem;p=destination/(fid+'.obj');p.write_bytes(data)
  text=data.decode();meta={k.strip():v.strip() for k,v in re.findall(r'^# ([^:\n]+)[ \t]*:[ \t]*(.*)$',text,re.M)}
  headers.append({'file':str(p.relative_to(root)),'sourceEntry':name,'sourceMeshId':fid,'tree':tree,'sourceSha256':hashlib.sha256(data).hexdigest(),'bytes':len(data),'header':meta})
 # Preserve accompanying source materials if present.
 for name in z.namelist():
  if name.endswith('.mtl'):(out/Path(name).name).write_bytes(z.read(name))
(ev/f'{tree}-archive-acquisition.json').write_text(json.dumps({'url':url,'tree':tree,'date':'2026-12-20','bytes':size,'etag':etag,'lastModified':modified,'sha256':hashlib.sha256(archive.read_bytes()).hexdigest(),'zipCrcVerified':True,'meshes':headers},indent=2))
# Capture tables alongside this acquisition; preserve earlier tables as history.
for name in ['partof_parts_list_e.txt','partof_element_parts.txt','isa_parts_list_e.txt','isa_element_parts.txt']:
 if not (ev/name).exists():
  with urlopen(base+name,timeout=60) as r:(ev/name).write_bytes(r.read())
print('ARCHIVE_COMPLETE',len(headers),flush=True)
for p in parts.iterdir():p.unlink()
parts.rmdir()

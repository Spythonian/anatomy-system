import json,re
from pathlib import Path
root=Path.cwd();ev=root/'docs/modules/01-anatomical-assets/evidence/subsets-v2';rows=[]
for tree in ['isa','partof']:
 a=json.loads((ev/(tree+'-archive-acquisition.json')).read_text())
 for m in a['meshes']:
  h=m['header'];rows.append({'tree':tree,'meshId':tree+':'+m['sourceMeshId'],'conceptId':h.get('Concept ID'),'name':h.get('English name',''),'downloaded':Path(m['file']).exists(),'file':m['file']})
sets={
'respiratory': [('External nose surface',[]),('Nasal cavity',[]),('Paranasal sinuses',[]),('Pharynx',[]),('Larynx',[]),('Trachea',['FMA7394']),('Right main bronchus (proper component)',['FMA68418']),('Left main bronchus',['FMA7396']),('Bronchial branches',[r['conceptId'] for r in rows if 'segmental bronchial tree' in r['name'].lower()]),('Bronchioles',[]),('Right lung surface',[]),('Left lung surface',[]),('Right superior lobe surface',[]),('Right middle lobe surface',[]),('Right inferior lobe surface',[]),('Left superior lobe surface',[]),('Left inferior lobe surface',[]),('Alveoli',[]),('Pleura',[]),('Diaphragm',['FMA13295']),('Intercostal muscles',['FMA9756','FMA9757','FMA9758'])],
'urinary':[('Right kidney',['FMA7204']),('Left kidney',['FMA7205']),('Right ureter',['FMA15571']),('Left ureter',['FMA15572']),('Urinary bladder',['FMA15900']),('Urethra',['FMA19667'])]}
check={}
for system,entries in sets.items():
 check['system:'+system]=[{'name':name,'conceptIds':sorted(set('bp3d:'+c for c in ids)),'note':'No exact mesh identified in retained archive headers; component anatomy may exist.' if not ids else 'Publisher identity; specialist anatomical acceptance pending.'} for name,ids in entries]
Path('src/data/anatomy/expected-system-structures.json').write_text(json.dumps(check,indent=2)+'\n')
# Retain all relevant source candidates, including partial upper-airway components and accessory muscles.
pattern=r'nas|sinus|pharyn|laryn|trache|bronch|alveol|pleur|lung|diaphragm|intercostal muscle|sternocleid|scalen|kidney|ureter|urethra|urinary bladder'
selected=[r for r in rows if re.search(pattern,r['name'],re.I)]
manifests=[json.loads(p.read_text()) for p in Path('public/data/anatomy').glob('*.json') if p.stem!='heart-dissection']
for r in selected:
 r['bindings']=[{'assetId':m['assetId'],**b} for m in manifests for b in m.get('bindings',[]) if b['meshId']==r['meshId']]
Path('docs/anatomical-system-source-audit.json').write_text(json.dumps(selected,indent=2)+'\n')

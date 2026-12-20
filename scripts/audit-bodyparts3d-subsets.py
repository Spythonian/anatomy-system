"""Build table-specific subset manifests; never join bare FJ IDs across tree archives."""
import csv,json,re,hashlib
from pathlib import Path
root=Path.cwd();ev=root/'docs/modules/01-anatomical-assets/evidence/subsets-v2';old=root/'docs/modules/01-anatomical-assets/evidence'
archives={}
for tree in ['isa','partof']:
 path=ev/f'{tree}-archive-acquisition.json'
 if not path.exists() and tree=='partof':path=ev/'archive-acquisition.json'
 archives[tree]=json.loads(path.read_text())
meshes={tree:{m['sourceMeshId']:m for m in a['meshes']} for tree,a in archives.items()}
tables={tree:list(csv.DictReader((ev/f'{tree}_element_parts.txt').open(),delimiter='\t')) for tree in archives}
# Show the original error precisely, including proof from each archive.
a=meshes['isa']['FJ1282'];b=meshes['partof']['FJ1282']
audit={'cause':'The retained PART-OF skeletal-system membership includes FJ1282, but both official archives identify it as an eye chamber. Cross-archive selection is not the demonstrated cause. This membership is unsuitable for an exclusive bone layer; upstream intent remains unresolved.','collision':{'isa':a,'partof':b},'sameBytes':a['sourceSha256']==b['sourceSha256'],'rawTablesModified':False,'correction':'Use (archive SHA-256, tree, element ID) as the mesh identity; resolve table memberships only inside the matching namespace; retain FMA concept IDs separately.'}
assert a['header']['Concept ID']==b['header']['Concept ID']=='FMA58082'
groups=[]
def add(tree,concept,slug,label):
 rows=[r for r in tables[tree] if r['concept id']==concept];ids=sorted({r['element file id'] for r in rows});assert ids,(tree,concept)
 missing=[fid for fid in ids if fid not in meshes[tree]];assert not missing,(slug,missing)
 members=[]
 for fid in ids:
  m=meshes[tree][fid];h=m['header'];assert h['File ID']==fid
  member={**m,'archiveUrl':archives[tree]['url'],'archiveSha256':archives[tree]['sha256'],'license':'https://creativecommons.org/licenses/by/4.0/','attribution':'BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International','groupId':slug,'groupConceptId':concept,'groupLabel':label,'meshIdentity':f'{tree}:{fid}','anatomicalId':'bp3d:'+h['Concept ID'] if h.get('Concept ID') else f'bp3d:unresolved:{tree}:{fid}','validationStatus':'publisher-membership complete; specialist anatomy acceptance pending'}
  members.append(member)
 groups.append({'id':slug,'tree':tree,'conceptId':concept,'label':label,'expectedMembers':len(ids),'acquiredMembers':len(members),'missingMembers':missing,'members':members})
add('isa','FMA5018','skeleton-bones','Bone organ set')
add('isa','FMA5022','muscles','Muscle organ set')
# Quarantine the inconsistent PART-OF skeletal group; use IS-A bone-organ membership instead.
audit['quarantinedGroup']={'tree':'partof','conceptId':'FMA23881','reason':'contains eye-chamber membership; do not assemble as a skeleton'}
for concept,slug,label in [('FMA7088','heart','Heart'),('FMA7197','liver','Liver'),('FMA50801','brain','Brain'),('FMA7309','right-lung','Right lung'),('FMA7310','left-lung','Left lung'),('FMA7148','stomach','Stomach'),('FMA7204','right-kidney','Right kidney'),('FMA7205','left-kidney','Left kidney'),('FMA7196','spleen','Spleen'),('FMA7198','pancreas','Pancreas')]:
 tree='partof' if any(r['concept id']==concept for r in tables['partof']) else 'isa';add(tree,concept,slug,label)
# Membership checks compare self-declared header IDs to table entries for that same namespace.
for group in groups:
 for m in group['members']:
  own=[r for r in tables[group['tree']] if r['concept id']==m['header']['Concept ID']]
  assert not m['header'].get('Concept ID') or any(r['element file id']==m['sourceMeshId'] for r in own),(group['id'],m['sourceMeshId'])
(ev/'mapping-audit.json').write_text(json.dumps(audit,indent=2)+'\n');(ev/'subset-manifest.json').write_text(json.dumps({'date':'2026-12-20','groups':groups},indent=2)+'\n')
print('COLLISION',a['header']['English name'],'vs',b['header']['English name'])
for g in groups:print(g['id'],g['tree'],g['acquiredMembers'],'of',g['expectedMembers'])

"""Verify GLB metadata and world-space bounds against source acquisition evidence."""
import json,struct,hashlib
from pathlib import Path
root=Path.cwd();e=root/'docs/modules/01-anatomical-assets/evidence/assembly-v1';report=json.loads((e/'blender-inspection.json').read_text());measure=json.loads((e/'browser-benchmark.json').read_text());sources={o['sourceMeshId']:o for o in report['objects']};checks=[]
for result in measure['results']:
 for obj in result['objects']:
  source=sources[obj['sourceMeshId']];assert obj['sourceSha256']==source['sourceSha256'];assert obj['anatomicalId']==source['anatomicalId'];assert obj['material']=='mtl1';assert obj['triangles']==source['triangles']
  lo,hi=source['boundsMeters'];expected=[[lo[0],lo[2],-hi[1]],[hi[0],hi[2],-lo[1]]];error=max(abs(obj['bounds'][j][i]-expected[j][i]) for j in range(2) for i in range(3));assert error<1e-6,(obj['sourceMeshId'],error)
  assert hashlib.sha256((root/'third-party/bodyparts3d/source'/f"{obj['sourceMeshId']}.obj").read_bytes()).hexdigest()==obj['sourceSha256']
  checks.append({'bundle':result['file'],'sourceMeshId':obj['sourceMeshId'],'maxBoundsErrorMeters':error})
 assert result['resourcesAfterDispose']['geometries']==0
# One-to-one bundle coverage, no duplicated or missing source meshes in progressive split.
byfile={x['file']:{o['sourceMeshId'] for o in x['objects']} for x in measure['results']}
assert byfile['skin.glb'].isdisjoint(byfile['internal-samples.glb']);assert byfile['skin.glb']|byfile['internal-samples.glb']==set(sources)
manifest={'validationStatus':'technical sample assembly; anatomical review pending','assets':report['exports'],'sourceMeshes':report['objects'],'roundTripChecks':checks,'licenseEvidence':'docs/modules/01-anatomical-assets/evidence/bodyparts3d-license.html','knownLimitations':['Incomplete anatomical coverage','Source MTL appearance unavailable: neutral material fallback preserves slot names','No prepared cutaways','No qualified anatomical acceptance','Software-rendered single-pass benchmark only']}
(root/'third-party/bodyparts3d/prepared/assembly-v1/PROVENANCE.json').write_text(json.dumps(manifest,indent=2)+'\n');(e/'roundtrip-validation.json').write_text(json.dumps(checks,indent=2)+'\n');print('PASS: source fingerprints, GLB IDs/material slots/triangle counts/world bounds, progressive bundle coverage and geometry disposal')

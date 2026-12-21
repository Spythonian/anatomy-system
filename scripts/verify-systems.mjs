import assert from 'node:assert/strict';
import fs from 'node:fs';
import {assets} from '../src/data/asset-catalog.ts';
import {bodySystems,assetsForSystems,hasVisibleSystem,isStructureVisible,availableSystem} from '../src/data/anatomy/systems.ts';
const references=new Set(['bp3d','body-systems','bp3d-memberships']);
assert.equal(bodySystems.length,11);assert.equal(new Set(bodySystems.map(s=>s.id)).size,11);
assert.equal(bodySystems.filter(s=>availableSystem(s.id)).length,11);
assert.equal(availableSystem('system:unknown'),false);assert.deepEqual(assetsForSystems(['system:unknown']),[]);assert.equal(bodySystems.find(s=>s.id==='system:reproductive').meshIds.length,1);
const all=new Map();
// System coverage belongs to registered body assets; prepared dissection
// derivatives intentionally reuse identities and have a separate validation gate.
for(const {id} of assets){
 const file=id+'.json';
 const manifest=JSON.parse(fs.readFileSync('public/data/anatomy/'+file));
 for(const b of manifest.bindings){
  b.systemIds.forEach(id=>assert.ok(bodySystems.some(s=>s.id===id)));
  const record=manifest.records.find(r=>r.id===b.recordId);for(const id of b.systemIds)assert.ok(record.systemIds.includes(id));
  if(!b.aliasOf)all.set(b.meshId,b);
 }
}
assert.equal(all.size,1027);
for(const system of bodySystems){
 const expected=[...all.values()].filter(b=>b.systemIds.includes(system.id)).map(b=>b.meshId).sort();assert.deepEqual([...system.meshIds].sort(),expected);
 assert.ok(system.coverage&&system.description);for(const assetId of system.assetIds)assert.ok(fs.existsSync(`public/models/bodyparts3d/${assetId}.glb`));
}
const state={assetId:'systems',enabledSystems:['system:cardiovascular','system:respiratory'],hidden:[],hiddenLayers:[]};
const shared=[...all.values()].find(b=>b.systemIds.includes('system:cardiovascular')&&b.systemIds.includes('system:respiratory'));assert.ok(shared);
const node={id:shared.meshId,systemIds:shared.systemIds,layerId:'organs'};
assert.ok(isStructureVisible(node,state));assert.ok(isStructureVisible(node,{...state,enabledSystems:['system:cardiovascular']}));assert.ok(isStructureVisible(node,{...state,enabledSystems:['system:respiratory']}));assert.equal(hasVisibleSystem(node,{...state,enabledSystems:[]}),false);
assert.equal(isStructureVisible(node,{...state,hidden:[node.id]}),false);
assert.equal(isStructureVisible(node,{...state,assetId:'combined',hiddenLayers:['organs']}),false);
assert.ok(isStructureVisible(node,{...state,assetId:'stomach',enabledSystems:[]}));
assert.equal(bodySystems.find(s=>s.id==='system:endocrine').meshIds.length,1,'Duct meshes must not be inferred to be hormone-secreting tissue');
assert.equal(new Set(assetsForSystems(bodySystems.map(s=>s.id))).size,17);
console.log('PASS: eleven system entries, eleven partial previews, seventeen existing assets, reproducible mesh memberships, shared-system visibility and alias deduplication.');
// Independently check the new derivative against source coordinates and archive provenance.
const baseline=JSON.parse(fs.readFileSync('docs/modules/01-anatomical-assets/evidence/completion-v3/compression.json'));const current=JSON.parse(fs.readFileSync('public/models/bodyparts3d/PROVENANCE.json')).records;for(const original of baseline)assert.equal(current.find(r=>r.id===original.id).sha256,original.sha256,'Existing asset bytes changed: '+original.id);
const {GLTFLoader}=await import('three/examples/jsm/loaders/GLTFLoader.js');
const {MeshoptDecoder}=await import('meshoptimizer');
const {Vector3,Box3}=await import('three');
const {createHash}=await import('node:crypto');
const prepared=JSON.parse(fs.readFileSync('public/models/bodyparts3d/PROSTATE-PROVENANCE.json'));
const raw=fs.readFileSync(prepared.source.file);
assert.equal(createHash('sha256').update(raw).digest('hex'),prepared.source.sourceSha256);
const sourcePoints=raw.toString().split(/\r?\n/).filter(line=>line.startsWith('v ')).map(line=>{const [x,y,z]=line.trim().split(/\s+/).slice(1).map(Number);return new Vector3(x*.001,z*.001,-y*.001);});
const bytes=fs.readFileSync('public/models/bodyparts3d/prostate.glb');
const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
gltf.scene.updateWorldMatrix(true,true);const found=[];let triangles=0;
gltf.scene.traverse(mesh=>{if(mesh.isMesh){assert.equal(mesh.userData.sourceMeshId,'FJ3139');assert.equal(mesh.userData.anatomicalId,'bp3d:FMA9600');assert.equal(mesh.userData.sourceArchiveSha256,prepared.archiveSha256);const positions=mesh.geometry.attributes.position;for(let i=0;i<positions.count;i++){const v=new Vector3().fromBufferAttribute(positions,i).applyMatrix4(mesh.matrixWorld);found.push(v);}triangles+=mesh.geometry.index.count/3;mesh.geometry.dispose();for(const material of[mesh.material].flat())material.dispose();}});
const maxPointError=Math.max(...found.map(v=>Math.min(...sourcePoints.map(p=>p.distanceTo(v)))),...sourcePoints.map(p=>Math.min(...found.map(v=>v.distanceTo(p)))));assert.ok(maxPointError<1e-6,`Source coordinate drift: ${maxPointError} m`);assert.equal(triangles,prepared.triangles);
fs.writeFileSync('docs/modules/04-body-systems/evidence/prostate-coordinate-validation.json',JSON.stringify({sourcePoints:sourcePoints.length,exportedVertices:found.length,triangles,maxPointErrorMeters:maxPointError,toleranceMeters:1e-6,sourceIdentityVerified:true,anatomicalAcceptance:'pending'},null,2)+'\n');
assert.equal(prepared.zeroAreaFaces,0);
console.log(`PASS: prostate source/archive identity, ${sourcePoints.length} world-space source points, ${triangles} triangles and retained registration; anatomical review pending.`);

// Verify source compound coverage and canonical bone reuse as part of system checks.
const {execFileSync}=await import('node:child_process');
execFileSync(process.execPath,['scripts/generate-respiratory-groups.mjs','--check'],{stdio:'inherit'});

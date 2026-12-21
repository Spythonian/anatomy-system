import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'meshoptimizer';
const sources=JSON.parse(fs.readFileSync('public/models/bodyparts3d/SYSTEM-SUPPLEMENTS-PROVENANCE.json'));
const evidence=[];
for(const assetId of new Set(sources.map(s=>s.assetId))){
 const bytes=fs.readFileSync(`public/models/bodyparts3d/${assetId}.glb`);
 const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 gltf.scene.updateMatrixWorld(true);
 gltf.scene.traverse(mesh=>{
  if(!mesh.isMesh)return;
  assert.equal(mesh.material.side,2,'Batch renderer requires double-sided material');
  const source=sources.find(s=>s.meshIdentity===mesh.userData.meshIdentity);assert.ok(source);
  const raw=fs.readFileSync(source.sourceFile);assert.equal(createHash('sha256').update(raw).digest('hex'),source.sourceSha256);
  const points=raw.toString().split(/\r?\n/).filter(l=>l.startsWith('v ')).map(l=>{const[x,y,z]=l.trim().split(/\s+/).slice(1).map(Number);return [x*.001,z*.001,-y*.001]});
  const positions=mesh.geometry.attributes.position;let maxError=0;
  for(let i=0;i<positions.count;i++){const p=[positions.getX(i),positions.getY(i),positions.getZ(i)];maxError=Math.max(maxError,Math.min(...points.map(q=>Math.hypot(...p.map((v,j)=>v-q[j])))));}
  assert.ok(maxError<1e-6);assert.equal(mesh.geometry.index.count,source.triangles*3);
  evidence.push({meshId:source.meshIdentity,triangles:source.triangles,maxCoordinateErrorMeters:maxError});
 });
}
const urinary=JSON.parse(fs.readFileSync('src/data/anatomy/system-coverage.json')).find(s=>s.id==='system:urinary');
assert.equal(urinary.meshIds.length,6);
for(const id of ['right-kidney','left-kidney']){
 const m=JSON.parse(fs.readFileSync(`public/data/anatomy/${id}.json`));
 for(const b of m.bindings){assert.ok(b.systemIds.includes('system:urinary'));assert.ok(!b.systemIds.includes('system:respiratory'));}
}
const muscles=JSON.parse(fs.readFileSync('public/data/anatomy/muscles.json'));
for(const id of ['FMA13295','FMA9756','FMA9757','FMA9758'])for(const b of muscles.bindings.filter(b=>b.recordId==='bp3d:'+id)){assert.ok(b.systemIds.includes('system:muscular'));assert.ok(b.systemIds.includes('system:respiratory'));}
assert.equal(evidence.length,11);
fs.writeFileSync('docs/anatomical-system-coordinate-validation.json',JSON.stringify(evidence,null,2)+'\n');
console.log('PASS: eleven source identities, archive hashes, registered coordinates and triangle counts; six urinary meshes; shared respiratory muscles; kidneys excluded from respiratory.');

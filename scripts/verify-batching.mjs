import fs from 'node:fs';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {Box3,BoxGeometry,Color,DoubleSide,Group,Matrix3,Mesh,MeshStandardMaterial,Raycaster,Vector3} from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'meshoptimizer';
import {AnatomyBatch} from '../src/anatomy-engine/batching/anatomy-batch.ts';
import {anatomyPalette,appearanceForStructure,selectionColor} from '../src/data/anatomy/appearance.ts';
import {resolveMesh} from '../src/data/anatomy/resolve.ts';
import {acquireSurfaceTexture} from '../src/anatomy-engine/batching/surface-texture.ts';

// The same original grain serves every batch and must survive intermediate
// releases, then dispose once when the final scene owner leaves.
const firstSurface=acquireSurfaceTexture(),secondSurface=acquireSurfaceTexture();
assert.equal(firstSurface.texture,secondSurface.texture);
assert.equal(firstSurface.texture.image.data.byteLength,64*64*64*4);
let surfaceDisposals=0;firstSurface.texture.addEventListener('dispose',()=>surfaceDisposals++);
firstSurface.release();firstSurface.release();assert.equal(surfaceDisposals,0);
secondSurface.release();assert.equal(surfaceDisposals,1);

const record=id=>({id,name:id,anatomicalId:id,sourceMeshId:id,sourceTree:'fixture',systemIds:[],record:{id,name:id,identityStatus:'publisher-mapped'}});
const make=(id,x)=>{const mesh=new Mesh(new BoxGeometry(1,1,1),new MeshStandardMaterial({side:DoubleSide}));mesh.position.x=x;mesh.updateMatrixWorld(true);return {mesh,selection:record(id),color:'#a95350'};};
const left={...make('left',-2),roughness:.44,surface:.8},right={...make('right',2),roughness:.68,surface:0},group=new Group();
group.position.set(.1,.3,-.2);group.rotation.y=.18;group.add(left.mesh,right.mesh);group.updateWorldMatrix(true,true);
const batch=new AnatomyBatch([left,right],selectionColor);
assert.equal(batch.visible,false,'Pending state must not show every structure');
batch.updateState(()=>true,'left');
const pixels=batch.stateTexture.image.data;
assert.equal(pixels[3],2);assert.equal(pixels[7],1);
const color=new Color(left.color);assert.ok(Math.abs(pixels[0]-color.r)<1e-7);
assert.equal(batch.stateTexture.image.height,2);
const surfaceOffset=batch.stateTexture.image.width*4;
assert.ok(Math.abs(pixels[surfaceOffset]-.44)<1e-7&&Math.abs(pixels[surfaceOffset+4]-.68)<1e-7,'Different component surfaces must survive one merged material');
assert.ok(Math.abs(pixels[surfaceOffset+1]-.8)<1e-7&&pixels[surfaceOffset+5]===0,'Space overlays can opt out of surface detail in the same batch');
const positions=batch.geometry.attributes.position.array,indices=batch.geometry.index.array;
batch.updateState(s=>s.id==='right','left');
assert.equal(pixels[3],0);assert.equal(pixels[7],1);
assert.equal(batch.geometry.attributes.position.array,positions,'Visibility must not rebuild geometry');
assert.equal(batch.geometry.index.array,indices);
batch.updateState(s=>s.id==='right');assert.equal(pixels[7],1);assert.ok(Math.abs(pixels[4]-color.r)<1e-7,'Deselect restores the retained base colour');
assert.ok(Math.abs(pixels[surfaceOffset]-.44)<1e-7,'Selection and visibility must not overwrite surface roughness');
const bounds=new Box3();batch.visibleBounds(bounds);
const expectedBounds=new Box3().setFromObject(right.mesh);assert.ok(bounds.min.distanceTo(expectedBounds.min)<1e-6);assert.ok(bounds.max.distanceTo(expectedBounds.max)<1e-6);
assert.ok(batch.parts.every(part=>part.picker.geometry.attributes.position===batch.geometry.attributes.position));
assert.ok(batch.parts.every(part=>part.picker.geometry.index===batch.geometry.index));
const center=expectedBounds.getCenter(new Vector3());
const ray=new Raycaster(center.clone().add(new Vector3(0,0,4)),new Vector3(0,0,-1));
const originalHits=ray.intersectObject(right.mesh),batchHits=ray.intersectObject(batch);
assert.ok(batchHits.length&&originalHits.length);assert.equal(batch.selectionAt(batchHits[0].instanceId).id,'right');
assert.ok(batchHits[0].point.distanceTo(originalHits[0].point)<1e-6);
const hiddenCenter=new Box3().setFromObject(left.mesh).getCenter(new Vector3());
ray.set(hiddenCenter.clone().add(new Vector3(0,0,4)),new Vector3(0,0,-1));assert.equal(ray.intersectObject(batch).length,0,'Hidden components must not intercept clicks');
batch.updateState(()=>false);assert.equal(batch.visible,false);const emptyBounds=new Box3();batch.visibleBounds(emptyBounds);assert.ok(emptyBounds.isEmpty());
const disposals={geometry:0,material:0,texture:0,pickers:0};
batch.geometry.addEventListener('dispose',()=>disposals.geometry++);batch.material.addEventListener('dispose',()=>disposals.material++);batch.stateTexture.addEventListener('dispose',()=>disposals.texture++);
for(const part of batch.parts)part.picker.geometry.addEventListener('dispose',()=>disposals.pickers++);
batch.dispose();batch.dispose();assert.deepEqual(disposals,{geometry:1,material:1,texture:1,pickers:2});assert.equal(batch.parts.length,0);
for(const entry of [left,right]){entry.mesh.geometry.dispose();entry.mesh.material.dispose();}
// Unsupported future assets must fail visibly rather than lose their appearance.
// A reflected source transform must preserve front-face winding after baking.
const reflected=make('reflected',0);reflected.mesh.scale.x=-1;reflected.mesh.updateMatrixWorld(true);
const reflectedBatch=new AnatomyBatch([reflected],selectionColor);
assert.equal(reflectedBatch.geometry.index.getX(1),reflected.mesh.geometry.index.getX(2));
assert.equal(reflectedBatch.geometry.index.getX(2),reflected.mesh.geometry.index.getX(1));
reflectedBatch.updateState(()=>true);assert.ok(new Raycaster(new Vector3(0,0,2),new Vector3(0,0,-1)).intersectObject(reflectedBatch).length);
reflectedBatch.dispose();reflected.mesh.geometry.dispose();reflected.mesh.material.dispose();
const unsupported=make('unsupported',0);unsupported.mesh.material.transparent=true;
assert.throws(()=>new AnatomyBatch([unsupported],selectionColor),/unsupported/);unsupported.mesh.geometry.dispose();unsupported.mesh.material.dispose();

const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),seen=new Set(),results=[];
const assetFiles=fs.readdirSync('public/data/anatomy').filter(f=>f.endsWith('.json'));
let maxPositionError=0,maxNormalError=0,sourceBytes=0,batchBytes=0,triangles=0;
for(const file of assetFiles){
 const manifest=JSON.parse(fs.readFileSync(`public/data/anatomy/${file}`));if(!manifest.bindings)continue;
 // Prepared derivatives run in their own scene session and share source IDs.
 const derivative=manifest.assetId==='heart-dissection',sessionSeen=derivative?new Set():seen;
 const bytes=fs.readFileSync(`public${manifest.modelUrl}`),start=performance.now();
 const root=(await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene;
 root.updateWorldMatrix(true,true);const entries=[],sourceGeometries=new Set(),sourceMaterials=new Set();
 root.traverse(mesh=>{if(!(mesh instanceof Mesh))return;sourceGeometries.add(mesh.geometry);for(const m of [mesh.material].flat())sourceMaterials.add(m);
  const {binding}=resolveMesh(manifest,mesh.name,mesh.userData);
  assert.ok(binding,`${file}: source mapping missing`);if(binding.aliasOf||sessionSeen.has(binding.meshId))return;sessionSeen.add(binding.meshId);
  const anatomical=manifest.records.find(r=>r.id===binding.recordId);
  const selection={...record(binding.meshId),record:anatomical,anatomicalId:anatomical.id,systemIds:binding.systemIds};
  const appearance=anatomyPalette[appearanceForStructure(derivative?'heart':manifest.assetId,anatomical.id,anatomical.identityStatus)];
  assert.ok(appearance,`${file}: appearance missing for ${anatomical.id}`);
  entries.push({mesh,selection,...appearance});
 });
 const batchStart=performance.now(),merged=new AnatomyBatch(entries,selectionColor),preparationMs=performance.now()-batchStart;
 merged.updateState(()=>true);assert.ok(merged.visible);assert.equal(merged.parts.length,entries.length);
 for(let slot=0;slot<entries.length;slot++)assert.ok(Math.abs(merged.stateTexture.image.data[(merged.stateTexture.image.width+slot)*4]-entries[slot].roughness)<1e-7,`${file}: component surface profile`);
 if(derivative)assert.equal(entries.length,85,'All prepared components must retain their appearance');
 let vertexOffset=0,indexOffset=0;const point=new Vector3(),normal=new Vector3();
 const normalMatrix=new Matrix3();
 for(const entry of entries){
  const source=entry.mesh.geometry;normalMatrix.getNormalMatrix(entry.mesh.matrixWorld);
  for(let i=0;i<source.attributes.position.count;i++){
   point.fromBufferAttribute(source.attributes.position,i).applyMatrix4(entry.mesh.matrixWorld);
   normal.fromBufferAttribute(source.attributes.normal,i).applyNormalMatrix(normalMatrix);
   for(let axis=0;axis<3;axis++){
    maxPositionError=Math.max(maxPositionError,Math.abs(point.getComponent(axis)-merged.geometry.attributes.position.array[(vertexOffset+i)*3+axis]));
    maxNormalError=Math.max(maxNormalError,Math.abs(normal.getComponent(axis)-merged.geometry.attributes.normal.array[(vertexOffset+i)*3+axis]));
   }
  }
  const count=source.index?.count??source.attributes.position.count;
  for(let i=0;i<count;i++)assert.equal(merged.geometry.index.array[indexOffset+i],vertexOffset+(source.index?source.index.getX(i):i));
  vertexOffset+=source.attributes.position.count;indexOffset+=count;
 }
 assert.equal(merged.geometry.index.count,indexOffset);triangles+=indexOffset/3;
 // Compare actual source and merged nearest-hit identity from multiple views.
 for(const direction of [new Vector3(0,0,1),new Vector3(0,0,-1),new Vector3(1,0,0)]){
  const bounds=merged.geometry.boundingBox,center=bounds.getCenter(new Vector3()),distance=bounds.getSize(new Vector3()).length()+1;
  const ray=new Raycaster(center.clone().addScaledVector(direction,distance),direction.clone().negate());
  const original=ray.intersectObjects(entries.map(e=>e.mesh),false),hits=ray.intersectObject(merged);
  assert.equal(Boolean(hits.length),Boolean(original.length),`${file}: hit coverage`);
  if(hits.length){assert.ok(hits[0].point.distanceTo(original[0].point)<1e-5,`${file}: registered ray hit`);
   assert.equal(merged.selectionAt(hits[0].instanceId).id,entries.find(e=>e.mesh===original[0].object).selection.id);}
 }
 let inputBytes=0;for(const g of sourceGeometries){for(const a of Object.values(g.attributes))inputBytes+=a.array.byteLength;inputBytes+=g.index?.array.byteLength??0;}
 let outputBytes=merged.geometry.index.array.byteLength+merged.stateTexture.image.data.byteLength;for(const a of Object.values(merged.geometry.attributes))outputBytes+=a.array.byteLength;
 sourceBytes+=inputBytes;batchBytes+=outputBytes;
 results.push({asset:manifest.assetId,canonicalMeshes:entries.length,batches:1,triangles:indexOffset/3,preparationMs:Math.round(preparationMs*100)/100,verificationElapsedMs:Math.round((performance.now()-start)*100)/100,sourceBufferBytes:inputBytes,batchBufferBytes:outputBytes});
 // Source geometry/materials can be released immediately; shared pick buffers
 // continue to work because they reference the merged allocation instead.
 for(const g of sourceGeometries)g.dispose();for(const m of sourceMaterials)m.dispose();
 merged.dispose();
}
assert.equal(seen.size,1016);assert.ok(maxPositionError<1e-6);assert.ok(maxNormalError<1e-6);
const summary={canonicalMeshes:seen.size,batches:results.length,triangles,maxPositionError,maxNormalError,sourceBufferBytes:sourceBytes,batchBufferBytes:batchBytes,results};
fs.mkdirSync('output/playwright',{recursive:true});fs.writeFileSync('output/playwright/batching-geometry.json',JSON.stringify(summary,null,2)+'\n');
const derivativeComponents=results.find(r=>r.asset==='heart-dissection')?.canonicalMeshes??0;
console.log(`PASS: ${seen.size} canonical body structures${derivativeComponents?` plus the separate ${derivativeComponents}-component dissection session`:''}; ${results.length} verified batches; ${triangles} unchanged triangles across both sessions; max position error ${maxPositionError} m; ray identities, hidden picking, selection/surface state, shared buffers and idempotent disposal passed.`);
console.log(`CPU geometry/state buffers: ${sourceBytes} source bytes → ${batchBytes} batch bytes. This is not GPU/process memory or measured WebGL submission time.`);

import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {registerHooks} from 'node:module';
import {Box3,Vector3,Mesh,Raycaster} from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'meshoptimizer';
registerHooks({resolve(specifier,context,next){
 let url;if(specifier.startsWith('@/'))url=new URL('../src/'+specifier.slice(2),import.meta.url);else if(specifier.startsWith('.')&&context.parentURL?.includes('/src/'))url=new URL(specifier,context.parentURL);
 if(url&&!/\.[a-z]+$/i.test(url.pathname))url=new URL(url.href+'.ts');return next(url?.href??specifier,context);
}});
const {heartDissection}=await import('../src/data/dissection.ts');
const {validateManifest}=await import('../src/data/anatomy/validate.ts');
const {resolveMesh}=await import('../src/data/anatomy/resolve.ts');
const {references,editorialRecords}=await import('../src/data/anatomy/content.ts');
const {useAssetReview:store}=await import('../src/stores/asset-review.ts');
const read=path=>JSON.parse(fs.readFileSync(path,'utf8'));
const provenance=read('public/models/bodyparts3d/HEART-DISSECTION-PROVENANCE.json');
const manifest=validateManifest(read('public/data/anatomy/heart-dissection.json'),new Set(references.map(r=>r.id)),editorialRecords);
const bytes=fs.readFileSync('public/models/bodyparts3d/heart-dissection.glb'),source=fs.readFileSync('public/models/bodyparts3d/heart.glb');
const hash=b=>createHash('sha256').update(b).digest('hex');assert.equal(hash(bytes),provenance.sha256);assert.equal(hash(source),provenance.source.sha256);
const load=async b=>(await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;
const original=await load(source),prepared=await load(bytes);original.updateWorldMatrix(true,true);prepared.updateWorldMatrix(true,true);
const originalById=new Map(),preparedById=new Map();
original.traverse(o=>{if(o instanceof Mesh)originalById.set(o.userData.meshIdentity,o)});
const selections=[];
prepared.traverse(o=>{
 if(!(o instanceof Mesh))return;
 const {binding,record}=resolveMesh(manifest,o.name,o.userData);preparedById.set(binding.meshId,o);
 const p=o.geometry.attributes.position,n=o.geometry.attributes.normal;assert.equal(p.count,n.count);assert.equal((o.geometry.index?.count??p.count)%3,0);
 for(let i=0;i<p.count;i++){assert.ok([p.getX(i),p.getY(i),p.getZ(i)].every(Number.isFinite));const length=Math.hypot(n.getX(i),n.getY(i),n.getZ(i));assert.ok(Math.abs(length-1)<1e-4);}
 selections.push({id:binding.meshId,name:record.name,record,anatomicalId:record.id,sourceMeshId:binding.sourceMeshId,sourceTree:binding.sourceTree,systemIds:binding.systemIds,layerId:'organs'});
});
assert.equal(preparedById.size,85);assert.equal(manifest.bindings.length,85);
const grouped=heartDissection.groups.flatMap(g=>g.meshIds);assert.equal(new Set(grouped).size,85);assert.deepEqual(new Set(grouped),new Set(preparedById.keys()));
for(const id of heartDissection.hotspotIds)assert.ok(selections.some(s=>s.anatomicalId===id));
function area(mesh){
 const g=mesh.geometry,p=g.attributes.position,point=i=>new Vector3().fromBufferAttribute(p,g.index?g.index.getX(i):i).applyMatrix4(mesh.matrixWorld);let sum=0;
 for(let i=0;i<(g.index?.count??p.count);i+=3)sum+=point(i+1).sub(point(i)).cross(point(i+2).sub(point(i))).length()/2;return sum;
}
for(const cut of provenance.cuts){
 const original=originalById.get(cut.sourceMeshId),window=preparedById.get(cut.sourceMeshId+':window'),rest=preparedById.get(cut.sourceMeshId+':remainder');assert.ok(original&&window&&rest);
 const bounds=new Box3().setFromObject(original),z=(bounds.min.z+bounds.max.z)/2;assert.ok(Math.abs(z+cut.plane.constant)<1e-8);
 assert.ok(new Box3().setFromObject(window).min.z>=z-1e-7);assert.ok(new Box3().setFromObject(rest).max.z<=z+1e-7);
 const full=area(original),split=area(window)+area(rest);assert.ok(Math.abs(full-split)/full<1e-5,'Complementary wall pieces preserve source surface area');
 const restoredBounds=new Box3().setFromObject(window).union(new Box3().setFromObject(rest));assert.ok(restoredBounds.min.distanceTo(bounds.min)<1e-7&&restoredBounds.max.distanceTo(bounds.max)<1e-7);
}
for(const [id,mesh]of originalById){if(provenance.cuts.some(c=>c.sourceMeshId===id))continue;assert.ok(Math.abs(area(mesh)-area(preparedById.get(id)))/area(mesh)<1e-5,'Uncut source area preserved');}
// Ray through actual prepared surfaces: removing a window must expose a different
// source component, including an internal valve/papillary part from this view.
const {AnatomyBatch}=await import('../src/anatomy-engine/batching/anatomy-batch.ts');
const batch=new AnatomyBatch(selections.map(selection=>({mesh:preparedById.get(selection.id),selection,color:'#b65e68'})),'#c4e4d9');
const windows=heartDissection.groups.filter(g=>g.id==='left-window'||g.id==='right-window').flatMap(g=>g.meshIds);
const internals=heartDissection.groups.find(g=>g.id==='internal-parts').meshIds;
const bounds=new Box3().setFromObject(prepared),ray=new Raycaster();let windowHits=0,underlyingHits=0,internalHits=0;
for(let row=0;row<32;row++)for(let col=0;col<32;col++){
 const origin=new Vector3(bounds.min.x+(bounds.max.x-bounds.min.x)*(col+.5)/32,bounds.min.y+(bounds.max.y-bounds.min.y)*(row+.5)/32,bounds.max.z+.1);
 ray.set(origin,new Vector3(0,0,-1));batch.updateState(s=>!heartDissection.defaultHidden.includes(s.id));
 const before=ray.intersectObject(batch)[0];if(!before||!windows.includes(batch.selectionAt(before.instanceId).id))continue;windowHits++;
 batch.updateState(s=>!heartDissection.defaultHidden.includes(s.id)&&!windows.includes(s.id));
 const after=ray.intersectObject(batch)[0];if(after){underlyingHits++;if(internals.includes(batch.selectionAt(after.instanceId).id))internalHits++;}
}
assert.ok(windowHits>0&&underlyingHits>0&&internalHits>0,'Prepared windows expose actual underlying internal source geometry');batch.dispose();
console.log('Actual window reveal rays:',{windowHits,underlyingHits,internalHits});
const pose={position:[1,2,3],target:[0,0,0],near:.001,far:30,minDistance:.001,maxDistance:30};
store.getState().setAsset('systems');store.setState({hidden:['body-hidden'],hiddenLayers:['skin'],enabledSystems:['system:cardiovascular'],activeSystem:'system:cardiovascular',captureCamera:()=>pose});
const body=store.getState();body.enterOrgan('heart');store.getState().loaded(selections,'Heart loaded');store.getState().select(selections[0]);
const parent=store.getState();parent.enterDissection();let s=store.getState();const checkpoint=s.dissectionContext;
assert.equal(s.assetId,'heart-dissection');assert.equal(s.organId,null);assert.deepEqual(s.hidden,heartDissection.defaultHidden);s.enterDissection();assert.equal(store.getState().dissectionContext,checkpoint);
s.openAtrialWindows();const left=heartDissection.groups.find(g=>g.id==='left-window');assert.ok(left.meshIds.every(id=>store.getState().hidden.includes(id)));
s.loaded(selections,'Prepared atrial windows loaded');s=store.getState();const wall=selections.find(p=>left.meshIds.includes(p.id));
s.toggleDissectionGroup('left-window');s.select(wall);s.toggleDissectionGroup('left-window');assert.equal(store.getState().selection,null,'Removing a selected wall clears selection');
s.undoDissection();assert.ok(left.meshIds.every(id=>!store.getState().hidden.includes(id)));
const vessels=heartDissection.groups.find(g=>g.id==='vessels');s.toggle(vessels.meshIds[0]);s.toggleDissectionGroup('vessels');assert.ok(vessels.meshIds.every(id=>!store.getState().hidden.includes(id)),'Mixed visibility checkbox restores whole group');
s.navigateTo(heartDissection.hotspotIds[0]);assert.equal(store.getState().selection.anatomicalId,heartDissection.hotspotIds[0]);
s.reset();assert.equal(store.getState().dissectionContext,checkpoint);assert.deepEqual(store.getState().hidden,heartDissection.defaultHidden);assert.equal(store.getState().selection,null);assert.equal(store.getState().dissectionHistory.length,0);
s.exitDissection();s=store.getState();for(const key of ['assetId','organId','bodyContext','selection','hidden','hiddenLayers','enabledSystems','activeSystem'])assert.deepEqual(s[key],parent[key],`Restore parent ${key}`);assert.deepEqual(s.restorePose,pose);
s.returnToBody();s=store.getState();for(const key of ['assetId','hidden','hiddenLayers','enabledSystems','activeSystem'])assert.deepEqual(s[key],body[key],`Restore original body ${key}`);
s.enterDissection();s=store.getState();s.loaded([],'Model unavailable','Simulated failure');s.toggleDissectionGroup('internal-parts');s.navigateTo(heartDissection.hotspotIds[0]);assert.equal(store.getState().dissectionId,'heart-atria');assert.equal(store.getState().pendingAnatomicalId,heartDissection.hotspotIds[0]);
const retry=s.retryRevision;s.retryFailed();assert.equal(store.getState().retryRevision,retry+1);s.loaded(selections,'Prepared atrial windows loaded');assert.equal(store.getState().selection.anatomicalId,heartDissection.hotspotIds[0]);assert.ok(!store.getState().hidden.includes(store.getState().selection.id),'Pending selection reveals its previously hidden component');
s.navigateTo('system:digestive');assert.equal(store.getState().dissectionId,null);assert.equal(store.getState().dissectionContext,null);assert.equal(store.getState().activeSystem,'system:digestive');
console.log('PASS: actual prepared GLB/manifest/identities, finite normals and positions, complete unique grouping, source fingerprints, complementary window areas/bounds, preserved uncut surfaces, pre-load removal, mixed groups, selection coherence, undo/reset, nested organ/body/camera return, text/retry and related-system exit.');

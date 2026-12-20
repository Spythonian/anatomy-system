import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
// Resolve the same TypeScript aliases used by the app, without another test dependency.
registerHooks({resolve(specifier,context,next){
 let url;
 if(specifier.startsWith('@/'))url=new URL('../src/'+specifier.slice(2),import.meta.url);
 else if(specifier.startsWith('.')&&context.parentURL?.includes('/src/'))url=new URL(specifier,context.parentURL);
 if(url&&!/\.[a-z]+$/i.test(url.pathname))url=new URL(url.href+'.ts');
 return next(url?.href??specifier,context);
}});
const {useAssetReview:store}=await import('../src/stores/asset-review.ts');
const {organPreviews,organForSelection}=await import('../src/data/anatomy/organs.ts');
const {editorialById}=await import('../src/data/anatomy/content.ts');
const read=path=>JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'));
const heart=read('../public/data/anatomy/heart.json');
const records=heart.bindings.filter(x=>!x.aliasOf).map(binding=>({
 id:binding.meshId,anatomicalId:binding.recordId,name:heart.records.find(x=>x.id===binding.recordId).name,
 record:heart.records.find(x=>x.id===binding.recordId),sourceTree:binding.sourceTree,sourceMeshId:binding.sourceMeshId,systemIds:binding.systemIds,layerId:'organs',
}));
for(const organ of organPreviews){
 assert.ok(existsSync(fileURLToPath(new URL('../public'+heart.modelUrl,import.meta.url))));
 assert.equal(heart.assetId,organ.assetId);
 for(const id of organ.hotspotIds){assert.ok(records.some(x=>x.anatomicalId===id));assert.ok(editorialById.get(id)?.referenceIds.includes('heart-anatomy'));}
}
const pose={position:[1,2,3],target:[.1,.2,.3],near:.001,far:50,minDistance:.01,maxDistance:20};
store.getState().setAsset('systems');
store.setState({enabledSystems:['system:cardiovascular','system:integumentary'],activeSystem:'system:cardiovascular',hidden:['body-hidden'],hiddenLayers:['skin'],selection:records[0],structures:records,captureCamera:()=>pose});
assert.equal(organForSelection(records[0])?.id,'heart');
const before=store.getState();
before.enterOrgan('heart');
let state=store.getState();assert.equal(state.organId,'heart');assert.deepEqual(state.hidden,[]);assert.equal(state.structures.length,0);
assert.deepEqual(state.bodyContext.pose,pose);
const checkpoint=state.bodyContext;state.enterOrgan('heart');assert.equal(store.getState().bodyContext,checkpoint,'Repeated entry never overwrites body checkpoint');
state.navigateTo(organPreviews[0].hotspotIds[0]);
assert.equal(store.getState().organId,'heart','Text navigation while loading stays in organ');
assert.equal(store.getState().pendingAnatomicalId,organPreviews[0].hotspotIds[0]);
assert.equal(store.getState().bodyContext,checkpoint);
state.loaded(records,'Heart loaded');state=store.getState();
assert.equal(state.pendingAnatomicalId,null,'Loaded target resolves pending text selection');
const target=records.find(x=>x.anatomicalId===organPreviews[0].hotspotIds[0]);
state.toggle(target.id);state.navigateTo(target.anatomicalId);state=store.getState();
assert.equal(state.selection.id,target.id);assert.ok(!state.hidden.includes(target.id));assert.equal(state.view,'Focus');
state.toggleLabels();assert.equal(store.getState().labelsVisible,false);
state.reset();assert.equal(store.getState().bodyContext,checkpoint,'Organ reset preserves checkpoint');
state.loaded([],'Model unavailable','Simulated failure');const retry=store.getState().retryRevision;store.getState().retryFailed();assert.equal(store.getState().retryRevision,retry+1);
store.getState().returnToBody();state=store.getState();
for(const key of ['assetId','enabledSystems','activeSystem','hidden','hiddenLayers','selection'])assert.deepEqual(state[key],before[key],`Restores ${key}`);
assert.deepEqual(state.restorePose,pose);assert.equal(state.organId,null);
state.loaded(records,'Body loaded');assert.deepEqual(store.getState().restorePose,pose);
store.getState().camera('Back');assert.equal(store.getState().restorePose,null,'New camera command releases restored pose');
store.getState().enterOrgan('heart');store.getState().loaded(records,'Heart loaded');
store.getState().navigateTo('system:digestive');state=store.getState();assert.equal(state.organId,null);assert.equal(state.bodyContext,null);assert.equal(state.restorePose,null);assert.equal(state.activeSystem,'system:digestive');
console.log(`PASS: licensed heart asset exists, ${heart.records.length} concepts / ${heart.bindings.length} bindings, four referenced locator targets, entry, repeated entry, part reveal/focus, labels, organ reset, retry, body context/camera restoration and related-system exit.`);

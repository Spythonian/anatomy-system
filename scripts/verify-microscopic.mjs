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
const {useAssetReview:origin}=await import('../src/stores/asset-review.ts');
const {useMicroscopic:micro}=await import('../src/stores/microscopic.ts');
const {microRecords,microById,microReferences}=await import('../src/data/anatomy/microscopic.ts');
assert.equal(new Set(microRecords.map(r=>r.id)).size,microRecords.length);
for(const record of microRecords){
 assert.ok(record.scale&&record.simplification&&record.description);
 assert.ok(record.referenceIds.length);
 for(const id of record.referenceIds)assert.match(microReferences[id].url,/^https:\/\/openstax.org\//);
 for(const link of record.relationships)assert.ok(link.id==='organ:heart'||microById.has(link.id));
}
assert.equal(microById.get('micro:sarcolemma').type,'structure','Membrane is not mislabeled as an organelle');
origin.getState().setAsset('systems');micro.getState().enter();
assert.equal(micro.getState().active,false,'Entry requires the supported heart context');
const pose={position:[1,2,3],target:[.1,.2,.3],near:.001,far:50,minDistance:.01,maxDistance:20};
origin.setState({captureCamera:()=>pose});
origin.getState().enterOrgan('heart');
origin.setState({hidden:['retained-mesh'],labelsVisible:false});
const before=origin.getState();
micro.getState().enter();
assert.equal(micro.getState().active,true);assert.deepEqual(micro.getState().originPose,pose);
origin.setState({captureCamera:()=>null});micro.getState().enter();
assert.deepEqual(micro.getState().originPose,pose,'Repeated entry preserves the camera checkpoint');
for(const id of ['micro:cardiac-tissue','micro:cardiomyocyte','micro:mitochondrion','micro:nucleus','micro:sarcolemma']){
 micro.getState().navigate(id);assert.equal(micro.getState().selected,id);
}
micro.getState().navigate('unsupported');assert.equal(micro.getState().selected,'micro:sarcolemma');
micro.getState().back();assert.equal(micro.getState().selected,'micro:cardiomyocyte');
micro.getState().back();assert.equal(micro.getState().selected,'micro:cardiac-tissue');
micro.getState().navigate('micro:mitochondrion');micro.getState().toggleLabels();micro.getState().reset();
assert.equal(micro.getState().selected,'micro:cardiac-tissue');assert.equal(micro.getState().labelsVisible,true);
assert.deepEqual(micro.getState().originPose,pose,'Reset preserves origin');
micro.getState().back();assert.equal(micro.getState().active,false);assert.equal(micro.getState().originPose,null);
const after=origin.getState();
for(const key of ['organId','bodyContext','assetId','selection','hidden','hiddenLayers','enabledSystems','activeSystem','labelsVisible'])assert.deepEqual(after[key],before[key],`Preserves ${key}`);
assert.deepEqual(after.restorePose,pose,'Return restores organ camera');
origin.getState().returnToBody();assert.equal(origin.getState().organId,null,'Nested return still reaches body');
origin.getState().enterDissection();micro.getState().enter();assert.equal(micro.getState().active,false);
console.log('PASS: five referenced records, explicit valid relationships, guarded/repeated entry, full path, component back navigation, reset, heart state/camera preservation and nested body return.');

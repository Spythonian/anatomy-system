import fs from 'node:fs';
import assert from 'node:assert/strict';
import {validateManifest} from '../src/data/anatomy/validate.ts';
import {resolveMesh} from '../src/data/anatomy/resolve.ts';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'meshoptimizer';
import {references,editorialRecords,modelOverviews,withEducationalContent} from '../src/data/anatomy/content.ts';
const refs=new Set(references.map(r=>r.id));assert.equal(refs.size,references.length);
const provenance=JSON.parse(fs.readFileSync('public/models/bodyparts3d/PROVENANCE.json'));
const concepts=new Map();let count=0,unresolved=0,aliases=0,selectable=0;let sample;
for(const asset of provenance.records){
 assert.ok(fs.existsSync(asset.file),'Missing model '+asset.file);
 const manifest=validateManifest(JSON.parse(fs.readFileSync(`public/data/anatomy/${asset.id}.json`)),refs,editorialRecords);
 assert.equal(manifest.assetId,asset.id);assert.equal(manifest.modelUrl,'/'+asset.file.replace(/^public\//,''));
 const b=fs.readFileSync(asset.file);const doc=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));const nodes=doc.nodes.filter(n=>n.mesh!==undefined);
 assert.equal(nodes.length,manifest.bindings.length);
 for(const node of nodes){const {binding,record}=resolveMesh(manifest,node.name,node.extras);assert.equal(record.id,node.extras.anatomicalId);if(binding.aliasOf)aliases++;else selectable++;count++;}
 for(const record of manifest.records){if(concepts.has(record.id))assert.deepEqual(record,concepts.get(record.id));else{concepts.set(record.id,record);if(record.identityStatus==='unresolved')unresolved++;}}
 const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const loadedIds=new Set();gltf.scene.traverse(o=>{if(o.isMesh){const resolved=resolveMesh(manifest,o.name,o.userData);assert.ok(!loadedIds.has(resolved.binding.meshId));loadedIds.add(resolved.binding.meshId);o.geometry.dispose();for(const m of[o.material].flat())m.dispose();}});assert.equal(loadedIds.size,nodes.length);
 sample=manifest;
}
assert.equal(unresolved,8);assert.equal(aliases,2);assert.equal(count,1018);
for(const record of editorialRecords){if(record.type!=='system')assert.ok(concepts.has(record.id),'Editorial record has no mesh: '+record.id);assert.equal(record.review.status,'pending');}
assert.equal(withEducationalContent(concepts.get('bp3d:FMA7198')).systemIds.length,2);
function rejects(edit,pattern){const copy=structuredClone(sample);edit(copy);assert.throws(()=>validateManifest(copy,refs,editorialRecords),pattern);}
rejects(m=>m.records.push(m.records[0]),/Duplicate anatomical ID/);
rejects(m=>m.records[0].parentIds=['missing'],/Dangling/);
rejects(m=>m.records[0].referenceIds=['missing'],/reference/);
rejects(m=>m.bindings.push(m.bindings[0]),/Duplicate mesh/);
rejects(m=>m.bindings[0].recordId='missing',/mapping/);
rejects(m=>m.bindings[0].aliasOf='missing',/alias/);
rejects(m=>m.records[0].review={status:'approved'},/nonempty/);
rejects(m=>m.records[0].systemIds=[m.records[0].id],/Self relationship/);
rejects(m=>m.records[0].functions='not a list',/string list/);
const first=sample.bindings[0];assert.throws(()=>resolveMesh(sample,first.nodeName,{sourceMeshId:'wrong'}),/does not match/);
console.log(`PASS: ${concepts.size} source records, ${count} bindings, ${selectable} selectable meshes, ${aliases} duplicate aliases, ${unresolved} unresolved identities; content targets/references and invalid-data rejection.`);

const index=JSON.parse(fs.readFileSync('src/data/anatomy/search-index.json'));
assert.equal(index.length,concepts.size);assert.equal(new Set(index.map(e=>e.id)).size,index.length);
for(const entry of index){assert.equal(entry.name,concepts.get(entry.id).name);assert.ok(entry.assetIds.length&&entry.meshIds.length);for(const id of entry.assetIds){const manifest=JSON.parse(fs.readFileSync(`public/data/anatomy/${id}.json`));assert.ok(manifest.bindings.some(b=>b.recordId===entry.id&&!b.aliasOf));}}
for(const [assetId,record] of Object.entries(modelOverviews)){assert.ok(provenance.records.some(a=>a.id===assetId));assert.ok(record.id.startsWith('model:'));assert.equal(record.review.status,'pending');assert.ok(record.description&&record.simplifications.length);for(const id of record.referenceIds)assert.ok(refs.has(id));}
console.log(`PASS: ${index.length} discovery targets and ${Object.keys(modelOverviews).length} separate referenced model overviews.`);

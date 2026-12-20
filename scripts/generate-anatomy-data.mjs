// Read retained GLB metadata only. Asset group membership is not anatomical parentage.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const provenance=JSON.parse(fs.readFileSync('public/models/bodyparts3d/PROVENANCE.json'));
const systems=JSON.parse(fs.readFileSync('src/data/anatomy/system-definitions.json'));
const tableRoot='docs/modules/01-anatomical-assets/evidence/subsets-v2';
const tables=new Map(['isa','partof'].map(tree=>[tree,fs.readFileSync(`${tableRoot}/${tree}_element_parts.txt`,'utf8').trim().split(/\r?\n/).slice(1).map(line=>line.split('\t'))]));
const sourceMembership=new Map();
for(const system of systems)for(const group of system.groups){
 const rows=tables.get(group.tree).filter(row=>row[0]===group.conceptId);assert.ok(rows.length,`Missing source group: ${group.conceptId}`);assert.ok(rows.every(row=>row[1]===group.name));
 for(const row of rows){const key=`${group.tree}:${row[2]}`;const ids=sourceMembership.get(key)||new Set();ids.add(system.id);sourceMembership.set(key,ids);}
}
const docs=provenance.records.map(asset=>{const bytes=fs.readFileSync(asset.file);assert.equal(bytes.readUInt32LE(0),0x46546c67);return {asset,doc:JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)))}});
const conceptSystems=new Map();
function memberships(d){const ids=new Set(sourceMembership.get(d.meshIdentity)||[]);for(const system of systems)if(system.conceptIds?.includes(d.anatomicalId))ids.add(system.id);return [...ids].sort();}
for(const {doc}of docs)for(const node of doc.nodes.filter(n=>n.mesh!==undefined)){const d=node.extras;const ids=conceptSystems.get(d.anatomicalId)||new Set();memberships(d).forEach(id=>ids.add(id));conceptSystems.set(d.anatomicalId,ids);}
const searchRecords=new Map();
const coverage=systems.map(({id})=>({id,assetIds:[],meshIds:[]}));
const aliases={'isa:FJ3201':'isa:FJ2772','partof:FJ2386':'partof:FJ1916'};
fs.mkdirSync('public/data/anatomy',{recursive:true});let total=0;
for(const {asset,doc} of docs){
 const records=new Map();const bindings=[];
 for(const node of doc.nodes.filter(node=>node.mesh!==undefined)){
  const d=node.extras;assert.ok(d?.sourceMeshId&&d.anatomicalId&&d.anatomicalName);
  const meshId=String(d.meshIdentity||d.sourceMeshId);
  const id=String(d.anatomicalId);
  assert.match(id,/^bp3d:(FMA\d+|unresolved:(isa|partof):FJ\d+)$/);
  if(!records.has(id))records.set(id,{id,name:String(d.anatomicalName),type:'structure',functions:[],parentIds:[],relatedStructureIds:[],systemIds:[...conceptSystems.get(id)].sort(),referenceIds:['bp3d',...(conceptSystems.get(id).size?['body-systems','bp3d-memberships']:[])],simplifications:[],identityStatus:id.includes(':unresolved:')?'unresolved':'publisher-mapped',review:{status:'pending'}});
  else assert.equal(records.get(id).name,d.anatomicalName);
  bindings.push({meshId,nodeName:node.name,recordId:id,sourceMeshId:String(d.sourceMeshId),sourceTree:String(d.sourceTree||'BodyParts3D'),sourceAnatomicalId:id,systemIds:memberships(d),...(aliases[meshId]?{aliasOf:aliases[meshId]}:{})});
 }
 for(const binding of bindings)if(!binding.aliasOf)for(const systemId of binding.systemIds){const c=coverage.find(c=>c.id===systemId);if(!c.assetIds.includes(asset.id))c.assetIds.push(asset.id);if(!c.meshIds.includes(binding.meshId))c.meshIds.push(binding.meshId);}
 for(const binding of bindings){if(binding.aliasOf)continue;let entry=searchRecords.get(binding.recordId);if(!entry){entry={id:binding.recordId,name:records.get(binding.recordId).name,assetIds:[],meshIds:[]};searchRecords.set(binding.recordId,entry);}if(!entry.assetIds.includes(asset.id))entry.assetIds.push(asset.id);if(!entry.meshIds.includes(binding.meshId))entry.meshIds.push(binding.meshId);}
 const manifest={version:1,assetId:asset.id,modelUrl:`/models/bodyparts3d/${asset.id}.glb`,records:[...records.values()],bindings};
 const text=JSON.stringify(manifest,null,2)+'\n';const path=`public/data/anatomy/${asset.id}.json`;
 if(process.argv.includes('--check'))assert.equal(fs.readFileSync(path,'utf8'),text,`Stale manifest: ${path}`);else fs.writeFileSync(path,text);
 total+=bindings.length;
}
const coveragePath='src/data/anatomy/system-coverage.json';const coverageText=JSON.stringify(coverage,null,2)+'\n';if(process.argv.includes('--check'))assert.equal(fs.readFileSync(coveragePath,'utf8'),coverageText,'Stale system coverage');else fs.writeFileSync(coveragePath,coverageText);
console.log(`PASS: ${provenance.records.length} manifests, ${total} mesh bindings; ${process.argv.includes('--check')?'reproducible against GLB metadata':'generated'}.`);

const searchPath='src/data/anatomy/search-index.json';const searchText=JSON.stringify([...searchRecords.values()],null,2)+'\n';if(process.argv.includes('--check'))assert.equal(fs.readFileSync(searchPath,'utf8'),searchText,'Stale search index');else fs.writeFileSync(searchPath,searchText);

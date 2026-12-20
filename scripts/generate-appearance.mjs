// Classify concepts within the retained ISA namespace only. A PART-OF mesh
// resolves through its stable FMA concept, never through a reused FJ file ID.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const path='docs/modules/01-anatomical-assets/evidence/subsets-v2/isa_element_parts.txt';
const concepts=new Map();
for(const line of fs.readFileSync(path,'utf8').trim().split(/\r?\n/).slice(1)){
 const [id,,element]=line.split('\t');
 if(!concepts.has(id))concepts.set(id,new Set());concepts.get(id).add(element);
}
const artery=concepts.get('FMA50720'),vein=concepts.get('FMA50723');
assert.ok(artery?.size&&vein?.size,'Publisher artery/vein groups must exist');
const used=new Set();
for(const file of fs.readdirSync('public/data/anatomy').filter(f=>f.endsWith('.json'))){
 const manifest=JSON.parse(fs.readFileSync(`public/data/anatomy/${file}`));
 for(const record of manifest.records??[])used.add(record.id);
}
const overrides={};
for(const id of [...used].sort()){
 const elements=concepts.get(id.replace(/^bp3d:/,''));if(!elements?.size)continue;
 const isArtery=[...elements].every(e=>artery.has(e)),isVein=[...elements].every(e=>vein.has(e));
 assert.ok(!(isArtery&&isVein),`Ambiguous vascular concept ${id}`);
 if(isArtery||isVein)overrides[id]=isArtery?'artery':'vein';
}
assert.ok(Object.values(overrides).includes('artery')&&Object.values(overrides).includes('vein'));
assert.ok(!overrides['bp3d:FMA7197'],'The liver itself must not inherit vessel colour');
const output='src/data/anatomy/appearance-overrides.json',text=JSON.stringify(overrides,null,2)+'\n';
if(process.argv.includes('--check'))assert.equal(fs.readFileSync(output,'utf8'),text,'Stale appearance overrides');else fs.writeFileSync(output,text);
console.log(`PASS: ${Object.keys(overrides).length} source-backed artery/vein concept colours; no cross-namespace mesh inference.`);

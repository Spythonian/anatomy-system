// Publisher compound membership describes available components, not enclosing surfaces.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const root='docs/modules/01-anatomical-assets/evidence/subsets-v2';
const rows=fs.readFileSync(`${root}/partof_element_parts.txt`,'utf8').trim().split(/\r?\n/).slice(1).map(l=>l.split('\t'));
const manifests=fs.readdirSync('public/data/anatomy').filter(f=>f.endsWith('.json')&&f!=='heart-dissection.json').map(f=>JSON.parse(fs.readFileSync(`public/data/anatomy/${f}`)));
const bindings=manifests.flatMap(m=>m.bindings).filter(b=>!b.aliasOf);
const definitions=[['FMA59515','External nose skeleton · source components',6],['FMA7333','Right superior lobe · components',62],['FMA7383','Right middle lobe · components',25],['FMA7337','Right inferior lobe · components',69],['FMA7370','Left superior lobe · components',68],['FMA7371','Left inferior lobe · components',56]];
const groups=definitions.map(([conceptId,name,count])=>{
 const members=rows.filter(r=>r[0]===conceptId);assert.equal(members.length,count);
 const meshIds=members.map(r=>{
  // Reuse existing ISA nasal bones; preserve a single mesh for each bone.
  const canonical=['FJ3272','FJ3378'].includes(r[2])?'isa:'+r[2]:'partof:'+r[2];
  assert.ok(bindings.some(b=>b.meshId===canonical));return canonical;
 });
 return {id:`bp3d:${conceptId}`,name,sourceTree:'partof',sourceConceptId:conceptId,sourceMemberCount:members.length,meshIds,note:conceptId==='FMA59515'?'Six skeletal components, not a complete external nose surface.':'Bronchial and vascular components, not a lung-lobe surface.'};
});
const path='src/data/anatomy/respiratory-groups.json',text=JSON.stringify(groups,null,2)+'\n';
if(process.argv.includes('--check'))assert.equal(fs.readFileSync(path,'utf8'),text);else fs.writeFileSync(path,text);
console.log('PASS: six source-defined respiratory groups, all members resolved to existing canonical meshes.');

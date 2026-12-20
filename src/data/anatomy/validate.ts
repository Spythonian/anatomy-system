import type {AnatomicalRecord,AnatomyManifest} from './types';
const kinds=new Set(['system','organ','structure','tissue','cell','organelle']);
function object(value:unknown):asserts value is Record<string,unknown>{if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Expected an anatomy object');}
function text(value:unknown):asserts value is string{if(typeof value!=='string'||!value.trim())throw Error('Expected a nonempty anatomy string');}
function strings(value:unknown):asserts value is string[]{if(!Array.isArray(value))throw Error('Expected an anatomy string list');value.forEach(text);if(new Set(value).size!==value.length)throw Error('Duplicate anatomy list entry');}
export function validateManifest(value:unknown,referenceIds:ReadonlySet<string>,knownRecords:AnatomicalRecord[]=[]):AnatomyManifest{
 object(value);if(value.version!==1)throw Error('Unsupported anatomy manifest version');text(value.assetId);text(value.modelUrl);
 if(value.modelUrl!==`/models/bodyparts3d/${value.assetId}.glb`)throw Error('Unexpected anatomy model URL');
 if(!Array.isArray(value.records)||!Array.isArray(value.bindings)||!value.bindings.length)throw Error('Missing anatomy records or bindings');
 const records=new Map<string,AnatomicalRecord>();
 for(const r of value.records){
  object(r);text(r.id);text(r.name);if(records.has(r.id))throw Error('Duplicate anatomical ID: '+r.id);
  if(!kinds.has(String(r.type)))throw Error('Invalid anatomy type');
  for(const key of ['functions','parentIds','relatedStructureIds','systemIds','referenceIds','simplifications'])strings(r[key]);
  for(const key of ['description','location','scientificName'])if(r[key]!==undefined)text(r[key]);
  if(!['publisher-mapped','unresolved','editorial'].includes(String(r.identityStatus)))throw Error('Invalid identity status');
  object(r.review);if(!['pending','approved'].includes(String(r.review.status)))throw Error('Invalid review status');
  if(r.review.status==='approved'){text(r.review.reviewer);text(r.review.reviewedOn);}
  const record=r as unknown as AnatomicalRecord;
  if(!record.referenceIds.length||record.referenceIds.some(id=>!referenceIds.has(id)))throw Error('Missing or unknown reference: '+record.id);
  if(record.id.includes(':unresolved:')&&record.identityStatus!=='unresolved')throw Error('Unresolved identity was promoted');
  records.set(record.id,record);
 }
 const all=new Map([...records,...knownRecords.map(r=>[r.id,r] as const)]);
 for(const record of [...records.values(),...knownRecords]){
  for(const id of [...record.parentIds,...record.relatedStructureIds,...record.systemIds]){
   if(!all.has(id))throw Error('Dangling anatomical relationship: '+id);
   if(id===record.id)throw Error('Self relationship: '+id);
  }
  for(const id of record.systemIds)if(all.get(id)?.type!=='system')throw Error('System membership must target a system');
  if(!record.referenceIds.length||record.referenceIds.some(id=>!referenceIds.has(id)))throw Error('Unknown educational reference: '+record.id);
 }
 const visiting=new Set<string>(),visited=new Set<string>();
 function visit(id:string){if(visiting.has(id))throw Error('Cyclic anatomical parentage');if(visited.has(id))return;visiting.add(id);all.get(id)?.parentIds.forEach(visit);visiting.delete(id);visited.add(id);}
 all.forEach(r=>visit(r.id));
 const meshes=new Map<string,string>(),nodes=new Set<string>();
 for(const b of value.bindings){
  object(b);strings(b.systemIds);for(const id of b.systemIds)if(all.get(id)?.type!=='system')throw Error('Unknown mesh system membership');for(const key of ['meshId','nodeName','recordId','sourceMeshId','sourceTree','sourceAnatomicalId'])text(b[key]);
  if(meshes.has(b.meshId as string)||nodes.has(b.nodeName as string))throw Error('Duplicate mesh binding');
  if(!records.has(b.recordId as string)||b.sourceAnatomicalId!==b.recordId)throw Error('Invalid mesh record mapping');
  meshes.set(b.meshId as string,b.recordId as string);nodes.add(b.nodeName as string);
 }
 for(const b of value.bindings){if(b.aliasOf!==undefined){text(b.aliasOf);if(b.aliasOf===b.meshId||meshes.get(b.aliasOf)!==b.recordId||value.bindings.some(target=>target.meshId===b.aliasOf&&target.aliasOf!==undefined))throw Error('Invalid duplicate alias');}}
 return value as unknown as AnatomyManifest;
}

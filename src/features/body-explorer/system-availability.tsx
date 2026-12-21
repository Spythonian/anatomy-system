import expected from '@/data/anatomy/expected-system-structures.json';
import index from '@/data/anatomy/search-index.json';
import {bodySystems,isStructureVisible} from '@/data/anatomy/systems';
import {useAssetReview} from '@/stores/asset-review';
export default function SystemAvailability({systemId}:{systemId:string}){
 const state=useAssetReview();
 const system=bodySystems.find(s=>s.id===systemId)!;
 const records=index.filter(r=>r.meshIds.some(id=>system.meshIds.includes(id)));
 const loaded=new Set(state.structures.filter(s=>s.systemIds.includes(systemId)).map(s=>s.anatomicalId));
 const visible=new Set(state.structures.filter(s=>s.systemIds.includes(systemId)&&isStructureVisible(s,state)).map(s=>s.anatomicalId));
 const checklist=(expected as Record<string,{name:string;conceptIds:string[];note:string}[]>)[systemId];
 const missing=checklist?.filter(e=>!e.conceptIds.length||!e.conceptIds.every(id=>records.some(r=>r.id===id)));
 return <div aria-label="System asset coverage"><p>{records.length} available structures · {loaded.size} loaded · {visible.size} visible</p><p>Partial anatomical coverage. Counts use unique anatomical identities, not mesh fragments.</p>{missing&&<details><summary>{missing.length} expected structures / groups not yet available</summary><p>Checklist groups include branching airways and paired tissue types; this is not an exhaustive anatomical total.</p><ul>{missing.map(e=><li key={e.name}>{e.name} — <strong>Missing asset</strong></li>)}</ul></details>}{!checklist&&<p>Expected anatomy inventory has not yet been audited.</p>}</div>;
}

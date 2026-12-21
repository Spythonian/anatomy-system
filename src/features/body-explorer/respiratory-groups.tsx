'use client';
import groups from '@/data/anatomy/respiratory-groups.json';
import {bodySystems} from '@/data/anatomy/systems';
import {useAssetReview} from '@/stores/asset-review';
import {Button} from '@/components/ui/button';
export default function RespiratoryGroups(){
 const state=useAssetReview();
 const system=bodySystems.find(s=>s.id==='system:respiratory')!;
 return <details className="respiratory-groups"><summary>Nose & lung lobe component groups</summary><p>Source-defined collections share existing meshes. These groups do not provide enclosing nose or lobe surfaces.</p>{groups.map(group=>{
  const loaded=group.meshIds.filter(id=>state.structures.some(s=>s.id===id)).length;
  return <div key={group.id}><Button onClick={()=>{
   useAssetReview.setState(s=>({assetId:'systems',enabledSystems:[system.id],activeSystem:system.id,selection:null,pendingAnatomicalId:null,hidden:[...new Set([...s.hidden.filter(id=>!system.meshIds.includes(id)),...system.meshIds.filter(id=>!group.meshIds.includes(id))])],view:'Reset',revision:s.revision+1}));
  }}>{group.name}</Button><small>{loaded}/{group.meshIds.length} components loaded</small><p>{group.note}</p></div>;
 })}<Button onClick={()=>{useAssetReview.setState(s=>({hidden:s.hidden.filter(id=>!system.meshIds.includes(id))}));state.exploreSystem(system.id);}}>Restore respiratory components</Button></details>;
}

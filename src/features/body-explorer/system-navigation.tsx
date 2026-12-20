'use client';
import {bodySystems} from '@/data/anatomy/systems';
import {useAssetReview} from '@/stores/asset-review';
import {Button} from '@/components/ui/button';
export default function SystemNavigation({onExplore}:{onExplore:()=>void}){
 const s=useAssetReview();
 return <section className="system-navigation" aria-label="Anatomical systems">
  <h2>Body systems</h2><p>Select a system to explore it on its own. Check boxes to combine systems.</p>
  <div className="system-list">{bodySystems.map(system=>{
   const available=system.meshIds.length>0;
   return <div className="system-row" key={system.id}>
    <input id={system.id} type="checkbox" aria-label={`Show ${system.name}`} checked={s.enabledSystems.includes(system.id)} disabled={!available} onChange={()=>s.toggleSystem(system.id)}/>
    <div><button className="system-select" disabled={!available} aria-pressed={s.activeSystem===system.id} onClick={()=>{onExplore();s.exploreSystem(system.id)}}>{system.name}</button><small>{available?`${system.meshIds.length} source component${system.meshIds.length===1?'':'s'} · Partial preview`:'Unavailable · No integrated asset'}</small></div>
   </div>;
  })}</div>
  <div className="system-actions"><Button onClick={()=>{onExplore();s.listVisibleSystems()}}>List visible systems</Button><Button onClick={()=>{onExplore();s.showAllSystems()}}>Show all available</Button></div>
  <p>Shared components remain visible while any of their systems is shown. System groupings follow the cited source; complete coverage is not implied.</p>
 </section>;
}

'use client';
import {bodySystems} from '@/data/anatomy/systems';
import {useAssetReview} from '@/stores/asset-review';
import SystemThumbnail from './system-thumbnail';
import Icon from '@/components/ui/explorer-icon';
import {Button} from '@/components/ui/button';
export default function SystemNavigation({onExplore}:{onExplore:()=>void}){
 const s=useAssetReview();
 return <section className="system-navigation" aria-label="Anatomical systems">
  <h2>Body systems</h2>
  <div className="system-list">{bodySystems.map(system=>{
   const available=system.meshIds.length>0;
   return <div className="system-row" key={system.id}>
    <input id={system.id} type="checkbox" aria-label={`Show ${system.name}`} checked={s.enabledSystems.includes(system.id)} disabled={!available} onChange={()=>s.toggleSystem(system.id)}/>
    <div><button className="system-select" disabled={!available} aria-pressed={s.activeSystem===system.id} onClick={()=>{onExplore();s.exploreSystem(system.id)}} aria-label={system.name}><span className="system-symbol"><SystemThumbnail systemId={system.id}/></span><span>{system.name.replace(' system','').replace('Lymphatic and immune','Lymphatic & immune')}</span></button>{!available&&<small>Not yet available</small>}</div>
   </div>;
  })}</div>
  <div className="system-actions"><Button onClick={()=>{onExplore();s.listVisibleSystems()}}><Icon name="layers" size={16}/> Visible</Button><Button onClick={()=>{onExplore();s.showAllSystems()}}><Icon name="eye" size={16}/> Show all</Button></div>
  <details className="system-help"><summary>How to explore</summary><p>Select a name to isolate a system. Use checkboxes to combine systems. Shared structures stay visible while any related system is shown. Coverage is partial.</p></details>
 </section>;
}

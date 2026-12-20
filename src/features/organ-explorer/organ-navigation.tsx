'use client';
import {anatomyIndexById} from '@/data/anatomy/discovery';
import {organPreviews} from '@/data/anatomy/organs';
import {useAssetReview} from '@/stores/asset-review';
import {useMicroscopic} from '@/stores/microscopic';
import {Button} from '@/components/ui/button';

export default function OrganNavigation(){
 const s=useAssetReview();
 const organ=organPreviews.find(o=>o.id===s.organId);
 if(!organ)return null;
 return <div className="organ-navigation">
  <Button onClick={s.returnToBody}>Return to body</Button>
  <h1>{organ.name} exploration</h1>
  <p>Rotate, zoom, or choose a numbered locator to explore the heart’s available parts.</p>
  <div className="selection-actions"><Button onClick={()=>{s.select(null);s.camera('Reset')}}>Organ overview</Button><Button onClick={s.reset}>Restore organ</Button><Button onClick={s.enterDissection}>Dissection preview</Button></div>
  <div className="next-step"><h2>Explore across scales</h2><p>Heart → cardiac muscle tissue → cardiomyocyte → cellular components. Original schematic diagrams; not to scale; specialist review pending.</p><Button onClick={useMicroscopic.getState().enter}>Microscopic view</Button></div>
  <label className="organ-label-toggle"><input type="checkbox" checked={s.labelsVisible} onChange={s.toggleLabels}/>Show part labels</label>
  <h2>Featured parts</h2>
  <p>Numbered locators mark component bounds, including internal parts. Use a name to select and focus it. Positions and anatomy await specialist review.</p>
  <ol className="organ-parts">{organ.hotspotIds.map(id=>{
   const parts=s.structures.filter(x=>x.anatomicalId===id),part=parts[0];
   return <li key={id}><button aria-pressed={s.selection?.anatomicalId===id||s.pendingAnatomicalId===id} onClick={()=>s.navigateTo(id)}>{part?.name??anatomyIndexById.get(id)?.name??id}</button></li>;
  })}</ol>
  <p>Use the source list below for all available components. Internal meshes are source representations; hiding a mesh does not simulate dissection.</p>
 </div>;
}

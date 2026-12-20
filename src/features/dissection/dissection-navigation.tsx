'use client';
import {useEffect,useRef} from 'react';
import {heartDissection} from '@/data/dissection';
import {anatomyIndexById} from '@/data/anatomy/discovery';
import {useAssetReview} from '@/stores/asset-review';
import {Button} from '@/components/ui/button';

function LayerToggle({group}:{group:typeof heartDissection.groups[number]}){
 const {name,meshIds:ids}=group;
 const hidden=useAssetReview(s=>s.hidden),toggle=useAssetReview(s=>s.toggleDissectionGroup);
 const visible=ids.filter(id=>!hidden.includes(id)).length,ref=useRef<HTMLInputElement>(null);
 useEffect(()=>{if(ref.current)ref.current.indeterminate=visible>0&&visible<ids.length;},[visible,ids.length]);
 return <label><input ref={ref} type="checkbox" checked={visible===ids.length} onChange={()=>toggle(group.id)} aria-label={`Show ${name}`}/><span>{name}<small>{visible}/{ids.length} components visible</small></span></label>;
}
export default function DissectionNavigation(){
 const s=useAssetReview();
 const windows=heartDissection.groups.filter(g=>g.id==='left-window'||g.id==='right-window').flatMap(g=>g.meshIds);
 const windowsOpen=windows.every(id=>s.hidden.includes(id));
 return <div className="dissection-navigation">
  <Button onClick={s.exitDissection}>{s.dissectionContext?.organId?'Return to heart':'Return to exploration'}</Button>
  <span className="section-marker">Dissection · Engineering preview</span>
  <h1>Atrial windows</h1>
  <p>Open prepared wall windows to inspect available internal parts. Geometry and teaching use await specialist review.</p>
  <div className="selection-actions"><Button disabled={windowsOpen} onClick={s.openAtrialWindows}>Open both windows</Button><Button disabled={!s.dissectionHistory.length} onClick={s.undoDissection}>Undo last change</Button><Button onClick={s.resetDissection}>Reset dissection</Button></div>
  <fieldset className="dissection-layers"><legend>Prepared components</legend>{heartDissection.groups.map(g=><LayerToggle key={g.id} group={g}/>)}</fieldset>
  <p>Each window removes part of an atrial wall, keeping its remaining surface. Cut edges are open; these are geometric windows, not verified surgical planes. Space overlays represent cavities, not tissue.</p>
  <label className="organ-label-toggle"><input type="checkbox" checked={s.labelsVisible} onChange={s.toggleLabels}/>Show internal labels</label>
  <h2>Internal parts</h2>
  <ol className="organ-parts">{heartDissection.hotspotIds.map((id,index)=><li key={id}><button aria-pressed={s.selection?.anatomicalId===id||s.pendingAnatomicalId===id} onClick={()=>s.navigateTo(id)}>{anatomyIndexById.get(id)?.name??`Part ${index+1}`}</button></li>)}</ol>
  <p>Locators mark component bounds and may show through covering surfaces. Open the windows and rotate to inspect the actual meshes.</p>
  <p><a href={heartDissection.provenanceUrl} target="_blank" rel="noreferrer">Prepared asset and modification record</a></p>
 </div>;
}

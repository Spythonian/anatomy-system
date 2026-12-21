'use client';
import dynamic from 'next/dynamic';
import {useMicroscopic} from '@/stores/microscopic';
const MicroscopicExplorer=dynamic(()=>import('@/features/microscopic-explorer/microscopic-explorer'),{loading:()=> <p role="status">Loading microscopic exploration…</p>});
import DissectionNavigation from '@/features/dissection/dissection-navigation';
import {dissectionOverview} from '@/data/dissection';
import OrganNavigation from '@/features/organ-explorer/organ-navigation';
import {organForSelection} from '@/data/anatomy/organs';
import {useEffect,useState} from 'react';
import {anatomyPalette,selectionColor} from '@/data/anatomy/appearance';
import {discoveryRecord} from '@/data/anatomy/discovery';
import AnatomySearch from './anatomy-search';
import StructureInformation from './structure-information';
import SystemThumbnail from './system-thumbnail';
import SystemNavigation from './system-navigation';
import SystemAvailability from './system-availability';
import RespiratoryGroups from './respiratory-groups';
import {bodySystems,hasVisibleSystem,isStructureVisible} from '@/data/anatomy/systems';
import {editorialById,modelOverviews} from '@/data/anatomy/content';
import {assets} from '@/data/asset-catalog';
import {bodyLayers,type ModelId} from '@/data/body-layers';
import {useAssetReview} from '@/stores/asset-review';
import {Button} from '@/components/ui/button';
import Icon from '@/components/ui/explorer-icon';
import CameraToolbar from './camera-toolbar';
const Viewer=dynamic(()=>import('@/anatomy-engine/viewer'),{ssr:false});
export default function Explorer({review=false}:{review?:boolean}){
 const microActive=useMicroscopic(s=>s.active);
 const s=useAssetReview();const [bodyQuery,setBodyQuery]=useState(''),[organQuery,setOrganQuery]=useState(''),[dissectionQuery,setDissectionQuery]=useState('');
 const query=s.dissectionId?dissectionQuery:s.organId?organQuery:bodyQuery,setQuery=s.dissectionId?setDissectionQuery:s.organId?setOrganQuery:setBodyQuery;
 useEffect(()=>{useAssetReview.getState().setAsset(review?'skin':'systems');},[review]);
 const organ=s.organId,dissection=s.dissectionId;
 const combined=s.assetId==='combined',systems=s.assetId==='systems';
 const activeSystem=systems?bodySystems.find(x=>x.id===s.activeSystem):undefined;
 const modelOverview=dissection?dissectionOverview:!combined&&!systems?modelOverviews[s.assetId]:undefined;
 const systemRecord=activeSystem?editorialById.get(activeSystem.id):undefined;
 const available=s.structures.filter(x=>(!combined||!x.layerId||!s.hiddenLayers.includes(x.layerId))&&hasVisibleSystem(x,s)&&(!systems||!s.activeSystem||x.systemIds.includes(s.activeSystem)));
 const list=available.filter(x=>x.name.toLowerCase().includes(query.toLowerCase()));
 const pendingRecord=s.pendingAnatomicalId?(editorialById.get(s.pendingAnatomicalId)??discoveryRecord(s.pendingAnatomicalId)):undefined;
 const selectionHidden=s.selection&&!isStructureVisible(s.selection,s);
 if(microActive)return <MicroscopicExplorer/>;
 return <div className="app-shell">
  <header className="app-header"><a className="brand" href="/"><Icon name="body" size={26}/><span>Human Anatomy <small>Explorer</small></span></a><nav className="explore-tabs" aria-label="Exploration modes"><Button aria-pressed={!organ&&!dissection&&systems} onClick={()=>s.setAsset('systems')}><Icon name="body"/>Explore</Button><Button aria-pressed={combined} onClick={()=>s.setAsset('combined')}><Icon name="layers"/>Layers</Button><Button aria-pressed={!!organ&&!dissection} onClick={()=>s.enterOrgan('heart')}><Icon name="cardiovascular"/>Heart</Button></nav><Button className="header-reset" onClick={s.reset}><Icon name="reset" size={17}/>{dissection?'Reset dissection':organ?'Restore organ':systems?'Reset systems':'Restore all'}</Button></header>
  <main className="workspace">
   <aside className="navigation" aria-label="Model navigation">
    {dissection?<DissectionNavigation/>:organ?<OrganNavigation/>:<><div className="panel-heading"><h1>{review?'Asset review':'Discover anatomy'}</h1></div>
    <div className="selection-actions"><Button onClick={()=>s.enterOrgan('heart')}><Icon name="cardiovascular"/>Heart</Button><Button onClick={s.enterDissection}><Icon name="cut"/>Dissect</Button></div>
    <AnatomySearch onNavigate={()=>setQuery('')}/>
    <details className="secondary-details" open={review || undefined}><summary>Models & layers</summary><label className="search-label" htmlFor="asset">Choose model</label>
    <select id="asset" value={s.assetId} onChange={e=>{setQuery('');s.setAsset(e.target.value as ModelId)}}>
     <option value="systems">Body systems</option>
     <option value="combined">Combined body</option>
     {assets.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}
    </select>

    {combined&&<fieldset className="body-layers"><legend>Body layers</legend>{bodyLayers.map(layer=>{
     const count=s.structures.filter(x=>x.layerId===layer.id).length;
     return <label key={layer.id}><input type="checkbox" checked={!s.hiddenLayers.includes(layer.id)} onChange={()=>s.toggleLayer(layer.id)}/><span>{layer.name}</span><small>{count?`${count} structures`:'Pending'}</small></label>;
    })}<p>Layers load progressively. Restore all brings back layers and hidden structures.</p></fieldset>}
    </details>
    {systems&&<SystemNavigation onExplore={()=>setQuery('')}/>}
    </>}
    <details className="secondary-details" key={`${organ}-${dissection}`} open={review || !!organ || !!dissection || undefined}><summary>Browse structures</summary>
    <label className="search-label" htmlFor="structure">Filter structures</label><input id="structure" type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search structures…"/>
    <div className="list-title">{systems?(activeSystem?.name??'Visible systems'):'Structures in visible layers'} <span>{available.length}</span></div>
    <div className="region-list">{!list.length&&<p className="empty">{s.structures.length?systems?'No matching structures in the visible system selection.':'No matching structures in visible layers.':'Structures appear after the model loads.'}</p>}{list.map(r=><div className="region-row" key={r.id}><button data-mesh-id={r.id} className="region-select" aria-pressed={s.selection?.id===r.id} onClick={()=>s.select(r)}>{r.name}</button><button className="visibility" aria-label={`${s.hidden.includes(r.id)?'Show':'Hide'} ${r.name}`} aria-pressed={!s.hidden.includes(r.id)} onClick={()=>s.toggle(r.id)}>{s.hidden.includes(r.id)?'Show':'Hide'}</button></div>)}</div>
    </details>
   </aside>
   <section className="stage" aria-label="3D exploration">
    <div className="stage-heading"><span role="status">{s.status}</span><span className="stage-status"><Icon name="body" size={15}/>3D anatomy</span></div>
    <Viewer mode="asset"/>
    {s.error&&<div className={systems?'model-warning':'viewer-message'} role="alert">{s.error}<Button onClick={s.retryFailed}>{systems?'Retry unavailable models':'Retry model'}</Button></div>}
    <CameraToolbar onCommand={s.camera}/>
    <div className="stage-caption"><p>Drag to rotate · Scroll to zoom · Right-drag to pan</p>{dissection&&<strong>Prepared geometric wall windows</strong>}</div>
   </section>
   <aside className="information" aria-label="Selection information">
    <div className="information-symbol">{activeSystem&&!organ?<SystemThumbnail systemId={activeSystem.id}/>:<Icon name={organ?'cardiovascular':'body'} size={42}/>}</div><span className="section-marker">{s.selection?'Selected structure':'Anatomy guide'}</span><div aria-live="polite"><h2>{s.selection?.name||pendingRecord?.name||activeSystem?.name||modelOverview?.name||'Select a structure'}</h2></div>
    {s.selection&&<>{!organ&&!dissection&&organForSelection(s.selection)&&<Button onClick={()=>s.enterOrgan(organForSelection(s.selection)!.id)}>Explore this organ</Button>}<details className="source-details"><summary>Source identifiers</summary><p>{s.selection.anatomicalId}</p><p>{s.selection.sourceTree} / {s.selection.sourceMeshId}</p></details><div className="selection-actions"><Button aria-label="Focus selection" disabled={Boolean(selectionHidden)} onClick={()=>s.camera('Focus')}><Icon name="focus" size={17}/>Focus</Button><Button onClick={()=>s.toggle(s.selection!.id)}><Icon name={s.hidden.includes(s.selection.id)?'eye':'hide'} size={17}/>{s.hidden.includes(s.selection.id)?'Show selection':'Hide selection'}</Button></div><StructureInformation record={s.selection.record}/></>}
    {!s.selection&&pendingRecord&&<StructureInformation record={pendingRecord}/>}
    {!s.selection&&!pendingRecord&&modelOverview&&<StructureInformation record={modelOverview}/>}
    {!s.selection&&!pendingRecord&&activeSystem&&systemRecord&&<><div className="system-fact"><Icon name="layers" size={16}/>{activeSystem.meshIds.length} mesh components<span>{s.enabledSystems.includes(activeSystem.id)?'Visible':'Hidden'}</span></div><div className="selection-actions"><Button onClick={()=>s.exploreSystem(activeSystem.id)}><Icon name="focus" size={16}/>Isolate</Button><Button onClick={()=>s.camera('Reset')}><Icon name="reset" size={16}/>Fit view</Button></div><SystemAvailability systemId={activeSystem.id}/>{activeSystem.id==='system:respiratory'&&<RespiratoryGroups/>}<StructureInformation record={systemRecord}/></>}
    {s.selection&&modelOverview&&<Button onClick={()=>s.select(null)}>Model overview</Button>}
    {!s.selection&&!pendingRecord&&!activeSystem&&!modelOverview&&<p className="selection-hint">Select a structure on the model, or choose a body system to explore its anatomy.</p>}
    <details className="secondary-details preview-details"><summary>About the models & credits</summary>
    <details className="colour-key"><summary>Illustrative colour key</summary><p>Illustrative tissue-inspired colours, surface grain and crease shading distinguish available structures; they are not measured or scanned tissue appearance. Vessels and selected heart/brain components use exact source concept mappings. Other components use their model group colour. Blue cavity overlays represent spaces, not tissue.</p><ul>{Object.entries(anatomyPalette).map(([id,entry])=><li key={id}><span className="colour-swatch" style={{backgroundColor:entry.color}}/>{entry.label}</li>)}<li><span className="colour-swatch" style={{backgroundColor:selectionColor}}/>Selected structure · mint</li></ul></details>
    <div className="notice"><h3>About this preview</h3><p>{dissection?'This prepared derivative uses geometric wall windows with open edges. Tissue thickness and surgical planes are not represented.':'Layer controls reveal available structures; a prepared atrial-window preview is available under Dissection.'}</p></div>
    <div className="info-block"><h3>Attribution</h3><p>BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International.</p><p><a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · <a href="/models/bodyparts3d/PROVENANCE.json">Asset provenance</a></p></div>
    </details>
    <p className="selection-footer">{s.hidden.length} structures hidden{combined?` · ${s.hiddenLayers.length} layers hidden`:systems?` · ${s.enabledSystems.length} systems shown`:''}</p>
   </aside>
  </main>
 </div>;
}

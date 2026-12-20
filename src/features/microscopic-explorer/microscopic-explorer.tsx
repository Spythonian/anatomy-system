'use client';
import dynamic from 'next/dynamic';
import {useEffect,useRef} from 'react';
import {Button} from '@/components/ui/button';
import CameraToolbar from '@/features/body-explorer/camera-toolbar';
import {microById,microComponents,microNotice,microReferences,type MicroId} from '@/data/anatomy/microscopic';
import {useMicroscopic} from '@/stores/microscopic';
const Viewer=dynamic(()=>import('@/anatomy-engine/viewer'),{ssr:false,loading:()=> <div className="viewer-message" role="status">Loading microscopic viewer…</div>});

export default function MicroscopicExplorer(){
 const s=useMicroscopic(),record=microById.get(s.selected)!;
 const heading=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{heading.current?.focus({preventScroll:true})},[s.selected]);
 const components=microComponents.some(r=>r.id===s.selected);
 const path:[string,MicroId|null][]=[['Heart',null],['Cardiac muscle tissue','micro:cardiac-tissue'],['Cardiomyocyte','micro:cardiomyocyte'],...(components?[[record.name,record.id] as [string,MicroId]]:[])];
 return <div className="app-shell micro-explorer">
  <header className="app-header"><a className="brand" href="/">Human Anatomy <span>Explorer</span></a><span className="phase">Microscopic exploration · Schematic preview</span><Button onClick={s.reset}>Reset microscopic view</Button></header>
  <main className="workspace">
   <aside className="navigation" aria-label="Microscopic navigation">
    <Button onClick={s.leave}>Return to heart</Button>
    <h1 ref={heading} tabIndex={-1}>Microscopic exploration</h1>
    <p>Follow one learning path from the heart to a cell and selected components.</p>
    <nav aria-label="Biological scale" className="micro-path"><ol>{path.map(([name,id])=><li key={name}><button aria-current={id===s.selected?'step':undefined} onClick={()=>id?s.navigate(id):s.leave()}>{name}</button></li>)}</ol></nav>
    <Button onClick={s.back}>{s.selected==='micro:cardiac-tissue'?'Back to heart':s.selected==='micro:cardiomyocyte'?'Back to tissue':'Back to cell'}</Button>
    <h2 className="micro-section-title">Explore levels</h2>
    <div className="micro-choices">{(['micro:cardiac-tissue','micro:cardiomyocyte'] as const).map(id=><Button key={id} aria-pressed={s.selected===id} onClick={()=>s.navigate(id)}>{microById.get(id)!.name}</Button>)}</div>
    <h2 className="micro-section-title">Cellular components</h2>
    <div className="micro-choices">{microComponents.map(r=><Button key={r.id} aria-pressed={s.selected===r.id} onClick={()=>s.navigate(r.id)}>{r.name}</Button>)}</div>
    <label className="organ-label-toggle"><input type="checkbox" checked={s.labelsVisible} onChange={s.toggleLabels}/>Show labels</label>
    <p className="micro-guidance">Every 3D target also has a named button here. Camera buttons support exploration without dragging.</p>
   </aside>
   <section className="stage" aria-label="3D microscopic exploration">
    <div className="stage-heading"><span role="status">{record.name}</span><span className="stage-status">Schematic · Not to scale</span></div>
    <Viewer mode="microscopic"/>
    <CameraToolbar onCommand={s.camera}/>
    <div className="stage-caption"><p>Drag to rotate · Scroll to zoom · Right-drag to pan</p><strong>Independent enlargement at each level · No calibrated magnification</strong></div>
   </section>
   <aside className="information" aria-label="Microscopic information">
    <span className="section-marker">{record.type} · Referenced draft</span><div aria-live="polite"><h2>{record.name}</h2></div>
    <p>{record.description}</p>
    <div className="info-block"><h3>Function</h3><ul>{record.functions.map(f=><li key={f}>{f}</li>)}</ul></div>
    <div className="info-block"><h3>Scale context</h3><p>{record.scale}</p></div>
    <div className="notice"><h3>What this diagram simplifies</h3><p>{record.simplification}</p></div>
    <div className="info-block"><h3>Related structures</h3>{record.relationships.map(link=><div key={link.id}><span>{link.relation} · </span><button className="anatomy-link" onClick={()=>link.id==='organ:heart'?s.leave():s.navigate(link.id)}>{link.id==='organ:heart'?'Heart':microById.get(link.id)!.name}</button></div>)}</div>
    <div className="info-block"><h3>References</h3><ul>{record.referenceIds.map(id=><li key={id}><a href={microReferences[id].url} target="_blank" rel="noreferrer">{microReferences[id].title}</a></li>)}</ul><p>Explanations paraphrase these sources. Geometry is original; no source illustrations or models were copied.</p></div>
    <div className="notice"><h3>About this preview</h3><p>{microNotice}</p></div>
   </aside>
  </main>
 </div>;
}

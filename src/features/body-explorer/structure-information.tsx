'use client';
import {useAssetReview} from '@/stores/asset-review';
import {anatomyIndexById} from '@/data/anatomy/discovery';
import {availableSystem} from '@/data/anatomy/systems';
import type {AnatomicalRecord} from '@/data/anatomy/types';
import {references,editorialById} from '@/data/anatomy/content';
export default function StructureInformation({record}:{record:AnatomicalRecord}){
 const navigate=useAssetReview(s=>s.navigateTo);
 const label=(id:string)=>editorialById.get(id)?.name??anatomyIndexById.get(id)?.name??id;
 return <div className="anatomical-content" aria-label="Anatomical record">
  <details className="record-status"><summary>Content details</summary><p>{record.identityStatus==='unresolved'?'Source identity unresolved.':record.description?'Referenced educational draft.':'Publisher identity only; educational content has not been authored.'} {record.review.status==='pending'?'Specialist review pending.':`Reviewed by ${record.review.reviewer}.`}</p></details>
  {record.scientificName&&<p>{record.scientificName}</p>}
  {record.description&&<div className="info-block"><h3>Overview</h3><p>{record.description}</p></div>}
  {record.location&&<div className="info-block"><h3>Location</h3><p>{record.location}</p></div>}
  {!!record.functions.length&&<div className="info-block"><h3>Functions</h3><ul>{record.functions.map(f=><li key={f}>{f}</li>)}</ul></div>}
  {([['Systems',record.systemIds],['Part of',record.parentIds],['Related structures',record.relatedStructureIds]] as const).map(([title,ids])=>ids.length?<div className="info-block" key={title}><h3>{title}</h3><ul>{ids.map(id=><li key={id}>{(availableSystem(id)||anatomyIndexById.has(id))?<button className="anatomy-link" onClick={()=>navigate(id)}>{label(id)}</button>:label(id)}</li>)}</ul></div>:null)}
  {!!record.simplifications.length&&<details className="secondary-details"><summary>Scope of this explanation</summary>{record.simplifications.map(s=><p key={s}>{s}</p>)}</details>}
  <details className="secondary-details"><summary>References</summary><ul>{record.referenceIds.map(id=>{const ref=references.find(r=>r.id===id);return ref?<li key={id}><a href={ref.url} target="_blank" rel="noreferrer">{ref.title}</a></li>:null})}</ul><p>Educational information; not clinical advice.</p></details>
 </div>;
}

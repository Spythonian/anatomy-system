'use client';
import {useDeferredValue,useMemo,useState} from 'react';
import {searchAnatomy} from '@/data/anatomy/discovery';
import {useAssetReview} from '@/stores/asset-review';
export default function AnatomySearch({onNavigate}:{onNavigate:()=>void}){
 const [query,setQuery]=useState(''),deferred=useDeferredValue(query);
 const results=useMemo(()=>searchAnatomy(deferred),[deferred]);
 const navigate=useAssetReview(s=>s.navigateTo);
 return <section className="library-search" aria-label="Anatomy discovery">
  <label className="search-label" htmlFor="anatomy-search">Search all available anatomy</label>
  <input id="anatomy-search" type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Name or anatomical ID…" aria-describedby="anatomy-search-help"/>
  <p id="anatomy-search-help">Find structures across all available models.</p>
  {deferred.trim()&&<><p role="status">{results.length?`${results.length} matching structures${results.length>30?' · First 30 shown; refine your search':''}`:'No matching source structures.'}</p>
   <ul className="discovery-results">{results.slice(0,30).map(entry=><li key={entry.id}><button onClick={()=>{onNavigate();navigate(entry.id);setQuery('')}}>{entry.name}<small>{entry.id}</small></button></li>)}</ul></>}
 </section>;
}

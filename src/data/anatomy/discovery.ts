import index from './search-index.json' with {type:'json'};
import type {AssetId} from '../asset-catalog';
export interface AnatomySearchEntry {id:string;name:string;assetIds:AssetId[];meshIds:string[];}
export const anatomyIndex=index as AnatomySearchEntry[];
export const anatomyIndexById=new Map(anatomyIndex.map(entry=>[entry.id,entry]));
export function searchAnatomy(query:string){
 const words=query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
 if(!words.length)return [];
 return anatomyIndex.filter(entry=>words.every(word=>`${entry.name} ${entry.id}`.toLocaleLowerCase().includes(word)))
  .sort((a,b)=>Number(b.name.toLocaleLowerCase()===query.trim().toLocaleLowerCase())-Number(a.name.toLocaleLowerCase()===query.trim().toLocaleLowerCase())||a.name.localeCompare(b.name));
}
// Text-only identity fallback while graphics or an asset are unavailable.
export function discoveryRecord(id:string):import('./types').AnatomicalRecord|undefined {
 const entry=anatomyIndexById.get(id);if(!entry)return undefined;
 return {id:entry.id,name:entry.name,type:'structure',functions:[],parentIds:[],relatedStructureIds:[],systemIds:[],referenceIds:['bp3d'],simplifications:['Source identity only; the 3D model may still be loading or unavailable.'],identityStatus:id.includes(':unresolved:')?'unresolved':'publisher-mapped',review:{status:'pending'}};
}

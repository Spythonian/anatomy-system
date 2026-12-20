import definitions from './system-definitions.json' with {type:'json'};
import coverage from './system-coverage.json' with {type:'json'};
import type {AssetId} from '../asset-catalog';
export const bodySystems=definitions.map(system=>({...system,...coverage.find(c=>c.id===system.id)!}));
export function assetsForSystems(ids:readonly string[]):AssetId[]{
 return [...new Set(bodySystems.filter(s=>ids.includes(s.id)).flatMap(s=>s.assetIds))] as AssetId[];
}
export function availableSystem(id:string){return bodySystems.some(s=>s.id===id&&s.meshIds.length>0);}
export interface VisibilityState {assetId:string;enabledSystems:string[];hidden:string[];hiddenLayers:string[];}
export interface VisibleStructure {id:string;systemIds:string[];layerId?:string;}
export function hasVisibleSystem(structure:VisibleStructure,state:VisibilityState){
 return state.assetId!=='systems'||structure.systemIds.some(id=>state.enabledSystems.includes(id));
}
export function isStructureVisible(structure:VisibleStructure,state:VisibilityState){
 return hasVisibleSystem(structure,state)&&!state.hidden.includes(structure.id)&&!(state.assetId==='combined'&&structure.layerId&&state.hiddenLayers.includes(structure.layerId));
}

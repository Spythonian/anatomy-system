import {create} from 'zustand';
import type {CameraCommand} from '@/anatomy-engine/camera/commands';
import type {ModelId,BodyLayerId} from '@/data/body-layers';
import type {AnatomicalRecord} from '@/data/anatomy/types';
import {availableSystem,bodySystems,isStructureVisible} from '@/data/anatomy/systems';
import {anatomyIndexById} from '@/data/anatomy/discovery';
export interface StructureSelection {record:AnatomicalRecord;id:string;name:string;anatomicalId:string;sourceMeshId:string;sourceTree:string;layerId?:BodyLayerId;systemIds:string[];}
interface State {
 assetId:ModelId;hiddenLayers:BodyLayerId[];enabledSystems:string[];activeSystem:string|null;
 selection:StructureSelection|null;hidden:string[];structures:StructureSelection[];
 pendingAnatomicalId:string|null;navigateTo:(id:string)=>void;
 revision:number;requestRevision:number;retryRevision:number;view:CameraCommand;status:string;error:string|null;
 toggleLayer:(id:BodyLayerId)=>void;exploreSystem:(id:string)=>void;toggleSystem:(id:string)=>void;showAllSystems:()=>void;listVisibleSystems:()=>void;
 setAsset:(id:ModelId)=>void;select:(record:StructureSelection|null)=>void;toggle:(id:string)=>void;camera:(view:CameraCommand)=>void;
 loaded:(structures:StructureSelection[],status:string,error?:string|null)=>void;retryFailed:()=>void;reset:()=>void;
}
const defaultSystems=['system:integumentary'];
export const useAssetReview=create<State>(set=>({
 pendingAnatomicalId:null,
 navigateTo:id=>set(s=>{
  if(availableSystem(id))return {pendingAnatomicalId:null,assetId:'systems',enabledSystems:[id],activeSystem:id,selection:null,hiddenLayers:[],view:'Reset',revision:s.revision+1};
  const entry=anatomyIndexById.get(id);if(!entry)return {};
  const loaded=s.structures.find(x=>x.anatomicalId===id);
  if(loaded)return {selection:loaded,pendingAnatomicalId:null,hidden:s.hidden.filter(x=>x!==loaded.id),hiddenLayers:s.hiddenLayers.filter(x=>x!==loaded.layerId),enabledSystems:[...new Set([...s.enabledSystems,...loaded.systemIds])],activeSystem:null,view:'Focus',revision:s.revision+1};
  return {assetId:entry.assetIds[0],selection:null,pendingAnatomicalId:id,hidden:[],hiddenLayers:[],structures:[],error:null,status:'Loading selected structure…',requestRevision:s.requestRevision+1,revision:s.revision+1,view:'Front'};
 }),
 assetId:'skin',enabledSystems:[...defaultSystems],activeSystem:'system:integumentary',hiddenLayers:[],selection:null,hidden:[],structures:[],revision:0,requestRevision:0,retryRevision:0,view:'Front',status:'Preparing model…',error:null,
 toggleLayer:id=>set(s=>({hiddenLayers:s.hiddenLayers.includes(id)?s.hiddenLayers.filter(x=>x!==id):[...s.hiddenLayers,id],selection:null})),
 exploreSystem:id=>set(s=>availableSystem(id)?{pendingAnatomicalId:null,assetId:'systems',enabledSystems:[id],activeSystem:id,selection:null,hiddenLayers:[],view:'Reset',revision:s.revision+1}:{}),
 toggleSystem:id=>set(s=>{
  if(!availableSystem(id))return {};
  const enabledSystems=s.enabledSystems.includes(id)?s.enabledSystems.filter(x=>x!==id):[...s.enabledSystems,id];
  return {enabledSystems,selection:s.selection&&!isStructureVisible(s.selection,{...s,enabledSystems})?null:s.selection};
 }),
 showAllSystems:()=>set(s=>({enabledSystems:bodySystems.filter(x=>x.meshIds.length).map(x=>x.id),activeSystem:null,selection:null,view:'Reset',revision:s.revision+1})),
 listVisibleSystems:()=>set({activeSystem:null,selection:null}),
 setAsset:assetId=>set(s=>({pendingAnatomicalId:null,assetId,hiddenLayers:[],enabledSystems:[...defaultSystems],activeSystem:assetId==='systems'?defaultSystems[0]:null,selection:null,hidden:[],structures:[],error:null,status:'Loading model…',requestRevision:s.requestRevision+1,revision:s.revision+1,view:'Front'})),
 select:selection=>set({selection,pendingAnatomicalId:null}),toggle:id=>set(s=>({hidden:s.hidden.includes(id)?s.hidden.filter(x=>x!==id):[...s.hidden,id]})),
 camera:view=>set(s=>({view,revision:s.revision+1})),loaded:(structures,status,error=null)=>set(s=>{
  const target=s.pendingAnatomicalId?structures.find(x=>x.anatomicalId===s.pendingAnatomicalId):undefined;
  return {structures,status,error,...(target?{selection:target,pendingAnatomicalId:null,view:'Focus' as const,revision:s.revision+1}:{})};
 }),
 retryFailed:()=>set(s=>({retryRevision:s.retryRevision+1})),
 reset:()=>set(s=>({pendingAnatomicalId:null,selection:null,hiddenLayers:[],hidden:[],enabledSystems:s.assetId==='systems'?[...defaultSystems]:s.enabledSystems,activeSystem:s.assetId==='systems'?defaultSystems[0]:null,view:'Front',revision:s.revision+1})),
}));

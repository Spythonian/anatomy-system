import {heartDissection,dissectionGroup,type DissectionId} from '@/data/dissection';
import {organPreviews,type OrganId} from '@/data/anatomy/organs';
import {create} from 'zustand';
import type {CameraCommand} from '@/anatomy-engine/camera/commands';
import type {ModelId,BodyLayerId} from '@/data/body-layers';
import type {AnatomicalRecord} from '@/data/anatomy/types';
import {availableSystem,bodySystems,isStructureVisible} from '@/data/anatomy/systems';
import {anatomyIndexById} from '@/data/anatomy/discovery';
export interface StructureSelection {record:AnatomicalRecord;id:string;name:string;anatomicalId:string;sourceMeshId:string;sourceTree:string;layerId?:BodyLayerId;systemIds:string[];}
export interface CameraPose {position:[number,number,number];target:[number,number,number];near:number;far:number;minDistance:number;maxDistance:number;}
interface BodyContext {assetId:ModelId;hiddenLayers:BodyLayerId[];enabledSystems:string[];activeSystem:string|null;selection:StructureSelection|null;hidden:string[];pendingAnatomicalId:string|null;pose:CameraPose|null;}
interface DissectionContext extends BodyContext {organId:OrganId|null;bodyContext:BodyContext|null;}
interface State {
 dissectionId:DissectionId|null;dissectionContext:DissectionContext|null;dissectionHistory:string[][];
 enterDissection:()=>void;exitDissection:()=>void;toggleDissectionGroup:(id:string)=>void;openAtrialWindows:()=>void;resetDissection:()=>void;undoDissection:()=>void;
 organId:OrganId|null;bodyContext:BodyContext|null;labelsVisible:boolean;
 captureCamera:(()=>CameraPose|null)|null;restorePose:CameraPose|null;
 enterOrgan:(id:OrganId)=>void;returnToBody:()=>void;toggleLabels:()=>void;
 assetId:ModelId;hiddenLayers:BodyLayerId[];enabledSystems:string[];activeSystem:string|null;
 selection:StructureSelection|null;hidden:string[];structures:StructureSelection[];
 pendingAnatomicalId:string|null;navigateTo:(id:string)=>void;
 revision:number;requestRevision:number;retryRevision:number;view:CameraCommand;status:string;error:string|null;
 toggleLayer:(id:BodyLayerId)=>void;exploreSystem:(id:string)=>void;toggleSystem:(id:string)=>void;showAllSystems:()=>void;listVisibleSystems:()=>void;
 setAsset:(id:ModelId)=>void;select:(record:StructureSelection|null)=>void;toggle:(id:string)=>void;camera:(view:CameraCommand)=>void;
 loaded:(structures:StructureSelection[],status:string,error?:string|null)=>void;retryFailed:()=>void;reset:()=>void;
}
const defaultSystems=['system:integumentary'];
export const useAssetReview=create<State>((set,get)=>({
 dissectionId:null,dissectionContext:null,dissectionHistory:[],
 enterDissection:()=>set(s=>{
  if(s.dissectionId)return {};
  const {assetId,hiddenLayers,enabledSystems,activeSystem,selection,hidden,pendingAnatomicalId,organId,bodyContext}=s;
  return {dissectionId:heartDissection.id,dissectionContext:{assetId,hiddenLayers:[...hiddenLayers],enabledSystems:[...enabledSystems],activeSystem,selection,hidden:[...hidden],pendingAnatomicalId,organId,bodyContext,pose:s.captureCamera?.()??null},dissectionHistory:[],
   organId:null,bodyContext:null,assetId:heartDissection.assetId,hiddenLayers:[],hidden:[...heartDissection.defaultHidden],selection:null,pendingAnatomicalId:null,structures:[],activeSystem:null,error:null,status:'Loading prepared atrial windows…',restorePose:null,
   requestRevision:s.requestRevision+1,revision:s.revision+1,view:'Front'};
 }),
 exitDissection:()=>set(s=>{
  if(!s.dissectionContext)return {};
  const {pose,...context}=s.dissectionContext;
  return {...context,restorePose:pose,dissectionId:null,dissectionContext:null,dissectionHistory:[],structures:[],error:null,status:'Restoring exploration…',requestRevision:s.requestRevision+1,revision:s.revision+1,view:'Fit'};
 }),
 toggleDissectionGroup:id=>set(s=>{
  const group=dissectionGroup(id);if(!s.dissectionId||!group)return {};
  const hide=group.meshIds.every(id=>!s.hidden.includes(id));
  const hidden=hide?[...new Set([...s.hidden,...group.meshIds])]:s.hidden.filter(id=>!group.meshIds.includes(id));
  return {hidden,dissectionHistory:[...s.dissectionHistory,s.hidden],selection:hide&&s.selection&&group.meshIds.includes(s.selection.id)?null:s.selection,pendingAnatomicalId:null};
 }),
 openAtrialWindows:()=>set(s=>{
  if(!s.dissectionId)return {};
  const windows=heartDissection.groups.filter(g=>g.id==='left-window'||g.id==='right-window').flatMap(g=>g.meshIds);
  const hidden=[...new Set([...s.hidden,...windows])];
  if(hidden.length===s.hidden.length)return {};
  return {hidden,dissectionHistory:[...s.dissectionHistory,s.hidden],selection:s.selection&&windows.includes(s.selection.id)?null:s.selection,pendingAnatomicalId:null};
 }),
 resetDissection:()=>set(s=>s.dissectionId?{hidden:[...heartDissection.defaultHidden],selection:null,pendingAnatomicalId:null,dissectionHistory:[]}:{}),
 undoDissection:()=>set(s=>{
  const hidden=s.dissectionHistory.at(-1);if(!s.dissectionId||!hidden)return {};
  return {hidden,dissectionHistory:s.dissectionHistory.slice(0,-1),selection:s.selection&&hidden.includes(s.selection.id)?null:s.selection,pendingAnatomicalId:null};
 }),
 organId:null,bodyContext:null,labelsVisible:true,captureCamera:null,restorePose:null,
 enterOrgan:id=>set(s=>{
  const organ=organPreviews.find(o=>o.id===id);if(!organ||s.organId||s.dissectionId)return {};
  const {assetId,hiddenLayers,enabledSystems,activeSystem,selection,hidden,pendingAnatomicalId}=s;
  return {organId:id,bodyContext:{assetId,hiddenLayers:[...hiddenLayers],enabledSystems:[...enabledSystems],activeSystem,selection,hidden:[...hidden],pendingAnatomicalId,pose:s.captureCamera?.()??null},
   assetId:organ.assetId,hiddenLayers:[],hidden:[],selection:null,pendingAnatomicalId:null,structures:[],activeSystem:null,error:null,status:'Loading organ…',restorePose:null,
   requestRevision:s.requestRevision+1,revision:s.revision+1,view:'Front'};
 }),
 returnToBody:()=>set(s=>{
  if(!s.bodyContext)return {};
  const {pose,...context}=s.bodyContext;
  return {...context,restorePose:pose,organId:null,bodyContext:null,structures:[],error:null,status:'Restoring body…',requestRevision:s.requestRevision+1,revision:s.revision+1,view:'Fit'};
 }),
 toggleLabels:()=>set(s=>({labelsVisible:!s.labelsVisible})),
 pendingAnatomicalId:null,
 navigateTo:id=>{
  if(!availableSystem(id)&&!anatomyIndexById.has(id))return;
  const initial=get();
  if(initial.dissectionId&&!initial.structures.some(x=>x.anatomicalId===id)&&!heartDissection.hotspotIds.includes(id))initial.exitDissection();
  const state=get(),organ=organPreviews.find(o=>o.id===state.organId);
  const inOrgan=organ&&anatomyIndexById.get(id)?.assetIds.includes(organ.assetId);
  if(state.organId&&!inOrgan)state.returnToBody();
  set(s=>{
  if(availableSystem(id))return {restorePose:null,pendingAnatomicalId:null,assetId:'systems',enabledSystems:[id],activeSystem:id,selection:null,hiddenLayers:[],view:'Reset',revision:s.revision+1};
  const entry=anatomyIndexById.get(id);if(!entry)return {};
  const loaded=s.structures.find(x=>x.anatomicalId===id);
  if(loaded){
   const revealIds=new Set(s.dissectionId?s.structures.filter(part=>part.anatomicalId===id).map(part=>part.id):[loaded.id]);
   const hidden=s.hidden.filter(mesh=>!revealIds.has(mesh));
   const history=s.dissectionId&&hidden.length!==s.hidden.length?{dissectionHistory:[...s.dissectionHistory,s.hidden]}:{};
   return {...history,restorePose:null,selection:loaded,pendingAnatomicalId:null,hidden,hiddenLayers:s.hiddenLayers.filter(x=>x!==loaded.layerId),enabledSystems:[...new Set([...s.enabledSystems,...loaded.systemIds])],activeSystem:null,view:'Focus',revision:s.revision+1};
  }
  if(s.dissectionId||s.organId&&inOrgan)return {selection:null,pendingAnatomicalId:id,restorePose:null};
  return {restorePose:null,assetId:entry.assetIds[0],selection:null,pendingAnatomicalId:id,hidden:[],hiddenLayers:[],structures:[],error:null,status:'Loading selected structure…',requestRevision:s.requestRevision+1,revision:s.revision+1,view:'Front'};
 });
 },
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
 setAsset:assetId=>set(s=>({dissectionId:null,dissectionContext:null,dissectionHistory:[],organId:null,bodyContext:null,restorePose:null,pendingAnatomicalId:null,assetId,hiddenLayers:[],enabledSystems:[...defaultSystems],activeSystem:assetId==='systems'?defaultSystems[0]:null,selection:null,hidden:[],structures:[],error:null,status:'Loading model…',requestRevision:s.requestRevision+1,revision:s.revision+1,view:'Front'})),
 select:selection=>set({selection,pendingAnatomicalId:null}),toggle:id=>set(s=>({hidden:s.hidden.includes(id)?s.hidden.filter(x=>x!==id):[...s.hidden,id],...(s.dissectionId?{dissectionHistory:[...s.dissectionHistory,s.hidden],selection:s.selection?.id===id&&!s.hidden.includes(id)?null:s.selection,pendingAnatomicalId:null}:{})})),
 camera:view=>set(s=>({restorePose:null,view,revision:s.revision+1})),loaded:(structures,status,error=null)=>set(s=>{
  const target=s.pendingAnatomicalId?structures.find(x=>x.anatomicalId===s.pendingAnatomicalId):undefined;
  const revealIds=new Set(s.dissectionId&&target?structures.filter(part=>part.anatomicalId===target.anatomicalId).map(part=>part.id):[]);
  return {structures,status,error,...(target?{selection:target,pendingAnatomicalId:null,...(s.dissectionId?{hidden:s.hidden.filter(id=>!revealIds.has(id))}:{}),view:'Focus' as const,revision:s.revision+1}:{})};
 }),
 retryFailed:()=>set(s=>({retryRevision:s.retryRevision+1})),
 reset:()=>{
  if(get().dissectionId){get().resetDissection();return;}
  set(s=>({restorePose:null,pendingAnatomicalId:null,selection:null,hiddenLayers:[],hidden:[],enabledSystems:s.assetId==='systems'?[...defaultSystems]:s.enabledSystems,activeSystem:s.assetId==='systems'?defaultSystems[0]:null,view:'Front',revision:s.revision+1}));
 },
}));

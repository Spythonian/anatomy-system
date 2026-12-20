import {create} from 'zustand';
import {microById,type MicroId} from '@/data/anatomy/microscopic';
import {useAssetReview,type CameraPose} from './asset-review';
import type {CameraCommand} from '@/anatomy-engine/camera/commands';
interface MicroState {
 active:boolean;selected:MicroId;originPose:CameraPose|null;labelsVisible:boolean;
 view:CameraCommand;revision:number;
 enter:()=>void;leave:()=>void;navigate:(id:MicroId)=>void;back:()=>void;
 camera:(view:CameraCommand)=>void;toggleLabels:()=>void;reset:()=>void;
}
export const useMicroscopic=create<MicroState>((set,get)=>({
 active:false,selected:'micro:cardiac-tissue',originPose:null,labelsVisible:true,view:'Front',revision:0,
 enter:()=>{
  const origin=useAssetReview.getState();
  if(get().active||origin.organId!=='heart'||origin.dissectionId)return;
  set(s=>({active:true,selected:'micro:cardiac-tissue',originPose:origin.captureCamera?.()??null,view:'Front',labelsVisible:true,revision:s.revision+1}));
 },
 leave:()=>{
  if(!get().active)return;
  const pose=get().originPose;
  useAssetReview.setState(s=>({restorePose:pose,view:'Fit',revision:s.revision+1}));
  set({active:false,originPose:null});
 },
 navigate:id=>{if(microById.has(id))set(s=>({selected:id,view:'Front',revision:s.revision+1}));},
 back:()=>{
  const id=get().selected;
  if(id==='micro:cardiac-tissue')get().leave();
  else get().navigate(id==='micro:cardiomyocyte'?'micro:cardiac-tissue':'micro:cardiomyocyte');
 },
 camera:view=>set(s=>({view,revision:s.revision+1})),
 toggleLabels:()=>set(s=>({labelsVisible:!s.labelsVisible})),
 reset:()=>set(s=>({selected:'micro:cardiac-tissue',labelsVisible:true,view:'Front',revision:s.revision+1})),
}));

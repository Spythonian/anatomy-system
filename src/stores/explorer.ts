import {create} from 'zustand';
import type {CameraCommand} from '@/anatomy-engine/camera/commands';
export type View = CameraCommand;
interface ExplorerState { selected:string|null; hidden:string[]; view:View; revision:number; select:(id:string|null)=>void; toggle:(id:string)=>void; camera:(view:View)=>void; reset:()=>void; }
export const useExplorer=create<ExplorerState>((set)=>({selected:null,hidden:[],view:'Front',revision:0,select:(selected)=>set({selected}),toggle:(id)=>set(s=>({hidden:s.hidden.includes(id)?s.hidden.filter(x=>x!==id):[...s.hidden,id]})),camera:(view)=>set(s=>({view,revision:s.revision+1})),reset:()=>set(s=>({selected:null,hidden:[],view:'Reset',revision:s.revision+1}))}));

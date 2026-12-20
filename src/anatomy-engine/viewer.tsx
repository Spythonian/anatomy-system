'use client';
import {Canvas,useThree} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import {Component,useEffect,useRef,useState,type ReactNode} from 'react';
import type {OrbitControls as Controls} from 'three-stdlib';
import {regions} from '@/data/interaction-model';
import {useExplorer} from '@/stores/explorer';
import dynamic from 'next/dynamic';
const MicroscopicScene=dynamic(()=>import('./microscopic-scene'),{ssr:false});
const AssetScene=dynamic(()=>import('./asset-scene'),{ssr:false});
import {Box3,Vector3} from 'three';
import {applyCameraCommand} from './camera/commands';
import {Button} from '@/components/ui/button';
import {useAssetReview} from '@/stores/asset-review';
function Scene(){
 const selected=useExplorer(s=>s.selected),hidden=useExplorer(s=>s.hidden),select=useExplorer(s=>s.select);
 const view=useExplorer(s=>s.view),revision=useExplorer(s=>s.revision);
 const lastCommand=useRef(-1);const controls=useRef<Controls>(null);const {camera,invalidate}=useThree();
 const size=useThree(s=>s.size);
 useEffect(()=>{
  const focused=view==='Focus'?regions.find(r=>r.id===useExplorer.getState().selected):undefined;
  const box=new Box3();for(const r of focused?[focused]:regions){const center=new Vector3(...r.position),extent=new Vector3(...r.scale);box.expandByPoint(center.clone().sub(extent));box.expandByPoint(center.add(extent));}
  const command=lastCommand.current===revision?'Fit':view;lastCommand.current=revision;
  if(controls.current)applyCameraCommand(camera,controls.current,box,command);invalidate();
 },[view,revision,camera,invalidate,size]);
 return <><ambientLight intensity={1.3}/><directionalLight position={[3,5,5]} intensity={2.4}/><directionalLight position={[-4,1,-2]} intensity={1.5} color="#8eb8bc"/>
 {regions.filter(r=>!hidden.includes(r.id)).map(r=><mesh key={r.id} name={r.id} position={r.position} scale={r.scale} onClick={e=>{e.stopPropagation();select(r.id)}}><sphereGeometry args={[1,32,24]}/><meshStandardMaterial color={selected===r.id?'#e1ac71':'#849fa1'} roughness={.6} metalness={.12}/></mesh>)}
 <gridHelper args={[12,24,'#31454a','#223035']} position={[0,-2.4,0]}/>
 <OrbitControls ref={controls} makeDefault minDistance={1} maxDistance={18} target={[0,.3,0]} enableDamping={false}/></>;
}
class ViewerBoundary extends Component<{children:ReactNode;onRetry:()=>void},{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return {failed:true}}render(){return this.state.failed?<div className="viewer-message" role="alert">The 3D viewer could not start. Navigation remains available.<Button onClick={this.props.onRetry}>Retry viewer</Button></div>:this.props.children}}
function ContextMonitor({onLost}:{onLost:()=>void}){
 const gl=useThree(s=>s.gl);
 useEffect(()=>{const canvas=gl.domElement;const lost=(event:Event)=>{event.preventDefault();onLost();};canvas.addEventListener('webglcontextlost',lost);return()=>canvas.removeEventListener('webglcontextlost',lost);},[gl,onLost]);return null;
}
export default function Viewer({mode='fixture'}:{mode?:'fixture'|'asset'|'microscopic'}){const [supported,setSupported]=useState<boolean|null>(null);const [attempt,setAttempt]=useState(0);const [lost,setLost]=useState(false);const retry=()=>{setLost(false);setAttempt(n=>n+1)};
 useEffect(()=>{const canvas=document.createElement('canvas');const gl=canvas.getContext('webgl2');setSupported(Boolean(gl));gl?.getExtension('WEBGL_lose_context')?.loseContext();},[]);
 if(supported===null)return <div className="viewer-message" role="status">Preparing 3D viewer…</div>;
 if(!supported)return <div className="viewer-message" role="alert">{mode==='asset'?'WebGL 2 is unavailable. Use a browser with WebGL 2 support to review these assets.':mode==='microscopic'?'WebGL 2 is unavailable. Use the named microscopic controls to explore the referenced information.':'WebGL 2 is unavailable. Region selection remains available in the navigation panel.'}</div>;
 if(lost)return <div className="viewer-message" role="alert">The graphics connection was lost. Navigation remains available.<Button onClick={retry}>Retry viewer</Button></div>;
 return <ViewerBoundary key={attempt} onRetry={retry}><Canvas frameloop="demand" dpr={[1,1.5]} camera={{position:[0,.3,8.5],fov:44,near:.001,far:30}} aria-label={mode==='asset'?'BodyParts3D anatomical model':mode==='microscopic'?'Schematic microscopic teaching diagram, not to scale':'Temporary human-shaped interaction model'} onPointerMissed={()=>mode==='asset'?useAssetReview.getState().select(null):mode==='fixture'?useExplorer.getState().select(null):undefined}><ContextMonitor onLost={()=>setLost(true)}/>{mode==='asset'?<AssetScene/>:mode==='microscopic'?<MicroscopicScene/>:<Scene/>}</Canvas></ViewerBoundary>;
}

'use client';
import {useEffect,useMemo,useRef} from 'react';
import {useThree} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import {Box3,CanvasTexture,SRGBColorSpace,Vector3} from 'three';
import type {OrbitControls as Controls} from 'three-stdlib';
import {microById,type MicroId} from '@/data/anatomy/microscopic';
import {useMicroscopic} from '@/stores/microscopic';
import {applyCameraCommand} from './camera/commands';

function Label({id,position}:{id:MicroId;position:[number,number,number]}){
 const visible=useMicroscopic(s=>s.labelsVisible),navigate=useMicroscopic(s=>s.navigate);
 // Keep labels inside WebGL so graphics-loss cleanup does not race DOM portals.
 // The navigation panel supplies matching keyboard-accessible named controls.
 const texture=useMemo(()=>{
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;
  const ctx=canvas.getContext('2d')!;
  ctx.fillStyle='#162125';ctx.fillRect(0,0,512,96);ctx.strokeStyle='#c2d9d7';ctx.lineWidth=4;ctx.strokeRect(2,2,508,92);
  ctx.fillStyle='#e4ecee';ctx.font='36px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(microById.get(id)!.name,256,48);
  const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;return map;
 },[id]);
 useEffect(()=>()=>texture.dispose(),[texture]);
 return visible?<sprite name={`label:${id}`} position={position} scale={[1.8,.34,1]} onClick={e=>{e.stopPropagation();navigate(id)}}><spriteMaterial map={texture} depthTest={false} depthWrite={false}/></sprite>:null;
}
function CellSymbol({position=[0,0,0],detail=false}:{position?:[number,number,number];detail?:boolean}){
 const navigate=useMicroscopic(s=>s.navigate);
 return <group position={position} onClick={e=>{e.stopPropagation();navigate('micro:cardiomyocyte')}}>
  <mesh name="micro:cardiomyocyte" scale={[2.6,.47,.3]}><sphereGeometry args={[1,24,16]}/><meshStandardMaterial color="#b76f76"/></mesh>
  {[-1,1].map(side=><mesh key={side} position={[side*1.8,.48,-.06]} rotation={[0,0,side*-.55]} scale={[.8,.27,.22]}><sphereGeometry args={[1,16,12]}/><meshStandardMaterial color="#b76f76"/></mesh>)}
  {Array.from({length:13},(_,i)=><mesh key={i} position={[(i-6)*.32,0,.29]}><boxGeometry args={[.035,.65,.035]}/><meshStandardMaterial color="#e3b1a2"/></mesh>)}
  <mesh name="micro:nucleus" position={[0,0,.42]} scale={[.42,.25,.16]} onClick={e=>{e.stopPropagation();navigate(detail?'micro:nucleus':'micro:cardiomyocyte')}}><sphereGeometry args={[1,24,16]}/><meshStandardMaterial color="#a197cc"/></mesh>
  {detail&&<>
   {[-1.6,-.85,.85,1.6].map((x,i)=><mesh name="micro:mitochondrion" key={x} position={[x,i%2?.16:-.16,.4]} scale={[.25,.1,.1]} onClick={e=>{e.stopPropagation();navigate('micro:mitochondrion')}}><sphereGeometry args={[1,20,12]}/><meshStandardMaterial color="#d9ad64"/></mesh>)}
   <mesh name="micro:sarcolemma" position={[0,-.51,0]} onClick={e=>{e.stopPropagation();navigate('micro:sarcolemma')}}><boxGeometry args={[4.2,.065,.09]}/><meshStandardMaterial color="#77b8bd"/></mesh>
   <Label id="micro:nucleus" position={[0,.9,.45]}/><Label id="micro:mitochondrion" position={[1.5,-.9,.4]}/><Label id="micro:sarcolemma" position={[-1.4,-.9,0]}/>
  </>}
 </group>;
}
function Mitochondrion(){
 return <group>
  <mesh scale={[2,1,.6]}><sphereGeometry args={[1,40,24,0,Math.PI*2,Math.PI/2,Math.PI/2]}/><meshStandardMaterial color="#d9ad64" side={2}/></mesh>
  {[-1.3,-.8,-.3,.3,.8,1.3].map((x,i)=><mesh key={x} position={[x,0,.05]} rotation={[0,0,i%2?.22:-.22]}><boxGeometry args={[.09,1.1,.32]}/><meshStandardMaterial color="#b48044"/></mesh>)}
 </group>;
}
export default function MicroscopicScene(){
 const selected=useMicroscopic(s=>s.selected),view=useMicroscopic(s=>s.view),revision=useMicroscopic(s=>s.revision);
 const controls=useRef<Controls>(null),lastRevision=useRef(-1);
 const {camera,invalidate,size}=useThree();
 useEffect(()=>{
  const bounds=selected==='micro:cardiac-tissue'?new Box3(new Vector3(-3,-2.7,-.6),new Vector3(3,2.7,.9)):new Box3(new Vector3(-3,-1.3,-1),new Vector3(3,1.3,1));
  if(controls.current)applyCameraCommand(camera,controls.current,bounds,lastRevision.current===revision?'Fit':view);
  lastRevision.current=revision;invalidate();
 },[selected,view,revision,camera,invalidate,size]);
 return <>
  <ambientLight intensity={1.5}/><directionalLight position={[3,5,6]} intensity={2}/><directionalLight position={[-3,1,-4]} intensity={1.2}/>
  {selected==='micro:cardiac-tissue'?<><CellSymbol position={[-.3,1.7,0]}/><CellSymbol/><CellSymbol position={[.3,-1.7,0]}/><Label id="micro:cardiomyocyte" position={[0,2.65,.5]}/></>:
   selected==='micro:cardiomyocyte'||selected==='micro:sarcolemma'?<CellSymbol detail/>:
   selected==='micro:mitochondrion'?<Mitochondrion/>:
   <mesh scale={[1.8,1.1,.85]}><sphereGeometry args={[1,40,24]}/><meshStandardMaterial color="#a197cc"/></mesh>}
  <OrbitControls ref={controls} makeDefault enableDamping={false}/>
 </>;
}

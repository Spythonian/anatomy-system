'use client';
import {useEffect} from 'react';
import {useThree} from '@react-three/fiber';
import {PMREMGenerator} from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

/** A small, locally generated studio environment supplies broad highlights.
 * Generated once per viewer, with no remote HDR, shadow or per-frame passes.
 */
export default function AnatomicalLighting(){
 const {gl,scene,invalidate}=useThree();
 useEffect(()=>{
  const previous=scene.environment,previousIntensity=scene.environmentIntensity;
  const room=new RoomEnvironment(),generator=new PMREMGenerator(gl);
  const environment=generator.fromScene(room,.04);
  room.dispose();generator.dispose();scene.environment=environment.texture;scene.environmentIntensity=.18;invalidate();
  return()=>{if(scene.environment===environment.texture){scene.environment=previous;scene.environmentIntensity=previousIntensity;}environment.dispose();};
 },[gl,scene,invalidate]);
 return <>
  <ambientLight intensity={.12}/>
  <hemisphereLight args={['#fff8ef','#43323b',.4]}/>
  <directionalLight position={[3,4,5]} intensity={2.4} color="#fff1e5"/>
  <directionalLight position={[-4,1,3]} intensity={.65} color="#e6ecff"/>
  <directionalLight position={[-3,3,-5]} intensity={1.1} color="#ffd5c5"/>
 </>;
}

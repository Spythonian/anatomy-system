'use client';
import {useEffect} from 'react';
import {useThree} from '@react-three/fiber';
import {
 ACESFilmicToneMapping,Color,DataTexture,EquirectangularReflectionMapping,
 PMREMGenerator,SRGBColorSpace,
} from 'three';

/** A small, locally generated warm-to-cool studio gradient probe supplies soft
 * organic highlights without remote HDR assets, shadows or per-frame passes.
 */
function buildWarmStudioProbe(){
 const width=16,height=32,data=new Uint8Array(width*height*4);
 const top=new Color('#fff7f0'),bottom=new Color('#5c4640'),mixed=new Color();
 for(let y=0;y<height;y++){
  mixed.copy(bottom).lerp(top,Math.pow(1-y/(height-1),.7)).convertLinearToSRGB();
  for(let x=0;x<width;x++){
   const i=(y*width+x)*4;
   data[i]=mixed.r*255;data[i+1]=mixed.g*255;data[i+2]=mixed.b*255;data[i+3]=255;
  }
 }
 const source=new DataTexture(data,width,height);
 source.mapping=EquirectangularReflectionMapping;
 source.colorSpace=SRGBColorSpace;
 source.needsUpdate=true;
 return source;
}

export default function AnatomicalLighting(){
 const {gl,scene,invalidate}=useThree();
 useEffect(()=>{
  const previous=scene.environment,previousIntensity=scene.environmentIntensity;
  const previousToneMapping=gl.toneMapping,previousExposure=gl.toneMappingExposure;
  const probe=buildWarmStudioProbe(),generator=new PMREMGenerator(gl);
  const environment=generator.fromEquirectangular(probe);
  probe.dispose();generator.dispose();
  scene.environment=environment.texture;
  scene.environmentIntensity=.36;
  gl.toneMapping=ACESFilmicToneMapping;
  gl.toneMappingExposure=1.02;
  invalidate();
  return()=>{
   if(scene.environment===environment.texture){
    scene.environment=previous;
    scene.environmentIntensity=previousIntensity;
   }
   gl.toneMapping=previousToneMapping;
   gl.toneMappingExposure=previousExposure;
   environment.dispose();
  };
 },[gl,scene,invalidate]);
 return <>
  <ambientLight intensity={.2} color="#ffffff"/>
  <hemisphereLight args={['#fff9f2','#34262e',.45]}/>
  <directionalLight position={[4.8,6.5,6.8]} intensity={3.0} color="#fff6ef"/>
  <directionalLight position={[-4.5,1.2,5.2]} intensity={.7} color="#e6ecff"/>
  <directionalLight position={[-4,3.5,-5.5]} intensity={1.4} color="#ffc2b6"/>
  <directionalLight position={[-3,-2.2,3.5]} intensity={.35} color="#ff9e92"/>
 </>;
}

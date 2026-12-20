import {Data3DTexture,LinearFilter,LinearMipmapLinearFilter,RepeatWrapping} from 'three';

// Original, illustrative material grain. It contains no anatomical landmarks,
// vessel paths or tissue measurements. Three-dimensional coordinates avoid UV
// seams and keep the same treatment on a prepared window and its remainder.
function lattice(x:number,y:number,z:number,period:number,seed:number):number {
 let value=(x%period)*374761393+(y%period)*668265263+(z%period)*2147483647+seed;
 value=Math.imul(value^(value>>>13),1274126177);
 return ((value^(value>>>16))>>>0)/4294967295;
}
const smooth=(t:number)=>t*t*(3-2*t);
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
function noise(x:number,y:number,z:number,period:number,seed:number):number {
 const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z);
 const u=smooth(x-ix),v=smooth(y-iy),w=smooth(z-iz);
 const plane=(dz:number)=>mix(
  mix(lattice(ix,iy,iz+dz,period,seed),lattice(ix+1,iy,iz+dz,period,seed),u),
  mix(lattice(ix,iy+1,iz+dz,period,seed),lattice(ix+1,iy+1,iz+dz,period,seed),u),v);
 return mix(plane(0),plane(1),w);
}
function buildSurfaceData():Uint8Array {
 const size=64,data=new Uint8Array(size*size*size*4);
 for(let z=0;z<size;z++)for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const offset=((z*size+y)*size+x)*4;
  // Broad colour, fine roughness and micro-height occupy separate channels.
  data[offset]=Math.round(noise(x*4/size,y*4/size,z*4/size,4,17)*255);
  data[offset+1]=Math.round(noise(x*12/size,y*12/size,z*12/size,12,71)*255);
  data[offset+2]=Math.round(noise(x*20/size,y*20/size,z*20/size,20,137)*255);
  data[offset+3]=255;
 }
 return data;
}
let cachedData:Uint8Array|undefined;
function createSurfaceTexture():Data3DTexture {
 // Retain only the 1 MiB CPU pixels between sessions; GPU objects are released.
 const texture=new Data3DTexture(cachedData??=buildSurfaceData(),64,64,64);
 texture.name='Illustrative anatomy surface grain';
 texture.wrapS=texture.wrapT=texture.wrapR=RepeatWrapping;
 texture.magFilter=LinearFilter;texture.minFilter=LinearMipmapLinearFilter;
 texture.generateMipmaps=true;texture.needsUpdate=true;
 return texture;
}

let shared:Data3DTexture|null=null,users=0;
/** Share one 1 MiB base texture across arriving batches, release on last exit. */
export function acquireSurfaceTexture():{texture:Data3DTexture;release:()=>void} {
 const texture=shared??=createSurfaceTexture();users++;let released=false;
 return {texture,release:()=>{if(released)return;released=true;if(--users===0){texture.dispose();shared=null;}}};
}

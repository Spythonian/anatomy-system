import {
 Box3,BufferAttribute,BufferGeometry,Color,DataTexture,DoubleSide,FloatType,
 Matrix3,Mesh,MeshPhysicalMaterial,MeshStandardMaterial,RGBAFormat,Sphere,Vector3,
 type Intersection,type Raycaster,
} from 'three';
import type {StructureSelection} from '@/stores/asset-review';

export interface BatchEntry {mesh:Mesh;selection:StructureSelection;color:string;roughness?:number;}
interface BatchPart {selection:StructureSelection;bounds:Box3;picker:Mesh;visible:boolean;}

/** Compute normalized per-vertex concavity/curvature in [-1, 1] (+1 = concave
 * sulcus/crevice, -1 = convex ridge) using zero-allocation unrolled edge
 * dot(normal, dir) and 2 triangle-Laplacian smoothing passes blended 50/50 with
 * raw 1-ring curvature to preserve sharp narrow sulci and muscle grooves.
 */
function computeCreviceAttribute(
 positions:Float32Array,
 normals:Float32Array,
 indices:Uint16Array|Uint32Array,
 vertexCount:number,
 indexCount:number,
):Int8Array {
 const curv=new Float32Array(vertexCount),scratch=new Float32Array(vertexCount);
 const edgeCount=new Uint16Array(vertexCount),triCount=new Uint16Array(vertexCount);
 for(let i=0;i<indexCount;i+=3){
  const a=indices[i],b=indices[i+1],c=indices[i+2];
  triCount[a]++;triCount[b]++;triCount[c]++;
  const a3=a*3,b3=b*3,c3=c*3;
  const ax=positions[a3],ay=positions[a3+1],az=positions[a3+2];
  const bx=positions[b3],by=positions[b3+1],bz=positions[b3+2];
  const cx=positions[c3],cy=positions[c3+1],cz=positions[c3+2];
  let dx=bx-ax,dy=by-ay,dz=bz-az;
  let len=Math.sqrt(dx*dx+dy*dy+dz*dz);
  if(len>1e-8){
   const inv=1/len,ux=dx*inv,uy=dy*inv,uz=dz*inv;
   curv[a]+=normals[a3]*ux+normals[a3+1]*uy+normals[a3+2]*uz;
   curv[b]-=normals[b3]*ux+normals[b3+1]*uy+normals[b3+2]*uz;
   edgeCount[a]++;edgeCount[b]++;
  }
  dx=cx-bx;dy=cy-by;dz=cz-bz;
  len=Math.sqrt(dx*dx+dy*dy+dz*dz);
  if(len>1e-8){
   const inv=1/len,ux=dx*inv,uy=dy*inv,uz=dz*inv;
   curv[b]+=normals[b3]*ux+normals[b3+1]*uy+normals[b3+2]*uz;
   curv[c]-=normals[c3]*ux+normals[c3+1]*uy+normals[c3+2]*uz;
   edgeCount[b]++;edgeCount[c]++;
  }
  dx=ax-cx;dy=ay-cy;dz=az-cz;
  len=Math.sqrt(dx*dx+dy*dy+dz*dz);
  if(len>1e-8){
   const inv=1/len,ux=dx*inv,uy=dy*inv,uz=dz*inv;
   curv[c]+=normals[c3]*ux+normals[c3+1]*uy+normals[c3+2]*uz;
   curv[a]-=normals[a3]*ux+normals[a3+1]*uy+normals[a3+2]*uz;
   edgeCount[c]++;edgeCount[a]++;
  }
 }
 for(let v=0;v<vertexCount;v++)if(edgeCount[v]>0)curv[v]/=edgeCount[v];
 const rawCurv=new Float32Array(curv);
 for(let pass=0;pass<2;pass++){
  scratch.fill(0);
  for(let i=0;i<indexCount;i+=3){
   const a=indices[i],b=indices[i+1],c=indices[i+2];
   const avg=(curv[a]+curv[b]+curv[c])*(1/3);
   scratch[a]+=avg;scratch[b]+=avg;scratch[c]+=avg;
  }
  for(let v=0;v<vertexCount;v++){
   const n=triCount[v];
   if(n>0)curv[v]=curv[v]*.25+(scratch[v]/n)*.75;
  }
 }
 const crevices=new Int8Array(vertexCount);
 for(let v=0;v<vertexCount;v++){
  const blended=.5*rawCurv[v]+.5*curv[v];
  const scaled=Math.max(-1,Math.min(1,blended*10));
  crevices[v]=Math.round(scaled*127);
 }
 return crevices;
}

/** One draw per arriving asset, with immutable registered geometry. CPU pickers
 * share the merged buffers; they never enter the render tree or upload copies.
 * Visibility and selection use a small texture, rather than rebuilding meshes.
 */
export class AnatomyBatch extends Mesh<BufferGeometry,MeshPhysicalMaterial> {
 readonly parts:BatchPart[];
 readonly stateTexture:DataTexture;
 private readonly stateData:Float32Array;
 private disposed=false;

 constructor(entries:BatchEntry[],highlight:string){
  let vertexCount=0,indexCount=0;
  for(const {mesh} of entries){
   const geometry=mesh.geometry,material=mesh.material;
   if(Array.isArray(material)||!(material instanceof MeshStandardMaterial)||material.map||material.normalMap||material.roughnessMap||material.metalnessMap||material.aoMap||material.emissiveMap||material.bumpMap||material.displacementMap||material.lightMap||material.envMap||material.alphaMap||material.transparent||material.side!==DoubleSide||'isSkinnedMesh' in mesh||'isInstancedMesh' in mesh||Object.keys(geometry.morphAttributes).length){
    throw Error('This model requires materials or deformation unsupported by anatomy batching');
   }
   if(!geometry.attributes.position||!geometry.attributes.normal||geometry.attributes.position.count!==geometry.attributes.normal.count)throw Error('Batch geometry requires positions and normals');
   vertexCount+=geometry.attributes.position.count;indexCount+=geometry.index?.count??geometry.attributes.position.count;
  }
  if(entries.length>2048)throw Error('Batch exceeds supported anatomical component count');
  if(!entries.length||indexCount%3)throw Error('Batch requires complete anatomical triangles');
  const positions=new Float32Array(vertexCount*3),normals=new Float32Array(vertexCount*3);
  const slots=entries.length<=256?new Uint8Array(vertexCount):new Uint16Array(vertexCount);
  const indices=vertexCount<=65535?new Uint16Array(indexCount):new Uint32Array(indexCount);
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new BufferAttribute(positions,3));
  geometry.setAttribute('normal',new BufferAttribute(normals,3));
  geometry.setAttribute('anatomyPart',new BufferAttribute(slots,1));
  geometry.setIndex(new BufferAttribute(indices,1));
  // Row one: base colour + visibility/selection. Row two: surface roughness.
  // Material variation stays per component without extra draws or vertex data.
  const width=2**Math.ceil(Math.log2(entries.length)),stateData=new Float32Array(width*4*2);
  const stateTexture=new DataTexture(stateData,width,2,RGBAFormat,FloatType);
  const material=new MeshPhysicalMaterial({color:'#ffffff',roughness:1,metalness:0,clearcoat:.32,clearcoatRoughness:.30,side:DoubleSide});
  const parts:BatchPart[]=[],point=new Vector3(),normal=new Vector3(),normalMatrix=new Matrix3();
  let vertexOffset=0,indexOffset=0;
  entries.forEach(({mesh,selection,color,roughness=.54},slot)=>{
   const source=mesh.geometry,position=source.attributes.position,norm=source.attributes.normal;
   const count=source.index?.count??position.count,bounds=new Box3();
   normalMatrix.getNormalMatrix(mesh.matrixWorld);
   for(let i=0;i<position.count;i++){
    point.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld);
    normal.fromBufferAttribute(norm,i).applyNormalMatrix(normalMatrix);
    point.toArray(positions,(vertexOffset+i)*3);normal.toArray(normals,(vertexOffset+i)*3);
    slots[vertexOffset+i]=slot;bounds.expandByPoint(point);
   }
   const mirrored=mesh.matrixWorld.determinant()<0;
   for(let i=0;i<count;i+=3){
    for(let corner=0;corner<3;corner++){
     const sourceIndex=i+(mirrored&&corner>0?3-corner:corner);
     indices[indexOffset+i+corner]=vertexOffset+(source.index?source.index.getX(sourceIndex):sourceIndex);
    }
   }
   // Restricted drawRange and bounds make picking visit only this component's
   // triangles. All picker attributes reference the one merged allocation.
   const pickGeometry=new BufferGeometry();
   pickGeometry.setAttribute('position',geometry.attributes.position);
   pickGeometry.setAttribute('normal',geometry.attributes.normal);
   pickGeometry.setIndex(geometry.index);pickGeometry.setDrawRange(indexOffset,count);
   pickGeometry.boundingBox=bounds;pickGeometry.boundingSphere=bounds.getBoundingSphere(new Sphere());
   const picker=new Mesh(pickGeometry,material);picker.matrixAutoUpdate=false;
   parts.push({selection,bounds,picker,visible:false});
   new Color(color).toArray(stateData,slot*4);
   stateData[(width+slot)*4]=Math.min(.85,Math.max(.22,roughness));
   vertexOffset+=position.count;indexOffset+=count;
  });
  const crevices=computeCreviceAttribute(positions,normals,indices,vertexCount,indexCount);
  geometry.setAttribute('anatomyCrevice',new BufferAttribute(crevices,1,true));
  geometry.computeBoundingBox();geometry.computeBoundingSphere();
  material.onBeforeCompile=shader=>{
   shader.uniforms.anatomyState={value:stateTexture};
   shader.uniforms.anatomyStateWidth={value:width};
   shader.uniforms.anatomySelection={value:new Color(highlight)};
   shader.vertexShader=`attribute float anatomyPart;
attribute float anatomyCrevice;
uniform sampler2D anatomyState;
uniform float anatomyStateWidth;
uniform vec3 anatomySelection;
varying vec3 anatomyColor;
varying float anatomyVisible;
varying float anatomyRoughness;
varying float vAnatomyCrevice;
varying vec3 vAnatomyPos;
`+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vec4 anatomy = texture2D(anatomyState, vec2((anatomyPart + 0.5) / anatomyStateWidth, 0.25));
    anatomyRoughness = texture2D(anatomyState, vec2((anatomyPart + 0.5) / anatomyStateWidth, 0.75)).r;
    anatomyColor = anatomy.a > 1.5 ? anatomySelection : anatomy.rgb;
    anatomyVisible = anatomy.a;
    vAnatomyCrevice = anatomyCrevice;
    vAnatomyPos = transformed;`);
   shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
    if (anatomyVisible < 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);`);
   shader.fragmentShader=`varying vec3 anatomyColor;
varying float anatomyVisible;
varying float anatomyRoughness;
varying float vAnatomyCrevice;
varying vec3 vAnatomyPos;
float anatomyHash(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
float anatomyNoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float n000 = anatomyHash(i);
  float n100 = anatomyHash(i + vec3(1.0, 0.0, 0.0));
  float n010 = anatomyHash(i + vec3(0.0, 1.0, 0.0));
  float n110 = anatomyHash(i + vec3(1.0, 1.0, 0.0));
  float n001 = anatomyHash(i + vec3(0.0, 0.0, 1.0));
  float n101 = anatomyHash(i + vec3(1.0, 0.0, 1.0));
  float n011 = anatomyHash(i + vec3(0.0, 1.0, 1.0));
  float n111 = anatomyHash(i + vec3(1.0, 1.0, 1.0));
  float nx00 = mix(n000, n100, f.x);
  float nx10 = mix(n010, n110, f.x);
  float nx01 = mix(n001, n101, f.x);
  float nx11 = mix(n011, n111, f.x);
  float nxy0 = mix(nx00, nx10, f.y);
  float nxy1 = mix(nx01, nx11, f.y);
  return mix(nxy0, nxy1, f.z);
}
float anatomyFbm(vec3 p) {
  float v = 0.5 * anatomyNoise(p);
  p = p * 2.07 + vec3(13.1, 7.7, 19.3);
  v += 0.25 * anatomyNoise(p);
  p = p * 2.03 + vec3(5.3, 17.9, 11.1);
  v += 0.125 * anatomyNoise(p);
  return v / 0.875;
}
`+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
    if (anatomyVisible < 0.5) discard;
    float anatomyUnselected = 1.0 - step(1.5, anatomyVisible);
    float anatomyWetness = clamp((0.50 - anatomyRoughness) * 5.0, 0.0, 1.0);
    float anatomySulcus = smoothstep(-0.02, 0.44, vAnatomyCrevice);
    float anatomyRidge = smoothstep(0.04, 0.65, -vAnatomyCrevice);
    float anatomyFbmVal = anatomyFbm(vAnatomyPos * 40.0);
    float anatomyFbmFine = anatomyFbm(vAnatomyPos * 110.0 + vec3(4.3, 9.1, 2.7));
    float anatomyMottle = mix(anatomyFbmVal, anatomyFbmFine, 0.35) - 0.5;`);
   shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 tissueColor = anatomyColor;
    if (anatomyUnselected > 0.5) {
     float warmTissue = smoothstep(0.05, 0.24, tissueColor.r - tissueColor.b);
     float warmWet = warmTissue * smoothstep(0.0, 0.35, anatomyWetness);
     vec3 warmCrevice = tissueColor * vec3(0.18, 0.05, 0.055);
     vec3 dryWarmCrevice = tissueColor * vec3(0.48, 0.41, 0.38);
     vec3 coolCrevice = tissueColor * 0.38;
     vec3 creviceColor = mix(coolCrevice, mix(dryWarmCrevice, warmCrevice, warmWet), warmTissue);
     tissueColor = mix(tissueColor, creviceColor, anatomySulcus * 0.94);
     vec3 ridgeLift = mix(vec3(0.08), vec3(0.16, 0.12, 0.11), warmTissue);
     tissueColor *= 1.0 + anatomyRidge * ridgeLift * (0.45 + 0.55 * anatomyWetness);
     vec3 mottleTint = mix(vec3(0.07), vec3(0.18, 0.11, 0.10), warmTissue);
     tissueColor *= 1.0 + anatomyMottle * mottleTint * (0.35 + 0.65 * anatomyWetness);
    }
    diffuseColor.rgb *= tissueColor;`);
   shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    float modulatedRoughness = anatomyRoughness;
    if (anatomyUnselected > 0.5) {
     modulatedRoughness += anatomySulcus * 0.26 - anatomyRidge * 0.08 + anatomyMottle * 0.10;
    }
    roughnessFactor = clamp(modulatedRoughness, 0.18, 0.92);`);
   shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    if (anatomyUnselected > 0.5 && anatomyWetness > 0.0) {
     vec3 anatomyViewDir = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);
     float anatomyFresnel = pow(1.0 - abs(dot(normalize(normal), anatomyViewDir)), 2.6);
     float warmRim = smoothstep(0.05, 0.24, anatomyColor.r - anatomyColor.b);
     vec3 rimColor = mix(diffuseColor.rgb * 1.25, mix(diffuseColor.rgb * 1.25, vec3(0.95, 0.44, 0.42), 0.35), warmRim);
     float sulcusAtten = 1.0 - anatomySulcus * 0.80;
     totalEmissiveRadiance += rimColor * anatomyFresnel * 0.16 * anatomyWetness * sulcusAtten;
    }`);
   shader.fragmentShader=shader.fragmentShader.replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
    #ifdef USE_CLEARCOAT
     float anatomyClearcoatMask = anatomyWetness * (1.0 - smoothstep(-0.01, 0.42, vAnatomyCrevice)) * anatomyUnselected;
     material.clearcoat *= anatomyClearcoatMask;
     material.clearcoatRoughness = clamp(material.clearcoatRoughness + anatomyMottle * 0.10 - anatomyRidge * 0.06, 0.18, 0.65);
    #endif`);
  };
  material.customProgramCacheKey=()=>'anatomy-batch-v4';
  super(geometry,material);
  this.parts=parts;this.stateTexture=stateTexture;this.stateData=stateData;
  this.visible=false;
 }

 updateState(isVisible:(selection:StructureSelection)=>boolean,selectedId?:string){
  let changed=false,visible=false;
  this.parts.forEach((part,slot)=>{
   part.visible=isVisible(part.selection);visible ||= part.visible;
   const state=part.visible?(part.selection.id===selectedId?2:1):0;
   if(this.stateData[slot*4+3]!==state){this.stateData[slot*4+3]=state;changed=true;}
  });
  this.visible=visible;if(changed)this.stateTexture.needsUpdate=true;
 }

 visibleBounds(target:Box3,selectedId?:string){
  for(const part of this.parts)if(part.visible&&(!selectedId||part.selection.id===selectedId))target.union(part.bounds);
 }

 selectionAt(slot:number|undefined){return slot===undefined?undefined:this.parts[slot]?.selection;}

 override raycast(raycaster:Raycaster,intersections:Intersection[]){
  if(!this.visible||this.disposed)return;
  this.parts.forEach((part,slot)=>{
   if(!part.visible)return;
   part.picker.matrixWorld.copy(this.matrixWorld);
   const hits:Intersection[]=[];part.picker.raycast(raycaster,hits);
   // Return the rendered batch to R3F so events bubble to the shared scene.
   for(const hit of hits)intersections.push({...hit,object:this,instanceId:slot});
  });
 }

 dispose(){
  if(this.disposed)return;this.disposed=true;
  this.removeFromParent();
  for(const part of this.parts)part.picker.geometry.dispose();
  this.geometry.dispose();this.material.dispose();this.stateTexture.dispose();
  this.parts.length=0;
 }
}

import {
 Box3,BufferAttribute,BufferGeometry,Color,DataTexture,DoubleSide,FloatType,
 Matrix3,Mesh,MeshPhysicalMaterial,MeshStandardMaterial,RGBAFormat,Sphere,Vector3,
 type Intersection,type Raycaster,
} from 'three';
import type {StructureSelection} from '@/stores/asset-review';
import {acquireSurfaceTexture} from './surface-texture.ts';

export interface BatchEntry {mesh:Mesh;selection:StructureSelection;color:string;roughness?:number;surface?:number;}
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
 private readonly surface:ReturnType<typeof acquireSurfaceTexture>;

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
  // Row one: base colour + visibility/selection. Row two: roughness + grain strength.
  // Material variation stays per component without extra draws or vertex data.
  const width=2**Math.ceil(Math.log2(entries.length)),stateData=new Float32Array(width*4*2);
  const stateTexture=new DataTexture(stateData,width,2,RGBAFormat,FloatType);
  const material=new MeshPhysicalMaterial({color:'#ffffff',roughness:1,metalness:0,clearcoat:.18,clearcoatRoughness:.48,side:DoubleSide});
  const parts:BatchPart[]=[],point=new Vector3(),normal=new Vector3(),normalMatrix=new Matrix3();
  let vertexOffset=0,indexOffset=0;
  entries.forEach(({mesh,selection,color,roughness=.54,surface=.5},slot)=>{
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
   stateData[(width+slot)*4+1]=Math.min(1,Math.max(0,surface));
   vertexOffset+=position.count;indexOffset+=count;
  });
  const crevices=computeCreviceAttribute(positions,normals,indices,vertexCount,indexCount);
  geometry.setAttribute('anatomyCrevice',new BufferAttribute(crevices,1,true));
  geometry.computeBoundingBox();geometry.computeBoundingSphere();
  const surface=acquireSurfaceTexture();
  material.onBeforeCompile=shader=>{
   shader.uniforms.anatomySurfaceMap={value:surface.texture};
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
varying float anatomySurfaceStrength;
varying float vAnatomyCrevice;
varying vec3 vAnatomyPos;
`+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vec4 anatomy = texture2D(anatomyState, vec2((anatomyPart + 0.5) / anatomyStateWidth, 0.25));
    vec2 surfaceProfile = texture2D(anatomyState, vec2((anatomyPart + 0.5) / anatomyStateWidth, 0.75)).rg;
    anatomyRoughness = surfaceProfile.r;
    anatomySurfaceStrength = surfaceProfile.g;
    anatomyColor = anatomy.a > 1.5 ? anatomySelection : anatomy.rgb;
    anatomyVisible = anatomy.a;
    vAnatomyCrevice = anatomyCrevice;
    vAnatomyPos = transformed;`);
   shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
    if (anatomyVisible < 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);`);
   shader.fragmentShader=`varying vec3 anatomyColor;
varying float anatomyVisible;
varying float anatomyRoughness;
varying float anatomySurfaceStrength;
varying float vAnatomyCrevice;
varying vec3 vAnatomyPos;
uniform highp sampler3D anatomySurfaceMap;
`+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
    if (anatomyVisible < 0.5) discard;
    float anatomyUnselected = 1.0 - step(1.5, anatomyVisible);
    float anatomyWetness = clamp((0.50 - anatomyRoughness) * 5.0, 0.0, 1.0);
    float anatomySulcus = smoothstep(0.01, 0.34, vAnatomyCrevice) * anatomySurfaceStrength;
    float anatomyRidge = smoothstep(0.04, 0.65, -vAnatomyCrevice) * anatomySurfaceStrength;
    vec3 anatomyGrain = texture(anatomySurfaceMap, vAnatomyPos * 12.0).rgb;
    float anatomyMottle = (anatomyGrain.r - 0.5) * anatomySurfaceStrength;`);
   shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 tissueColor = anatomyColor;
    if (anatomyUnselected > 0.5) {
     float warmTissue = smoothstep(0.05, 0.24, tissueColor.r - tissueColor.b);
     float warmWet = warmTissue * smoothstep(0.0, 0.35, anatomyWetness);
     vec3 warmCrevice = tissueColor * vec3(0.18, 0.05, 0.055);
     vec3 dryWarmCrevice = tissueColor * vec3(0.48, 0.41, 0.38);
     vec3 coolCrevice = tissueColor * 0.38;
     vec3 creviceColor = mix(coolCrevice, mix(dryWarmCrevice, warmCrevice, warmWet), warmTissue);
     tissueColor = mix(tissueColor, creviceColor, anatomySulcus * 0.75);
     vec3 ridgeLift = mix(vec3(0.08), vec3(0.16, 0.12, 0.11), warmTissue);
     tissueColor *= 1.0 + anatomyRidge * ridgeLift * (0.45 + 0.55 * anatomyWetness);
     vec3 mottleTint = mix(vec3(0.07), vec3(0.65, 0.38, 0.30), warmTissue);
     tissueColor *= 1.0 + anatomyMottle * mottleTint * (0.35 + 0.65 * anatomyWetness);
    }
    diffuseColor.rgb *= tissueColor;`);
   shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    float modulatedRoughness = anatomyRoughness;
    if (anatomyUnselected > 0.5) {
     modulatedRoughness += anatomySulcus * 0.26 - anatomyRidge * 0.08 + (anatomyGrain.g - 0.5) * 0.16 * anatomySurfaceStrength;
    }
    roughnessFactor = clamp(modulatedRoughness, 0.18, 0.92);`);
   // Analytic screen derivatives add microscopic relief without moving the
   // source surface. Mipmaps fade it at distance; selection stays untextured.
   shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    float anatomyFineGrain = texture(anatomySurfaceMap, vAnatomyPos * 30.0).b;
    float anatomyHeight = (anatomyFineGrain - 0.5) * 0.00011 * anatomySurfaceStrength * anatomyUnselected;
    vec3 anatomyDx = dFdx(-vViewPosition), anatomyDy = dFdy(-vViewPosition);
    vec3 anatomyRx = cross(anatomyDy, normal), anatomyRy = cross(normal, anatomyDx);
    float anatomyDet = dot(anatomyDx, anatomyRx);
    vec3 anatomyGradient = sign(anatomyDet) * (dFdx(anatomyHeight) * anatomyRx + dFdy(anatomyHeight) * anatomyRy);
    normal = normalize(abs(anatomyDet) * normal - anatomyGradient + normal * 1e-12);`);
   shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    if (anatomyUnselected > 0.5 && anatomyWetness > 0.0) {
     vec3 anatomyViewDir = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);
     float anatomyFresnel = pow(1.0 - abs(dot(normalize(normal), anatomyViewDir)), 2.6);
     float warmRim = smoothstep(0.05, 0.24, anatomyColor.r - anatomyColor.b);
     vec3 rimColor = mix(diffuseColor.rgb * 1.25, mix(diffuseColor.rgb * 1.25, vec3(0.95, 0.44, 0.42), 0.35), warmRim);
     float sulcusAtten = 1.0 - anatomySulcus * 0.80;
     totalEmissiveRadiance += rimColor * anatomyFresnel * 0.06 * anatomyWetness * anatomySurfaceStrength * sulcusAtten;
    }`);
   shader.fragmentShader=shader.fragmentShader.replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
    #ifdef USE_CLEARCOAT
     float anatomyClearcoatMask = anatomyWetness * anatomySurfaceStrength * (1.0 - smoothstep(-0.01, 0.42, vAnatomyCrevice)) * anatomyUnselected;
     material.clearcoat *= anatomyClearcoatMask;
     material.clearcoatRoughness = clamp(material.clearcoatRoughness + anatomyMottle * 0.10 - anatomyRidge * 0.06, 0.18, 0.65);
    #endif`);
  };
  material.customProgramCacheKey=()=>'anatomy-batch-v5';
  super(geometry,material);
  this.parts=parts;this.stateTexture=stateTexture;this.stateData=stateData;this.surface=surface;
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
  this.geometry.dispose();this.material.dispose();this.stateTexture.dispose();this.surface.release();
  this.parts.length=0;
 }
}

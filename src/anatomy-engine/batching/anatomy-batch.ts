import {
 Box3,BufferAttribute,BufferGeometry,Color,DataTexture,DoubleSide,FloatType,
 Matrix3,Mesh,MeshStandardMaterial,RGBAFormat,Sphere,Vector3,
 type Intersection,type Raycaster,
} from 'three';
import type {StructureSelection} from '@/stores/asset-review';

export interface BatchEntry {mesh:Mesh;selection:StructureSelection;color:string;roughness?:number;}
interface BatchPart {selection:StructureSelection;bounds:Box3;picker:Mesh;visible:boolean;}

/** One draw per arriving asset, with immutable registered geometry. CPU pickers
 * share the merged buffers; they never enter the render tree or upload copies.
 * Visibility and selection use a small texture, rather than rebuilding meshes.
 */
export class AnatomyBatch extends Mesh<BufferGeometry,MeshStandardMaterial> {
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
  const material=new MeshStandardMaterial({color:'#ffffff',roughness:1,metalness:0,side:DoubleSide});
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
   stateData[(width+slot)*4]=Math.min(.85,Math.max(.4,roughness));
   vertexOffset+=position.count;indexOffset+=count;
  });
  geometry.computeBoundingBox();geometry.computeBoundingSphere();
  material.onBeforeCompile=shader=>{
   shader.uniforms.anatomyState={value:stateTexture};
   shader.uniforms.anatomyStateWidth={value:width};
   shader.uniforms.anatomySelection={value:new Color(highlight)};
   shader.vertexShader='attribute float anatomyPart; uniform sampler2D anatomyState; uniform float anatomyStateWidth; uniform vec3 anatomySelection; varying vec3 anatomyColor; varying float anatomyVisible; varying float anatomyRoughness;\n'+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vec4 anatomy = texture2D(anatomyState, vec2((anatomyPart + 0.5) / anatomyStateWidth, 0.25));
    anatomyRoughness = texture2D(anatomyState, vec2((anatomyPart + 0.5) / anatomyStateWidth, 0.75)).r;
    anatomyColor = anatomy.a > 1.5 ? anatomySelection : anatomy.rgb;
    anatomyVisible = anatomy.a;`);
   shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
    if (anatomyVisible < 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);`);
   shader.fragmentShader='varying vec3 anatomyColor; varying float anatomyVisible; varying float anatomyRoughness;\n'+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif (anatomyVisible < 0.5) discard;');
   shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb *= anatomyColor;');
   shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor = anatomyRoughness;');
  };
  material.customProgramCacheKey=()=> 'anatomy-batch-v2';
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

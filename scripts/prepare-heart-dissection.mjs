// Prepare reversible wall windows from actual licensed source triangles.
// No new tissue/caps, inferred anatomy, decimation or anatomical approval.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {Box3,Matrix3,Vector3} from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';
const check=process.argv.includes('--check');
await Promise.all([MeshoptDecoder.ready,MeshoptEncoder.ready]);
const original=fs.readFileSync('public/models/bodyparts3d/heart.glb');
const manifest=JSON.parse(fs.readFileSync('public/data/anatomy/heart.json'));
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(original.buffer.slice(original.byteOffset,original.byteOffset+original.byteLength),'');
scene.updateWorldMatrix(true,true);
const sha=value=>createHash('sha256').update(value).digest('hex');
const windows=[['bp3d:FMA9531','left-window','Left atrial window'],['bp3d:FMA9457','right-window','Right atrial window']];
const cavityIds=['bp3d:FMA9466','bp3d:FMA9291','bp3d:FMA11359','bp3d:FMA9465'];
const internalIds=['bp3d:FMA7247','bp3d:FMA7265','bp3d:FMA7260','bp3d:FMA7242','bp3d:FMA7238','bp3d:FMA7254','bp3d:FMA7250','bp3d:FMA7264','bp3d:FMA7261','bp3d:FMA7252','bp3d:FMA7243','bp3d:FMA7239','bp3d:FMA7249','bp3d:FMA7253','bp3d:FMA7240','bp3d:FMA7262'];
const groups=[...windows.map(([,id,name])=>({id,name,meshIds:[]})),{id:'remaining-walls',name:'Remaining atrial walls',meshIds:[]},{id:'internal-parts',name:'Valve and papillary components',meshIds:[]},{id:'vessels',name:'Coronary vessels',meshIds:[]},{id:'spaces',name:'Chamber space overlays',meshIds:[]}];
const parts=[],bindings=[],cuts=[];
function area(vertices){return new Vector3().subVectors(vertices[1].p,vertices[0].p).cross(new Vector3().subVectors(vertices[2].p,vertices[0].p)).length()/2;}
function clip(vertices,z,positive){
 const output=[];const inside=v=>positive?v.p.z>=z:v.p.z<=z;
 for(let i=0;i<vertices.length;i++){
  const a=vertices[i],b=vertices[(i+1)%vertices.length],ai=inside(a),bi=inside(b);
  if(ai)output.push(a);
  if(ai!==bi){const t=(z-a.p.z)/(b.p.z-a.p.z);output.push({p:a.p.clone().lerp(b.p,t),n:a.n.clone().lerp(b.n,t).normalize()});}
 }
 return output;
}
function emit(triangles){
 const positions=[],normals=[];
 for(const polygon of triangles)for(let i=1;i+1<polygon.length;i++){
  const triangle=[polygon[0],polygon[i],polygon[i+1]];
  if(area(triangle)<1e-16)continue;
  triangle.forEach(v=>{positions.push(...v.p);normals.push(...v.n);});
 }
 return {positions:new Float32Array(positions),normals:new Float32Array(normals)};
}
scene.traverse(mesh=>{
 if(!mesh.isMesh)return;
 const binding=manifest.bindings.find(b=>b.meshId===mesh.userData.meshIdentity);assert.ok(binding);
 const g=mesh.geometry,m=new Matrix3().getNormalMatrix(mesh.matrixWorld),triangles=[];
 const count=g.index?.count??g.attributes.position.count;
 for(let i=0;i<count;i+=3){
  const triangle=[];
  for(let j=0;j<3;j++){const index=g.index?g.index.getX(i+j):i+j;triangle.push({p:new Vector3().fromBufferAttribute(g.attributes.position,index).applyMatrix4(mesh.matrixWorld),n:new Vector3().fromBufferAttribute(g.attributes.normal,index).applyNormalMatrix(m)});}
  if(mesh.matrixWorld.determinant()<0)[triangle[1],triangle[2]]=[triangle[2],triangle[1]];
  triangles.push(triangle);
 }
 function add(suffix,data,group){
  const meshId=binding.meshId+suffix,name=mesh.name+suffix;
  parts.push({...data,name,userData:{...mesh.userData,meshIdentity:meshId,preparation:'heart-atria-v1',sourceRepresentation:binding.meshId}});
  bindings.push({...binding,meshId,nodeName:name});groups.find(g=>g.id===group).meshIds.push(meshId);
 }
 const window=windows.find(([id])=>id===binding.recordId);
 if(window){
  const box=new Box3();triangles.flat().forEach(v=>box.expandByPoint(v.p));const z=(box.min.z+box.max.z)/2;
  const positive=triangles.map(t=>clip(t,z,true)),negative=triangles.map(t=>clip(t,z,false));
  const front=emit(positive),back=emit(negative);assert.ok(front.positions.length&&back.positions.length);
  add(':window',front,window[1]);add(':remainder',back,'remaining-walls');
  cuts.push({sourceMeshId:binding.meshId,anatomicalId:binding.recordId,plane:{normal:[0,0,1],constant:-z},windowSide:'positive Z in registered viewer coordinates; anatomical anterior is not certified',originalTriangles:count/3,windowTriangles:front.positions.length/9,remainderTriangles:back.positions.length/9,sourceArea:triangles.reduce((a,t)=>a+area(t),0),splitArea:[...positive,...negative].reduce((a,p)=>{for(let i=1;i+1<p.length;i++)a+=area([p[0],p[i],p[i+1]]);return a},0)});
 }else add('',emit(triangles),cavityIds.includes(binding.recordId)?'spaces':internalIds.includes(binding.recordId)?'internal-parts':'vessels');
});
assert.equal(cuts.length,2);assert.equal(parts.length,85);
// Deduplicate only bit-identical position/normal pairs. No quantization or welding tolerance.
for(const part of parts){
 const pbits=new Uint32Array(part.positions.buffer),nbits=new Uint32Array(part.normals.buffer),seen=new Map(),positions=[],normals=[],indices=[];
 for(let i=0;i<part.positions.length;i+=3){
  const key=[pbits[i],pbits[i+1],pbits[i+2],nbits[i],nbits[i+1],nbits[i+2]].join(':');let index=seen.get(key);
  if(index===undefined){index=seen.size;seen.set(key,index);for(let j=0;j<3;j++){positions.push(part.positions[i+j]);normals.push(part.normals[i+j]);}}
  indices.push(index);
 }
 part.positions=new Float32Array(positions);part.normals=new Float32Array(normals);part.indices=seen.size<=65535?new Uint16Array(indices):new Uint32Array(indices);
}
// Minimal deterministic GLB writer with verified lossless Meshopt buffer views.
const chunks=[],bufferViews=[],accessors=[],meshes=[],nodes=[];let offset=0;
function attribute(array,type){
 const count=array.length/3,raw=new Uint8Array(array.buffer,array.byteOffset,array.byteLength),encoded=MeshoptEncoder.encodeGltfBuffer(raw,count,12,'ATTRIBUTES');
 const decoded=new Uint8Array(raw.length);MeshoptDecoder.decodeGltfBuffer(decoded,count,12,encoded,'ATTRIBUTES','NONE');assert.deepEqual(decoded,raw);
 const view=bufferViews.length;bufferViews.push({buffer:1,byteOffset:0,byteLength:raw.length,byteStride:12,extensions:{EXT_meshopt_compression:{buffer:0,byteOffset:offset,byteLength:encoded.length,byteStride:12,count,mode:'ATTRIBUTES',filter:'NONE'}}});
 chunks.push(Buffer.from(encoded));offset+=encoded.length;const pad=(4-offset%4)%4;chunks.push(Buffer.alloc(pad));offset+=pad;
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<array.length;i++){min[i%3]=Math.min(min[i%3],array[i]);max[i%3]=Math.max(max[i%3],array[i]);}
 accessors.push({bufferView:view,componentType:5126,count,type:'VEC3',...(type==='POSITION'?{min,max}:{})});return accessors.length-1;
}
function indexAttribute(array){
 const raw=new Uint8Array(array.buffer),stride=array.BYTES_PER_ELEMENT,count=array.length,encoded=MeshoptEncoder.encodeGltfBuffer(raw,count,stride,'INDICES');
 const decoded=new Uint8Array(raw.length);MeshoptDecoder.decodeGltfBuffer(decoded,count,stride,encoded,'INDICES','NONE');assert.deepEqual(decoded,raw);
 const view=bufferViews.length;bufferViews.push({buffer:1,byteOffset:0,byteLength:raw.length,extensions:{EXT_meshopt_compression:{buffer:0,byteOffset:offset,byteLength:encoded.length,byteStride:stride,count,mode:'INDICES',filter:'NONE'}}});
 chunks.push(Buffer.from(encoded));offset+=encoded.length;const pad=(4-offset%4)%4;chunks.push(Buffer.alloc(pad));offset+=pad;
 accessors.push({bufferView:view,componentType:stride===2?5123:5125,count,type:'SCALAR'});return accessors.length-1;
}
for(const part of parts){
 const position=attribute(part.positions,'POSITION'),normal=attribute(part.normals,'NORMAL');
 meshes.push({name:part.name,primitives:[{attributes:{POSITION:position,NORMAL:normal},indices:indexAttribute(part.indices),material:0}]});
 nodes.push({name:part.name,mesh:meshes.length-1,extras:part.userData});
}
const payload=Buffer.concat(chunks),fallbackSize=Math.max(...bufferViews.map(v=>v.byteLength));
const doc={asset:{version:'2.0',generator:'Human Anatomy Explorer prepare-heart-dissection.mjs',copyright:'BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International; modified: split two source atrial walls into removable viewer-plane windows. No anatomical acceptance.'},scene:0,scenes:[{nodes:nodes.map((_,i)=>i)}],nodes,meshes,materials:[{doubleSided:true,pbrMetallicRoughness:{baseColorFactor:[.6,.23,.24,1],metallicFactor:0,roughnessFactor:.72}}],buffers:[{byteLength:payload.length},{byteLength:fallbackSize,extensions:{EXT_meshopt_compression:{fallback:true}}}],bufferViews,accessors,extensionsUsed:['EXT_meshopt_compression'],extensionsRequired:['EXT_meshopt_compression']};
const jsonBytes=Buffer.from(JSON.stringify(doc)),json=Buffer.concat([jsonBytes,Buffer.alloc((4-jsonBytes.length%4)%4,32)]),glb=Buffer.alloc(28+json.length+payload.length);
glb.writeUInt32LE(0x46546c67,0);glb.writeUInt32LE(2,4);glb.writeUInt32LE(glb.length,8);glb.writeUInt32LE(json.length,12);glb.writeUInt32LE(0x4e4f534a,16);json.copy(glb,20);glb.writeUInt32LE(payload.length,20+json.length);glb.writeUInt32LE(0x004e4942,24+json.length);payload.copy(glb,28+json.length);
const id='heart-dissection',url=`/models/bodyparts3d/${id}.glb`;
const provenance={version:1,asset:{id,name:'Prepared atrial windows',url,bytes:glb.length},source:{url:'/models/bodyparts3d/heart.glb',sha256:sha(original)},sha256:sha(glb),license:'CC BY 4.0',attribution:'BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International',licenseUrl:'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html',changes:'World transforms baked. Two atrial wall surfaces partitioned by their own mid-Z viewer planes into complementary windows and remainders. Other source surfaces retained. Bit-identical vertex deduplication and lossless Meshopt compression. No caps, wall thickness, repair or new anatomy fabricated.',reviewStatus:'pending',cuts,groups,defaultHidden:groups.find(g=>g.id==='spaces').meshIds,hotspotIds:['bp3d:FMA7242','bp3d:FMA7243','bp3d:FMA7238','bp3d:FMA7240']};
for(const [path,value]of [[`public${url}`,glb],[`public/data/anatomy/${id}.json`,JSON.stringify({...manifest,assetId:id,modelUrl:url,bindings},null,2)+'\n'],['src/data/dissection/heart-atria.json',JSON.stringify(provenance,null,2)+'\n'],['public/models/bodyparts3d/HEART-DISSECTION-PROVENANCE.json',JSON.stringify(provenance,null,2)+'\n']]){
 if(check)assert.deepEqual(fs.readFileSync(path),Buffer.isBuffer(value)?value:Buffer.from(value),`Stale prepared asset: ${path}`);else fs.writeFileSync(path,value);
}
console.log(`${check?'PASS reproducible':'Prepared'}: ${parts.length} source parts, two complementary atrial wall windows, ${glb.length} bytes; anatomy review pending.`);

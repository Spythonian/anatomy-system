// Technical geometry audit. No topology repair or anatomical acceptance is inferred.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {Box3,Vector3} from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'meshoptimizer';
const provenance=JSON.parse(fs.readFileSync('public/models/bodyparts3d/PROVENANCE.json'));
const assets=[];
for(const asset of provenance.records){
 const bytes=fs.readFileSync(asset.file);
 assert.equal(createHash('sha256').update(bytes).digest('hex'),asset.sha256,`Fingerprint changed: ${asset.id}`);
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 scene.updateWorldMatrix(true,true);
 const meshes=[],buffers=new Set();let geometryBytes=0;
 scene.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const g=mesh.geometry,p=g.attributes.position,index=g.index;
  assert.ok(p&&p.itemSize===3);assert.ok(Number.isFinite(mesh.matrixWorld.determinant())&&mesh.matrixWorld.determinant()!==0);
  for(const attribute of [...Object.values(g.attributes),...(index?[index]:[])]){
   const array=attribute.isInterleavedBufferAttribute?attribute.data.array:attribute.array;
   if(!buffers.has(array.buffer)){buffers.add(array.buffer);geometryBytes+=array.buffer.byteLength;}
   for(const value of array)assert.ok(Number.isFinite(value),`Non-finite geometry: ${mesh.name}`);
  }
  const count=index?index.count:p.count;assert.equal(count%3,0);
  let zeroAreaFaces=0;const a=new Vector3(),b=new Vector3(),c=new Vector3();
  for(let i=0;i<count;i+=3){
   const ids=[0,1,2].map(offset=>index?index.getX(i+offset):i+offset);
   assert.ok(ids.every(id=>Number.isInteger(id)&&id>=0&&id<p.count));
   a.fromBufferAttribute(p,ids[0]);b.fromBufferAttribute(p,ids[1]);c.fromBufferAttribute(p,ids[2]);
   if(b.sub(a).cross(c.sub(a)).lengthSq()===0)zeroAreaFaces++;
  }
  const bounds=new Box3().setFromObject(mesh);assert.ok(!bounds.isEmpty());
  meshes.push({id:mesh.userData.meshIdentity||mesh.userData.sourceMeshId,anatomicalId:mesh.userData.anatomicalId,vertices:p.count,triangles:count/3,zeroAreaFaces,boundsMeters:{min:bounds.min.toArray(),max:bounds.max.toArray()}});
 });
 const bounds=new Box3().setFromObject(scene);
 assets.push({id:asset.id,sha256:asset.sha256,transferBytes:bytes.length,decodedGeometryBufferBytes:geometryBytes,triangles:meshes.reduce((n,m)=>n+m.triangles,0),zeroAreaFaces:meshes.reduce((n,m)=>n+m.zeroAreaFaces,0),boundsMeters:{min:bounds.min.toArray(),max:bounds.max.toArray()},meshes});
 scene.traverse(mesh=>{if(mesh.isMesh){mesh.geometry.dispose();for(const material of[mesh.material].flat())material.dispose();}});
}
const report={generatedOn:new Date().toISOString(),scope:'All current browser GLBs; geometry is measured in registered world coordinates. Source hashes verified. Finite attributes, index ranges and non-singular transforms checked.',limitations:['Geometry buffer bytes exclude textures, renderer/driver allocations, JS objects and transient decoder memory.','Zero-area tests use exact float arithmetic; near-degenerate faces are not classified.','Mesh counts include retained aliases. No complete intersection, manifoldness, landmark or medical review is implied.'],totalTransferBytes:assets.reduce((n,a)=>n+a.transferBytes,0),totalDecodedGeometryBufferBytes:assets.reduce((n,a)=>n+a.decodedGeometryBufferBytes,0),totalTriangles:assets.reduce((n,a)=>n+a.triangles,0),zeroAreaFaces:assets.reduce((n,a)=>n+a.zeroAreaFaces,0),anatomicalAcceptance:'pending',assets};
fs.mkdirSync('docs/core-body/evidence',{recursive:true});fs.writeFileSync('docs/core-body/evidence/asset-audit.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({assets:assets.length,transferMB:report.totalTransferBytes/1e6,decodedBufferMB:report.totalDecodedGeometryBufferBytes/1e6,triangles:report.totalTriangles,zeroAreaFaces:report.zeroAreaFaces,anatomicalAcceptance:'pending'}));

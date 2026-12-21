// Three.js geometry verification only. Candidate and runtime source files are read-only.
import fs from 'node:fs';
import {OBJLoader} from 'three/examples/jsm/loaders/OBJLoader.js';
import {Raycaster,Vector3,DoubleSide,Matrix4} from 'three';
const dir='docs/lung-surface-acquisition/release3/multilandmark';
const report=JSON.parse(fs.readFileSync(`${dir}/alignment.json`));
const loader=new OBJLoader(),base='third-party/bodyparts3d/acquisitions/';
const diaphragm=loader.parse(fs.readFileSync(`${base}partof-v1/meshes/FJ3131.obj`,'utf8'));
diaphragm.traverse(o=>{if(o.isMesh)o.material.side=DoubleSide});diaphragm.updateMatrixWorld(true);
const lobes=['FMA7333','FMA7383','FMA7337','FMA7370','FMA7371'].map(id=>({id,object:loader.parse(fs.readFileSync(`${base}release3-lungs/${id}.obj`,'utf8'))}));
const nativeDiaphragm=loader.parse(fs.readFileSync(`${base}release3-lungs/FMA13295.obj`,'utf8'));nativeDiaphragm.traverse(o=>{if(o.isMesh)o.material.side=DoubleSide});nativeDiaphragm.updateMatrixWorld(true);
const ray=new Raycaster();ray.ray.direction.set(0,0,-1);
const results={};
for(const [name,model]of Object.entries({...report.models,sourceNativeControl:{rotation:[[1,0,0],[0,1,0],[0,0,1]],translationMm:[0,0,0],scale:1}})){
 const r=model.rotation,t=model.translationMm,k=model.scale;const matrix=new Matrix4().set(k*r[0][0],k*r[0][1],k*r[0][2],t[0],k*r[1][0],k*r[1][1],k*r[1][2],t[1],k*r[2][0],k*r[2][1],k*r[2][2],t[2],0,0,0,1);
 results[name]=[];
 for(const {id,object}of lobes){
  const samples=[];object.traverse(o=>{if(!o.isMesh)return;const a=o.geometry.attributes.position;const stride=Math.max(1,Math.floor(a.count/600));for(let i=0;i<a.count;i+=stride)samples.push(new Vector3().fromBufferAttribute(a,i).applyMatrix4(matrix));});
  const z=samples.map(p=>p.z).sort((a,b)=>a-b);const cutoff=z[Math.floor(z.length*.3)];let tested=0,footprint=0,below=0,max=0;const examples=[];
  for(const p of samples){if(p.z>cutoff||Math.abs(p.x)<20)continue;tested++;ray.ray.origin.set(p.x,p.y,1800);const hit=ray.intersectObject(name==='sourceNativeControl'?nativeDiaphragm:diaphragm,true)[0];if(!hit)continue;footprint++;const depth=hit.point.z-p.z;if(depth>5){below++;max=Math.max(max,depth);if(examples.length<4)examples.push({candidate:p.toArray(),diaphragm:hit.point.toArray(),depthMm:depth});}}
  results[name].push({id,lowerSurfaceSamples:tested,withinDiaphragmXYFootprint:footprint,belowTopSurfaceByOver5mm:below,maxDepthMm:max,examples});
 }
 console.log(name,results[name].map(r=>`${r.id}: ${r.belowTopSurfaceByOver5mm}/${r.withinDiaphragmXYFootprint}, max ${r.maxDepthMm.toFixed(1)} mm`).join('; '));
}
fs.writeFileSync(`${dir}/diaphragm-rays.json`,JSON.stringify({method:'Three.js vertical rays against unchanged diaphragm; lower 30% of sampled lobe vertices; abs(x)>=20 mm. Top intersection is an engineering screening proxy, not a signed tissue-volume or clinical penetration measurement.',results},null,2)+'\n');

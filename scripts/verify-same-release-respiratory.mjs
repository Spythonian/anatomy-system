// Three.js volume probes on closed source meshes. Investigation only, no runtime changes.
import fs from 'node:fs';import {createHash} from 'node:crypto';
import {OBJLoader} from 'three/examples/jsm/loaders/OBJLoader.js';
import {Vector3,Raycaster,DoubleSide} from 'three';
const base='third-party/bodyparts3d/acquisitions/',dir='docs/lung-surface-acquisition/release3/same-release';
const load=file=>{const obj=new OBJLoader().parse(fs.readFileSync(file,'utf8'));obj.traverse(m=>{if(m.isMesh)m.material.side=DoubleSide});obj.updateMatrixWorld(true);return obj;};
const surfaces=['FMA7333','FMA7383','FMA7337','FMA7370','FMA7371'].map(id=>({id,obj:load(`${base}release3-lungs/${id}.obj`)}));
const diaphragm=load(`${base}release3-lungs/FMA13295.obj`),bronchi=load(`${base}release3-lungs/FMA7409.obj`);
const directions=[new Vector3(1,.013,.007).normalize(),new Vector3(.011,1,.019).normalize(),new Vector3(.017,.009,1).normalize()];const ray=new Raycaster();
function inside(p,obj){const votes=directions.map(d=>{ray.set(p,d);const hits=ray.intersectObject(obj,true);const unique=hits.filter((h,i)=>h.distance>1e-5&&(i===0||Math.abs(h.distance-hits[i-1].distance)>1e-5));return unique.length%2===1;});return {inside:votes.filter(Boolean).length>=2,unanimous:votes.every(v=>v===votes[0])};}
function sample(obj,count){const map=new Map();obj.traverse(m=>{if(!m.isMesh)return;const a=m.geometry.attributes.position;for(let i=0;i<a.count;i++){const p=new Vector3().fromBufferAttribute(a,i);map.set(p.toArray().join(','),p);}});const all=[...map.values()];return Array.from({length:Math.min(count,all.length)},(_,i)=>all[Math.floor(i*all.length/Math.min(count,all.length))]);}
const result={method:'Deterministic unique source vertex samples; three oblique Three.js ray directions with deduplicated triangle intersections; majority inside classification and unanimity diagnostics. Not exhaustive mesh collision or clinical acceptance.',lobesVsDiaphragm:[],bronchiVsLobes:{}};
for(const {id,obj}of surfaces){const points=sample(obj,350),tests=points.map(p=>inside(p,diaphragm));result.lobesVsDiaphragm.push({id,samples:points.length,verticesInsideDiaphragm:tests.filter(t=>t.inside).length,unanimous:tests.filter(t=>t.unanimous).length});}
const branchPoints=sample(bronchi,600);let enclosed=0,unanimous=0;
for(const p of branchPoints){const tests=surfaces.map(s=>inside(p,s.obj));if(tests.some(t=>t.inside))enclosed++;if(tests.every(t=>t.unanimous))unanimous++;}
result.bronchiVsLobes={samples:branchPoints.length,insideAtLeastOneLobe:enclosed,unanimousAcrossAllLobeTests:unanimous,note:'Main/extrapulmonary bronchial portions are expected outside lobe volumes. No acceptance threshold inferred.'};
fs.writeFileSync(`${dir}/volume-probes.json`,JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));

import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {OBJLoader} from 'three/examples/jsm/loaders/OBJLoader.js';
import {Box3,Mesh} from 'three';
const dir='third-party/bodyparts3d/source';
const results=[];
for(const file of readdirSync(dir).filter(f=>f.endsWith('.obj'))){
 const group=new OBJLoader().parse(readFileSync(`${dir}/${file}`,'utf8'));
 const bounds=new Box3().setFromObject(group);let meshes=0,triangles=0;
 group.traverse(object=>{if(object instanceof Mesh){meshes++;triangles+=object.geometry.attributes.position.count/3;object.geometry.dispose();for(const m of [object.material].flat())m.dispose();}});
 if(!meshes||bounds.isEmpty()||!bounds.min.toArray().concat(bounds.max.toArray()).every(Number.isFinite))throw Error(`Invalid sample ${file}`);
 results.push({file,meshes,triangles,boundsMin:bounds.min.toArray(),boundsMax:bounds.max.toArray()});
}
if(!results.length)throw Error('No samples available');
writeFileSync('docs/modules/01-anatomical-assets/evidence/three-loader-check.json',JSON.stringify(results,null,2)+'\n');
console.log(`PASS: Three.js OBJLoader parsed ${results.length} source samples with finite nonempty bounds. No visual/anatomical approval implied.`);

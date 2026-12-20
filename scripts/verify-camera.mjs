import assert from 'node:assert/strict';
import {Box3,PerspectiveCamera,Vector3} from 'three';
import {applyCameraCommand} from '../src/anatomy-engine/camera/commands.ts';
// Project every corner: framing must include tiny organs and large bodies in portrait/landscape.
for(const scale of [.001,1,1000])for(const aspect of [.4,1,2.4]){
 const box=new Box3(new Vector3(-scale,-3*scale,-.5*scale),new Vector3(scale,3*scale,.5*scale));
 const camera=new PerspectiveCamera(44,aspect,.001,30);camera.position.set(0,0,8);
 const controls={target:new Vector3(),minDistance:0,maxDistance:Infinity,update(){camera.lookAt(this.target);camera.updateMatrixWorld();}};
 for(const view of ['Front','Back','Left','Right','Focus','Reset']){
  applyCameraCommand(camera,controls,box,view);
  for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){
   const p=new Vector3(x,y,z).project(camera);assert.ok(Math.abs(p.x)<1&&Math.abs(p.y)<1&&Math.abs(p.z)<1,`${view}, ${scale}, ${aspect}: clipped corner`);
  }
 }
 const distance=camera.position.distanceTo(controls.target);applyCameraCommand(camera,controls,box,'Zoom in');assert.ok(camera.position.distanceTo(controls.target)<distance);
 applyCameraCommand(camera,controls,box,'Zoom out');assert.ok(Math.abs(camera.position.distanceTo(controls.target)-distance)<distance*1e-6);
 const before=camera.position.clone();applyCameraCommand(camera,controls,box,'Rotate left');assert.ok(before.distanceTo(camera.position)>0);
 for(let i=0;i<50;i++)applyCameraCommand(camera,controls,box,'Rotate up');assert.ok(camera.position.toArray().every(Number.isFinite));
 applyCameraCommand(camera,controls,box,'Reset');
}
console.log('PASS: camera bounds at three scales and aspect ratios, six presets, zoom, rotation and pole safety.');

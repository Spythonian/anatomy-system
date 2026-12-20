import {Box3,PerspectiveCamera,Spherical,Vector3,type Camera} from 'three';
import type {OrbitControls} from 'three-stdlib';

export type CameraCommand = 'Fit'|'Front'|'Back'|'Left'|'Right'|'Focus'|'Reset'|'Zoom in'|'Zoom out'|'Rotate left'|'Rotate right'|'Rotate up'|'Rotate down';

// Fit a bounding sphere against the smaller field of view, including portrait canvases.
export function applyCameraCommand(camera:Camera,controls:OrbitControls,box:Box3,command:CameraCommand){
 if(!(camera instanceof PerspectiveCamera)||box.isEmpty())return;
 const relative=camera.position.clone().sub(controls.target);
 if(command==='Zoom in'||command==='Zoom out'){
  relative.setLength(Math.min(controls.maxDistance,Math.max(controls.minDistance,relative.length()*(command==='Zoom in'?.8:1.25))));
  camera.position.copy(controls.target).add(relative);
 }else if(command.startsWith('Rotate')){
  const spherical=new Spherical().setFromVector3(relative);
  if(command==='Rotate left')spherical.theta-=Math.PI/12;
  if(command==='Rotate right')spherical.theta+=Math.PI/12;
  if(command==='Rotate up')spherical.phi-=Math.PI/12;
  if(command==='Rotate down')spherical.phi+=Math.PI/12;
  spherical.makeSafe();camera.position.copy(controls.target).add(new Vector3().setFromSpherical(spherical));
 }else{
  const center=box.getCenter(new Vector3());const radius=Math.max(box.getSize(new Vector3()).length()/2,.001);
  const vertical=camera.fov*Math.PI/360;const halfAngle=Math.min(vertical,Math.atan(Math.tan(vertical)*camera.aspect));
  const distance=radius/Math.sin(halfAngle)*1.1;
  const direction=command==='Fit'?relative.normalize():command==='Back'?new Vector3(0,0,-1):command==='Left'?new Vector3(1,0,0):command==='Right'?new Vector3(-1,0,0):new Vector3(0,0,1);
  controls.minDistance=Math.max(radius*.03,.0001);controls.maxDistance=distance*10;
  camera.near=Math.max(radius/1000,.00001);camera.far=distance*20;camera.updateProjectionMatrix();
  controls.target.copy(center);camera.position.copy(center).addScaledVector(direction,distance);
 }
 controls.update();
}

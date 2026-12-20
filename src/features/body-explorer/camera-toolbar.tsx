'use client';
import {Button} from '@/components/ui/button';
import type {CameraCommand} from '@/anatomy-engine/camera/commands';
export default function CameraToolbar({onCommand}:{onCommand:(command:CameraCommand)=>void}){
 return <div className="camera-toolbar" role="group" aria-label="Camera controls">
  <div>{(['Front','Back','Left','Right'] as const).map(view=><Button key={view} onClick={()=>onCommand(view)}>{view}</Button>)}<Button onClick={()=>onCommand('Reset')}>Reset view</Button></div>
  <details className="camera-more"><summary>More controls</summary><div>{(['Zoom in','Zoom out','Rotate left','Rotate right','Rotate up','Rotate down'] as const).map(command=><Button key={command} onClick={()=>onCommand(command)}>{command}</Button>)}</div></details>
 </div>;
}

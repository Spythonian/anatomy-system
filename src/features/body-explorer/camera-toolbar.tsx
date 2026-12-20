'use client';
import {Button} from '@/components/ui/button';
import Icon from '@/components/ui/explorer-icon';
import type {CameraCommand} from '@/anatomy-engine/camera/commands';
export default function CameraToolbar({onCommand}:{onCommand:(command:CameraCommand)=>void}){
 return <div className="camera-toolbar" role="group" aria-label="Camera controls">
  <div className="camera-zoom">{([['Zoom in','plus'],['Zoom out','minus'],['Reset','reset']] as const).map(([command,icon])=><Button key={command} aria-label={command==='Reset'?'Reset view':command} title={command==='Reset'?'Reset view':command} onClick={()=>onCommand(command)}><Icon name={icon}/></Button>)}</div>
  <div className="camera-views">{(['Front','Back','Left','Right'] as const).map(view=><Button key={view} onClick={()=>onCommand(view)}><Icon name={view.toLowerCase()} size={17}/>{view}</Button>)}</div>
  <details className="camera-more"><summary>Rotate controls</summary><div>{([['Rotate left','left'],['Rotate right','right'],['Rotate up','up'],['Rotate down','down']] as const).map(([command,icon])=><Button key={command} aria-label={command} title={command} onClick={()=>onCommand(command)}><Icon name={icon}/></Button>)}</div></details>
 </div>;
}

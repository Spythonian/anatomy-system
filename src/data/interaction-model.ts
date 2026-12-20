// Original procedural interaction fixture. These are UI regions, not anatomical assets.
export interface ModelRegion {id:string;name:string;position:[number,number,number];scale:[number,number,number];}
export const regions:ModelRegion[]=[
{id:'fixture-head',name:'Head region',position:[0,2.62,0],scale:[.32,.43,.3]},
{id:'fixture-neck',name:'Neck region',position:[0,2.08,0],scale:[.16,.22,.16]},
{id:'fixture-torso',name:'Torso region',position:[0,1.25,0],scale:[.59,.83,.29]},
{id:'fixture-pelvis',name:'Pelvic region',position:[0,.3,0],scale:[.44,.38,.28]},
...[[-1,'Right'],[1,'Left']].flatMap(([s,label])=>{const side=Number(s);return [
{id:`fixture-${label}-upper-arm`,name:`${label} upper arm region`,position:[side*.79,1.38,0],scale:[.17,.55,.18]},
{id:`fixture-${label}-forearm`,name:`${label} forearm region`,position:[side*.92,.48,.01],scale:[.13,.43,.14]},
{id:`fixture-${label}-hand`,name:`${label} hand region`,position:[side*.98,-.08,.02],scale:[.13,.22,.07]},
{id:`fixture-${label}-thigh`,name:`${label} thigh region`,position:[side*.25,-.55,0],scale:[.22,.65,.23]},
{id:`fixture-${label}-leg`,name:`${label} lower leg region`,position:[side*.26,-1.65,0],scale:[.15,.55,.16]},
{id:`fixture-${label}-foot`,name:`${label} foot region`,position:[side*.26,-2.23,.12],scale:[.17,.13,.32]},
] as ModelRegion[];})];

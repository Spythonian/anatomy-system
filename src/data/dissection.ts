import preparation from './dissection/heart-atria.json' with {type:'json'};

export const dissectionAsset={...preparation.asset,id:'heart-dissection' as const};
export const heartDissection={
 id:'heart-atria' as const,name:'Atrial windows',assetId:dissectionAsset.id,
 groups:preparation.groups,defaultHidden:preparation.defaultHidden,hotspotIds:preparation.hotspotIds,
 provenanceUrl:'/models/bodyparts3d/HEART-DISSECTION-PROVENANCE.json',
};
export type DissectionId=typeof heartDissection.id;
export function dissectionGroup(id:string){return heartDissection.groups.find(g=>g.id===id);}

export const dissectionOverview={
 id:'model:heart-dissection',name:'Prepared atrial windows',type:'organ' as const,identityStatus:'editorial' as const,
 description:'This heart derivative separates two source atrial wall surfaces into removable window pieces and remaining wall pieces. Open either window to inspect the available internal components.',
 functions:[],parentIds:[],relatedStructureIds:[],systemIds:['system:cardiovascular'],referenceIds:['bp3d','heart-anatomy'],review:{status:'pending' as const},
 simplifications:[
  'Geometric teaching preview; not a surgical dissection or a reviewed anatomical section. Windows use the midpoint of each wall in viewer Z coordinates; anatomical anterior/posterior orientation remains unaccepted.',
  'Cut edges are left open. No tissue thickness, cut-face caps, missing ventricular wall, chordae or new anatomy have been invented.',
  'Chamber space overlays are hidden initially because they are volumes, not layers of tissue. Enable them only to locate the source spaces.',
 ],
};

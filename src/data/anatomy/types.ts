export interface AnatomyReference {
 id:string; title:string; url:string; accessedOn:string;
}
export interface AnatomicalRecord {
 id:string; name:string; scientificName?:string;
 type:'system'|'organ'|'structure'|'tissue'|'cell'|'organelle';
 description?:string; location?:string; functions:string[];
 parentIds:string[]; relatedStructureIds:string[]; systemIds:string[];
 referenceIds:string[]; simplifications:string[];
 identityStatus:'publisher-mapped'|'unresolved'|'editorial';
 review:{status:'pending'|'approved';reviewer?:string;reviewedOn?:string};
}
export interface MeshBinding {
 systemIds:string[];
 meshId:string; nodeName:string; recordId:string;
 sourceMeshId:string; sourceTree:string; sourceAnatomicalId:string;
 aliasOf?:string;
}
export interface AnatomyManifest {
 version:1;assetId:string;modelUrl:string;
 records:AnatomicalRecord[];bindings:MeshBinding[];
}

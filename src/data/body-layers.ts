import type {AssetId} from './asset-catalog';
export const bodyLayers = [
 {id:'skin',name:'Skin'},
 {id:'muscles',name:'Muscles'},
 {id:'skeleton',name:'Skeleton'},
 {id:'organs',name:'Internal organs'},
] as const;
export type BodyLayerId = typeof bodyLayers[number]['id'];
export type ModelId = AssetId|'combined'|'systems';
export function layerForAsset(id:AssetId):BodyLayerId {
 return id==='skin'?'skin':id==='muscles'?'muscles':id==='skeleton-bones'?'skeleton':'organs';
}

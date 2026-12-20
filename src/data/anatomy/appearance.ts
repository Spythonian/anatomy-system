import vascularAppearance from './appearance-overrides.json' with {type:'json'};
import type {AssetId} from '../asset-catalog';

// Viewer colours are educational conventions, not recovered source appearance.
// Keep this mapping independent of visibility: shared structures retain their
// colour when the learner switches systems. No names are used to infer identity.
export const anatomyPalette = {
 skin: {label:'Skin · warm tan',color:'#bd957b'},
 bone: {label:'Bone · ivory',color:'#ddd2b4'},
 muscle: {label:'Muscle · muted red',color:'#a95350'},
 heart: {label:'Heart · rose red',color:'#b65e68'},
 artery: {label:'Arteries · coral red',color:'#ce665b'},
 vein: {label:'Veins · blue',color:'#688ec7'},
 brain: {label:'Brain · ochre',color:'#d4b76c'},
 respiratory: {label:'Respiratory components · dusty pink',color:'#c58b9c'},
 liver: {label:'Liver · russet',color:'#995b48'},
 stomach: {label:'Stomach · peach',color:'#d8a080'},
 kidney: {label:'Kidney · burgundy',color:'#a55767'},
 spleen: {label:'Spleen · violet',color:'#9c7caa'},
 pancreas: {label:'Pancreas · amber',color:'#d0ad61'},
 prostate: {label:'Prostate · sage',color:'#8aa998'},
 neutral: {label:'Unresolved / unmapped · grey',color:'#98a4aa'},
} as const;
export type AnatomyAppearance = keyof typeof anatomyPalette;
const assetAppearance: Record<AssetId,AnatomyAppearance> = {
 skin:'skin','skeleton-bones':'bone',muscles:'muscle',heart:'heart',
 liver:'liver',brain:'brain','right-lung':'respiratory','left-lung':'respiratory',
 stomach:'stomach','right-kidney':'kidney','left-kidney':'kidney',
 spleen:'spleen',pancreas:'pancreas',prostate:'prostate',
};
export const selectionColor = '#70e0d0';
export function appearanceForStructure(assetId:AssetId,anatomicalId:string,identityStatus:string):AnatomyAppearance {
 if(identityStatus==='unresolved')return 'neutral';
 const vascular=(vascularAppearance as Record<string,string>)[anatomicalId];
 if(vascular==='artery'||vascular==='vein')return vascular;
 return assetAppearance[assetId];
}

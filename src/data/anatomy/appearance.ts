import vascularAppearance from './appearance-overrides.json' with {type:'json'};
import type {AssetId} from '../asset-catalog';

// Viewer colours are educational conventions, not recovered source appearance.
// Keep this mapping independent of visibility: shared structures retain their
// colour when the learner switches systems. No names are used to infer identity.
export const anatomyPalette = {
 skin: {label:'Skin · warm tan',color:'#bc8b73',roughness:.62},
 bone: {label:'Bone · ivory',color:'#e4d6b9',roughness:.68},
 muscle: {label:'Muscle · deep red',color:'#9e3e48',roughness:.54},
 heart: {label:'Heart · crimson',color:'#a6384e',roughness:.44},
 atrium: {label:'Atrial walls · rose',color:'#c7787b',roughness:.48},
 valve: {label:'Heart valve leaflets · cream',color:'#e3c9b0',roughness:.57},
 artery: {label:'Arteries · coral red',color:'#c94649',roughness:.44},
 vein: {label:'Veins · blue-violet',color:'#626da6',roughness:.48},
 brain: {label:'Brain · pink beige',color:'#c99991',roughness:.54},
 whiteMatter: {label:'Cerebral white matter · pale cream',color:'#e4cabb',roughness:.62},
 cerebellum: {label:'Cerebellum · muted rose',color:'#b57b75',roughness:.56},
 space: {label:'Source cavity spaces · slate blue overlays',color:'#7799b4',roughness:.66},
 respiratory: {label:'Respiratory components · dusty pink',color:'#c98f9c',roughness:.57},
 liver: {label:'Liver · deep russet',color:'#873e42',roughness:.46},
 stomach: {label:'Stomach · warm peach',color:'#d39488',roughness:.55},
 kidney: {label:'Kidney · burgundy',color:'#99485c',roughness:.46},
 spleen: {label:'Spleen · plum',color:'#855779',roughness:.5},
 pancreas: {label:'Pancreas · warm ochre',color:'#ccaa72',roughness:.6},
 prostate: {label:'Prostate · sage',color:'#8aa998',roughness:.6},
 neutral: {label:'Unresolved / unmapped · grey',color:'#98a4aa',roughness:.72},
} as const;
export type AnatomyAppearance = keyof typeof anatomyPalette;
// Display treatments keyed to the exact named concepts in the retained heart
// and brain manifests, not inferred from mesh names or system membership.
// Space meshes remain illustrative overlays, never coloured as tissue.
const conceptAppearance:Readonly<Record<string,AnatomyAppearance>> = {
 'bp3d:FMA9531':'atrium', // Wall of left atrium
 'bp3d:FMA9457':'atrium', // Wall of right atrium
 'bp3d:FMA7247':'valve','bp3d:FMA7250':'valve','bp3d:FMA7249':'valve', // Pulmonary cusps
 'bp3d:FMA7254':'valve','bp3d:FMA7252':'valve','bp3d:FMA7253':'valve', // Aortic cusps
 'bp3d:FMA7242':'valve','bp3d:FMA7243':'valve', // Mitral leaflets
 'bp3d:FMA7238':'valve','bp3d:FMA7239':'valve','bp3d:FMA7240':'valve', // Tricuspid leaflets
 'bp3d:FMA9466':'space','bp3d:FMA9291':'space','bp3d:FMA11359':'space','bp3d:FMA9465':'space', // Heart cavities
 'bp3d:FMA260794':'whiteMatter','bp3d:FMA260791':'whiteMatter',
 'bp3d:FMA67944':'cerebellum',
 'bp3d:FMA78454':'space','bp3d:FMA78469':'space','bp3d:FMA78467':'space', // Third/fourth ventricle and aqueduct
 'bp3d:FMA78450':'space','bp3d:FMA78449':'space', // Lateral ventricles
};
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
 const concept=conceptAppearance[anatomicalId];
 if(concept)return concept;
 return assetAppearance[assetId];
}

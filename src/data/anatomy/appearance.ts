import vascularAppearance from './appearance-overrides.json' with {type:'json'};
import type {AssetId} from '../asset-catalog';

// Viewer colours are educational conventions, not recovered source appearance.
// Keep this mapping independent of visibility: shared structures retain their
// colour when the learner switches systems. No names are used to infer identity.
export const anatomyPalette = {
 skin: {label:'Skin · warm tan',color:'#c88c70',roughness:.52,surface:.3},
 bone: {label:'Bone · ivory',color:'#e6d7b9',roughness:.58,surface:.12},
 muscle: {label:'Muscle · deep red',color:'#9e323b',roughness:.36,surface:.65},
 heart: {label:'Heart · crimson',color:'#b44854',roughness:.33,surface:.8},
 atrium: {label:'Atrial walls · rose',color:'#cd6c74',roughness:.36,surface:.75},
 valve: {label:'Heart valve leaflets · cream',color:'#e5cab2',roughness:.46,surface:.25},
 artery: {label:'Arteries · coral red',color:'#d44545',roughness:.34,surface:.4},
 vein: {label:'Veins · blue-violet',color:'#5d6cab',roughness:.38,surface:.4},
 brain: {label:'Brain · coral rose',color:'#d48284',roughness:.32,surface:.8},
 whiteMatter: {label:'Cerebral white matter · warm cream',color:'#e6c8be',roughness:.42,surface:.3},
 cerebellum: {label:'Cerebellum · deep crimson',color:'#a4383b',roughness:.34,surface:.7},
 space: {label:'Source cavity spaces · slate blue overlays',color:'#7799b4',roughness:.66,surface:0},
 respiratory: {label:'Respiratory components · coral pink',color:'#d37b6c',roughness:.34,surface:.6},
 liver: {label:'Liver · deep russet',color:'#8b413d',roughness:.33,surface:.8},
 stomach: {label:'Stomach · warm peach',color:'#d48675',roughness:.36,surface:.6},
 kidney: {label:'Kidney · terracotta burgundy',color:'#b04e3b',roughness:.34,surface:.7},
 spleen: {label:'Spleen · deep plum',color:'#8b495d',roughness:.35,surface:.65},
 pancreas: {label:'Pancreas · warm ochre',color:'#d99358',roughness:.35,surface:.55},
 prostate: {label:'Prostate · sage',color:'#8aa998',roughness:.48,surface:.45},
 neutral: {label:'Unresolved / unmapped · grey',color:'#98a4aa',roughness:.72,surface:0},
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
 spleen:'spleen',pancreas:'pancreas',prostate:'prostate','respiratory-airways':'respiratory','urinary-tract':'kidney','external-nose-components':'neutral',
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

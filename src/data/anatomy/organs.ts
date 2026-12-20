import type {StructureSelection} from '../../stores/asset-review';
import {anatomyIndexById} from './discovery';

/** Reuses licensed source geometry; no additional detail or anatomical review is implied. */
export const organPreviews = [{
 id:'heart', name:'Heart', assetId:'heart',
 hotspotIds:['bp3d:FMA9531','bp3d:FMA9457','bp3d:FMA9466','bp3d:FMA9291'],
}] as const;
export type OrganId = typeof organPreviews[number]['id'];
export function organForSelection(selection:StructureSelection|null){
 return selection ? organPreviews.find(o=>anatomyIndexById.get(selection.anatomicalId)?.assetIds.includes(o.assetId)) : undefined;
}

import type {AnatomyManifest,MeshBinding,AnatomicalRecord} from './types';
export function resolveMesh(manifest:AnatomyManifest,nodeName:string,data:Record<string,unknown>):{binding:MeshBinding;record:AnatomicalRecord}{
 const binding=manifest.bindings.find(b=>b.meshId===String(data.meshIdentity||data.sourceMeshId));
 if(!binding||binding.meshId!==String(data.meshIdentity||data.sourceMeshId)||binding.sourceAnatomicalId!==data.anatomicalId||binding.sourceMeshId!==data.sourceMeshId||binding.sourceTree!==String(data.sourceTree||'BodyParts3D'))throw Error('Mesh identity does not match the anatomical manifest: '+nodeName);
 const record=manifest.records.find(r=>r.id===binding.recordId);
 if(!record)throw Error('Anatomical record is missing: '+binding.recordId);
 return {binding,record};
}

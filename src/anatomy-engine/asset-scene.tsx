'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {useThree,type ThreeEvent} from '@react-three/fiber';
import {Html,OrbitControls} from '@react-three/drei';
import {Box3,Group,Mesh,PerspectiveCamera,Vector3,type Material} from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'meshoptimizer';
import type {OrbitControls as Controls} from 'three-stdlib';
import {assets} from '@/data/asset-catalog';
import {layerForAsset,type ModelId,type RenderAssetId} from '@/data/body-layers';
import {applyCameraCommand} from './camera/commands';
import {useAssetReview,type StructureSelection} from '@/stores/asset-review';
import {validateManifest} from '@/data/anatomy/validate';
import {resolveMesh} from '@/data/anatomy/resolve';
import {references,editorialRecords,withEducationalContent} from '@/data/anatomy/content';
import {assetsForSystems,isStructureVisible} from '@/data/anatomy/systems';
import {anatomyPalette,appearanceForStructure,selectionColor} from '@/data/anatomy/appearance';
import {dissectionAsset,heartDissection} from '@/data/dissection';
import {organPreviews} from '@/data/anatomy/organs';
import {AnatomyBatch,type BatchEntry} from './batching/anatomy-batch';
import AnatomicalLighting from './anatomical-lighting';
const renderAssets=[...assets,dissectionAsset];
const referenceIds=new Set(references.map(r=>r.id));
function dispose(root:Group){
 const geometry=new Set<import('three').BufferGeometry>(),materials=new Set<Material>();
 root.traverse(o=>{if(o instanceof Mesh){geometry.add(o.geometry);for(const m of[o.material].flat())materials.add(m);}});
 for(const g of geometry)g.dispose();for(const m of materials)m.dispose();
}
export default function AssetScene(){
 const assetId=useAssetReview(s=>s.assetId),requestRevision=useAssetReview(s=>s.requestRevision);
 return <><AnatomicalLighting/><SceneSession key={`${assetId}:${requestRevision}`} mode={assetId}/></>;
}
function SceneSession({mode}:{mode:ModelId}){
 const dissectionId=useAssetReview(s=>s.dissectionId);
 const organId=useAssetReview(s=>s.organId),labelsVisible=useAssetReview(s=>s.labelsVisible);
 const selected=useAssetReview(s=>s.selection?.id),hidden=useAssetReview(s=>s.hidden);
 const hiddenLayers=useAssetReview(s=>s.hiddenLayers),enabledSystems=useAssetReview(s=>s.enabledSystems);
 const revision=useAssetReview(s=>s.revision);
 const root=useMemo(()=>new Group(),[]),batches=useMemo<AnatomyBatch[]>(()=>[],[]),[loadedCount,setLoadedCount]=useState(0);
 const lastCommand=useRef(-1),lastSize=useRef(''),interacted=useRef(false),controls=useRef<Controls>(null);
 const {camera,invalidate,size}=useThree();
 useEffect(()=>{
  const capture=()=>camera instanceof PerspectiveCamera&&controls.current?{
   position:camera.position.toArray() as [number,number,number],target:controls.current.target.toArray() as [number,number,number],
   near:camera.near,far:camera.far,minDistance:controls.current.minDistance,maxDistance:controls.current.maxDistance,
  }:null;
  useAssetReview.setState({captureCamera:capture});
  return()=>{if(useAssetReview.getState().captureCamera===capture)useAssetReview.setState({captureCamera:null});};
 },[camera]);
 useEffect(()=>{
  let active=true,busy=false;const abort=new AbortController();
  const records:StructureSelection[]=[],seen=new Set<string>(),completed=new Set<RenderAssetId>(),failed=new Map<RenderAssetId,string>();
  root.name='registered-body';
  const requested=()=>mode==='combined'?assets.map(a=>a.id):mode==='systems'?assetsForSystems(useAssetReview.getState().enabledSystems):[mode];
  const publish=(status:string)=>{
   const errors=[...failed].filter(([id])=>requested().includes(id)).map(([,error])=>error);
   if(active)useAssetReview.getState().loaded([...records],status,errors.length?errors.join('; '):null);
  };
  async function pump(){
   if(busy||!active)return;busy=true;
   try{
    while(active){
     const id=requested().find(id=>!completed.has(id)&&!failed.has(id));if(!id)break;
     const asset=renderAssets.find(a=>a.id===id)!;let owned:Group|null=null;
     try{
      publish('Loading '+asset.name+'…');
      const metadata=await fetch(`/data/anatomy/${id}.json`,{signal:abort.signal});
      if(!metadata.ok)throw Error(`Anatomical data request failed (${metadata.status})`);
      const manifest=validateManifest(await metadata.json(),referenceIds,editorialRecords);
      if(manifest.assetId!==id||manifest.modelUrl!==asset.url)throw Error('Anatomical data belongs to a different asset');
      const response=await fetch(asset.url,{signal:abort.signal});if(!response.ok)throw Error(`Model request failed (${response.status})`);
      const reader=response.body?.getReader(),total=Number(response.headers.get('content-length'));let bytes:ArrayBuffer;
      if(reader){
       const chunks:BlobPart[]=[];let received=0,lastProgress=0;
       while(true){const {done,value}=await reader.read();if(done)break;chunks.push(value as BlobPart);received+=value.byteLength;if(performance.now()-lastProgress>150){publish(`Loading ${asset.name}… ${total?Math.min(100,Math.round(received/total*100))+'%':(received/1000000).toFixed(1)+' MB'}`);lastProgress=performance.now();}}
       bytes=await new Blob(chunks).arrayBuffer();
      }else bytes=await response.arrayBuffer();
      if(!active)return;
      publish('Preparing '+asset.name+'…');
      owned=(await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes,'')).scene;
      if(!active){dispose(owned);owned=null;return;}
      owned.updateWorldMatrix(true,true);
      const mapped=new Set<string>(),newRecords:StructureSelection[]=[],entries:BatchEntry[]=[];
      owned.traverse(o=>{if(o instanceof Mesh){
       const resolved=resolveMesh(manifest,o.name,o.userData),meshId=resolved.binding.meshId;
       if(mapped.has(meshId))throw Error('Duplicate loaded mesh identity');mapped.add(meshId);
       const source=withEducationalContent(resolved.record);
       const anatomical=id===dissectionAsset.id?{...source,simplifications:[...source.simplifications,'Prepared geometric preview: atrial walls have complementary removable windows; cut edges are uncapped. Chamber-space meshes are overlays, not tissue. Specialist review pending.']}:source;
       const name=id===dissectionAsset.id&&meshId.endsWith(':window')?`Window · ${anatomical.name}`:id===dissectionAsset.id&&meshId.endsWith(':remainder')?`Remaining · ${anatomical.name}`:anatomical.name;
       const selection:StructureSelection={record:anatomical,id:meshId,name,anatomicalId:anatomical.id,sourceMeshId:resolved.binding.sourceMeshId,sourceTree:resolved.binding.sourceTree,layerId:layerForAsset(id),systemIds:resolved.binding.systemIds};
       if(!resolved.binding.aliasOf&&!seen.has(meshId)){
        newRecords.push(selection);
        const appearance=appearanceForStructure(id===dissectionAsset.id?'heart':id,selection.anatomicalId,selection.record.identityStatus);
        entries.push({mesh:o,selection,...anatomyPalette[appearance]});
       }
      }});
      if(mapped.size!==manifest.bindings.length)throw Error('Anatomical manifest does not cover the loaded model');
      if(entries.length){
       const batch=new AnatomyBatch(entries,selectionColor);batch.name=id;
       const state=useAssetReview.getState();
       batch.updateState(selection=>isStructureVisible(selection,state),state.selection?.id);
       batches.push(batch);root.add(batch);
      }
      dispose(owned);owned=null;
      records.push(...newRecords);newRecords.forEach(r=>seen.add(r.id));completed.add(id);
      setLoadedCount(n=>n+1);publish(asset.name+' loaded');invalidate();
     }catch(error){
      if(owned)dispose(owned);if(!active)return;
      failed.set(id,`${asset.name}: ${error instanceof Error?error.message:String(error)}`);
     }
    }
    if(active){
     const ids=requested(),hasErrors=ids.some(id=>failed.has(id));
     publish(hasErrors?(mode==='systems'?'Some system models unavailable':'Model unavailable'):mode==='systems'?(ids.length?'Visible systems ready':'No systems visible'):mode==='combined'?'Combined body loaded':renderAssets.find(a=>a.id===mode)!.name+' loaded');
    }
   }finally{busy=false;}
  }
  publish('Preparing model…');void pump();
  const unsubscribe=useAssetReview.subscribe((next,previous)=>{
   if(next.retryRevision!==previous.retryRevision){failed.clear();void pump();}
   else if(mode==='systems'&&next.enabledSystems!==previous.enabledSystems)void pump();
  });
  return()=>{active=false;abort.abort();unsubscribe();for(const batch of batches)batch.dispose();batches.length=0;};
 },[mode,root,batches,invalidate]);
 useEffect(()=>{
  const state=useAssetReview.getState();
  for(const batch of batches)batch.updateState(selection=>isStructureVisible(selection,state),selected);
  invalidate();
 },[root,batches,loadedCount,selected,hidden,hiddenLayers,enabledSystems,invalidate]);
 useEffect(()=>{
  if(!root.children.length||!controls.current)return;
  const s=useAssetReview.getState(),box=new Box3();root.updateWorldMatrix(true,true);
  if(s.restorePose&&lastCommand.current!==revision&&camera instanceof PerspectiveCamera){
   const pose=s.restorePose;
   camera.position.fromArray(pose.position);camera.near=pose.near;camera.far=pose.far;camera.updateProjectionMatrix();
   controls.current.target.fromArray(pose.target);controls.current.minDistance=pose.minDistance;controls.current.maxDistance=pose.maxDistance;controls.current.update();
   lastCommand.current=revision;lastSize.current=`${size.width}:${size.height}`;interacted.current=true;invalidate();return;
  }
  for(const batch of batches)batch.visibleBounds(box,s.view==='Focus'?s.selection?.id:undefined);
  if(box.isEmpty())return;
  const newCommand=lastCommand.current!==revision,resized=lastSize.current!==`${size.width}:${size.height}`;lastSize.current=`${size.width}:${size.height}`;
  if(!newCommand&&!resized&&(interacted.current||s.selection))return;
  applyCameraCommand(camera,controls.current,box,newCommand?s.view:'Fit');lastCommand.current=revision;interacted.current=false;invalidate();
 },[root,batches,loadedCount,revision,camera,invalidate,size.width,size.height]);
 const hotspots=useMemo(()=>{
  const organ=organPreviews.find(o=>o.id===organId);
  return (dissectionId?heartDissection.hotspotIds:organ?.hotspotIds??[]).flatMap((id,index)=>{
   const bounds=new Box3();let selection:StructureSelection|undefined;
   for(const batch of batches)for(const part of batch.parts)if(part.selection.anatomicalId===id&&!hidden.includes(part.selection.id)){
    bounds.union(part.bounds);selection??=part.selection;
   }
   return selection?[{id,index,selection,position:bounds.getCenter(new Vector3())}]:[];
  });
 },[dissectionId,organId,batches,loadedCount,hidden]);
 function select(e:ThreeEvent<MouseEvent>){
  if(!(e.object instanceof AnatomyBatch))return;
  const selection=e.object.selectionAt(e.instanceId);
  if(selection){e.stopPropagation();useAssetReview.getState().select(selection);}
 }
 return <><primitive object={root} dispose={null} onClick={select}/>{(organId||dissectionId)&&labelsVisible&&hotspots.map(h=><Html key={h.id} position={h.position} center zIndexRange={[2,1]}><button className="organ-hotspot" title={h.selection.name} aria-label={`Locate ${h.selection.name}`} aria-pressed={selected===h.selection.id} onPointerDown={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();useAssetReview.getState().navigateTo(h.id)}}>{h.index+1}</button></Html>)}<OrbitControls ref={controls} makeDefault enableDamping={false} onStart={()=>{interacted.current=true}}/></>;
}

// Run against a fresh production build. Supplements the existing full suites
// with GPU submission counts, shader diagnostics and actual canvas selection.
const {chromium}=require('@playwright/test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const hardware=process.env.ANATOMY_GPU==='hardware';
(async()=>{
 const browser=await chromium.launch({headless:true,...(hardware?{channel:'chrome'}:{}),args:hardware?[]:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 let page;const results={},errors=[];
 try{
  page=await browser.newPage({viewport:{width:1440,height:1000}});page.setDefaultTimeout(120000);
  const models=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',message=>{if(message.type()==='error'&&!message.location().url?.endsWith('/favicon.ico'))errors.push(message.text());});
  page.on('request',request=>{if(request.url().endsWith('.glb'))models.push(request.url());});
  await page.addInitScript(()=>{
   window.renderProbe={current:0,frames:[],total:0};
   window.gpuResources={buffers:new Set(),textures:new Set()};
   for(const [kind,create,remove] of [['buffers','createBuffer','deleteBuffer'],['textures','createTexture','deleteTexture']]){
    const originalCreate=WebGL2RenderingContext.prototype[create],originalRemove=WebGL2RenderingContext.prototype[remove];
    WebGL2RenderingContext.prototype[create]=function(...args){const resource=originalCreate.apply(this,args);if(resource)window.gpuResources[kind].add(resource);return resource;};
    WebGL2RenderingContext.prototype[remove]=function(resource){window.gpuResources[kind].delete(resource);return originalRemove.call(this,resource);};
   }
   const originalClear=WebGL2RenderingContext.prototype.clear;
   WebGL2RenderingContext.prototype.clear=function(...args){const probe=window.renderProbe;probe.frames.push(probe.current);probe.current=0;return originalClear.apply(this,args);};
   for(const name of ['drawElements','drawArrays']){
    const original=WebGL2RenderingContext.prototype[name];
    WebGL2RenderingContext.prototype[name]=function(...args){window.renderProbe.current++;window.renderProbe.total++;return original.apply(this,args);};
   }
  });
  await page.goto(process.env.EXPLORER_URL||'http://127.0.0.1:3211/');
  await page.getByRole('status').filter({hasText:'Visible systems ready'}).waitFor();
  assert.equal(models.length,1,'Initial view still downloads skin only');
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  results.browser=browser.version();results.requestedRenderer=hardware?'hardware':'swiftshader';
  results.webgl=await page.locator('canvas').evaluate(canvas=>{const gl=canvas.getContext('webgl2'),debug=gl.getExtension('WEBGL_debug_renderer_info');return {version:gl.getParameter(gl.VERSION),renderer:gl.getParameter(debug?debug.UNMASKED_RENDERER_WEBGL:gl.RENDERER),maxTextureSize:gl.getParameter(gl.MAX_TEXTURE_SIZE)};});
  results.initialResources=await page.evaluate(()=>({buffers:window.gpuResources.buffers.size,textures:window.gpuResources.textures.size}));
  results.glErrors=[];
  async function sample(name,expected){
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   await page.evaluate(()=>{window.renderProbe={current:0,frames:[],total:0};});
   await page.getByRole('button',{name:'Rotate left',exact:true}).click();
   await page.waitForFunction(()=>window.renderProbe.total>0);
   results[name]=await page.evaluate(()=>Math.max(window.renderProbe.current,...window.renderProbe.frames));
   assert.equal(results[name],expected,`${name}: draws per rendered frame`);
   const glError=await page.locator('canvas').evaluate(canvas=>canvas.getContext('webgl2').getError());
   if(glError)results.glErrors.push({stage:name,code:glError});
   assert.equal(glError,0,`${name}: WebGL error state`);
   console.log(name+': '+results[name]+' draws/frame');
  }
  await sample('initialSkin',1);
  // Hold the last asset: earlier batches must render while loading continues.
  const definitions=require('../src/data/anatomy/system-definitions.json'),coverage=require('../src/data/anatomy/system-coverage.json');
  const queue=[...new Set(definitions.flatMap(system=>coverage.find(row=>row.id===system.id).assetIds))].filter(id=>id!=='skin');
  const finalAsset=queue.at(-1);assert.equal(finalAsset,'spleen','Update partial-body expectations if the system asset queue changes');
  let releaseFinalAsset;const finalAssetGate=new Promise(resolve=>{releaseFinalAsset=resolve;});
  await page.route(`**/models/bodyparts3d/${finalAsset}.glb`,async route=>{await finalAssetGate;await route.continue();});
  try{
   const finalRequest=page.waitForRequest(request=>request.url().endsWith(`/${finalAsset}.glb`));
   await page.getByRole('button',{name:'Show all available',exact:true}).click();
   await finalRequest;
   await page.locator('.region-select').nth(1014).waitFor({state:'attached'});
   assert.equal(await page.locator('.region-select').count(),1015);
   await sample('bodyWhileFinalAssetPending',13);
  }finally{releaseFinalAsset();}
  await page.getByRole('status').filter({hasText:'Visible systems ready'}).waitFor();
  await page.unroute(`**/models/bodyparts3d/${finalAsset}.glb`);
  assert.equal(models.length,14);assert.equal(await page.locator('.region-select').count(),1016);
  await sample('allSystems',14);
  await page.getByRole('checkbox',{name:'Show Integumentary system',exact:true}).uncheck();
  await sample('withoutSkin',13);
  await page.getByRole('checkbox',{name:'Show Muscular system',exact:true}).uncheck();
  await sample('bonesAndOrgans',12);
  // A small component in a 202-part skeletal batch must remain pickable.
  const femur=page.getByRole('button',{name:'Left femur',exact:true});
  await femur.click();await page.getByRole('button',{name:'Focus selection',exact:true}).click();
  const canvas=page.locator('canvas'),box=await canvas.boundingBox();assert.ok(box);
  await canvas.click({position:{x:8,y:8}}); // Clear list selection without moving the camera.
  const base=await canvas.screenshot();
  await canvas.click({position:{x:box.width/2,y:box.height/2}});
  const information=page.getByRole('complementary',{name:'Selection information'});
  await information.getByRole('heading',{name:'Left femur',exact:true}).waitFor();
  const selected=await canvas.screenshot();assert.notDeepEqual(selected,base,'Canvas selection must visibly highlight only the picked component');
  await page.getByRole('button',{name:'Hide selection',exact:true}).click();
  assert.ok(await page.getByRole('button',{name:'Focus selection',exact:true}).isDisabled());
  const hidden=await canvas.screenshot();assert.notDeepEqual(selected,hidden);
  await canvas.click({position:{x:box.width/2,y:box.height/2}});
  assert.equal(await information.getByRole('heading',{name:'Left femur',exact:true}).count(),0,'Hidden component must not intercept canvas clicks');
  await femur.click();
  await page.getByRole('button',{name:'Show selection',exact:true}).click();
  await canvas.click({position:{x:8,y:8}});
  const restored=await canvas.screenshot();assert.notDeepEqual(restored,hidden);assert.deepEqual(restored,base,'Deselect restores the exact original rendered palette');
  assert.equal(models.length,14,'Selection/visibility never refetch assets');
  await page.evaluate(()=>{window.renderProbe={current:0,frames:[],total:0};});await page.waitForTimeout(500);
  results.idleDrawCalls=await page.evaluate(()=>window.renderProbe.total);assert.equal(results.idleDrawCalls,0);
  fs.mkdirSync('output/playwright',{recursive:true});
  await page.screenshot({path:'output/playwright/batching-focused-femur.png'});
  results.modelsFetched=models.length;results.actualCanvasSelection='Left femur';results.paletteRestoredExactly=true;results.hiddenPickingExcluded=true;
  results.allResources=await page.evaluate(()=>({buffers:window.gpuResources.buffers.size,textures:window.gpuResources.textures.size}));
  for(let cycle=0;cycle<3;cycle++){
   await page.getByLabel('Model subset').selectOption(cycle%2?'heart':'skin');
   await page.getByRole('status').filter({hasText:cycle%2?'Heart loaded':'Skin loaded'}).waitFor();
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  }
  results.finalSkinResources=await page.evaluate(()=>({buffers:window.gpuResources.buffers.size,textures:window.gpuResources.textures.size}));
  assert.deepEqual(results.finalSkinResources,results.initialResources,'GPU buffer/texture handles return to skin baseline after mode switches');
  // A lost GPU context must rebuild state textures and buffers on retry.
  const requestsBeforeRetry=models.length;
  await page.locator('canvas').evaluate(canvas=>{const gl=canvas.getContext('webgl2'),extension=gl.getExtension('WEBGL_lose_context');if(!extension)throw Error('Context loss extension unavailable');extension.loseContext();});
  await page.getByRole('alert').filter({hasText:'The graphics connection was lost'}).waitFor();
  const retryResponse=page.waitForResponse(response=>response.url().endsWith('/skin.glb')&&response.status()===200);
  await page.getByRole('button',{name:'Retry viewer',exact:true}).click();await retryResponse;
  await page.getByRole('status').filter({hasText:'Skin loaded'}).waitFor();
  await sample('afterContextRetry',1);
  assert.equal(models.length-requestsBeforeRetry,1,'Context retry only reloads the active asset');
  results.contextRecovery=true;
  results.pageErrors=errors;
  fs.writeFileSync(process.env.BATCHING_BROWSER_OUTPUT||'output/playwright/batching-browser.json',JSON.stringify(results,null,2)+'\n');
  assert.deepEqual(errors,[],'Including Three.js GPU shader compilation diagnostics');
  console.log('PASS: progressive transfer, per-frame batch draw counts, actual canvas component selection, hide/show, idle demand rendering and shader diagnostics.',results);
 }catch(error){
  fs.mkdirSync('output/playwright',{recursive:true});
  if(page){await page.screenshot({path:'output/playwright/batching-browser-failure.png'}).catch(()=>{});results.status=await page.getByRole('status').allTextContents().catch(()=>[]);}
  results.failure=String(error);results.pageErrors=errors;
  fs.writeFileSync('output/playwright/batching-browser-failure.json',JSON.stringify(results,null,2)+'\n');throw error;
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});

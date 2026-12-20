// Run against a fresh production build. Supplements the existing full suites
// with GPU submission counts, shader diagnostics and actual canvas selection.
const {chromium}=require('@playwright/test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}});page.setDefaultTimeout(120000);
  const errors=[],models=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',message=>{if(message.type()==='error'&&!message.location().url?.endsWith('/favicon.ico'))errors.push(message.text());});
  page.on('request',request=>{if(request.url().endsWith('.glb'))models.push(request.url());});
  await page.addInitScript(()=>{
   window.renderProbe={current:0,frames:[],total:0};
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
  const results={};
  async function sample(name,expected){
   await page.waitForTimeout(200);
   await page.evaluate(()=>{window.renderProbe={current:0,frames:[],total:0};});
   await page.getByRole('button',{name:'Rotate left',exact:true}).click();
   await page.waitForTimeout(300);
   results[name]=await page.evaluate(()=>Math.max(window.renderProbe.current,...window.renderProbe.frames));
   assert.equal(results[name],expected,`${name}: draws per rendered frame`);
  }
  await sample('initialSkin',1);
  await page.getByRole('button',{name:'Show all available',exact:true}).click();
  await page.getByRole('status').filter({hasText:'Visible systems ready'}).waitFor();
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
  await canvas.click({position:{x:box.width/2,y:box.height/2}});
  const information=page.getByRole('complementary',{name:'Selection information'});
  await information.getByRole('heading',{name:'Left femur',exact:true}).waitFor();
  const selected=await canvas.screenshot();
  await page.getByRole('button',{name:'Hide selection',exact:true}).click();
  assert.ok(await page.getByRole('button',{name:'Focus selection',exact:true}).isDisabled());
  const hidden=await canvas.screenshot();assert.notDeepEqual(selected,hidden);
  await page.getByRole('button',{name:'Show selection',exact:true}).click();
  await canvas.click({position:{x:8,y:8}});
  const restored=await canvas.screenshot();assert.notDeepEqual(restored,hidden);
  assert.equal(models.length,14,'Selection/visibility never refetch assets');
  await page.evaluate(()=>{window.renderProbe={current:0,frames:[],total:0};});await page.waitForTimeout(500);
  results.idleDrawCalls=await page.evaluate(()=>window.renderProbe.total);assert.equal(results.idleDrawCalls,0);
  fs.mkdirSync('output/playwright',{recursive:true});
  await page.screenshot({path:'output/playwright/batching-focused-femur.png'});
  results.modelsFetched=models.length;results.pageErrors=errors;
  fs.writeFileSync('output/playwright/batching-browser.json',JSON.stringify(results,null,2)+'\n');
  assert.deepEqual(errors,[],'Including Three.js GPU shader compilation diagnostics');
  console.log('PASS: progressive transfer, per-frame batch draw counts, actual canvas component selection, hide/show, idle demand rendering and shader diagnostics.',results);
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});

// Render the integrated source models through the same scene, materials and
// camera as the explorer. Start the app before running this offline asset step.
const {chromium}=require('@playwright/test');
const sharp=require('sharp');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const systems=require('../src/data/anatomy/system-definitions.json');
const coverage=require('../src/data/anatomy/system-coverage.json');
const output=path.join(__dirname,'../public/images/systems');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const errors=[];
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1100},deviceScaleFactor:1});
  page.setDefaultTimeout(120000);
  page.on('pageerror',error=>{errors.push(error.message);console.error(error.message)});
  page.on('console',m=>{if(m.type()==='error')console.error(m.text())});
  await page.goto(process.env.EXPLORER_URL||'http://127.0.0.1:3210/');
  await page.locator('.stage [role="status"]').filter({hasText:'Visible systems ready'}).waitFor({state:'attached'});
  await page.addStyleTag({content:'.camera-toolbar,.stage-heading,.stage-caption{visibility:hidden!important}'});
  await fs.mkdir(output,{recursive:true});
  const manifest=[];
  for(const system of systems){
   const source=coverage.find(entry=>entry.id===system.id);
   if(!source.meshIds.length)continue;
   await page.getByRole('button',{name:system.name,exact:true}).click();
   await page.locator('.stage [role="status"]').filter({hasText:'Visible systems ready'}).waitFor({state:'attached'});
   assert.equal(await page.locator('.region-select').count(),source.meshIds.length,`Unexpected coverage for ${system.name}`);
   // Use the named camera control even though it is hidden from the capture.
   await page.locator('.camera-views button').filter({hasText:'Front'}).evaluate(button=>button.click());
   const capture=await page.locator('.stage canvas').screenshot();
   const filename=system.id.replace('system:','')+'.webp';
   const image=await sharp(capture).trim({background:'#eef1eb',threshold:12}).resize(176,176,{fit:'contain',background:'#eef1eb'}).extend({top:12,bottom:12,left:12,right:12,background:'#eef1eb'}).webp({quality:88}).toBuffer();
   await fs.writeFile(path.join(output,filename),image);
   manifest.push({id:system.id,file:filename,assetIds:source.assetIds,meshCount:source.meshIds.length,bytes:image.length});
   console.log(`${system.name}: ${image.length} bytes`);
  }
  if(errors.length)throw Error(errors.join('\n'));
  await fs.writeFile(path.join(output,'manifest.json'),JSON.stringify({description:'Rendered from the integrated BodyParts3D system subsets; thumbnails show available coverage only.',license:'CC BY 4.0',attribution:'BodyParts3D, © The Database Center for Life Science',provenance:'/models/bodyparts3d/PROVENANCE.json',images:manifest},null,2)+'\n');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});

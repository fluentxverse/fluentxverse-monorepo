const {chromium}=require('@playwright/test');
const {readFileSync,writeFileSync}=require('node:fs');
const {createHash}=require('node:crypto');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const directory=resolve(process.argv[2]);
const manifest=JSON.parse(readFileSync(resolve(directory,'manifest.json'),'utf8'));
const hash=path=>createHash('sha256').update(readFileSync(path)).digest('hex');
(async()=>{
  assert.equal(manifest.inserted,false);
  assert.equal(manifest.uploaded,false);
  for(const item of manifest.items){
    assert.equal(hash(item.originalAssetPath),item.beforeSha256,'Original artwork changed');
    assert.equal(hash(resolve(directory,item.before)),item.beforeSha256);
    assert.equal(hash(resolve(directory,item.after)),item.sha256);
  }
  const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(pathToFileURL(resolve(directory,'index.html')).href);
    await page.locator('img').evaluateAll(async images=>{for(const i of images){i.loading='eager';await i.decode();}});
    const images=await page.locator('img').evaluateAll(images=>images.map(i=>({loaded:i.complete,width:i.naturalWidth,height:i.naturalHeight})));
    assert.equal(images.length,manifest.items.length*2);
    assert(images.every(i=>i.loaded&&i.width===1536&&i.height===1024));
    await page.screenshot({path:resolve(directory,'desktop-preview.png')});
    await page.setViewportSize({width:390,height:1000});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Mobile overflow');
    await page.screenshot({path:resolve(directory,'mobile-preview.png')});
    assert.deepEqual(errors,[]);
    const result={previewOnly:true,inserted:false,uploaded:false,revisedFigures:manifest.imagesRevised,comparisons:manifest.items.length,imagesVerified:images.length,originalArtworkHashesUnchanged:true,brokenImages:0,consoleErrors:0,mobileOverflow:false};
    writeFileSync(resolve(directory,'review-verification.json'),JSON.stringify(result,null,2)+'\n');
    console.log(JSON.stringify(result));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

const { chromium }=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const base=process.env.OD_TEST_URL||'http://127.0.0.1:8765';
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.route('**/api/studio',r=>r.fulfill({json:{generation:false,account:true,checkout:false,balance:0,access:false,experimental:false}}));
 await page.route('https://api.imgflip.com/**',r=>r.fulfill({json:{success:false}}));
 await page.goto(base+'/?lang=ru',{waitUntil:'domcontentloaded'});
 await page.locator('#aiCompact').waitFor({state:'visible'});await page.locator('#grid .ready-actions').first().waitFor({state:'visible'});
 assert.equal(await page.locator('#studioPanel').isVisible(),false);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'home overflows');
 const quick=page.locator('#grid .ready-actions .primary').first();const [d]=await Promise.all([page.waitForEvent('download'),quick.click()]);const b=await fs.readFile(await d.path());assert.equal(b.readUInt32BE(0),0x89504e47);assert.equal(Math.max(b.readUInt32BE(16),b.readUInt32BE(20)),1920);
 await page.locator('#tab-design').click();await page.locator('#professionalGrid button').last().click();await page.waitForFunction(()=>!document.getElementById('creativeSave').disabled);await page.locator('#creativeTop').fill('Приглашение');await page.locator('#creativeDetails').fill('15 декабря, 18:00');
 await page.locator('#exportQuality').selectOption('4000');const [p]=await Promise.all([page.waitForEvent('download'),page.locator('#creativeSave').click()]);const png=await fs.readFile(await p.path());assert.equal(Math.max(png.readUInt32BE(16),png.readUInt32BE(20)),4000);let found=false;for(let i=8;i+12<=png.length;){const n=png.readUInt32BE(i);if(png.toString('ascii',i+4,i+8)==='pHYs'){assert.equal(png.readUInt32BE(i+8),11811);found=true;break}i+=n+12}assert(found,'300 DPI missing');
 await page.locator('#creativeClose').click();await page.locator('#tab-catalog').click();await page.locator('#quickGIF').click();const btn=page.locator('#animationGrid button.primary').first();await btn.click();await page.locator('#animationGrid a[download]').first().waitFor({state:'visible',timeout:45000});const [g]=await Promise.all([page.waitForEvent('download'),page.locator('#animationGrid a[download]').first().click()]);const gif=await fs.readFile(await g.path());assert.equal(gif.toString('ascii',0,6),'GIF89a');
 await page.locator('#tab-memes').click();await page.locator('#templateGrid article').first().waitFor({state:'visible'});assert.equal(await page.locator('#catalog').isVisible(),false);await page.locator('#lv').click();assert.equal(await page.locator('html').getAttribute('lang'),'lv');await page.locator('#tab-studio').click();assert(await page.locator('#studioPanel').isVisible());assert(await page.locator('#studioButton').isDisabled());assert.deepEqual(errors,[]);console.log('PASS mobile home, ready PNG, print PNG 4000/300dpi, GIF, meme fallback, Latvian, inactive AI');
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});

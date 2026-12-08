const { chromium, devices } = require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const base=process.env.OD_TEST_URL||'http://127.0.0.1:8765';
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});try{
 const page=await browser.newPage({...devices['iPhone 13'],acceptDownloads:true});const errors=[];page.on('pageerror',e=>{errors.push(String(e));console.error('PAGE ERROR',String(e))});
 await page.route('**/api/studio',r=>r.fulfill({json:{generation:false,account:true,checkout:false,balance:0,access:false,experimental:false}}));
 await page.route('https://api.imgflip.com/**',r=>r.fulfill({json:{success:false}}));
 await page.goto(base+'/?lang=ru',{waitUntil:'domcontentloaded'});
 await page.locator('#homeDashboard').waitFor({state:'visible'});await page.locator('#grid .ready-actions').first().waitFor({state:'visible'});
 assert.equal(await page.locator('#studioPanel').isVisible(),false);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'home overflows');
 for(const id of ['tab-home','tab-catalog','tab-gif','tab-memes','tab-design','tab-studio']){const b=await page.locator('#'+id).boundingBox();assert(b&&b.y>=0&&b.y+b.height<=page.viewportSize().height+1,'navigation not visible '+id)}
 assert.equal(await page.evaluate(()=>new Set(VISUALS.map(t=>t.asset)).size),await page.evaluate(()=>VISUALS.length));assert.equal(await page.evaluate(()=>ODPhotoCatalog.unique),58¶»§q«^
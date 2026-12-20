'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const exe=process.env.CHROME_BIN||'/usr/bin/google-chrome';
if(!fs.existsSync(exe)&&!process.env.GITHUB_ACTIONS){console.log('Set CHROME_BIN for browser tests');process.exit(0)}
const {chromium}=require('playwright-core');
async function run(){
 const browser=await chromium.launch({executablePath:exe,headless:true});
 try {
 for(const [width,lang] of [[390,'ru'],[320,'lv'],[820,'ru'],[1350,'lv']]){
  const p=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'});
  const errors=[];
  p.setDefaultTimeout(7500);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  await p.route('**/*',async r=>{
   const u=new URL(r.request().url());
   if(u.hostname!=='test.local')return r.abort();
   if(u.pathname==='/api/saints')return r.fulfill({json:{date:u.searchParams.get('date'),entries:[{name:'Память святого'},{name:'Икона Божией Матери',marian:true}]}});
   if(u.pathname==='/api/studio')return r.fulfill({json:{generation:true,pilotOnly:true,availability:{available:true,remaining:10},access:true,checkout:false}});
   if(u.pathname==='/api/access')return r.fulfill({json:{configured:true,grants:[],code:'od_'+'a'.repeat(48),balance:10}});
   const file=path.resolve('.'+(u.pathname==='/'?'/index.html':u.pathname));
   if(file.startsWith(process.cwd()+path.sep)&&fs.existsSync(file)&&fs.statSync(file).isFile())return r.fulfill({path:file});
   return r.fulfill({status:404,body:''});
  });
  const click=sel=>p.locator(sel).first().click();
  async function check(screen){
   assert.deepEqual(errors,[]);
   assert.equal(await p.locator('body').getAttribute('data-screen'),screen);
   const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
   if(overflow>1)console.log(await p.evaluate(()=>[...document.querySelectorAll('*')].filter(n=>n.getBoundingClientRect().right>innerWidth+2).slice(0,8).map(n=>n.id||n.className)));
   assert.ok(overflow<=1,screen+' horizontal overflow '+overflow+' at '+width);
   console.log(width,lang,screen,'OK');
  }
  await p.goto('https://test.local/?lang='+lang);
  await check('home');
  await p.locator('.featured-letter img').evaluate(i=>i.decode());
  await click('.home-browse');await check('cards');
  await p.selectOption('#topicChooser','church');await p.reload();
  assert.equal(await p.inputValue('#topicChooser'),'church');
  await p.fill('#churchDate','2027-01-06');
  await p.locator('#churchDate').blur();
  await click('.saints summary');
  await p.fill('.saints input','икона');
  await click('.saints button');
  await p.locator('.save-draft').waitFor();
  assert.equal(await p.inputValue('#creativeBottom'),'Икона Божией Матери');
  await click('#creativeClose');await p.waitForTimeout(150);
  await p.evaluate(()=>{
   const c=document.querySelector('#creativeCanvas').getContext('2d');
   window.paintLines=[];
   const paint=c.fillText;
   c.fillText=function(text,...args){window.paintLines.push(text);return paint.call(this,text,...args)};
  });
  await click('.church-events button');
  await p.locator('.save-draft').waitFor();
  if(lang==='ru')assert.ok(await p.evaluate(()=>paintLines.includes('Сочельником!')||paintLines.some(line=>line.includes('Сочельником!'))));
  await click('#creativeClose');await p.waitForTimeout(150);
  await click('#grid .card img');
  await p.locator('.save-draft').waitFor();
  assert.equal(new URL(p.url()).searchParams.get('category'),'church');
  await p.fill('#creativeTop','Kartīte · тест');
  await click('.save-draft');await click('#creativeClose');await p.waitForTimeout(150);
  await click('#tab-account');await check('account');
  await p.fill('.date-form input:first-child','Jāņi');await p.fill('.date-form input[type=date]','2028-06-24');await click('.date-form button');await p.reload();
  await p.locator('.date-list .event-info').waitFor();
  const [download]=await Promise.all([p.waitForEvent('download'),click('.date-list button:nth-of-type(2)')]);
  assert.match(fs.readFileSync(await download.path(),'utf8'),/RRULE:FREQ=YEARLY/);
  await click('.saved-open');await p.locator('.save-draft').waitFor();
  assert.equal(await p.inputValue('#creativeTop'),'Kartīte · тест');
  await click('#creativeClose');await p.waitForTimeout(150);
  for(const name of ['design','gif','memes','studio']){await click('#tab-'+name);await check(name)}
  await click('.catalog-fallback');await check('cards');
  await click('#grid .ready-actions button[aria-pressed]');
  await click('#tab-favorites');await check('favorites');
  await click('#grid .ready-actions button[aria-pressed]');
  await p.locator('.empty-saved').waitFor();
  await click('.empty-saved button');await check('cards');
  const [png]=await Promise.all([p.waitForEvent('download'),click('#grid .ready-actions button.primary')]);
  assert.equal(fs.readFileSync(await png.path()).subarray(1,4).toString(),'PNG');
  await p.goto('https://test.local/admin-access.html');
  await click('#login');await click('#preset');assert.equal(await p.inputValue('#credits'),'10');
  await click('#create');await click('#useCode');await p.waitForURL('**/?lang=ru&view=studio');
  await check('studio');
  await p.locator('#wallet').waitFor();
  await p.close();
 }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});

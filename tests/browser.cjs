'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const exe=process.env.CHROME_BIN||'/usr/bin/google-chrome';
if(!fs.existsSync(exe)&&!process.env.GITHUB_ACTIONS){console.log('Set CHROME_BIN for browser tests');process.exit(0)}
const {chromium}=require('playwright-core');
async function run(){
 const browser=await chromium.launch({executablePath:exe,headless:true});
 try {
 for(const [width,lang] of [[390,'ru'],[320,'lv'],[820,'ru'],[1350,'lv']]){
  const p=await browser.newPage({viewport:{width,height:844},hasTouch:width<600,reducedMotion:'reduce'});
  const errors=[];
  let profile=null,cloud=[];
  const profileMail='test@example.invalid';
  p.setDefaultTimeout(7500);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  await p.route('**/*',async r=>{
   const u=new URL(r.request().url());
   if(u.hostname!=='test.local')return r.abort();
   if(u.pathname==='/api/profile'){
    const b=r.request().postDataJSON()||{};
    if(b.action==='send')return r.fulfill({json:{sent:true}});
    if(b.action==='verify'){
     if(b.code!=='123456')return r.fulfill({status:400,json:{error:'code'}});
     profile={email:profileMail,id:'00000000-1111-4333-8444-555555555555'};
    }
    if(b.action==='favorite')cloud=b.save?[...new Set([...cloud,...b.cards])]:cloud.filter(id=>!b.cards.includes(id));
    if(b.action==='signout')profile=null;
    return r.fulfill({json:{user:profile,cards:profile?cloud:[]}});
   }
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
  await check('studio');
  assert.ok(await p.locator('#brief').isVisible());
  assert.ok(await p.locator('#studioButton').isVisible());
  assert.equal(await p.locator('.ai-options').getAttribute('open'),null);
  await click('.ai-ideas button');assert.ok((await p.inputValue('#brief')).length>35);
  await p.fill('#brief','');await click('.ai-options summary');assert.ok(await p.locator('#genFormat').isVisible());await click('.ai-options summary');
  assert.ok(await p.locator('#brand img').evaluate(async i=>{await i.decode();return i.src.endsWith('.svg')&&i.naturalWidth>0}));
  await click('.ai-free-link');await check('home');
  assert.equal(new URL(p.url()).searchParams.get('view'),'home');
  await p.reload();await check('home');
  await p.locator('.home-category-art img').first().evaluate(i=>i.decode());
  assert.ok(await p.locator('.home-category').first().evaluate(b=>{const a=b.querySelector('img').getBoundingClientRect();return a.width>=b.clientWidth-2&&a.height>60}),'full-width category image');
  assert.ok(await p.evaluate(()=>[...document.styleSheets].some(s=>s.href?.includes('/open-ui-motion.css'))),'design stylesheet loaded');
  assert.equal(await p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--od-surface').trim()),'#fffdfa');
  assert.ok(await p.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches));
  await p.locator('.featured-letter img').evaluate(i=>i.decode());
  assert.ok(await p.evaluate(()=>[...document.styleSheets].some(s=>s.href?.includes('/brand-refresh.css'))),'brand stylesheet loaded');
  await click('.od-showcase-controls > button:last-child');
  await p.waitForFunction(()=>document.querySelector('.od-showcase-dots button:nth-child(2)').getAttribute('aria-pressed')==='true');
  await p.waitForFunction(()=>{const t=document.querySelector('.od-showcase-track');return Math.abs(t.scrollLeft-t.clientWidth)<2});
  await click('.od-showcase-controls > button:first-child');
  await p.waitForFunction(()=>document.querySelector('.od-showcase-dots button:first-child').getAttribute('aria-pressed')==='true');
  await p.waitForFunction(()=>document.querySelector('.od-showcase-track').scrollLeft<2);
  assert.equal(await p.locator('.featured-letter').getAttribute('tabindex'),'0');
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
  const top=p.locator('.text-hit[data-field="creativeTop"]');
  const box=async()=>await top.boundingBox();
  const centre=async()=>{
   const a=await box(),b=await p.locator('.text-overlay').boundingBox();
   return [(a.x+a.width/2-b.x)/b.width,(a.y+a.height/2-b.y)/b.height];
  };
  await top.waitFor();
  if(width<600)await top.tap();else await top.click();
  await p.fill('.text-inline','No sirds');
  await click('.text-done');
  assert.equal(await p.inputValue('#creativeTop'),'No sirds');
  await top.click();await p.fill('.text-inline','Cancel');await click('.text-cancel');
  assert.equal(await p.inputValue('#creativeTop'),'No sirds');
  const pinch=async(locator,ratio,options={})=>{
   const rect=await locator.boundingBox(),cx=rect.x+rect.width/2,cy=rect.y+rect.height/2;
   const session=await p.context().newCDPSession(p);
   const payload=(r,deg=0)=>[1,2].map(id=>{
    const offset=id===1?-r:r,angle=deg*Math.PI/180;
    return {id,x:cx+offset*Math.cos(angle),y:cy+offset*Math.sin(angle)};
   });
   const dispatch=(type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints});
   const start=options.wide?Math.min(rect.width/2+6,cx-3,width-cx-3):Math.min(16,rect.width*.26);
   const initial=payload(start);
   await dispatch('touchStart',[initial[0]]);
   await dispatch('touchStart',initial);
   for(let i=1;i<=5;i++)await dispatch('touchMove',payload(start*(1+(ratio-1)*i/5),(options.turn||0)*i/5));
   assert.ok(await p.locator('.text-scale-meter').isVisible(),'show percentage while scaling');
   if(options.expected!==undefined){
    const target=options.expected;
    await p.waitForFunction(deg=>Math.abs(ODText.snapshot().creativeTop.angle-deg)<.1,target);
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    assert.ok((await p.locator('.text-scale-meter').textContent()).includes(target+'°'),'live angle');
    assert.equal(await p.locator('.text-angle-guide').evaluate(el=>!el.hidden),target%45===0,'snap guide');
    const hitAngle=await locator.evaluate(el=>parseFloat(el.style.transform.slice(7)));
    assert.ok(Math.abs(hitAngle-target)<.1,'rotated touch area');
   }
   if(options.returnToStart){
    const overlay=await p.locator('.text-overlay').boundingBox();
    const large=await locator.boundingBox();
    assert.ok(large.x>=overlay.x-1&&large.x+large.width<=overlay.x+overlay.width+1,'scaled title inside artwork');
    await dispatch('touchMove',initial);
   }
   await dispatch(options.abort?'touchCancel':'touchEnd',[]);
   await session.detach();
   assert.ok(!await p.locator('.text-popup').isVisible(),'no keyboard after pinch');
   assert.ok(!await p.locator('.text-scale-meter').isVisible(),'hide meter on release');
   assert.ok(await p.locator('.text-angle-guide').evaluate(el=>el.hidden),'guide hidden after gesture');
   assert.equal(await p.evaluate(()=>visualViewport.scale),1);
  };
  const topScale=()=>p.evaluate(()=>ODText.snapshot().creativeTop?.scale||1);
  const topAngle=()=>p.evaluate(()=>ODText.snapshot().creativeTop?.angle??0);
  const lower=p.locator('.text-hit[data-field="creativeBottom"]');
  const originalBox=await box(),lowerBox=await lower.boundingBox();
  if(width<600){
   await pinch(top,1.15,{turn:43,expected:45});
   assert.ok(Math.abs((await topScale())-1.15)<.02,'scale while rotating');
   for(const expected of [90,135,180,-135,-90,-45,0]){
    await pinch(top,1,{turn:47,expected});
    assert.equal(await topAngle(),expected);
   }
   await pinch(top,1,{turn:-23,expected:-23});
   await pinch(top,1,{turn:-20,expected:-45,abort:true});
   assert.ok(Math.abs((await topAngle())+23)<.1,'cancel restores free angle');
   assert.equal(await p.evaluate(()=>ODText.snapshot().creativeBottom?.angle??0),0);
   await click('.text-reset');assert.equal(await topAngle(),0);
   console.log('PASS all eight rotation stops, free rotation, scale and cancel',width);
   await pinch(top,1.35);
   assert.ok((await box()).width>originalBox.width*1.2,'spread enlarges title');
   assert.ok(Math.abs((await topScale())-1.35)<.07);
   const after=await lower.boundingBox();
   assert.ok(Math.abs(after.y-lowerBox.y)<1&&Math.abs(after.width-lowerBox.width)<1,'other text unchanged');
   await pinch(top,.65);
   assert.ok((await box()).width<originalBox.width*.96,'pinch shrinks title');
   const prior=await topScale();
   await pinch(top,1.35,{abort:true});
   assert.equal(await topScale(),prior,'cancel restores size');
   await pinch(top,.8,{wide:true});
   assert.ok((await topScale())<prior*.92,'two touches straddling text');
   await click('.text-reset');
   assert.ok(Math.abs((await box()).width-originalBox.width)<1,'reset size');
   await pinch(top,1.2);
  }else{
   await top.press('Equal');assert.ok((await topScale())>1);
   await top.press('BracketLeft');assert.equal(await topAngle(),-45);
   await top.press('BracketRight');assert.equal(await topAngle(),0);
  }
  let savedScale=await topScale();
  assert.ok(savedScale>1.05);
  console.log('PASS independent text sizing',width,savedScale);
  const origin=await centre(),a=await box(),b=await p.locator('.text-overlay').boundingBox();
  const x=a.x+a.width/2,y=a.y+a.height/2;
  const destination=x-b.width*.33;
  if(width<600){
   const session=await p.context().newCDPSession(p);
   for(const [type,position] of [['touchStart',x],['touchMove',x-12],['touchMove',destination],['touchEnd',null]]){
    await session.send('Input.dispatchTouchEvent',{type,touchPoints:position===null?[]:[{x:position,y}]});
   }
   await session.detach();
  }else{
   await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(destination,y,{steps:6});await p.mouse.up();
  }
  await p.waitForFunction(()=>Object.hasOwn(ODText.snapshot(),'creativeTop'));
  const moved=await centre();
  assert.ok(Math.abs(origin[0]-moved[0]-.33)<.035,'drag '+JSON.stringify([origin,moved]));
  assert.equal(await p.locator('.text-popup').isVisible(),false);
  await p.locator('.text-hit[data-field=creativeBottom]').press('ArrowDown');
  assert.ok(await p.evaluate(()=>Object.hasOwn(ODText.snapshot(),'creativeBottom')));
  assert.equal(await topScale(),savedScale,'drag preserves scale');
  if(width<600){
   await pinch(top,2.4,{returnToStart:true});
   const restored=await centre();
   assert.ok(Math.abs(restored[0]-moved[0])<.01,'no drift after resizing at edge');
   assert.ok(Math.abs((await topScale())-savedScale)<.01);
   savedScale=await topScale();
   console.log('PASS edge pinch and return',width);
  }
  const beforeTurn=await p.evaluate(()=>$('creativeCanvas').toDataURL());
  if(width<600)await pinch(top,1,{turn:46,expected:45});
  else await top.press('BracketRight');
  assert.equal(await topAngle(),45);
  savedScale=await topScale();
  assert.notEqual(await p.evaluate(()=>$('creativeCanvas').toDataURL()),beforeTurn,'angle changes artwork pixels');
  const turned=await centre();
  const [exported]=await Promise.all([p.waitForEvent('download'),click('#creativeSave')]);
  const data=fs.readFileSync(await exported.path()).toString('base64');
  const pixelsMatch=await p.evaluate(async bytes=>{
    const ref=document.querySelector('#creativeCanvas'),im=new Image();
    im.src='data:image/png;base64,'+bytes;await im.decode();
    const test=document.createElement('canvas');test.width=im.width;test.height=im.height;
    const ctx=test.getContext('2d');ctx.drawImage(im,0,0);
    const png=ctx.getImageData(0,0,test.width,test.height).data,live=ref.getContext('2d').getImageData(0,0,ref.width,ref.height).data;
    return png.length===live.length&&png.every((v,i)=>v===live[i]);
  },data);
  assert.ok(pixelsMatch,'PNG matches preview pixels');
  console.log('PASS inline edit, cancel, drag, keyboard and PNG',width);
  await p.fill('#creativeTop','Kartīte · тест');

  await click('.save-draft');await click('#creativeClose');await p.waitForTimeout(150);
  await click('#tab-account');await check('account');
  await p.fill('.date-form input:first-child','Jāņi');await p.fill('.date-form input[type=date]','2028-06-24');await click('.date-form button');await p.reload();
  await p.locator('.date-list .event-info').waitFor();
  const [download]=await Promise.all([p.waitForEvent('download'),click('.date-list button:nth-of-type(2)')]);
  assert.match(fs.readFileSync(await download.path(),'utf8'),/RRULE:FREQ=YEARLY/);
  await click('.saved-open');await p.locator('.save-draft').waitFor();
  assert.equal(await p.inputValue('#creativeTop'),'Kartīte · тест');
  assert.equal(await topScale(),savedScale,'draft preserves scale');
  assert.equal(await topAngle(),45,'draft preserves rotation');
  assert.ok(Math.abs((await centre())[0]-turned[0])<.035,'draft position');
  await click('#creativeClose');await p.waitForTimeout(150);
    await click('#tab-design');
  await click('#professionalGrid .template-tile');
  await top.waitFor();
  await p.fill('#creativeDetails','12.00');await p.locator('.text-hit[data-field=creativeDetails]').press('ArrowLeft');
  assert.ok(await p.evaluate(()=>Object.hasOwn(ODText.snapshot(),'creativeDetails')));
  await click('.text-reset');assert.deepEqual(await p.evaluate(()=>ODText.snapshot()),{});
  await click('#creativeClose');await p.waitForTimeout(150);
  await click('#tab-gif');
  await click('#animationGrid .od-native-gif .gif-text-edit');
  await click('.text-add');await p.fill('.text-inline','GIF');await click('.text-done');
  await top.waitFor();await click('#creativeClose');await p.waitForTimeout(150);
  await click('#animationGrid .card:not(.od-native-gif) .gif-text-edit');await top.waitFor();
  await click('#creativeClose');await p.waitForTimeout(150);
  await click('#tab-memes');
  await p.fill('#memeSearch',lang==='ru'?'кот работа':'kakis darbs');
  await p.locator('#templateGrid article[data-kind=original]').first().waitFor();
  await click('#templateGrid article[data-kind=original] button.primary');
  await p.waitForFunction(()=>!document.getElementById('creativeSave').disabled);
  assert.ok(await p.inputValue('#creativeTop'),'original meme caption loaded');
  const memeCanvas=await p.locator('#creativeCanvas').evaluate(c=>[c.width,c.height]);
  assert.equal(memeCanvas[0],memeCanvas[1],'original meme square');
  await click('#creativeClose');await p.waitForTimeout(150);
  const memeDownload=p.waitForEvent('download');
  await click('#templateGrid article[data-kind=original] .meme-actions button:nth-child(2)');
  assert.match((await memeDownload).suggestedFilename(),/ns-meme-.*\.png$/);
  await click('#memeReset');await p.selectOption('#memeRegion','LV');
  await p.fill('#memeSearch','hokejs');
  assert.ok(await p.locator('#templateGrid article[data-kind=original]').count()>0);
  await click('#memeReset');await click('.meme-tabs button[data-kind=reference]');
  await p.fill('#memeSearch','aizver muti');
  assert.equal(await p.locator('#templateGrid article[data-kind=reference]').count(),1);
  assert.match(await p.locator('#templateGrid article[data-kind=reference]').innerText(),/Aizver muti/i);
  await click('#memeReset');await check('memes');
  await p.setInputFiles('#ownPhoto','brand/letter.webp');
  await click('.text-add');await p.fill('.text-inline','Foto');await click('.text-done');
  await top.waitFor();
  assert.equal(await topScale(),1,'new photo has no previous scale');
  if(width<600){
   const initial=await box();await pinch(top,1.5);
   assert.ok((await box()).width>initial.width*1.22,'photo scale');
   await pinch(top,1,{turn:-88,expected:-90});
   assert.ok((await box()).height>(await box()).width,'vertical photo text');
  }
  await top.press('ArrowDown');
  await click('#editor-tab-style');
  await p.selectOption('#creativeLayout','overlay');
  await top.click();await p.fill('.text-inline','Meme');await click('.text-done');
  assert.equal(await p.inputValue('#creativeTop'),'Meme');
  await click('#creativeClose');await p.waitForTimeout(150);
  console.log('PASS invitation, GIF template, photo, meme',width);
  for(const name of ['design','gif','memes','studio']){await click('#tab-'+name);await check(name)}
  await p.evaluate(()=>{
   const image=document.querySelector('#generated');image.src='/brand/letter.webp';
   document.querySelector('#result').hidden=false;
  });
  await click('#captionResult');await click('.text-add');await p.fill('.text-inline','AI');await click('.text-done');
  await top.waitFor();await click('#creativeClose');await p.waitForTimeout(150);
  console.log('PASS flat GIF and simulated studio image',width);
  await click('.catalog-fallback');await check('cards');
  await click('#grid .ready-actions button[aria-pressed]');
  await click('#tab-favorites');await check('favorites');
  await click('#grid .ready-actions button[aria-pressed]');
  await p.locator('.empty-saved').waitFor();
  await click('.empty-saved button');await check('cards');
  const [png]=await Promise.all([p.waitForEvent('download'),click('#grid .ready-actions button.primary')]);
  assert.equal(fs.readFileSync(await png.path()).subarray(1,4).toString(),'PNG');
  await click('#grid .ready-actions button[aria-pressed]');
  await click('#tab-account');await check('account');
  const signIn=async()=>{
   await p.locator('#nsGoogle').waitFor();
   await click('#nsMethod');await p.locator('#nsPassword').waitFor();
   await click('#nsMethod');
   await p.fill('#identityEmail',profileMail);await click('#identitySubmit');
   await p.fill('#identityCode','000000');await click('#identitySubmit');
   await p.locator('#identityStatus:not(:empty)').waitFor();
   await p.fill('#identityCode','123456');await click('#identitySubmit');
   await p.locator('#identityLeave').waitFor();
   assert.equal(await p.textContent('#identityTitle'),profileMail);
  };
  await signIn();
  assert.equal(await p.locator('.saved-open').count(),0);
  assert.equal(await p.locator('.date-list .event-info').count(),0);
  await click('#identityImport');await p.locator('#identityImport').waitFor({state:'hidden'});
  assert.equal(cloud.length,1);
  await p.reload();await p.locator('#identityLeave').waitFor();await check('account');
  await click('.account-saved');await check('favorites');
  await click('#grid .ready-actions button[aria-pressed]');await p.locator('.empty-saved').waitFor();
  assert.equal(cloud.length,0);
  await click('#tab-account');await click('#identityLeave');await p.locator('#identityEmail').waitFor();
  await p.locator('.date-list .event-info').waitFor();await p.locator('.saved-open').waitFor();
  assert.equal(await p.textContent('.account-saved strong'),'1');
  console.log('PASS signup, OTP retry, import, reload, logout, guest data',width);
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


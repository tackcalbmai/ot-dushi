'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('studio.js','utf8');
const boot='const params=new URLSearchParams(location.search);';
assert.equal(source.split(boot).length,2,'studio boot anchor');
class Element {
 constructor(){this.value='';this.textContent='';this.children=[];this.hidden=true;this.disabled=false;}
 get options(){return this.children}
 replaceChildren(...children){this.children=children}
 append(...children){this.children.push(...children)}
 setAttribute(){}
 removeAttribute(){}
 addEventListener(){}
 scrollIntoView(){}
 focus(){}
}
const elements=new Map(),session=new Map();
const $=id=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id)};
const sandbox={lang:'ru',$,el:(_tag,txt)=>Object.assign(new Element(),{textContent:txt}),URLSearchParams,location:{search:''},sessionStorage:{getItem:k=>session.get(k),setItem:(k,v)=>session.set(k,v),removeItem:k=>session.delete(k)},document:{hidden:false,addEventListener(){},dispatchEvent(){},createElement(){return new Element()}},Event:class{},setTimeout:()=>1,clearTimeout(){},matchMedia:()=>({matches:true}),window:{}};
vm.createContext(sandbox); vm.runInContext(source.split(boot)[0],sandbox);
const run=code=>vm.runInContext(code,sandbox);
run("refresh=async()=>studioLanguage();loadArchive=()=>{};status={loaded:true,generation:true,access:true,pilotOnly:true,availability:{remaining:10},verifiedBalance:20};$('brief').value='С годовщиной!';studioLanguage()");
(async()=>{
 // Anonymous clicks cannot dispatch an API request and message survives a language switch.
 run("api=async()=>{throw Error('unexpected API')}");
 await run("$('studioButton').onclick()");
 assert.match($('genStatus').textContent,/Введите действительный/);
 run("lang='lv';studioLanguage()");
 assert.match($('genStatus').textContent,/Ievadiet derīgu/);
 run("lang='ru';studioLanguage()");
 assert.match($('genStatus').textContent,/Введите действительный/);
 // Explicit failures and missing reservations must stop waiting and enable retry.
 for(const how of ['failed','unknown']){
  run("verifiedCode='qa';pendingRequest='request';generating=true;sessionWrite('od_pending',pendingRequest);studioLanguage()");
  assert.equal($('aiWaiting').hidden,false);assert.equal($('studioButton').disabled,true);
  run(how==='failed'?"api=async()=>({state:'failed',balance:20})":"api=async()=>{const e=Error('unknown_request');e.http=404;throw e}");
  await run("$('restoreAIResult').onclick()");
  assert.equal(run("pendingRequest"),null);assert.equal($('aiWaiting').hidden,true);assert.equal($('studioButton').disabled,false);
  assert.equal(session.has('od_pending'),false);
  assert.match($('genStatus').textContent,how==='failed'?/возвращён/:/не был принят/);
  run("lang='lv';studioLanguage()");assert.match($('genStatus').textContent,how==='failed'?/atgriezts/:/netika pieņemts/);run("lang='ru'");
 }
 // A still-reserved result keeps the wait state; successful finish restores the image.
 run("pendingRequest='request';generating=true;sessionWrite('od_pending',pendingRequest);api=async()=>({state:'reserved'});studioLanguage()");
 await run("$('restoreAIResult').onclick()");assert.equal(run("pendingRequest"),'request');assert.equal($('aiWaiting').hidden,false);
 run("api=async()=>({state:'completed',image:'data:image/png;base64,abc',balance:10,requested:1,delivered:1})");
 await run("$('restoreAIResult').onclick()");assert.equal(run("pendingRequest"),null);assert.equal($('aiWaiting').hidden,true);assert.equal($('saveResult').href,'data:image/png;base64,abc');assert.equal(run('status.verifiedBalance'),10);
 run("lang='lv';studioLanguage()");assert.equal($('genStatus').textContent,'Gatavs');
 // A lost submission clears pending status during automatic polling as well.
 run("pendingRequest='request2';generating=true;sessionWrite('od_pending',pendingRequest);api=async()=>{const e=Error('unknown_request');e.http=404;throw e}");
 await run("pollPending()");assert.equal($('aiWaiting').hidden,true);assert.match($('genStatus').textContent,/netika pieņemts/);
 // Changing account removes status instead of keeping previous user's message.
 run("clearAccess();studioLanguage()");assert.equal($('genStatus').textContent,'');
 console.log('PASS studio status localization, access validation, reservation recovery, balance and download state');
})().catch(e=>{console.error(e);process.exitCode=1});

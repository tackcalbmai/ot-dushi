'use strict';
const fallback=require('../name-days.json');
const SOURCE=fallback.source;
const HOST='https://data.gov.lv/dati/api/3/action/';
const PACKAGE='2a880497-a25b-4e59-990b-382ca155fb0c';
const IDS={traditional:'39d01c5b-6964-4e91-b05c-45e6fbf1b77a',extended:'549f6083-c28b-46b3-b401-538ccf83329f'};
const keys=Array.from({length:366},(_,i)=>new Date(Date.UTC(2024,0,i+1)).toISOString().slice(5,10));
const validNames=v=>Array.isArray(v)&&v.every(n=>typeof n==='string'&&n.length>0&&n.length<100&&/^[\p{L}\p{M}][\p{L}\p{M} ’'-]*$/u.test(n));
function validDays(days,allowEmpty=false){return !!days&&Object.keys(days).length===366&&keys.every(k=>validNames(days[k])&&(allowEmpty||k==='02-29'||days[k].length>0))}
function parseRecords(records,extended=false){
 if(!Array.isArray(records)||records.length!==366)throw Error('Incomplete name-day dataset');
 const days={},special={};for(const row of records){
  const date=String(row.datums||'').match(/^(\d{2})\.(\d{2})\.$/);
  if(!date)throw Error('Invalid date');const k=date[2]+'-'+date[1];
  if(!keys.includes(k)||Object.hasOwn(days,k))throw Error('Duplicate or invalid date');
  let value=String(row.vardadienas??'').trim();
  if(k==='05-22'){if(value.includes('Visu neparasto un kalendāros neierakstīto vārdu diena')){special[k]=true;value=value.replace(/\.?\s*Visu neparasto un kalendāros neierakstīto vārdu diena\.?\s*/u,extended?' ':', ')}}
  if(extended)value=value.replace(/\(LTG:\s*([\p{L}\p{M}’'-]+)\)/gu,' $1 ');
  const names=!value||/^[-–—]+$/.test(value)?[]:value.split(extended?/\s+|,\s*/:/\s*,\s*/).map(n=>n.trim()).filter(Boolean);
  days[k]=[...new Set(names)];
 }
 if(!validDays(days))throw Error('Invalid or incomplete name-day records');
 return {days,special};
}
async function ckan(action,params,fetcher,timeout=6500){const u=HOST+action+'?'+new URLSearchParams(params);const response=await fetcher(u,{signal:AbortSignal.timeout(timeout),headers:{Accept:'application/json'}});if(!response.ok)throw Error('CKAN '+response.status);const body=await response.json();if(body.success!==true||!body.result)throw Error('CKAN invalid response');return body.result}
async function resourceIds(fetcher){try{const p=await ckan('package_show',{id:PACKAGE},fetcher,3500);const r=p.resources||[];const get=(pattern,old)=>r.find(x=>x.datastore_active&&pattern.test(x.name||'')&&/^[a-f0-9-]{36}$/i.test(x.id))?.id||old;return {traditional:get(/tradicion/i,IDS.traditional),extended:get(/paplašin|paplasin/i,IDS.extended)}}catch{return IDS}}
async function loadCalendar(fetcher=fetch){
 const ids=await resourceIds(fetcher);
 const request=async(id,extended)=>{const r=await ckan('datastore_search',{resource_id:id,limit:'1000'},fetcher);return parseRecords(r.records,extended)};
 const [main,extra]=await Promise.allSettled([request(ids.traditional,false),request(ids.extended,true)]);
 const fresh=main.status==='fulfilled',traditional=fresh?main.value:fallback;
 if(!validDays(traditional.days))throw Error('Invalid bundled fallback');
 const extended=extra.status==='fulfilled'?Object.fromEntries(keys.map(k=>[k,extra.value.days[k].filter(n=>!traditional.days[k].includes(n))])):null;
 return {source:SOURCE,license:'CC0-1.0',coverage:'full',snapshot:fresh?new Date().toISOString().slice(0,10):fallback.snapshot,days:traditional.days,special:traditional.special||{},extended,sourceStatus:fresh?'live':'snapshot',extendedStatus:extended?'live':'unavailable',checkedAt:new Date().toISOString()};
}
module.exports={parseRecords,validDays,loadCalendar,keys,IDS};
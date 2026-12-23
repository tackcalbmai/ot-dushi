const access=require('../lib/access'),guard=require('../lib/card-guard'),pay=require('../lib/payments'),pricing=require('../lib/variant-prices');
const {providerError,blockSeconds}=require('../lib/provider-errors');
const styles={
auto:'Infer the visual intent from the request itself. A formal event means elegant editorial stationery; an affectionate traditional greeting can use colorful ornate flowers; a joke means humor. Do not mix these visual languages.',
classic:'Authentic traditional WhatsApp family greeting card: saturated flowers, warm highlights, ornamental gold lettering, sparkle accents, generous legible wishes, sentimental rather than ironic. Avoid clutter over text.',
modern:'Contemporary personal greeting: thoughtful visual concept, restrained color palette, polished typography and intentional whitespace.',
formal:'Professional printed invitation or corporate event stationery: disciplined typographic hierarchy, large margins, elegant materials, restrained palette. Preserve names, date, time and location exactly; never invent missing details.'};
const sizes={square:'1024x1024',portrait:'1024x1536',story:'864x1536',landscape:'1536x864'};


const directions=['Use an elegant balanced composition with intentional whitespace.','Create a distinctly different composition and color palette; retain the exact approved greeting.','Choose a different viewpoint, layout and typography, faithfully preserving the approved occasion and words.','Create a fresh fourth design with a distinctive visual hierarchy and palette while honoring the approved greeting.'];
function send(res,image,balance,requestId){const buf=Buffer.from(image,'base64');res.setHeader('Content-Type','image/png');res.setHeader('X-OD-Credits',String(balance));res.setHeader('X-OD-Request',requestId);res.setHeader('Content-Disposition','inline; filename="ot-dushi.png"');return res.status(200).send(buf)}
function err(res,error,status=503,extra={}){return res.status(status).json({error,...extra})}
const reasons=['provider_quota','provider_limit','provider_access','provider_unavailable','guard_unavailable'];
const errorStatus=e=>e==='pilot_code'?401:e==='unknown_request'?404:e==='invalid_request'?400:503;
async function respond(res,code,id,legacy=false){const info=await access.batchInfo(code,id);if(info.error)return err(res,info.error,errorStatus(info.error));if(info.state==='completed'&&legacy&&info.delivered===1){const d=await access.batchImage(code,id,info.variants[0]);if(d.error)return err(res,d.error,errorStatus(d.error));return send(res,d.image,d.balance,id)}return res.status(info.state==='reserved'?202:200).json({...info,requestId:id})}
module.exports=async function(req,res){
res.setHeader('Cache-Control','no-store');const key=process.env.OPENAI_API_KEY;
if(req.method==='GET'){const a=await access.availability();return res.status(200).json({generation:!!a.available,providerConfigured:Boolean(key),account:true,checkout:!!a.available&&pay.configured(),paymentMode:'test',plans:pay.plans,variantPrices:pricing.prices.slice(1),creditScale:10,access:access.configured(),pilotOnly:true,experimental:false,availability:a,models:{standard:'gpt-image-2.6-flare'}})}
if(req.method!=='POST')return err(res,'method',405);
let b=req.body;try{if(typeof b==='string')b=JSON.parse(b)}catch{return err(res,'invalid_json',400)}
let code;try{code=await require('../lib/identity').studio(req)}catch{return err(res,'database_error')}
if(!access.configured())return err(res,'not_configured');
if(b?.action==='history'||b?.action==='favorite'){try{const d=b.action==='history'?await access.history(code,b.offset??0,b.favorites??false):await access.favorite(code,b.requestId,b.favorite);return d.error?err(res,d.error,errorStatus(d.error)):res.status(200).json(d)}catch{return err(res,'database_error')}}
if(b?.action==='result'||b?.action==='variant'){try{if(b.action==='variant'){const d=await access.batchImage(code,b.requestId,b.variant);if(d.error)return err(res,d.error,errorStatus(d.error));return send(res,d.image,d.balance,b.requestId)}return await respond(res,code,b.requestId,!b.manifest)}catch{return err(res,'database_error')}}
if(!access.ready())return err(res,'not_configured');
if(process.env.OD_DATABASE_URL&&b?.creditScale!==10)return err(res,'client_update_required',409);
const count=b?.count??1;if(!b||pricing.price(count)===null||typeof b.prompt!=='string'||!b.prompt.trim()||b.prompt.length>2000||!Object.hasOwn(styles,b.style)||!Object.hasOwn(sizes,b.format)||!access.uuid(b.requestId))return err(res,'invalid_request',400);
if((b.quality||'medium')!=='medium'||b.reference)return err(res,'mode_not_enabled',403);
// Keep the previous single-image request fingerprint compatible.
const fingerprint=access.hash(JSON.stringify([b.prompt.trim(),b.style,b.format,'medium',...(count===1?[]:[count])]));
let r;try{r=await access.start(code,b.requestId,fingerprint,count)}catch{return err(res,'database_error')}
if(r.error)return err(res,r.error,r.error==='pilot_code'?401:r.error==='no_credits'?402:r.error==='generation_busy'||r.error==='request_conflict'?409:503);
if(r.state==='completed'||r.state==='reserved'){try{return await respond(res,code,b.requestId,b.count===undefined)}catch{return err(res,'database_error')}}
if(r.state==='failed')return err(res,r.errorCode||'previous_failed',422,{state:'failed',balance:r.balance,refunded:true});
if(r.state!=='new')return err(res,'database_error');
const background=b.background===true&&process.env.VERCEL==='1';
async function runGeneration(){
async function finish(error,usage,block,status=502){try{const d=await access.finishBatch(r.id,usage,error,block);if(background)return d;if(d.state==='completed')return await respond(res,code,b.requestId,b.count===undefined);if(d.state==='failed')return err(res,error||'empty_image',status,{state:'failed',balance:d.balance,refunded:true,refundedUnits:d.refundedUnits})}catch{}if(background)return;return err(res,'reservation_pending',503,{state:'reserved'})}
let approved;
try{approved=await guard.classify(key,b.prompt.trim())}catch(e){const error=reasons.includes(e.message)?e.message:'guard_unavailable';return finish(error,null,blockSeconds(error))}
if(approved.decision!=='allow')return finish(approved.decision==='clarify'?'card_clarify':'card_only',null,0,422);
async function make(index){let usage=null;try{
 const upstream=await fetch('https://api.openai.com/v1/images/generations',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({model:'gpt-image-2.6-flare',prompt:guard.makePrompt(approved,styles[b.style]+' '+directions[index-1]),size:sizes[b.format],quality:'medium',output_format:'png',n:1}),signal:AbortSignal.timeout(110000)});
 const data=await upstream.json();usage=data.usage;if(!upstream.ok)return {error:providerError(upstream.status,data),usage};
 const image=data.data?.[0]?.b64_json;if(typeof image!=='string')return {error:'empty_image',usage};const buf=Buffer.from(image,'base64');
 if(buf.length>4200000||!buf.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return {error:'invalid_image',usage};
 try{if(!await guard.checkResult(key,image))return {error:'card_output_rejected',usage}}catch(e){return {error:reasons.includes(e.message)?e.message:'guard_unavailable',usage}}
 try{const d=await access.storeVariant(r.id,index,image);if(!d.stored)return {error:'storage_unavailable',usage}}catch{return {error:'storage_unavailable',usage}}
 return {stored:true,usage};
 }catch{return {error:'provider_unavailable',usage}}
}
// Independent designs and individually durable PNGs, not one huge JSON response.
const done=await Promise.all(Array.from({length:count},(_,i)=>make(i+1)));
const errors=done.filter(x=>x.error).map(x=>x.error).sort((a,b)=>blockSeconds(b)-blockSeconds(a));
const error=errors[0]||null;
return finish(error,{variants:done.map(x=>x.usage||null)},blockSeconds(error));
}
// The reservation is already durable. The function can finish after the browser receives 202.
if(background){require('@vercel/functions').waitUntil(runGeneration().catch(async()=>{try{await access.finishBatch(r.id,null,'interrupted',0)}catch{}}));return res.status(202).json({state:'reserved',requestId:b.requestId,balance:r.balance,requested:count});}
return runGeneration();
};

const access=require('../lib/access'),guard=require('../lib/card-guard'),pay=require('../lib/payments');
const {providerError,blockSeconds}=require('../lib/provider-errors');
const styles={
auto:'Infer the visual intent from the request itself. A formal event means elegant editorial stationery; an affectionate traditional greeting can use colorful ornate flowers; a joke means humor. Do not mix these visual languages.',
classic:'Authentic traditional WhatsApp family greeting card: saturated flowers, warm highlights, ornamental gold lettering, sparkle accents, generous legible wishes, sentimental rather than ironic. Avoid clutter over text.',
modern:'Contemporary personal greeting: thoughtful visual concept, restrained color palette, polished typography and intentional whitespace.',
formal:'Professional printed invitation or corporate event stationery: disciplined typographic hierarchy, large margins, elegant materials, restrained palette. Preserve names, date, time and location exactly; never invent missing details.'};
const sizes={square:'1024x1024',portrait:'1024x1536',story:'864x1536',landscape:'1536x864'};

function send(res,image,balance,requestId){const buf=Buffer.from(image,'base64');res.setHeader('Content-Type','image/png');res.setHeader('X-OD-Credits',String(balance));res.setHeader('X-OD-Request',requestId);res.setHeader('Content-Disposition','inline; filename="ot-dushi.png"');return res.status(200).send(buf)}
function err(res,error,status=503,extra={}){return res.status(status).json({error,...extra})}
const reasons=['provider_quota','provider_limit','provider_access','provider_unavailable','guard_unavailable'];
module.exports=async function(req,res){
res.setHeader('Cache-Control','no-store');const key=process.env.OPENAI_API_KEY;
if(req.method==='GET'){const a=await access.availability();return res.status(200).json({generation:!!a.available,providerConfigured:Boolean(key),account:true,checkout:!!a.available&&pay.configured(),paymentMode:'test',plans:pay.plans,access:access.configured(),pilotOnly:true,experimental:false,availability:a,models:{standard:'gpt-image-2.6-flare'}})}
if(req.method!=='POST')return err(res,'method',405);
let b=req.body;try{if(typeof b==='string')b=JSON.parse(b)}catch{return err(res,'invalid_json',400)}
const code=req.headers['x-od-pilot'];if(!access.configured())return err(res,'not_configured');
if(b?.action==='result'){try{const r=await access.getGeneration(code,b.requestId);if(r.error)return err(res,r.error,r.error==='pilot_code'?401:404);if(r.state==='completed'&&r.image)return send(res,r.image,r.balance,b.requestId);return res.status(r.state==='reserved'?202:200).json({state:r.state,balance:r.balance,errorCode:r.errorCode})}catch{return err(res,'database_error')}}
if(!access.ready())return err(res,'not_configured');
if(!b||typeof b.prompt!=='string'||!b.prompt.trim()||b.prompt.length>2000||!Object.hasOwn(styles,b.style)||!Object.hasOwn(sizes,b.format)||!access.uuid(b.requestId))return err(res,'invalid_request',400);
if((b.quality||'medium')!=='medium'||b.reference)return err(res,'mode_not_enabled',403);
let r;try{r=await access.start(code,b.requestId,access.hash(JSON.stringify([b.prompt.trim(),b.style,b.format,'medium'])))}catch{return err(res,'database_error')}
if(r.error)return err(res,r.error,r.error==='pilot_code'?401:r.error==='no_credits'?402:r.error==='generation_busy'||r.error==='request_conflict'?409:503);
if(r.state==='completed'){try{const saved=await access.getGeneration(code,b.requestId);return saved.image?send(res,saved.image,saved.balance,b.requestId):err(res,'result_unavailable')}catch{return err(res,'database_error')}}
if(r.state==='reserved')return res.status(202).json({state:'reserved',balance:r.balance});
if(r.state==='failed')return err(res,r.errorCode||'previous_failed',422,{state:'failed',balance:r.balance,refunded:true});
if(r.state!=='new')return err(res,'database_error');
async function fail(error,usage,status=502){try{const d=await access.finish(r.id,false,usage,null,error,blockSeconds(error));if(d.state==='failed')return err(res,error,status,{state:'failed',balance:d.balance,refunded:true})}catch{}return err(res,'reservation_pending',503,{state:'reserved'})}
let image,usage;
try{
let approved;try{approved=await guard.classify(key,b.prompt.trim())}catch(e){return fail(reasons.includes(e.message)?e.message:'guard_unavailable')}
if(approved.decision!=='allow')return fail(approved.decision==='clarify'?'card_clarify':'card_only',null,422);
const upstream=await fetch('https://api.openai.com/v1/images/generations',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({model:'gpt-image-2.6-flare',prompt:guard.makePrompt(approved,styles[b.style]),size:sizes[b.format],quality:'medium',output_format:'png',n:1}),signal:AbortSignal.timeout(150000)});
const data=await upstream.json();usage=data.usage;if(!upstream.ok)return fail(providerError(upstream.status,data),usage);
image=data.data?.[0]?.b64_json;if(typeof image!=='string')return fail('empty_image',usage);
const buf=Buffer.from(image,'base64');if(buf.length>4200000)return fail('image_too_large',usage);if(!buf.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return fail('invalid_image',usage);
try{if(!await guard.checkResult(key,image))return fail('card_output_rejected',usage)}catch(e){return fail(reasons.includes(e.message)?e.message:'guard_unavailable',usage)}
}catch{return fail('provider_unavailable',usage)}
let settled;try{settled=await access.finish(r.id,true,usage,image,null,0)}catch{try{const saved=await access.getGeneration(code,b.requestId);if(saved.state==='completed'&&saved.image)return send(res,saved.image,saved.balance,b.requestId);if(saved.state==='reserved')return fail('storage_unavailable',usage)}catch{}return err(res,'reservation_pending',503,{state:'reserved'})}
if(settled.state!=='completed')return settled.state==='failed'?err(res,'previous_failed',422,{state:'failed',balance:settled.balance,refunded:true}):fail('storage_unavailable',usage);
return send(res,image,settled.balance,b.requestId);
};
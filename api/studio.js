const access=require('../lib/access');
const {Readable}=require('node:stream');
const {pipeline}=require('node:stream/promises');
const guard=require('../lib/card-guard');
const styles={
auto:'Infer the visual intent from the request itself. A formal event means elegant editorial stationery; an affectionate traditional greeting can use colorful ornate flowers; a joke means humor. Do not mix these visual languages.',
classic:'Authentic traditional WhatsApp family greeting card: saturated flowers, warm highlights, ornamental gold lettering, sparkle accents, generous legible wishes, sentimental rather than ironic. Avoid clutter over text.',
modern:'Contemporary personal greeting: thoughtful visual concept, restrained color palette, polished typography and intentional whitespace.',
formal:'Professional printed invitation or corporate event stationery: disciplined typographic hierarchy, large margins, elegant materials, restrained palette. Preserve names, date, time and location exactly; never invent missing details.'};
const sizes={square:'1024x1024',portrait:'1024x1536',story:'864x1536',landscape:'1536x864'};
const hdSizes={square:'2048x2048',portrait:'1664x2496',story:'1440x2560',landscape:'2560x1440'};
const gifSizes={square:'832x832',portrait:'672x1008',story:'608x1088',landscape:'1088x608'};
const experimental=()=>false;
module.exports=async function(req,res){
res.setHeader('Cache-Control','no-store');
const key=process.env.OPENAI_API_KEY;
const configured=access.ready();
if(req.method==='GET')return res.status(200).json({generation:configured,providerConfigured:Boolean(key),account:true,checkout:false,balance:0,access:access.configured(),experimental:false,pilotOnly:true,models:{standard:'gpt-image-2.6-flare',premium:'gpt-image-2.6-sunburst'}});
if(req.method!=='POST')return res.status(405).json({error:'method'});
if(!configured)return res.status(503).json({error:'not_configured'});
let b=req.body;try{if(typeof b==='string')b=JSON.parse(b)}catch{return res.status(400).json({error:'invalid_json'})}
if(!b||typeof b.prompt!=='string'||!b.prompt.trim()||b.prompt.length>2000||!Object.hasOwn(styles,b.style)||b.style==='meme'||!Object.hasOwn(sizes,b.format)||!['medium','high','native2k','gif'].includes(b.quality||'medium'))return res.status(400).json({error:'invalid_request'});
const quality=b.quality||'medium';if(quality!=='medium'||b.reference)return res.status(403).json({error:'mode_not_enabled'});
const credits=1;
let reservation;
try{reservation=await access.reserve(req.headers['x-od-pilot'],credits)}catch{return res.status(503).json({error:'database_error'})}
if(reservation.error)return res.status(reservation.error==='pilot_code'?401:402).json({error:reservation.error});
async function fail(error,usage,status=502){try{await access.settle(reservation.id,false,usage)}catch{}return res.status(status).json({error})}
try{
let approved;try{approved=await guard.classify(key,b.prompt.trim())}catch{return fail('guard_unavailable')}
if(approved.decision!=='allow')return fail(approved.decision==='clarify'?'card_clarify':'card_only',null,422);
const payload={model:'gpt-image-2.6-flare',prompt:guard.makePrompt(approved,styles[b.style]),size:sizes[b.format],quality:'medium',output_format:'png',n:1};
const upstream=await fetch('https://api.openai.com/v1/images/generations',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(150000)});
const data=await upstream.json();
if(!upstream.ok){const error=upstream.status===429?'provider_limit':upstream.status===401||upstream.status===403?'provider_access':'provider_error';return fail(error,data.usage)}
const image=data.data?.[0]?.b64_json;if(!image)return fail('empty_image',data.usage);
const buf=Buffer.from(image,'base64');if(buf.length>32000000)return fail('image_too_large',data.usage);const actual=buf.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));if(!actual)return fail('invalid_image',data.usage);try{if(!await guard.checkResult(key,image))return fail('card_output_rejected',data.usage)}catch{return fail('guard_unavailable',data.usage)}
let remaining=reservation.balance;try{const settled=await access.settle(reservation.id,true,data.usage);remaining=settled.balance}catch{};
res.setHeader('Content-Type','image/png');res.setHeader('X-OD-Credits',String(remaining));res.setHeader('Content-Disposition','inline; filename="ot-dushi.'+('png')+'"');res.status(200);if(buf.length<=4400000)return res.send(buf);await pipeline(Readable.from((function*(){for(let offset=0;offset<buf.length;offset+=262144)yield buf.subarray(offset,offset+262144)})()),res);return;
}catch{if(res.headersSent){res.end();return}return fail('provider_unavailable')}
};
const access=require('../lib/access');
const {Readable}=require('node:stream');
const {pipeline}=require('node:stream/promises');
const memeIndex=require('../meme-archive.js');
const normalize=s=>String(s||'').toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/[^\p{L}\p{N}\s]/gu,' ');
function relevantMemes(brief){const q=normalize(brief),tokens=q.split(/\s+/).filter(w=>w.length>=4),score=r=>{const title=normalize(r.title),tags=normalize(r.keywords);return (title.length>=5&&q.includes(title)?20:0)+tokens.reduce((n,w)=>n+(tags.split(/\s+/).includes(w)?2:0),0)};return memeIndex.map(r=>({r,s:score(r)})).filter(x=>x.s>=4).sort((a,b)=>b.s-a.s).slice(0,3).map(x=>x.r.title+' ('+x.r.year+'): '+x.r.usage).join('\n')}
const styles={
auto:'Infer the visual intent from the request itself. A formal event means elegant editorial stationery; an affectionate traditional greeting can use colorful ornate flowers; a joke means humor. Do not mix these visual languages.',
classic:'Authentic traditional WhatsApp family greeting card: saturated flowers, warm highlights, ornamental gold lettering, sparkle accents, generous legible wishes, sentimental rather than ironic. Avoid clutter over text.',
modern:'Contemporary personal greeting: thoughtful visual concept, restrained color palette, polished typography and intentional whitespace.',
formal:'Professional printed invitation or corporate event stationery: disciplined typographic hierarchy, large margins, elegant materials, restrained palette. Preserve names, date, time and location exactly; never invent missing details.',
meme:'Original humorous reaction image based on the described situation. If a recognizable existing meme is requested, do not claim a newly generated image is its original frame. Make the joke immediately intelligible.'};
const sizes={square:'1024x1024',portrait:'1024x1536',story:'864x1536',landscape:'1536x864'};
const hdSizes={square:'2048x2048',portrait:'1664x2496',story:'1440x2560',landscape:'2560x1440'};
const gifSizes={square:'832x832',portrait:'672x1008',story:'608x1088',landscape:'1088x608'};
const experimental=()=>process.env.OD_EXPERIMENTAL_OUTPUTS==='1';
module.exports=async function(req,res){
res.setHeader('Cache-Control','no-store');
const key=process.env.OPENAI_API_KEY;
const configured=access.ready();
if(req.method==='GET')return res.status(200).json({generation:configured,account:true,checkout:false,balance:0,access:access.configured(),experimental:experimental(),models:{standard:'gpt-image-2.6-flare',premium:'gpt-image-2.6-sunburst'}});
if(req.method!=='POST')return res.status(405).json({error:'method'});
if(!configured)return res.status(503).json({error:'not_configured'});
let b=req.body;try{if(typeof b==='string')b=JSON.parse(b)}catch{return res.status(400).json({error:'invalid_json'})}
if(!b||typeof b.prompt!=='string'||!b.prompt.trim()||b.prompt.length>2000||!Object.hasOwn(styles,b.style)||!Object.hasOwn(sizes,b.format)||!['medium','high','native2k','gif'].includes(b.quality||'medium'))return res.status(400).json({error:'invalid_request'});
const memeContext=b.style==='meme'?relevantMemes(b.prompt):'';
const prompt='Create a finished, ready-to-share visual card, not a mockup, not an explanation. '+styles[b.style]+' Use the language explicitly requested or the language of the brief. If text is requested, render it legibly, spell it exactly and do not add fictional event information. Brief: '+b.prompt.trim()+(memeContext?'\nRelevant historical meme context (semantic reference only; never mislabel new art as original):\n'+memeContext:'');
const quality=b.quality||'medium',advanced=quality==='native2k'||quality==='gif',gif=quality==='gif';if(advanced&&!experimental())return res.status(403).json({error:'mode_not_enabled'});
const credits=({medium:1,high:4,native2k:8,gif:10})[quality]+(b.reference?1:0);
const payload={model:quality==='high'||quality==='native2k'?'gpt-image-2.6-sunburst':'gpt-image-2.6-flare',prompt:gif?prompt+' Create a seamless short animated loop, with readable stationary text and a clearly moving subject.':prompt,size:(gif?gifSizes:quality==='native2k'?hdSizes:sizes)[b.format],quality:quality==='native2k'?'high':gif?'medium':quality,output_format:gif?'gif':'png',n:1,...(gif?{frame_count:6,frame_duration_ms:200}:{})};
let endpoint='generations',body,headers={Authorization:'Bearer '+key};
if(b.reference){
if(typeof b.reference!=='string'||b.reference.length>2800000)return res.status(413).json({error:'reference_too_large'});
const m=b.reference.match(/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/);
if(!m)return res.status(400).json({error:'invalid_reference'});
const buffer=Buffer.from(m[2],'base64');const mime=m[1];const validImage=mime==='png'?buffer.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):mime==='jpeg'?buffer[0]===255&&buffer[1]===216&&buffer[2]===255:buffer.toString('ascii',0,4)==='RIFF'&&buffer.toString('ascii',8,12)==='WEBP';if(!validImage)return res.status(400).json({error:'invalid_reference'});if(buffer.length>2000000)return res.status(413).json({error:'reference_too_large'});
endpoint='edits';body=new FormData();for(const [k,v] of Object.entries(payload))body.append(k,String(v));body.append('image',new Blob([buffer],{type:'image/'+m[1]}),'reference.'+m[1]);
}else{headers['Content-Type']='application/json';body=JSON.stringify(payload)}
let reservation;
try{reservation=await access.reserve(req.headers['x-od-pilot'],credits)}catch{return res.status(503).json({error:'database_error'})}
if(reservation.error)return res.status(reservation.error==='pilot_code'?401:402).json({error:reservation.error});
async function fail(error,usage){try{await access.settle(reservation.id,false,usage)}catch{}return res.status(502).json({error})}
try{
const upstream=await fetch('https://api.openai.com/v1/images/'+endpoint,{method:'POST',headers,body,signal:AbortSignal.timeout(150000)});
const data=await upstream.json();
if(!upstream.ok){const error=upstream.status===429?'provider_limit':upstream.status===401||upstream.status===403?'provider_access':'provider_error';return fail(error,data.usage)}
const image=data.data?.[0]?.b64_json;if(!image)return fail('empty_image',data.usage);
const buf=Buffer.from(image,'base64');if(buf.length>32000000)return fail('image_too_large',data.usage);const actual=gif?buf.toString('ascii',0,6)==='GIF89a'||buf.toString('ascii',0,6)==='GIF87a':buf.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));if(!actual)return fail('invalid_image',data.usage);
let remaining=reservation.balance;try{const settled=await access.settle(reservation.id,true,data.usage);remaining=settled.balance}catch{};
res.setHeader('Content-Type',gif?'image/gif':'image/png');res.setHeader('X-OD-Credits',String(remaining));res.setHeader('Content-Disposition','inline; filename="ot-dushi.'+(gif?'gif':'png')+'"');res.status(200);if(buf.length<=4400000)return res.send(buf);await pipeline(Readable.from((function*(){for(let offset=0;offset<buf.length;offset+=262144)yield buf.subarray(offset,offset+262144)})()),res);return;
}catch{if(res.headersSent){res.end();return}return fail('provider_unavailable')}
};
const {timingSafeEqual}=require('node:crypto');
const memeIndex=require('../meme-archive.js');
const normalize=s=>String(s||'').toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/[^\p{L}\p{N}\s]/gu,' ');
function relevantMemes(brief){const q=normalize(brief),tokens=q.split(/\s+/).filter(w=>w.length>=4),score=r=>{const title=normalize(r.title),tags=normalize(r.keywords);return (title.length>=5&&q.includes(title)?20:0)+tokens.reduce((n,w)=>n+(tags.split(/\s+/).includes(w)?2:0),0)};return memeIndex.map(r=>({r,s:score(r)})).filter(x=>x.s>=4).sort((a,b)=>b.s-a.s).slice(0,3).map(x=>x.r.title+' ('+x.r.year+'): '+x.r.usage).join('\n')}
const styles={
auto:'Infer the visual intent from the request itself. A formal event means elegant editorial stationery; an affectionate traditional greeting can use colorful ornate flowers; a joke means humor. Do not mix these visual languages.',
classic:'Authentic traditional WhatsApp family greeting card: saturated flowers, warm highlights, ornamental gold lettering, sparkle accents, generous legible wishes, sentimental rather than ironic. Avoid clutter over text.',
modern:'Contemporary personal greeting: thoughtful visual concept, restrained color palette, polished typography and intentional whitespace.',
formal:'Professional printed invitation or corporate event stationery: disciplined typographic hierarchy, large margins, elegant materials, restrained palette. Preserve names, date, time and location exactly; never invent missing details.',
meme:'Original humorous reaction image based on the described situation. If a recognizable existing meme is requested, do not claim a newly generated image is its original frame. Make the joke immediately intelligible.'};
const sizes={square:'1024x1024',portrait:'1024x1536',story:'1024x1536',landscape:'1536x1024'};
function same(a,b){const x=Buffer.from(String(a||'')),y=Buffer.from(String(b||''));return x.length===y.length&&timingSafeEqual(x,y)}
module.exports=async function(req,res){
res.setHeader('Cache-Control','no-store');
const key=process.env.OPENAI_API_KEY,code=process.env.OD_PILOT_CODE;
const configured=Boolean(key&&code&&code.length>=16);
if(req.method==='GET')return res.status(200).json({generation:configured,account:true,checkout:false,balance:0});
if(req.method!=='POST')return res.status(405).json({error:'method'});
if(!configured)return res.status(503).json({error:'not_configured'});
if(!same(req.headers['x-od-pilot'],code))return res.status(401).json({error:'pilot_code'});
let b=req.body;try{if(typeof b==='string')b=JSON.parse(b)}catch{return res.status(400).json({error:'invalid_json'})}
if(!b||typeof b.prompt!=='string'||!b.prompt.trim()||b.prompt.length>2000||!Object.hasOwn(styles,b.style)||!Object.hasOwn(sizes,b.format))return res.status(400).json({error:'invalid_request'});
const memeContext=b.style==='meme'?relevantMemes(b.prompt):'';
const prompt='Create a finished, ready-to-share visual card, not a mockup, not an explanation. '+styles[b.style]+' Use the language explicitly requested or the language of the brief. If text is requested, render it legibly, spell it exactly and do not add fictional event information. Brief: '+b.prompt.trim()+(memeContext?'\nRelevant historical meme context (semantic reference only; never mislabel new art as original):\n'+memeContext:'');
const payload={model:process.env.OPENAI_IMAGE_MODEL||'gpt-image-1.5',prompt,size:sizes[b.format],quality:'medium',output_format:'webp',output_compression:85,n:1};
let endpoint='generations',body,headers={Authorization:'Bearer '+key};
if(b.reference){
if(typeof b.reference!=='string'||b.reference.length>2800000)return res.status(413).json({error:'reference_too_large'});
const m=b.reference.match(/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/);
if(!m)return res.status(400).json({error:'invalid_reference'});
const buffer=Buffer.from(m[2],'base64');if(buffer.length>2000000)return res.status(413).json({error:'reference_too_large'});
endpoint='edits';body=new FormData();for(const [k,v] of Object.entries(payload))body.append(k,String(v));body.append('image',new Blob([buffer],{type:'image/'+m[1]}),'reference.'+m[1]);
}else{headers['Content-Type']='application/json';body=JSON.stringify(payload)}
try{
const upstream=await fetch('https://api.openai.com/v1/images/'+endpoint,{method:'POST',headers,body,signal:AbortSignal.timeout(110000)});
const data=await upstream.json();
if(!upstream.ok){const error=upstream.status===429?'provider_limit':upstream.status===401||upstream.status===403?'provider_access':'provider_error';return res.status(502).json({error})}
const image=data.data?.[0]?.b64_json;if(!image)return res.status(502).json({error:'empty_image'});
if(image.length>4000000)return res.status(502).json({error:'image_too_large'});
return res.status(200).json({image:'data:image/webp;base64,'+image,format:b.format});
}catch{return res.status(502).json({error:'provider_unavailable'})}
};
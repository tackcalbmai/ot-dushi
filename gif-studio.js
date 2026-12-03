/* Original animated cards: image layers owned by the project, no third-party GIFs. */
(function(root){
function encodeGIF(width,height,frames,delay=15){
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width>1024||height>1024||!frames.length)throw Error('invalid frames');
 const bytes=[];const byte=x=>bytes.push(x&255),word=x=>{byte(x);byte(x>>8)},ascii=s=>{for(const c of s)byte(c.charCodeAt(0))};
 ascii('GIF89a');word(width);word(height);byte(0xf7);byte(0);byte(0);
 for(let i=0;i<256;i++){byte(Math.round(((i>>5)&7)*255/7));byte(Math.round(((i>>2)&7)*255/7));byte(Math.round((i&3)*255/3))}
 byte(0x21);byte(0xff);byte(11);ascii('NETSCAPE2.0');byte(3);byte(1);word(0);byte(0);
 for(const frame of frames){
  if(frame.length!==width*height)throw Error('frame size');
  byte(0x21);byte(0xf9);byte(4);byte(4);word(delay);byte(0);byte(0);
  byte(0x2c);word(0);word(0);word(width);word(height);byte(0);byte(8);
  const packed=[];let acc=0,bits=0;const emit=c=>{acc|=c<<bits;bits+=9;while(bits>=8){packed.push(acc&255);acc>>>=8;bits-=8}};
  let dict=new Map(),next=258,prefix=frame[0];emit(256);
  for(let i=1;i<frame.length;i++){
   const k=frame[i],pair=(prefix<<8)|k,found=dict.get(pair);
   if(found!==undefined){prefix=found;continue}
   emit(prefix);dict.set(pair,next++);prefix=k;
   if(next===511){emit(256);dict=new Map();next=258}
  }
  emit(prefix);emit(257);if(bits)packed.push(acc&255);
  for(let i=0;i<packed.length;i+=255){const n=Math.min(255,packed.length-i);byte(n);for(let j=0;j<n;j++)byte(packed[i+j])}byte(0);
 }
 byte(0x3b);return Uint8Array.from(bytes)
}
if(typeof module!=='undefined')module.exports={encodeGIF};
if(typeof document==='undefined')return;
const pause=()=>new Promise(r=>setTimeout(r,0));
function quantize(data){const out=new Uint8Array(data.length/4);for(let i=0,j=0;i<data.length;i+=4,j++)out[j]=(Math.round(data[i]*7/255)<<5)|(Math.round(data[i+1]*7/255)<<2)|Math.round(data[i+2]*3/255);return out}
function paint(ctx,w,h,phase,theme){
 if(['confetti','bubbles','fireworks','steam','orbit','balloons'].includes(theme)){for(let i=0;i<18;i++){const t=phase*Math.PI*2+i*2.399,x=(.08+((i*137)%83)/100)*w,y=(.48+((i*173)%43)/100)*h;ctx.save();ctx.globalAlpha=.5+.4*Math.sin(t);ctx.fillStyle=['#ffd880','#f38ba8','#a7d6e8','#fff5dc'][i%4];const r=w*(.008+i%3*.004);ctx.translate(x,y);if(theme==='fireworks'){const q=(phase+i/18)%1;ctx.translate(Math.cos(t)*w*.12*q,Math.sin(t)*h*.12*q);ctx.beginPath();ctx.arc(0,0,r*(1-q),0,Math.PI*2);ctx.fill()}else if(theme==='confetti'){ctx.translate(Math.sin(t)*w*.03,((phase+i/18)%1-.5)*h*.35);ctx.rotate(t);ctx.fillRect(-r,-r*1.6,r*2,r*3.2)}else if(theme==='steam'){ctx.translate(Math.sin(t)*w*.025,-((phase+i/18)%1)*h*.18);ctx.globalAlpha*=.45;ctx.beginPath();ctx.arc(0,0,r*2,0,Math.PI*2);ctx.fill()}else if(theme==='orbit'){ctx.translate(Math.cos(t)*w*.055,Math.sin(t)*h*.055);ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill()}else{ctx.translate(Math.sin(t)*w*.04,-((phase+i/18)%1)*h*.22);ctx.beginPath();ctx.ellipse(0,0,r*(theme==='balloons'?1.7:1),r*(theme==='balloons'?2.1:1),0,0,Math.PI*2);ctx.fill();if(theme==='balloons'){ctx.strokeStyle='#fff9';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,r*2);ctx.lineTo(0,r*5);ctx.stroke()}}ctx.restore()}return}

 const n=theme==='snow'?38:20;
 for(let i=0;i<n;i++){const x=((i*137+59)%991)/991*w;const y=theme==='snow'?(((i*263+29)%997)/997+phase)%1*h:((i*263+29)%997)/997*h;
  if(theme!=='snow'&&x>w*.18&&x<w*.82&&(y<h*.33||y>h*.64))continue;
  const pulse=.5+.5*Math.sin(phase*Math.PI*2+i*1.7),r=w*(.003+.009*pulse);
  ctx.save();ctx.globalAlpha=.3+.65*pulse;ctx.fillStyle=theme==='snow'?'#ffffff':theme==='hearts'?'#ffb3cf':'#fff3b1';ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=r*1.7;ctx.beginPath();
  if(theme==='snow'){ctx.arc(x,y,r*.6,0,Math.PI*2)}
  else if(theme==='hearts'){ctx.moveTo(x,y+r);ctx.bezierCurveTo(x-r*2,y-r*.2,x-r,y-r*1.8,x,y-r*.6);ctx.bezierCurveTo(x+r,y-r*1.8,x+r*2,y-r*.2,x,y+r)}
  else {ctx.moveTo(x,y-r*2);ctx.lineTo(x+r*.35,y-r*.35);ctx.lineTo(x+r*2,y);ctx.lineTo(x+r*.35,y+r*.35);ctx.lineTo(x,y+r*2);ctx.lineTo(x-r*.35,y+r*.35);ctx.lineTo(x-r*2,y);ctx.lineTo(x-r*.35,y-r*.35);ctx.closePath()}
  ctx.fill();ctx.restore()
 }
}
async function animateCanvas(source,theme,onProgress,preview=false){
 const ratio=source.height/source.width,w=preview?224:480,h=Math.min(preview?374:800,Math.max(preview?126:270,Math.round(w*ratio))),c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d',{willReadFrequently:true});const frames=[];
 const count=preview?8:16;for(let i=0;i<count;i++){ctx.drawImage(source,0,0,w,h);paint(ctx,w,h,i/count,theme);frames.push(quantize(ctx.getImageData(0,0,w,h).data));onProgress?.(i+1,count);if(i%2===1)await pause()}
 return new Blob([encodeGIF(w,h,frames,preview?24:16)],{type:'image/gif'})
}
const options=[["photo-daisies-friend","hearts"],["photo-morning","steam"],["photo-night","orbit"],["photo-birthday","sparkles"],["photo-jubilee","sparkles"],["photo-christmas","snow"],["photo-new-year","fireworks"],["photo-love","hearts"],["photo-kids-party","balloons"],["photo-blue-cake","confetti"],["ai-coffee-sunrise","steam"],["ai-winter-lantern","snow"],["ai-winter-glow","fireworks"],["ai-peonies-blush","hearts"],["ai-bouquet-sunlit","sparkles"],["ai-roses-candle","hearts"],["ai-ligo-sunset","sparkles"],["ai-roses-lace","sparkles"],["photo-wedding","hearts"]];
const panel=$('animationPanel'),grid=$('animationGrid');
const copy=()=>lang==='ru'?{heading:'Живые открытки · GIF',note:'Выберите живую открытку и отправьте близким.',make:'Создать GIF',download:'Скачать GIF',share:'Отправить GIF',working:'Создаём GIF',error:'Не удалось создать GIF. Повторите попытку.',quick:'GIF-открытки',editor:'Анимировать открытку (GIF)',sparkles:'Мерцание',hearts:'Сердечки',snow:'Снег',confetti:'Конфетти',balloons:'Шарики',steam:'Пар',orbit:'Звёзды',fireworks:'Фейерверк',bubbles:'Пузырьки'}:{heading:'Animētas kartītes · GIF',note:'Izvēlieties animētu kartīti un nosūtiet tuvajiem.',make:'Izveidot GIF',download:'Lejupielādēt GIF',share:'Nosūtīt GIF',working:'Veidojam GIF',error:'GIF neizdevās izveidot. Mēģiniet vēlreiz.',quick:'GIF kartītes',editor:'Animēt kartīti (GIF)',sparkles:'Mirdzums',hearts:'Sirsniņas',snow:'Sniegs',confetti:'Konfeti',balloons:'Baloni',steam:'Tvaiks',orbit:'Zvaigznes',fireworks:'Uguņošana',bubbles:'Burbuļi'};
const note=el('p');note.className='note';grid.before(note);
const nativeGif={id:'ai-morning-heart',asset:'/templates/photos/2026-12-03/ai-morning-heart.gif',width:478,height:358,frames:9,language:'ru'};
const seaGif={id:'ai-sea-morning',asset:'/templates/photos/2026-12-03/ai-sea-morning.gif',width:414,height:414,frames:9,language:'all'};window.ODNativeGIFs=[nativeGif,seaGif];window.ODGIFCount=options.length+ODNativeGIFs.length;
function renderNativeGIF(nativeGif){const l=copy(),item=el('article');item.className='card od-native-gif';const img=el('img');img.src=nativeGif.asset;img.alt=nativeGif.id==='ai-sea-morning'?(lang==='ru'?'Утро у моря':'Rīts pie jūras'):(lang==='ru'?'С добрым утром!':'Labrīt! (krievu valodā)');img.loading='lazy';const body=el('div');body.className='card-body';body.append(el('h3',img.alt));const a=el('a',l.download);a.href=nativeGif.asset;a.download=nativeGif.id+'.gif';const b=el('button',l.share);b.onclick=async()=>{b.disabled=true;try{const r=await fetch(nativeGif.asset);if(!r.ok)throw Error();await share(await r.blob(),a.download)}catch{a.click()}finally{b.disabled=false}};const actions=el('div');actions.className='actions';actions.append(a,b);body.append(actions);item.append(img,body);grid.append(item)}

const urls=new Map(),cache=new Map(),previews=new Map();let previewQueue=Promise.resolve();let observer=null;
function lazyPreview(im,t,locale,theme,key){if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;if(previews.has(key)){im.src=previews.get(key);return}if(!observer)observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;const element=entry.target;observer.unobserve(element);const job=element.odPreview;if(!job)continue;previewQueue=previewQueue.then(async()=>{if(!element.isConnected||view!=='gif'||urls.has(job.key))return;try{let u=previews.get(job.key);if(!u){const blob=await animateCanvas(await source(job.t,job.locale),job.theme,null,true);u=URL.createObjectURL(blob);previews.set(job.key,u);if(previews.size>24){const first=previews.keys().next().value;URL.revokeObjectURL(previews.get(first));previews.delete(first)}}if(element.isConnected&&!urls.has(job.key))element.src=u}catch{}})}} ,{rootMargin:'100px'});im.odPreview={t,locale,theme,key};observer.observe(im)}
async function share(blob,name){const file=new File([blob],name,{type:'image/gif'});if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return}catch(e){if(e.name==='AbortError')return}}const url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
async function source(t,locale){const im=new Image();im.src=t.asset;await im.decode();const c=document.createElement('canvas');c.width=768;c.height=t.format==='portrait'?960:t.format==='landscape'?432:768;const v=t.variants[0][locale];drawCollection(c,im,t,v.top,v.bottom,'',t.color);return c}
function renderGIFs(){if(view!=='gif')return;const l=copy();panel.hidden=false;$('animationHeading').textContent=l.heading;note.textContent=l.note;observer?.disconnect();grid.replaceChildren();for(const gif of ODNativeGIFs)renderNativeGIF(gif);for(const [id,theme] of options){const t=VISUALS.find(x=>x.id===id);if(!t)continue;const key=id+lang,locale=lang;const card=el('article');card.className='card';const img=el('img');img.alt=t[locale];img.loading='lazy';img.style.objectFit='contain';img.src=urls.get(key)||t.thumb;if(!urls.has(key)){collectionThumb(t,locale).then(u=>{if(!urls.has(key)&&!previews.has(key))img.src=u}).catch(()=>{});lazyPreview(img,t,locale,theme,key)}const body=el('div');body.className='card-body';body.append(el('h3',t[locale]),el('small',l[theme]));const actions=el('div');actions.className='actions';const b=el('button',l.make),d=el('a',l.download),sh=el('button',l.share),status=el('p');status.className='note';status.setAttribute('role','status');b.className='primary';d.download=id+'-'+locale+'.gif';d.hidden=!urls.has(key);sh.hidden=d.hidden;if(urls.has(key))d.href=urls.get(key);sh.onclick=()=>share(cache.get(key),d.download);b.onclick=async()=>{b.disabled=true;try{let blob=cache.get(key);if(!blob){blob=await animateCanvas(await source(t,locale),theme,(i,n)=>status.textContent=l.working+'…');cache.set(key,blob);urls.set(key,URL.createObjectURL(blob))}img.src=urls.get(key);d.href=img.src;d.hidden=sh.hidden=false;b.hidden=true;status.textContent=''}catch{status.textContent=l.error}finally{b.disabled=false}};if(urls.has(key))b.hidden=true;actions.append(b,d,sh);body.append(actions,status);card.append(img,body);grid.append(card)}}
const quick=el('button');quick.id='quickGIF';$('quickStart').append(quick);quick.onclick=()=>{pickView('gif')};
const editor=el('button'),themeSelect=el('select');editor.id='creativeGif';themeSelect.id='creativeGifEffect';editor.type='button';themeSelect.setAttribute('aria-label','GIF effect');for(const v of ['sparkles','hearts','snow','confetti','balloons','steam','orbit','fireworks','bubbles']){const opt=el('option');opt.value=v;themeSelect.append(opt)}$('creativeSave').after(themeSelect,editor);
editor.onclick=async()=>{const l=copy();editor.disabled=true;try{if($('creativeSave').disabled)throw Error();const canvas=$('creativeCanvas'),snap=document.createElement('canvas');snap.width=canvas.width;snap.height=canvas.height;snap.getContext('2d').drawImage(canvas,0,0);const blob=await animateCanvas(snap,themeSelect.value,(i,n)=>$('creativeStatus').textContent=l.working+'…');await share(blob,'ot-dushi-animated.gif');$('creativeStatus').textContent=lang==='ru'?'Готово!':'Gatavs!'}catch{$('creativeStatus').textContent=l.error}finally{editor.disabled=false}};
const sync=()=>{const l=copy();quick.textContent=l.quick;editor.textContent=l.editor;for(const opt of themeSelect.options)opt.textContent=l[opt.value];renderGIFs()};
const priorDaily=renderDaily;renderDaily=function(){priorDaily();sync()};const priorView=pickView;pickView=function(next){priorView(next);sync()};for(const k of ['catalog','memes','design','studio','favorites'])$('tab-'+k).onclick=()=>pickView(k);sync();
})(typeof window==='undefined'?globalThis:window);

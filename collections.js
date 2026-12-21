/* Image assets are generated in ChatGPT. This renderer only crops photos and overlays editable typography. */
(()=>{
function wrap(ctx,value,width){const result=[];for(const p of String(value||'').split('\n')){let line='';for(const word of p.split(/\s+/)){const trial=(line+' '+word).trim();if(line&&ctx.measureText(trial).width>width){result.push(line);line=''}if(ctx.measureText(word).width>width){for(const char of word){if(line&&ctx.measureText(line+char).width>width){result.push(line);line=''}line+=char}}else line=(line+' '+word).trim()}if(line)result.push(line)}return result}
function fit(ctx,value,width,height,size,font){
 const words=String(value).trim().split(/\s+/);
 let firstFit;
 const initial=Math.max(10,size),min=Math.min(10,initial*.56);
 size=initial;
 // Prefer complete words for headings and names, but still wrap long URLs.
 for(;;){
  ctx.font=font(size);
  const canShrink=size>Math.max(min,initial*.44);
  if(!canShrink||words.every(word=>ctx.measureText(word).width<=width)){
   const rows=wrap(ctx,value,width);
   if(rows.length*size*1.17<=height||size<=min){
    const candidate={size,rows,font:font(size)};
    if(!firstFit)firstFit=candidate;
    if(!rows.slice(0,-1).some(row=>/^(?:в|к|с|у|о|и|на|со|от|за|ar|un|no)$/iu.test(row)))return candidate;
    if(size<=min||size<firstFit.size*.78)return firstFit;
   }
  }
  size=Math.max(min,size*.95);
 }
}
function paint(ctx,block,x,y,width,ink,shadow,outline){ctx.save();ctx.font=block.font;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=ink;if(shadow){ctx.shadowColor=shadow;ctx.shadowBlur=Math.max(1,block.size*.11);ctx.shadowOffsetY=Math.max(0,block.size*.025)}const step=block.size*1.17;let start=y-(block.rows.length-1)*step/2;for(const row of block.rows){if(outline){ctx.lineJoin='round';ctx.lineWidth=Math.max(1.2,block.size*.08);ctx.strokeStyle='#75450c';ctx.strokeText(row,x,start,width)}ctx.fillText(row,x,start,width);start+=step}ctx.restore()}
function light(ink){const hex=String(ink||'').replace('#','');if(hex.length!==6)return false;const n=parseInt(hex,16);return ((n>>16)*.299+((n>>8)&255)*.587+(n&255)*.114)>160}
window.drawCollection=function(cv,img,t,a,b,d,color,scale=1,editor=null){if(!t||t.kind!=='design'||!img?.naturalWidth)return false;const ctx=cv.getContext('2d'),w=cv.width,h=cv.height;ctx.clearRect(0,0,w,h);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
const k=Math.max(w/img.naturalWidth,h/img.naturalHeight),iw=img.naturalWidth*k,ih=img.naturalHeight*k,ox=(w-iw)/2,oy=(h-ih)/2;ctx.drawImage(img,ox,oy,iw,ih);
if(!String(a+b+d).trim())return true;const formal=t.section==='design',warm=t.collection==='whatsapp',ink=color||t.color||'#fff',bright=light(ink);const box=t.captionBox||[t.textX||.5,.49,t.textWidth||.62,formal?.57:.48];
const x=Math.max(w*.18,Math.min(w*.82,ox+box[0]*iw)),y=Math.max(h*.22,Math.min(h*.78,oy+box[1]*ih));const bw=Math.max(w*.25,Math.min(w*.88,box[2]*iw,2*Math.min(x,w-x)-w*.055)),bh=Math.max(h*.26,Math.min(h*.70,box[3]*ih,2*Math.min(y,h-y)-h*.04));const base=Math.min(w,h,bw*1.85),sc=Math.max(.4,Math.min(2,scale));
const families={serif:'Georgia, serif',sans:'Arial, sans-serif',classic:'"Times New Roman", serif',hand:'Georgia, serif',bold:'Arial, sans-serif'};const font=t.editorFont,integrated=t.captionTreatment==='integrated',elegant=t.captionType==='elegant',festive=t.captionType==='festive';const religious=t.captionType==='religious';const headerFont=n=>font&&font!=='auto'?(font==='hand'?'italic 600 ':font==='bold'?'900 ':'600 ')+n+'px '+families[font]:religious?'900 '+n+'px Georgia, serif':integrated?(elegant?'500 ':festive?'700 ':'600 ')+n+'px Georgia, serif':warm?'italic 700 '+n+'px Georgia, serif':formal?'500 '+n+'px Georgia, serif':t.edition==='playful'?'750 '+n+'px Arial, sans-serif':'600 '+n+'px Georgia, serif';
const bodyFont=n=>font&&font!=='auto'?'500 '+n+'px '+families[font]:integrated?(elegant?'italic 500 '+n+'px Georgia, serif':festive?'500 '+n+'px Georgia, serif':'500 '+n+'px Arial, sans-serif'):warm?'600 '+n+'px Georgia, serif':'500 '+n+'px Arial, sans-serif';const detailFont=n=>'600 '+n+'px Arial, sans-serif';
const parts=[{key:"creativeTop",value:a,header:true,font:headerFont,size:base*(religious?.13:integrated?.103:formal?.095:warm?.095:.086)*sc,limit:bh*(religious?.61:.46)},{key:"creativeBottom",value:b,font:bodyFont,size:base*(religious?.068:integrated?.057:warm?.048:.045)*sc,limit:bh*(religious?.24:.34)},{key:"creativeDetails",value:d,font:detailFont,size:base*.038*sc,limit:bh*.25}].filter(p=>String(p.value||'').trim()).map(p=>({...fit(ctx,p.value,bw,p.limit,p.size,p.font),header:p.header,key:p.key}));const gap=base*(integrated?.045:.03);let total=parts.reduce((s,p)=>s+p.rows.length*p.size*1.17,0)+gap*(parts.length-1),top=Math.max(h*.025,Math.min(h*.975-total,y-total/2));
for(const p of parts){const height=p.rows.length*p.size*1.17;
 ctx.font=p.font;
 const centre=editor?.place(p.key,ctx,p.rows,x,top+height/2,bw,height,p.size);
 ctx.save();editor?.transform(ctx,centre);
 paint(ctx,p,centre?.x??x,centre?.y??(top+height/2),bw,religious&&!p.header&&ink==='#f9df92'?'#75450c':ink,integrated?(bright?'rgba(0,0,0,.30)':null):bright?'rgba(0,0,0,.68)':'rgba(255,255,255,.25)',religious&&!!p.header);ctx.restore();top+=height+gap}return true};
const cached=new Map();
window.collectionThumb=function(t,locale){const key=t.id+'|'+locale+'|'+(t.activeCategory||'')+'|'+t.variants[0][locale].top+'|'+t.variants[0][locale].bottom;if(cached.has(key))return cached.get(key);const p=(async()=>{if(t.kind!=='design')return t.thumb;const im=new Image();im.src=t.asset;await im.decode();const c=document.createElement('canvas');c.width=420;c.height=t.religious?280:t.format==='portrait'?525:t.format==='story'?747:t.format==='landscape'?236:420;const v=t.variants[0][locale];drawCollection(c,im,t,v.top,v.bottom,'',t.color);return c.toDataURL('image/webp',.9)})();cached.set(key,p);if(cached.size>100)cached.delete(cached.keys().next().value);p.catch(()=>cached.delete(key));return p};
})();

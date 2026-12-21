/* Each editable field owns one centre in normalized artwork coordinates.
   Only the renderer paints the text. Controls never enter the exported canvas. */
(()=>{
 'use strict';
 const canvas=$('creativeCanvas'),dialog=$('creativeDialog'),stage=canvas.parentElement;
 const labels=['creativeTop','creativeBottom','creativeDetails'];
 const fields=labels.map(id=>$(id));
 const t=(ru,lv)=>lang==='ru'?ru:lv;
 const make=(tag,cls,parent)=>{const n=document.createElement(tag);n.className=cls;if(tag==='button')n.type='button';parent.append(n);return n};
 const overlay=make('div','text-overlay',stage);
 const guide=make('span','text-angle-guide',overlay);guide.hidden=true;
 const meter=make('span','text-scale-meter',stage);meter.hidden=true;
 const minScale=.35,maxScale=3;
 const rad=Math.PI/180;
 const normalize=a=>180-((180-a%360+360)%360);
 const bearing=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)/rad;
 function snap(g,raw){
  const stop=Math.round(raw/45)*45;
  // A wider release zone prevents jitter while fingers lift or resize.
  const release=g.stop===normalize(stop)?7:4;
  g.stop=Math.abs(raw-stop)<=release?normalize(stop):null;
  return g.stop??normalize(raw);
 }
 function rotated(w,h,angle){
  const c=Math.abs(Math.cos(angle*rad)),s=Math.abs(Math.sin(angle*rad));
  return {w:w*c+h*s,h:w*s+h*c};
 }
 const fitScale=(box,aspect)=>Math.min(maxScale,.976/box.w,.98*aspect/box.h);
 let meterTimer;
 const controls=make('div','text-tools',stage.parentElement);
 const help=make('span','text-help',controls),add=make('button','text-add',controls),reset=make('button','text-reset',controls);
 const popup=make('div','text-popup',stage),input=make('textarea','text-inline',popup);
 const buttons=make('div','text-buttons',popup),cancel=make('button','text-cancel',buttons),done=make('button','text-done',buttons);
 popup.hidden=true;input.rows=2;
 let locations={},bounds={},gesture=null,editing=null,ready=false,raf=0;
 const clamp=(n,lo,hi)=>lo>hi?(lo+hi)/2:Math.min(hi,Math.max(lo,n));
 const available=()=>fields.findIndex((f,i)=>!f.value.trim()&&(i<2||$('creativeLayout').value==='design'));
 function sync(){
  help.textContent=t('Касание — правка. Двумя пальцами поворачивайте и меняйте размер.','Pieskarieties, lai labotu. Ar diviem pirkstiem pagrieziet un mainiet izmēru.');
  add.textContent=t('+ Текст','+ Teksts');
  reset.textContent=t('Сбросить размер, угол и позицию','Atiestatīt teksta novietojumu');
  cancel.textContent=t('Отмена','Atcelt');done.textContent=t('Готово','Gatavs');
  controls.hidden=!ready;add.hidden=available()<0;reset.hidden=!Object.keys(locations).length;
  help.hidden=!Object.keys(bounds).length;
  controls.classList.toggle('has-placement',!reset.hidden);
  if(help.hidden) add.textContent=t('+ Добавить текст','+ Pievienot tekstu');
 }
 function place(key,ctx,lines,x,y,width,height,fontSize){
  const w=ctx.canvas.width,h=ctx.canvas.height;
  const pad=fontSize*.075;
  const textWidth=Math.min(width,Math.max(0,...lines.map(s=>ctx.measureText(s).width)))+2*pad;
  const point=locations[key];
  // Fit once at the normal size. Scaling the resulting block preserves
  // its line breaks and does not reflow adjacent text in the same design.
  // Compute the rotated envelope in a common unit (canvas widths).
  const angle=point?.angle??0,tw=textWidth/w,th=height/w,aspect=h/w;
  const box=rotated(tw,th,angle);
  const limit=fitScale(box,aspect);
  const scale=Math.min(point?.scale??1,limit);
  const dx=box.w*w*scale/2+w*.012,dy=box.h*w*scale/2+h*.01;
  const cx=clamp(point?point.x*w:x,dx,w-dx),cy=clamp(point?point.y*h:y,dy,h-dy);
  bounds[key]={x:cx/w,y:cy/h,w:box.w*scale,h:box.h*scale/aspect,tw,th,aspect,scale,angle};
  return {x:cx,y:cy,scale,angle};
 }
 function transform(ctx,centre){
  if(!centre||centre.scale===1&&!centre.angle)return;
  ctx.translate(centre.x,centre.y);
  if(centre.angle)ctx.rotate(centre.angle*rad);
  ctx.scale(centre.scale,centre.scale);
  ctx.translate(-centre.x,-centre.y);
 }
 function geometry(){
  const b=canvas.getBoundingClientRect(),p=stage.getBoundingClientRect();
  const scale=Math.min(b.width/canvas.width,b.height/canvas.height);
  const w=canvas.width*scale,h=canvas.height*scale;
  return {x:b.left+(b.width-w)/2-p.left,y:b.top+(b.height-h)/2-p.top,w,h};
 }
 function layout(){
  if(!dialog.open||!ready)return;
  const g=geometry();if(!g.w||!g.h)return;
  Object.assign(overlay.style,{left:g.x+'px',top:g.y+'px',width:g.w+'px',height:g.h+'px'});
  guide.hidden=true;
  for(const [key,b] of Object.entries(handles)){
   const r=bounds[key];b.hidden=!r;
   if(!r)continue;
   const field=$(key);
   b.setAttribute('aria-label',t('Изменить текст','Rediģēt tekstu')+' · '+field.value.slice(0,75));
   const width=Math.max(36,r.tw*r.scale*g.w+8),height=Math.max(28,r.th*r.scale*g.w+3);
   const x=r.x*g.w,y=r.y*g.h,transform='rotate('+r.angle+'deg)';
   Object.assign(b.style,{left:(x-width/2)+'px',top:(y-height/2)+'px',width:width+'px',height:height+'px',transform});
   if(gesture?.key===key&&gesture.points.size===2&&gesture.stop!=null){
    guide.hidden=false;
    Object.assign(guide.style,{left:x+'px',top:y+'px',width:2*Math.hypot(g.w,g.h)+'px',transform:'translate(-50%,-50%) '+transform});
   }
  }
  if(editing){
   const {x,y}=editing,sw=stage.clientWidth,sh=stage.clientHeight;
   popup.style.width=Math.min(355,sw-6)+'px';
   popup.style.left=clamp(g.x+x*g.w-popup.offsetWidth/2,3,sw-popup.offsetWidth-3)+'px';
   const r=bounds[editing.key]||{y,h:0};
   const above=g.y+(r.y-r.h/2)*g.h-popup.offsetHeight-9;
   const below=g.y+(r.y+r.h/2)*g.h+9;
   const limit=sh-popup.offsetHeight-1;
   const top=editing.above?(above>=1?above:below<=limit?below:1):(below<=limit?below:above>=1?above:limit);
   popup.style.top=clamp(top,1,limit)+'px';
  }
 }
 function paint(){fields[0].dispatchEvent(new Event('input'))}
 function schedule(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;paint()})}
 function closeEdit(restore=false){
  if(!editing)return;
  const prev=editing;editing=null;popup.hidden=true;input.blur();
  stage.parentElement.classList.remove('typing-on-card');
  if(restore){$(prev.key).value=prev.value;locations=prev.before;paint()}
  else if(!$(prev.key).value.trim())delete locations[prev.key];
  sync();
 }
 function edit(key,point){
  if(!ready||gesture)return;
  closeEdit();
  const f=$(key),r=bounds[key]||point||{x:.5,y:.5};
  editing={key,x:r.x,y:r.y,above:r.y>.5,value:f.value,before:{...locations}};
  if(point)locations[key]=point;
  input.value=f.value;input.maxLength=f.maxLength>0?f.maxLength:240;
  input.placeholder=t('Введите текст','Ievadiet tekstu');
  input.setAttribute('aria-label',$(key+'Label')?.textContent||input.placeholder);
  popup.hidden=false;stage.parentElement.classList.add('typing-on-card');
  layout();input.focus({preventScroll:true});input.select();
 }
 function change(){
  if(!editing)return;
  const field=$(editing.key);
  field.value=input.value;field.dispatchEvent(new Event('input',{bubbles:true}));
 }
 input.addEventListener('input',change);
 input.onkeydown=e=>{
  if(e.isComposing)return;
  if(e.key==='Escape'||(e.key==='Enter'&&(e.ctrlKey||e.metaKey))){
   e.stopPropagation();e.preventDefault();closeEdit(e.key==='Escape');
  }
 };
 dialog.addEventListener('cancel',e=>{if(editing){e.preventDefault();closeEdit(true)}});
 done.onclick=()=>closeEdit();cancel.onclick=()=>closeEdit(true);
 dialog.addEventListener('pointerdown',e=>{if(editing&&!popup.contains(e.target))closeEdit()},true);
 dialog.addEventListener('focusin',e=>{if(editing&&!popup.contains(e.target))closeEdit()});
 add.onclick=()=>{const i=available();if(i!==-1)edit(labels[i])};
 reset.onclick=()=>{locations={};$('creativePositionX').value=$('creativePositionY').value='0';paint()};
 // Capture both pointers on the stable preview surface, even when the
 // second finger lands outside the moving label. The first hit wins.
 const point=e=>({x:e.clientX,y:e.clientY});
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 function nearest(a,b,art){
  const x=(a.x+b.x)/2-art.left,y=(a.y+b.y)/2-art.top;
  let best=null,score=Infinity;
  for(const [key,r] of Object.entries(bounds)){
   const d=Math.hypot(x-r.x*art.width,y-r.y*art.height);
   if(d<score){best=key;score=d}
  }
  return best;
 }
 function readout(scale,angle){
  meter.textContent=Math.round(scale*100)+'%  ·  '+Math.round(angle)+'°';
  meter.classList.toggle('snapped',angle%45===0);
  meter.hidden=false;
 }
 function setPose(key,value,angle){
  const r=bounds[key];
  // Keep the intended centre. The renderer can temporarily nudge a large
  // label away from the border without shifting every subsequent frame.
  const anchor=locations[key]||r;
  const limit=fitScale(rotated(r.tw,r.th,angle),r.aspect);
  const scale=Math.min(limit,Math.max(minScale,value));
  locations[key]={x:anchor.x,y:anchor.y,scale,angle};
  readout(scale,angle);
 }
 function start(e){
  if(!ready||editing||e.button!==0||popup.contains(e.target))return;
  const hit=e.target.closest('.text-hit')?.dataset.field;
  const p=point(e);
  if(!gesture){
   if(!e.isPrimary||(!hit&&e.target!==canvas&&e.pointerType!=='touch'))return;
   const art=overlay.getBoundingClientRect();
   if(!art.width||!art.height)return;
   gesture={key:hit,art,points:new Map([[e.pointerId,p]]),from:p,rect:bounds[hit],before:{...locations},
    touch:e.pointerType==='touch',blank:e.target===canvas,moved:false,pinched:false};
  }else{
   const g=gesture;
   if(!g.touch||e.pointerType!=='touch'||g.points.size!==1)return;
   const first=g.points.values().next().value;
   g.key=g.key||hit||nearest(first,p,g.art);
   g.pinched=true;g.moved=true;
   g.points.set(e.pointerId,p);
   g.span=Math.max(5,distance(first,p));
   if(g.key){
    if(raf){cancelAnimationFrame(raf);raf=0;paint()}
    g.scale=bounds[g.key].scale;
    g.angle=bounds[g.key].angle;
    g.startBearing=bearing(first,p);
    g.stop=g.angle%45===0?g.angle:null;
    handles[g.key].classList.add('moving');
    readout(g.scale,g.angle);layout();
   }
  }
  e.preventDefault();
  stage.setPointerCapture(e.pointerId);
 }
 function move(e){
  const g=gesture;if(!g?.points.has(e.pointerId))return;
  const p=point(e);g.points.set(e.pointerId,p);
  if(g.points.size===2){
   if(!g.key)return;
   const [a,b]=g.points.values();
   const span=distance(a,b);
   if(span<5)return;
   const angle=snap(g,g.angle+bearing(a,b)-g.startBearing);
   setPose(g.key,g.scale*span/g.span,angle);
   schedule();return;
  }
  if(g.pinched||distance(g.from,p)<5&&!g.moved)return;
  g.moved=true;if(!g.key)return;
  handles[g.key].classList.add('moving');
  const r=g.rect;
  locations[g.key]={...locations[g.key],
   x:clamp(r.x+(p.x-g.from.x)/g.art.width,r.w/2+.012,1-r.w/2-.012),
   y:clamp(r.y+(p.y-g.from.y)/g.art.height,r.h/2+.01,1-r.h/2-.01)};
  schedule();
 }
 function end(e,abort){
  const g=gesture;if(!g?.points.has(e.pointerId))return;
  if(!abort)move(e);
  g.points.delete(e.pointerId);
  // A remaining finger after a pinch must not drag, tap or open the keyboard.
  if(!abort&&g.points.size)return;
  gesture=null;meter.hidden=true;guide.hidden=true;
  if(g.key)handles[g.key].classList.remove('moving');
  if(abort)locations=g.before;
  if(raf){cancelAnimationFrame(raf);raf=0}
  if(g.moved||abort){paint();return}
  if(g.key){edit(g.key);return}
  const index=available();
  if(g.blank&&index!==-1)edit(labels[index],{x:clamp((e.clientX-g.art.left)/g.art.width,0,1),y:clamp((e.clientY-g.art.top)/g.art.height,0,1)});
 }
 stage.addEventListener('pointerdown',start);
 stage.addEventListener('pointermove',move);
 stage.addEventListener('pointerup',e=>end(e,false));
 stage.addEventListener('pointercancel',e=>end(e,true));
 stage.addEventListener('lostpointercapture',e=>{if(e.target===stage)end(e,true)});
 const handles={};
 for(const key of labels){
  const b=handles[key]=make('button','text-hit',overlay);b.dataset.field=key;b.hidden=true;
  b.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight ArrowUp ArrowDown + - [ ]');
  b.onclick=e=>{if(e.detail===0)edit(key)};
  b.onkeydown=e=>{
   if(!bounds[key]||e.ctrlKey||e.metaKey||e.altKey)return;
   const turn=e.code==='BracketLeft'?-1:e.code==='BracketRight'?1:0;
   if(turn||['+','=','-'].includes(e.key)){
    e.preventDefault();
    const {scale,angle}=bounds[key];
    if(turn)setPose(key,scale,normalize(turn*45*(Math.floor(turn*angle/45)+1)));
    else setPose(key,scale*(e.key==='-'?1/1.1:1.1),angle);
    paint();clearTimeout(meterTimer);meterTimer=setTimeout(()=>{if(!gesture)meter.hidden=true},850);return;
   }
   const vector={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
   if(!vector)return;
   e.preventDefault();const p=bounds[key],step=e.shiftKey?.05:.005;
   locations[key]={...locations[key],x:clamp(p.x+step*vector[0],0,1),y:clamp(p.y+step*vector[1],0,1)};paint()
  };
 }
 function clear(){
  clearTimeout(meterTimer);meter.hidden=true;guide.hidden=true;
  closeEdit();if(raf)cancelAnimationFrame(raf);raf=0;gesture=null;
  locations={};bounds={};ready=false;controls.hidden=true;
  for(const b of Object.values(handles)){b.hidden=true;b.classList.remove('moving')}
 }
 dialog.addEventListener('close',clear);
 for(const id of ['creativePositionX','creativePositionY']){
  const slider=$(id);
  slider.addEventListener('input',()=>{
   const axis=id.endsWith('X')?'x':'y',delta=(Number(slider.value)-Number(slider.dataset.last||0))/100;
   for(const [key,p] of Object.entries(locations))locations[key]={...p,[axis]:clamp(p[axis]+delta,0,1)};
   slider.dataset.last=slider.value;
  },true);
 }
 function rememberSliders(){for(const id of ['creativePositionX','creativePositionY'])$(id).dataset.last=$(id).value}
 const resize=new ResizeObserver(layout);resize.observe(stage);resize.observe(canvas);
 window.ODText={
  place,transform,clear,begin(){bounds={}},
  finish(){ready=true;rememberSliders();sync();layout()},
  snapshot(){return {...locations}},
  restore(values){
   locations={};
   for(const key of labels){
    const p=values?.[key];
    if(Number.isFinite(p?.x)&&Number.isFinite(p?.y))locations[key]={x:clamp(p.x,0,1),y:clamp(p.y,0,1),scale:Number.isFinite(p.scale)?clamp(p.scale,minScale,maxScale):1,angle:Number.isFinite(p.angle)?normalize(p.angle):0};
   }
  }
 };
})();
(()=>{
 const generated=$('generated'),action=document.createElement('button');
 action.type='button';action.id='captionResult';generated.nextElementSibling.append(action);
 const sync=()=>{
  const gif=generated.getAttribute('src')?.startsWith('data:image/gif');
  action.textContent=lang==='ru'?(gif?'Текст на кадре':'Добавить текст'):(gif?'Teksts uz kadra':'Pievienot tekstu');
  generated.setAttribute('aria-label',action.textContent);
 };
 generated.tabIndex=0;generated.setAttribute('role','button');
 generated.onclick=action.onclick=()=>window.openBitmapEditor(generated.getAttribute('src'));
 generated.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();generated.click()}};
 new MutationObserver(sync).observe(generated,{attributes:true,attributeFilter:['src']});
 new MutationObserver(sync).observe($('ru'),{attributes:true,attributeFilter:['aria-pressed']});sync();
})();

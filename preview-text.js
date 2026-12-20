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
 const controls=make('div','text-tools',stage.parentElement);
 const help=make('span','text-help',controls),add=make('button','text-add',controls),reset=make('button','text-reset',controls);
 const popup=make('div','text-popup',stage),input=make('textarea','text-inline',popup);
 const buttons=make('div','text-buttons',popup),cancel=make('button','text-cancel',buttons),done=make('button','text-done',buttons);
 popup.hidden=true;input.rows=2;
 let locations={},bounds={},gesture=null,editing=null,ready=false,raf=0;
 const clamp=(n,lo,hi)=>lo>hi?(lo+hi)/2:Math.min(hi,Math.max(lo,n));
 const available=()=>fields.findIndex((f,i)=>!f.value.trim()&&(i<2||$('creativeLayout').value==='design'));
 function sync(){
  help.textContent=t('Перетащите текст или нажмите для правки','Velciet tekstu vai pieskarieties, lai rediģētu');
  add.textContent=t('+ Текст','+ Teksts');
  reset.textContent=t('Вернуть на место','Atjaunot vietas');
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
  const dx=textWidth/2+w*.012,dy=height/2+h*.01;
  const point=locations[key];
  const cx=clamp(point?point.x*w:x,dx,w-dx),cy=clamp(point?point.y*h:y,dy,h-dy);
  bounds[key]={x:cx/w,y:cy/h,w:Math.min(1,textWidth/w),h:Math.min(1,height/h)};
  return {x:cx,y:cy};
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
  for(const [key,b] of Object.entries(handles)){
   const r=bounds[key];b.hidden=!r;
   if(!r)continue;
   const field=$(key);
   b.setAttribute('aria-label',t('Изменить текст','Rediģēt tekstu')+' · '+field.value.slice(0,75));
   const width=Math.min(g.w,Math.max(36,r.w*g.w+8)),height=Math.min(g.h,Math.max(28,r.h*g.h+3));
   Object.assign(b.style,{left:clamp(r.x*g.w-width/2,0,g.w-width)+'px',top:clamp(r.y*g.h-height/2,0,g.h-height)+'px',width:width+'px',height:height+'px'});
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
 canvas.addEventListener('click',e=>{
  if(!ready||gesture)return;
  const index=available();if(index<0)return;
  const rect=overlay.getBoundingClientRect();
  edit(labels[index],{x:clamp((e.clientX-rect.left)/rect.width,0,1),y:clamp((e.clientY-rect.top)/rect.height,0,1)});
 });
 function move(e){
  const g=gesture;if(!g||e.pointerId!==g.id)return;
  const dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(!g.moved&&Math.hypot(dx,dy)<5)return;
  g.moved=true;g.b.classList.add('moving');
  const r=g.rect;
  locations[g.key]={x:clamp(r.x+dx/g.width,r.w/2+.012,1-r.w/2-.012),y:clamp(r.y+dy/g.height,r.h/2+.01,1-r.h/2-.01)};
  schedule();
 }
 function end(e,abort){
  const g=gesture;if(!g||e.pointerId!==g.id)return;
  if(!abort)move(e);
  gesture=null;g.b.classList.remove('moving');
  if(g.b.hasPointerCapture(e.pointerId))g.b.releasePointerCapture(e.pointerId);
  if(abort)locations=g.before;
  if(g.moved){if(raf)cancelAnimationFrame(raf);raf=0;paint()}
  else if(!abort)edit(g.key);
 }
 const handles={};
 for(const key of labels){
  const b=handles[key]=make('button','text-hit',overlay);b.dataset.field=key;b.hidden=true;
  b.onpointerdown=e=>{
   if(gesture||!bounds[key]||!e.isPrimary||e.button!==0)return;
   e.preventDefault();e.stopPropagation();
   const rect=overlay.getBoundingClientRect();
   gesture={b,key,id:e.pointerId,rect:bounds[key],before:{...locations},width:rect.width,height:rect.height,x:e.clientX,y:e.clientY,moved:false};
   b.setPointerCapture(e.pointerId);
  };
  b.onpointermove=move;b.onpointerup=e=>end(e,false);b.onpointercancel=b.onlostpointercapture=e=>end(e,true);
  b.onclick=e=>{if(e.detail===0)edit(key)};
  b.onkeydown=e=>{
   const vector={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
   if(!vector||!bounds[key])return;
   e.preventDefault();const p=bounds[key],step=e.shiftKey?.05:.005;
   locations[key]={x:clamp(p.x+step*vector[0],0,1),y:clamp(p.y+step*vector[1],0,1)};paint()
  };
 }
 function clear(){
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
  place,clear,begin(){bounds={}},
  finish(){ready=true;rememberSliders();sync();layout()},
  snapshot(){return {...locations}},
  restore(values){
   locations={};
   for(const key of labels){
    const p=values?.[key];
    if(Number.isFinite(p?.x)&&Number.isFinite(p?.y))locations[key]={x:clamp(p.x,0,1),y:clamp(p.y,0,1)};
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

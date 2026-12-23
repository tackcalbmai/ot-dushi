(() => {
 'use strict';
 const tr=(ru,lv)=>lang==='ru'?ru:lv;
 const make=(tag,cls,txt)=>{const e=document.createElement(tag);e.className=cls||'';if(txt)e.textContent=txt;return e};
 const button=(cls,fn,txt)=>{const b=make('button',cls,txt);b.type='button';b.onclick=fn;return b};
 const toast=make('div','od-notice');toast.setAttribute('role','status');toast.hidden=true;document.body.append(toast);
 let timer;
 window.odNotice=txt=>{clearTimeout(timer);toast.textContent=txt;toast.hidden=false;timer=setTimeout(()=>toast.hidden=true,3900)};
 const tools=$('catalog').querySelector('.tools');
 const chooser=make('select','topic-chooser');chooser.id='topicChooser';
 const reset=button('clear-query',()=>{category='all';$('style').value='all';$('search').value='';filters();render();$('search').focus()});
 chooser.onchange=()=>{category=chooser.value;filters();render()};
 tools.insertBefore(chooser,$('style'));$('count').after(reset);
 const empty=make('section','empty-saved'),emptyTitle=make('h2'),emptyBody=make('p'),explore=button('primary',()=>pickView('cards'));
 empty.append(emptyTitle,emptyBody,explore);$('grid').before(empty);
 const suggest=button('catalog-ai',()=>{const q=$('search').value.trim();pickView('studio');$('brief').value=q.slice(0,1800);$('brief').dispatchEvent(new Event('input'));$('brief').focus()});
 $('grid').after(suggest);
 const fallback=button('catalog-fallback',()=>{
  const text=$('brief').value.trim(),id=$('studioOccasion').value;
  const target=id==='auto'?ODSearch.analyze(text).intents.find(k=>CATEGORY_LABELS[k]):id;
  pickView('cards');
  const match=[...$('filters').children].some(b=>b.dataset.category===target);
  category=match?target:'all';$('search').value=match?'':text;filters();render()
 });
 $('studioButton').after(fallback);
 const translateStatus=()=>{
  chooser.setAttribute('aria-label',tr('Повод','Notikums'));$('style').setAttribute('aria-label',tr('Стиль','Stils'));
  $('voiceLanguage').setAttribute('aria-label',tr('Язык диктовки','Diktēšanas valoda'));
  $('genQuality').hidden=$('genQuality').options.length===1;
  fallback.textContent=tr('Подобрать готовую открытку бесплатно','Atrast gatavu kartīti bez maksas');
  fallback.hidden=!!verifiedCode||!status.generation;
  reset.textContent=tr('Сбросить фильтры','Atiestatīt filtrus');
  emptyTitle.textContent=tr('Сохраните первую открытку','Saglabājiet pirmo kartīti');
  emptyBody.textContent=tr('Нажмите сердечко на понравившейся открытке.','Nospiediet sirsniņu pie kartītes, kas jums patīk.');
  explore.textContent=tr('Открыть каталог','Skatīt kartītes');
  suggest.textContent=tr('Использовать запрос в AI-студии','Izmantot aprakstu MI studijā');
  document.title=tr('No sirds — открытки и приглашения','No sirds — kartītes un ielūgumi');
 };
 function syncFilters(){
  const nodes=[...$('filters').children];
  chooser.replaceChildren(...nodes.map(b=>new Option(b.dataset.category==='all'?tr('Все поводы','Visi notikumi'):b.textContent,b.dataset.category)));
  chooser.value=category;
  const selected=nodes.find(b=>b.dataset.category===category);
  if(selected&&category!=='all')$('filters').scrollLeft=Math.max(0,selected.offsetLeft-$('filters').offsetLeft-10);
  else $('filters').scrollLeft=0;
 }
 function syncResults(){
  const vacant=view==='favorites'&&!favorites.size;
  empty.hidden=!vacant;tools.hidden=vacant;$('grid').hidden=vacant;$('count').hidden=vacant;
  reset.hidden=vacant||category==='all'&&$('style').value==='all'&&!$('search').value;
  suggest.hidden=vacant||!$('search').value.trim()||!$('grid').querySelector('.empty');
  const url=new URL(location.href);
  if(document.body.dataset.screen==='cards'&&view==='catalog'&&!history.state?.editor){
   for(const [k,v] of [['category',category],['style',$('style').value]])if(v==='all')url.searchParams.delete(k);else url.searchParams.set(k,v);
   url.searchParams.set('lang',lang);
   if(url.href!==location.href)history.replaceState({...history.state,category,style:$('style').value},'',url);
  }
 }
 const oldFilters=filters,oldRender=render;
 filters=function(){oldFilters();syncFilters()};
 render=function(){oldRender();syncResults()};
 const read=(key)=>{try{const arr=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(arr)?arr:[]}catch{return []}};
 const write=(key,arr)=>{try{localStorage.setItem(key,JSON.stringify(arr));return true}catch{window.odNotice(tr('Не удалось сохранить на устройстве','Neizdevās saglabāt ierīcē'));return false}};
 const library=document.querySelector('#accountPanel .account-card');
 let draftKey='ns-drafts-1',eventKey='ns-dates-1';
 document.addEventListener('od:identity',e=>{
  const suffix=e.detail?':'+e.detail:'';
  draftKey='ns-drafts-1'+suffix;eventKey='ns-dates-1'+suffix;
  form.reset();showDrafts();showEvents();
 });
 const fields=['captionLanguage','captionPreset','creativeTop','creativeBottom','creativeDetails','creativeLayout','creativeFormat','creativeColor','creativeSize','creativeFont','creativePositionX','creativePositionY'];
 const draftTitle=make('h3'),draftList=make('div','draft-list'),draftNote=make('p','account-note');
 library.querySelector('.account-saved').after(draftTitle,draftList,draftNote);
 const drafts=()=>read(draftKey).filter(d=>d?.values&&VISUALS.some(t=>t.id===d.id));
 async function reopen(d){
  const card=VISUALS.find(t=>t.id===d.id);if(!card)return;
  await window.openCardEditor(card);
  if(!$('creativeDialog').open||window.ODCurrentTemplate!==card.id)return;
  if(d.occasion)$('creativeDialog').dataset.occasion=d.occasion;
  for(const key of fields){
   const f=$(key),v=d.values[key];if(!f||typeof v!=='string')continue;
   if(f.tagName==='SELECT'&&![...f.options].some(o=>o.value===v))continue;
   f.value=f.maxLength>0?v.slice(0,f.maxLength):v;
   if(key==='captionLanguage')f.dispatchEvent(new Event('change'));
  }
  if(d.occasion)$('captionControls').hidden=true;
  window.ODText?.restore(d.positions);
  $('creativeTop').dispatchEvent(new Event('input'));
 }
 function showDrafts(){
  const arr=drafts();draftTitle.hidden=draftList.hidden=draftNote.hidden=!arr.length;
  draftTitle.textContent=tr('Черновики','Melnraksti');
  draftNote.textContent=tr('На этом устройстве · отдельно для каждого шаблона и дня памяти','Šajā ierīcē · katrai veidnei un piemiņas dienai atsevišķi');
  draftList.replaceChildren();
  for(const d of arr){
   const card=VISUALS.find(t=>t.id===d.id),line=make('div','saved-line'),open=button('saved-open',()=>reopen(d)),img=make('img');
   img.src=card.thumb;img.alt='';img.loading='lazy';
   open.append(img,make('span','',d.occasion?d.values.creativeTop+' · '+d.values.creativeBottom:d.values.creativeTop||card[lang]));
   const del=button('remove-item',()=>{if(confirm(tr('Удалить этот черновик?','Dzēst šo melnrakstu?'))&&write(draftKey,drafts().filter(x=>x.id!==d.id||x.occasion!==d.occasion)))showDrafts()},'×');
   del.setAttribute('aria-label',tr('Удалить черновик','Dzēst melnrakstu')+' · '+card[lang]);line.append(open,del);draftList.append(line);
  }
 }
 const saveDraft=button('save-draft',()=>{
  const id=window.ODCurrentTemplate;if(!id||$('creativeDialog').hasAttribute('aria-busy'))return;
  const values=Object.fromEntries(fields.map(k=>[k,$(k).value]));
  const occasion=$('creativeDialog').dataset.occasion;
  if(write(draftKey,[{id,values,occasion,positions:window.ODText?.snapshot()},...drafts().filter(d=>d.id!==id||d.occasion!==occasion)])){
   $('creativeStatus').textContent=tr('Черновик сохранён в кабинете на этом устройстве.','Melnraksts saglabāts šīs ierīces profilā.');showDrafts();
  }else $('creativeStatus').textContent=tr('Не удалось сохранить черновик.','Melnrakstu nevarēja saglabāt.');
 });
 $('creativeClose').before(saveDraft);saveDraft.hidden=true;
 new MutationObserver(()=>{saveDraft.hidden=!$('creativeDialog').open||!VISUALS.some(t=>t.id===window.ODCurrentTemplate)||$('creativeDialog').hasAttribute('aria-busy')||$('creativeSave').disabled}).observe($('creativeDialog'),{attributes:true,attributeFilter:['open','aria-busy']});
 const planner=make('section','account-card planner'),planTitle=make('h2'),planNote=make('p','account-note'),form=make('form','date-form'),name=make('input'),date=make('input'),eventType=make('select'),add=make('button','primary'),events=make('div','date-list');
 name.required=date.required=true;name.maxLength=55;date.type='date';date.max='9999-12-31';add.type='submit';form.append(name,eventType,date,add);planner.append(planTitle,planNote,form,events);document.querySelector('#accountPanel .account-layout').after(planner);
 const kinds={birthday:['День рождения','Dzimšanas diena'],'name-day':['Именины','Vārda diena'],wedding:['Годовщина','Gadadiena'],family:['Семейный праздник','Ģimenes svētki']};
 const validEvents=()=>read(eventKey).filter(e=>e&&typeof e.name==='string'&&typeof e.key==='string'&&Object.hasOwn(kinds,e.kind)&&/^\d{4}-\d\d-\d\d$/.test(e.date));
 function nextDate(e){
  const today=Discovery.dateKey();let year=Math.max(+today.slice(0,4),+e.date.slice(0,4));
  for(let i=0;i<9;i++,year++){const d=year+e.date.slice(4);if(d>=today&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d)return d}
  return e.date
 }
 const kindName=k=>kinds[k][lang==='ru'?0:1];
 function exportDate(e){
  const title=(kindName(e.kind)+' · '+e.name).replace(/[\\,;]/g,m=>'\\'+m).replace(/[\r\n]/g,' ');
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//No sirds//Dates//EN','BEGIN:VEVENT','UID:'+e.key.replace(/[^\da-z-]/gi,'')+'@no-sirds','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z','DTSTART;VALUE=DATE:'+nextDate(e).replaceAll('-',''),'RRULE:FREQ=YEARLY','SUMMARY:'+title,'BEGIN:VALARM','TRIGGER:-P1D','ACTION:DISPLAY','DESCRIPTION:'+title,'END:VALARM','END:VEVENT','END:VCALENDAR',''];
  const fold=s=>{let line='',n=0;for(const c of s){const len=new TextEncoder().encode(c).length;if(n+len>73){line+='\r\n ';n=1}n+=len;line+=c}return line};
  const link=make('a');link.href=URL.createObjectURL(new Blob([lines.map(fold).join('\r\n')],{type:'text/calendar;charset=utf-8'}));link.download='no-sirds.ics';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 }
 function showEvents(){
  events.replaceChildren();for(const e of validEvents().sort((a,b)=>nextDate(a).localeCompare(nextDate(b)))){
   const row=make('div','saved-line'),info=make('div','event-info');
   info.append(make('strong','',e.name),make('small','',kindName(e.kind)+' · '+new Date(nextDate(e)+'T12:00Z').toLocaleDateString(lang==='ru'?'ru-LV':'lv-LV',{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Riga'})));
   const find=button('',()=>{pickView('cards');category=e.kind;filters();render()},tr('Открытки','Kartītes'));
   const ics=button('',()=>exportDate(e),tr('В календарь','Kalendārā'));
   const del=button('remove-item',()=>{if(confirm(tr('Удалить событие с этого устройства?','Dzēst notikumu šajā ierīcē?'))&&write(eventKey,validEvents().filter(x=>x.key!==e.key)))showEvents()},'×');
   del.setAttribute('aria-label',tr('Удалить событие','Dzēst notikumu')+' · '+e.name);row.append(info,find,ics,del);events.append(row)
  }
 }
 form.onsubmit=e=>{e.preventDefault();if(!name.value.trim())return name.focus();const arr=validEvents(),item={name:name.value.trim(),date:date.value,kind:eventType.value,key:crypto.randomUUID()};
 if(arr.some(x=>x.name===item.name&&x.kind===item.kind&&x.date.slice(4)===item.date.slice(4)))return window.odNotice(tr('Событие уже сохранено','Notikums jau ir saglabāts'));
 if(write(eventKey,[...arr,item])){form.reset();showEvents()}};
 let locale;
 function sync(){
  translateStatus();
  if(locale!==lang){
   locale=lang;saveDraft.textContent=tr('В черновики','Saglabāt');planTitle.textContent=tr('Важные даты','Svarīgi datumi');
   planNote.textContent=tr('Даты хранятся в этом браузере. Для ежегодных напоминаний импортируйте событие в календарь телефона.','Datumi glabājas šajā pārlūkā. Ikgadējiem atgādinājumiem importējiet notikumu tālruņa kalendārā.');
   name.placeholder=tr('Имя или событие','Vārds vai notikums');name.setAttribute('aria-label',name.placeholder);date.setAttribute('aria-label',tr('Дата события','Notikuma datums'));eventType.setAttribute('aria-label',tr('Повод','Notikums'));
   const prev=eventType.value;eventType.replaceChildren(...Object.keys(kinds).map(k=>new Option(kindName(k),k)));if(prev)eventType.value=prev;
   add.textContent=tr('Добавить','Pievienot');showDrafts();showEvents();
   const u=new URL(location.href);if(u.searchParams.get('lang')!==lang){u.searchParams.set('lang',lang);history.replaceState(history.state,'',u)}
  }
 }
 window.addEventListener('storage',e=>{if(e.key===draftKey)showDrafts();if(e.key===eventKey)showEvents();if(e.key===favKey&&!window.ODProfile?.signed){favorites=new Set(read(favKey).filter(id=>VISUALS.some(v=>v.id===id)));render();document.dispatchEvent(new Event('od:favorites-changed'))}});
 document.addEventListener('od:template-opened',ev=>{
  const card=VISUALS.find(c=>c.id===ev.detail);
  $('creativeDetailsLabel').textContent=card?.section==='design'?tr('Дата, время, место','Datums, laiks, vieta'):tr('Дополнительная строка','Papildu rinda');
  $('captionLanguage').setAttribute('aria-label',tr('Язык поздравления','Apsveikuma valoda'));
  $('captionPreset').setAttribute('aria-label',tr('Вариант текста','Teksta variants'));
 });
 const previousLang=studioLanguage;studioLanguage=function(){previousLang();sync()};
 sync();syncFilters();syncResults();
})();

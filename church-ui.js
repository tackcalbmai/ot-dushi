(function(){
'use strict';
const C=window.ODChurch;if(!C)return;
const create=(tag,text)=>{const a=document.createElement(tag);if(text)a.textContent=text;return a;};
const home=create('article');home.id='churchHome';home.className='daily-tile';
const cover=create('img');cover.className='church-cover';cover.alt='';cover.loading='lazy';
const copy=create('div'),homeTitle=create('h2'),homeText=create('p'),browse=create('button');browse.type='button';browse.className='primary';copy.append(homeTitle,homeText);home.append(cover,copy,browse);$('dailyPanel').append(home);
const panel=create('section');panel.id='churchCalendar';panel.hidden=true;panel.setAttribute('aria-labelledby','churchHeading');
const title=create('h2');title.id='churchHeading';const note=create('p');
const dateRow=create('div');dateRow.className='church-date-row';
const label=create('label');label.htmlFor='churchDate';const date=create('input');date.id='churchDate';date.type='date';date.min='1900-01-01';date.max='2099-12-31';date.value=C.dateKey();dateRow.append(label,date);
const events=create('div');events.className='church-events';
const links=create('div');links.className='church-links';
const full=create('a');full.target='_blank';full.rel='noopener noreferrer';
const custom=create('button');custom.type='button';links.append(full,custom);panel.append(title,note,dateRow,events,links);$('count').before(panel);
const cardFor=id=>VISUALS.find(v=>v.id==='church-'+id);
const open=id=>{const c=cardFor(id);if(c)window.openCardEditor(c)};
browse.onclick=()=>{pickView('cards');category='church';$('search').value='';$('style').value='all';filters();render();$('catalog').scrollIntoView({block:'start',behavior:'smooth'})};
cover.onclick=()=>{const event=C.upcoming(new Date(),1)[0];if(event)open(event.id)};
custom.onclick=()=>open('saint');
const saints=create('details');saints.className='saints';
const summary=create('summary'),filter=create('input'),hint=create('p'),names=create('div');
const credit=create('a','Orthodox Calendar API ↗');
credit.href='https://api.ispovednik.org/';credit.target='_blank';credit.rel='noopener noreferrer';
filter.type='search';filter.maxLength=80;filter.hidden=true;hint.setAttribute('role','status');
saints.append(summary,filter,hint,names,credit);dateRow.after(saints);
const cache=new Map();
let displayed='',pending=null,items=[],requested='';
const localized=(ru,lv)=>lang==='ru'?ru:lv;
const normalize=s=>s.toLowerCase().replaceAll('ё','е').trim();
const dayLabel=()=>new Date(displayed+'T12:00Z').toLocaleDateString(lang==='ru'?'ru-RU':'lv-LV',{day:'numeric',month:'long',timeZone:'Europe/Riga'});
function identify(item){
 const name=normalize(item.name);
 const mapping=[[/никола[яй].*мир.*ликийск/,'nicholas'],[/ксени[яи].*петербургск/,'xenia'],[/матрон[ыа].*московск/,'matrona'],[/серафим.*саровск/,'seraphim'],[/георги.*победонос/,'george'],[/рождество господа.*христа/,'nativity']];
 return mapping.find(([re])=>re.test(name))?.[1];
}
async function compose(item){
 const exact=identify(item);
 if(exact)return open(exact);
 const card=cardFor(item.marian?'mary':'saint');
 const heading=dayLabel(),key=displayed+'|'+item.name;
 const inscription=item.marian&&/иконы/i.test(item.name)?'Празднование в честь '+item.name:
  /^(?:прп|свт|сщмч|мч|блж|прпмч|новмч|новсвщмч|мц|прав|ап|вмч|вмц)\./i.test(item.name)?'День памяти '+item.name:item.name;
 await window.openCardEditor(card);
 if(!$('creativeDialog').open||window.ODCurrentTemplate!==card.id)return;
 $('creativeDialog').dataset.occasion=key;
 $('captionControls').hidden=true;
 $('creativeTop').value=heading;
 $('creativeBottom').value=inscription.length<=240?inscription:inscription.slice(0,236).replace(/\s+\S*$/,'')+'…';
 $('creativeDetails').value=localized('Мира и добра вашему дому!','Mieru un labestību jūsu mājās!');
 $('creativeTop').dispatchEvent(new Event('input'));
}
function listDay(){
 const query=normalize(filter.value),hits=items.filter(item=>normalize(item.name).includes(query));
 names.replaceChildren();
 hint.textContent=hits.length?localized('Выберите название для открытки. Текст можно изменить.','Izvēlieties ierakstu kartītei. Nosaukumi ir krievu valodā, tekstu var mainīt.'):localized('Попробуйте часть имени.','Mēģiniet ievadīt vārda daļu.');
 for(const item of hits){
  const button=create('button');button.type='button';
  const image=create('img');image.src=cardFor(identify(item)||(item.marian?'mary':'saint')).thumb;image.alt='';image.loading='lazy';
  const text=create('span',item.name);text.lang='ru';
  const arrow=create('span','›');arrow.setAttribute('aria-hidden','true');
  button.append(image,text,arrow);button.onclick=()=>compose(item);names.append(button);
 }
}
async function fetchDay(){
 if(!saints.open)return;
 const key=displayed;
 if(key<'2000-01-01'){hint.textContent=localized('Список доступен с 2000 года.','Saraksts pieejams no 2000. gada.');return}
 if(cache.has(key)){items=cache.get(key);filter.hidden=false;listDay();return}
 hint.textContent=localized('Загружаем календарь…','Ielādējam kalendāru…');
 if(requested===key)return;
 requested=key;pending=new AbortController();const current=pending;
 try{
  const response=await fetch('/api/saints?date='+key,{signal:current.signal});
  if(!response.ok)throw Error();
  const data=await response.json();
  if(pending!==current)return;
  if(data.date!==key||!data.entries?.length)throw Error();
  cache.set(key,data.entries);if(cache.size>24)cache.delete(cache.keys().next().value);
  items=data.entries;filter.hidden=false;listDay();
 }catch{
  if(pending!==current)return;
  hint.textContent=localized('Список недоступен. Готовые открытки ниже по-прежнему работают.','Saraksts nav pieejams. Gatavās kartītes zemāk joprojām darbojas.');
  const retry=create('button',localized('Повторить','Mēģināt vēlreiz'));retry.type='button';retry.onclick=fetchDay;names.replaceChildren(retry);
 }finally{if(pending===current){requested='';pending=null}}
}
function updateDay(key){
 if(displayed!==key){
  pending?.abort();pending=null;requested='';displayed=key;filter.value='';filter.hidden=true;items=[];names.replaceChildren();hint.textContent='';
 }
 summary.textContent=localized('Святые и иконы · ','Svētie un ikonas · ')+dayLabel();
 filter.placeholder=localized('Имя святого или название иконы','Vārds vai ikonas nosaukums krieviski');
 filter.setAttribute('aria-label',filter.placeholder);
 if(saints.open)fetchDay();
}
filter.oninput=listDay;saints.ontoggle=fetchDay;

function drawEvents(){
 const ru=lang==='ru',today=C.dateKey(),value=date.value;
 const picked=/^\d{4}-\d{2}-\d{2}$/.test(value)&&value>=date.min&&value<=date.max?value:today;
 const chosen=new Date(picked+'T12:00:00Z'),fmt=new Intl.DateTimeFormat(ru?'ru-RU':'lv-LV',{timeZone:'Europe/Riga',day:'numeric',month:'long'});
 updateDay(picked);
 full.href='https://azbyka.ru/days/'+picked;
 events.replaceChildren();
 for(const event of C.upcoming(chosen,6)){
  const b=create('button');b.type='button';const img=create('img');img.src=cardFor(event.id).thumb;img.alt='';img.loading='lazy';
  const info=create('span'),when=create('small',event.date===today?(ru?'Сегодня':'Šodien'):fmt.format(new Date(event.date+'T12:00:00Z')));info.append(when,create('strong',event[lang]));b.append(img,info);b.onclick=()=>open(event.id);events.append(b);
 }
}
function sync(){
 const ru=lang==='ru',today=C.dateKey(),next=C.upcoming(new Date(),1)[0];
 homeTitle.textContent=ru?'Церковные праздники':'Baznīcas svētki';
 browse.textContent=ru?'Все церковные открытки':'Visas baznīcas kartītes';
 if(next){cover.src=cardFor(next.id).thumb;homeText.textContent=(next.date===today?(ru?'Сегодня: ':'Šodien: '):(ru?'Ближайший: ':'Tuvākie svētki: '))+next[lang];}
 title.textContent=ru?'Православный календарь':'Pareizticīgo kalendārs';
 note.textContent=ru?'Основные памятные дни по старому церковному стилю. Даты показаны по гражданскому календарю.':'Galvenās piemiņas dienas pēc vecā baznīcas kalendāra. Datumi norādīti pēc civilā kalendāra.';
 label.textContent=ru?'Выберите дату':'Izvēlieties datumu';
 full.textContent=ru?'Сверить дату на «Азбуке веры»':'Pārbaudīt datumu vietnē «Азбука веры»';
 custom.textContent=ru?'Открытка для другого святого':'Kartīte citam svētajam';
 panel.hidden=category!=='church'||view==='favorites';
 // Keep this category shareable and survive refresh without changing other routes.
 if(view==='catalog'){const url=new URL(location.href);if(category==='church'&&url.searchParams.get('category')!=='church'){url.searchParams.set('category','church');history.replaceState({...history.state,category:'church'},'',url.pathname+url.search)}else if(category!=='church'&&url.searchParams.get('category')==='church'){url.searchParams.delete('category');history.replaceState({...history.state,category},'',url.pathname+url.search)}}
 if(!panel.hidden)drawEvents();
}
date.onchange=drawEvents;
const priorRender=render;render=function(){priorRender();sync()};
const priorDaily=renderDaily;renderDaily=function(){priorDaily();sync()};
if(new URLSearchParams(location.search).get('category')==='church'){category='church';filters();render()}else{sync();render()}
})();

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
function drawEvents(){
 const ru=lang==='ru',today=C.dateKey(),value=date.value;
 const picked=/^\d{4}-\d{2}-\d{2}$/.test(value)&&value>=date.min&&value<=date.max?value:today;
 const chosen=new Date(picked+'T12:00:00Z'),fmt=new Intl.DateTimeFormat(ru?'ru-RU':'lv-LV',{timeZone:'Europe/Riga',day:'numeric',month:'long'});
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
 label.textContent=ru?'Ближайшие праздники с даты:':'Tuvākie svētki no datuma:';
 full.textContent=ru?'Полный календарь и все святые на эту дату':'Pilns kalendārs un visi svētie šajā datumā';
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

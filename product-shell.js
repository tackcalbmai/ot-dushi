(()=>{
const icons={
home:'<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2h-4v-7H9v7H5a2 2 0 0 1-2-2z"/>',
cards:'<rect x="3" y="5" width="18" height="15" rx="3"/><path d="m3 16 5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1"/>',
gif:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',
memes:'<circle cx="12" cy="12" r="9"/><path d="M8 14c2 4 6 4 8 0M8 9h.01M16 9h.01"/>',
design:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
studio:'<path d="m12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4L12 3zM20 3v4M18 5h4"/>',
favorites:'<path d="M20.8 8.6c0 4.1-8.8 10-8.8 10s-8.8-5.9-8.8-10a4.8 4.8 0 0 1 8.8-2.6 4.8 4.8 0 0 1 8.8 2.6z"/>',
right:'<path d="m9 6 6 6-6 6"/>',
close:'<path d="m6 6 12 12M18 6 6 18"/>',
text:'<path d="M4 5h16M12 5v14M8 19h8"/>',
style:'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="white"/><circle cx="15" cy="17" r="2" fill="white"/>',
export:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>'
};
function icon(k){return '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>'}
const copy={
ru:{home:'Главная',cards:'Открытки',gif:'GIF',memes:'Мемы',design:'Дизайн',studio:'AI',favorites:'Избранное',kicker:'От идеи до открытки',headline:'Есть повод?\nЕсть открытка.',sub:'Поздравляйте красиво. Выбирайте готовое или создавайте своё.',cta:'Создать с AI',soon:'AI-студия · скоро',choose:'Что создаём?',chooseSub:'Четыре направления',category:[['Открытки','Для родных и друзей'],['GIF-открытки','Живые поздравления'],['Мемы','Настоящие шаблоны'],['Приглашения','Стильно и со вкусом']],today:'На каждый день',all:'Все открытки',cardTitle:'Открытки на любой повод',cardSub:'Готовые поздравления, семейная классика и современный дизайн.',gifTitle:'Живые открытки',gifSub:'Выберите анимацию, создайте GIF и отправьте близким.',memeTitle:'Мемы и приколы',memeSub:'Реальные шаблоны, исторический архив и редактор.',designTitle:'Приглашения и дизайн',designSub:'Редактируемые макеты для событий. Экспорт PNG до 4000 px.',favTitle:'Избранное',favSub:'Ваши сохранённые открытки.',editor:'Редактор открытки',text:'Текст',style:'Оформление',export:'Экспорт',preview:'Предпросмотр',save:'Скачать PNG',share:'Отправить',close:'Закрыть редактор',resolution:'Разрешение',privacy:'Конфиденциальность'},
lv:{home:'Sākums',cards:'Kartītes',gif:'GIF',memes:'Mēmes',design:'Dizains',studio:'MI',favorites:'Izlase',kicker:'No idejas līdz kartītei',headline:'Ir iemesls?\nIr kartīte.',sub:'Apsveiciet skaisti. Izvēlieties gatavu vai izveidojiet savu.',cta:'Izveidot ar MI',soon:'MI studija · drīzumā',choose:'Ko veidosim?',chooseSub:'Četri virzieni',category:[['Kartītes','Radiem un draugiem'],['GIF kartītes','Dzīvi apsveikumi'],['Mēmes','Īstas veidnes'],['Ielūgumi','Gaumīgi un eleganti']],today:'Katrai dienai',all:'Visas kartītes',cardTitle:'Kartītes katram notikumam',cardSub:'Gatavi apsveikumi, ģimenes klasika un mūsdienīgs dizains.',gifTitle:'Animētas kartītes',gifSub:'Izvēlieties animāciju, izveidojiet GIF un nosūtiet tuvajiem.',memeTitle:'Mēmes un joki',memeSub:'Īstas veidnes, vēstures arhīvs un redaktors.',designTitle:'Ielūgumi un dizains',designSub:'Rediģējamas pasākumu veidnes. PNG līdz 4000 px.',favTitle:'Izlase',favSub:'Jūsu saglabātās kartītes.',editor:'Kartītes redaktors',text:'Teksts',style:'Noformējums',export:'Eksports',preview:'Priekšskatījums',save:'Lejupielādēt PNG',share:'Nosūtīt',close:'Aizvērt redaktoru',resolution:'Izšķirtspēja',privacy:'Privātums'}
};
const x=()=>copy[lang];const make=(tag,cls)=>{const a=el(tag);if(cls)a.className=cls;return a};const nav=document.querySelector('.main-tabs');const navKeys=['home','cards','gif','memes','design','studio'];const initialView=view;
const params=new URLSearchParams(location.search);let screen=initialView==='catalog'?(params.has('category')?'cards':'home'):initialView;
const existing={cards:$('tab-catalog'),memes:$('tab-memes'),design:$('tab-design'),studio:$('tab-studio')};const oldFav=$('tab-favorites');
const tabs={home:make('button'),cards:existing.cards,gif:make('button'),memes:existing.memes,design:existing.design,studio:existing.studio};
tabs.home.id='tab-home';tabs.gif.id='tab-gif';nav.replaceChildren(...navKeys.map(k=>tabs[k]));
const header=document.querySelector('main>header'),languageButtons=header.querySelector('div');const headerTools=make('div','header-tools');const fav=oldFav;fav.className='header-favorite';headerTools.append(languageButtons,fav);header.append(headerTools);
$('brand').tabIndex=0;$('brand').setAttribute('role','button');$('brand').onclick=()=>pickView('home');$('brand').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pickView('home')}};
const hero=document.querySelector('.hero'),dashboard=make('section','home-dashboard');dashboard.id='homeDashboard';
const banner=make('div','home-banner'),bannerCopy=make('div'),kicker=make('div','home-kicker'),headline=make('h1'),sub=make('p'),cta=make('button'),art=make('div','home-hero-art');
for(const id of ['ai-peonies-garden','ai-gala-portrait']){const t=VISUALS.find(v=>v.id===id);if(!t)continue;const im=make('img');im.src=t.thumb||t.asset;im.alt='';im.decoding='async';art.append(im)}bannerCopy.append(kicker,headline,sub,cta);banner.append(bannerCopy,art);cta.onclick=()=>pickView('studio');
const sectionHead=make('div','home-section-head'),choose=make('h2'),chooseSub=make('p');sectionHead.append(choose,chooseSub);
const categories=make('div','home-categories');const catDefs=[['cards','whatsapp-birthday','ai-roses-gold'],['gif','whatsapp-christmas','ai-winter-glow'],['memes','ai-cat-tie','cat'],['design','formal-navy','ai-gala-portrait']];const catNodes=[];
for(const [target,primary,fallback] of catDefs){const t=VISUALS.find(v=>v.id===primary)||VISUALS.find(v=>v.id===fallback);const b=make('button','home-category');b.type='button';b.dataset.target=target;const picture=make('span','home-category-art'),im=make('img');im.alt='';im.decoding='async';if(t)im.src=t.thumb||t.asset;const mark=make('span','home-category-icon');mark.innerHTML=icon(target);picture.append(im,mark);const body=make('span','home-category-copy'),strong=make('strong'),small=make('small');body.append(strong,small);b.append(picture,body);b.onclick=()=>pickView(target);categories.append(b);catNodes.push({t,im,strong,small,target})}
const bottom=make('div','home-bottom'),today=make('h2'),all=make('button');all.onclick=()=>pickView('cards');bottom.append(today,all);dashboard.append(banner,sectionHead,categories,bottom);hero.prepend(dashboard);
const pageHead=make('section');pageHead.id='pageHead';const sectionTitle=make('h1','section-title'),sectionSub=make('p','section-subtitle');pageHead.append(sectionTitle,sectionSub);hero.before(pageHead);
const privacyLink=make('a');privacyLink.href='/privacy.html';privacyLink.style.marginLeft='8px';const originalFooter=$('footer');
function syncShell(){
 const l=x();for(const k of navKeys){tabs[k].innerHTML=icon(k)+'<span></span>';tabs[k].lastElementChild.textContent=l[k];tabs[k].setAttribute('aria-pressed',String(screen===k));tabs[k].onclick=()=>pickView(k)}fav.innerHTML=icon('favorites');fav.setAttribute('aria-label',l.favorites);fav.setAttribute('title',l.favorites);fav.setAttribute('aria-pressed',String(screen==='favorites'));fav.onclick=()=>pickView('favorites');
 dashboard.hidden=screen!=='home';$('intro').hidden=true;$('aiCompact').hidden=true;$('studioPanel').hidden=screen!=='studio';$('dailyPanel').hidden=screen!=='home';$('animationPanel').hidden=screen!=='gif';$('catalog').hidden=!['home','cards','favorites'].includes(screen);$('creativeMemePanel').hidden=screen!=='memes';$('memePanel').hidden=true;$('professionalPanel').hidden=screen!=='design';$('seoLinks').hidden=true;
 kicker.innerHTML=icon('studio')+'<span></span>';kicker.lastElementChild.textContent=l.kicker;headline.textContent=l.headline;sub.textContent=l.sub;cta.innerHTML='<span></span>'+icon('right');cta.firstElementChild.textContent=status.generation?l.cta:l.soon;choose.textContent=l.choose;chooseSub.textContent=l.chooseSub;today.textContent=l.today;all.innerHTML='<span></span>'+icon('right');all.firstElementChild.textContent=l.all;
 for(const [i,n] of catNodes.entries()){n.strong.textContent=l.category[i][0];n.small.textContent=l.category[i][1];if(n.t&&n.t.kind==='design'){const locale=lang;collectionThumb(n.t,locale).then(u=>{if(lang===locale)n.im.src=u}).catch(()=>{})}}
 const heads={cards:[l.cardTitle,l.cardSub],gif:[l.gifTitle,l.gifSub],memes:[l.memeTitle,l.memeSub],design:[l.designTitle,l.designSub],favorites:[l.favTitle,l.favSub]};pageHead.hidden=!heads[screen];if(heads[screen]){sectionTitle.textContent=heads[screen][0];sectionSub.textContent=heads[screen][1]}
 if(screen==='gif')$('animationHeading').hidden=true;else $('animationHeading').hidden=false;
 if(screen==='design')$('professionalHeading').hidden=true;else $('professionalHeading').hidden=false;
 hero.hidden=!['home','studio'].includes(screen);privacyLink.textContent=l.privacy;if(!originalFooter.contains(privacyLink))originalFooter.append(privacyLink);
}
const previous=pickView;pickView=function(next){screen=next==='catalog'?'cards':navKeys.includes(next)||next==='favorites'?next:'home';previous(screen==='home'||screen==='cards'?'catalog':screen);syncShell();window.scrollTo({top:0,behavior:'instant'})};
const daily=renderDaily;renderDaily=function(){daily();syncShell()};
const langStudio=studioLanguage;studioLanguage=function(){langStudio();syncShell()};
$('quickGIF').onclick=()=>pickView('gif');
/* Keep the actual canvas and original input elements; never duplicate editor state. */
const dlg=$('creativeDialog'),canvas=$('creativeCanvas'),close=$('creativeClose'),save=$('creativeSave'),share=$('creativeShare'),statusLine=$('creativeStatus');
const designTools=$('creativeFormat').closest('.tools');const exportNote=$('exportQuality').nextElementSibling;
const head=make('div','editor-head'),editorTitle=make('h2');head.append(editorTitle,close);
const preview=make('div','editor-preview'),canvasWrap=make('div','editor-canvas-wrap'),meta=make('span','editor-preview-meta');canvasWrap.append(canvas);preview.append(canvasWrap,meta);
const tabbar=make('div','editor-tabs');tabbar.setAttribute('role','tablist');const controls=make('div','editor-controls');controls.id='editorControls';const panels={},editorTabs={};
for(const key of ['text','style','export']){const b=make('button');b.type='button';b.id='editor-tab-'+key;b.setAttribute('role','tab');b.setAttribute('aria-controls','editor-panel-'+key);tabbar.append(b);editorTabs[key]=b;const p=make('section');p.id='editor-panel-'+key;p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',b.id);panels[key]=p;controls.append(p);b.onclick=()=>setTab(key)}
panels.text.append($('captionControls'),$('creativeTopLabel'),$('creativeTop'),$('creativeBottomLabel'),$('creativeBottom'),$('creativeDetailsWrap'));
panels.style.append(designTools,$('creativeReset'));
panels.export.append($('exportQualityLabel'),$('exportQuality'));if(exportNote&&exportNote.classList.contains('note'))panels.export.append(exportNote);
const gifEffect=$('creativeGifEffect'),gifButton=$('creativeGif');if(gifEffect&&gifButton){const label=make('label','editor-export-label');label.id='editorGifLabel';label.htmlFor=gifEffect.id;panels.export.append(label,gifEffect,gifButton)}
const foot=make('div','editor-footer'),hint=make('span');hint.id='editorExportHint';foot.append(statusLine,save,share,hint);
dlg.replaceChildren(head,preview,tabbar,controls,foot);dlg.setAttribute('aria-labelledby','editorTitle');editorTitle.id='editorTitle';
let active='text';function setTab(key){active=key;for(const k of Object.keys(panels)){panels[k].hidden=k!==key;editorTabs[k].setAttribute('aria-selected',String(k===key));editorTabs[k].tabIndex=k===key?0:-1}controls.scrollTop=0}
tabbar.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const ks=Object.keys(panels),i=ks.indexOf(active),next=e.key==='Home'?0:e.key==='End'?2:(i+(e.key==='ArrowRight'?1:2))%3;setTab(ks[next]);editorTabs[ks[next]].focus()};
function syncEditor(){const l=x();editorTitle.textContent=l.editor;close.innerHTML=icon('close');close.setAttribute('aria-label',l.close);save.textContent=l.save;share.textContent=l.share;for(const k of Object.keys(editorTabs)){editorTabs[k].innerHTML=icon(k)+'<span></span>';editorTabs[k].lastElementChild.textContent=l[k]}if($('editorGifLabel'))$('editorGifLabel').textContent=lang==='ru'?'Анимация GIF':'GIF animācija';updateMeta()}
function updateMeta(){const l=x();meta.textContent=l.preview+' · '+canvas.width+' × '+canvas.height+' px';hint.textContent=Number($('exportQuality').value)?$('exportQuality').value+' px · 300 DPI':'PNG'}
$('exportQuality').addEventListener('change',updateMeta);
new MutationObserver(updateMeta).observe(canvas,{attributes:true,attributeFilter:['width','height']});
function viewport(){if(!dlg.open)return;const vv=window.visualViewport;const h=vv?vv.height:window.innerHeight;dlg.style.setProperty('--od-editor-height',Math.round(h)+'px');dlg.style.setProperty('--od-editor-top',Math.round(vv?.offsetTop||0)+'px');document.documentElement.classList.toggle('od-keyboard',window.innerHeight-h>100||window.screen.height-h>300)}
const setOpen=()=>{if(dlg.open){document.documentElement.classList.add('od-editor-open');document.body.classList.add('od-editor-open');setTab('text');syncEditor();viewport()}else{document.documentElement.classList.remove('od-editor-open','od-keyboard');document.body.classList.remove('od-editor-open')}};
new MutationObserver(setOpen).observe(dlg,{attributes:true,attributeFilter:['open']});
dlg.addEventListener('close',setOpen);window.visualViewport?.addEventListener('resize',viewport);window.visualViewport?.addEventListener('scroll',viewport);window.addEventListener('resize',viewport);
controls.addEventListener('focusin',e=>{if(!['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return;setTimeout(()=>{if(!dlg.open||document.activeElement!==e.target)return;const a=e.target.getBoundingClientRect(),b=controls.getBoundingClientRect();if(a.bottom>b.bottom)controls.scrollTop+=a.bottom-b.bottom+12;else if(a.top<b.top)controls.scrollTop-=b.top-a.top+12},180)});
const postDaily=renderDaily;renderDaily=function(){postDaily();syncEditor()};setTab('text');syncEditor();
if(params.get('view')==='gif')pickView('gif');else if(initialView==='catalog'&&!params.has('category'))pickView('home');else{if(initialView==='catalog')screen='cards';syncShell()}
})();
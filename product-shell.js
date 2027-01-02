(()=>{
const icons={
account:'<circle cx="12" cy="8" r="3.3"/><path d="M5 20v-1a7 7 0 0 1 14 0v1"/>',
home:'<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2h-4v-7H9v7H5a2 2 0 0 1-2-2z"/>',
cards:'<rect x="3" y="5" width="18" height="15" rx="3"/><path d="m3 16 5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1"/>',
gif:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',
memes:'<circle cx="12" cy="12" r="9"/><path d="M8 14c2 4 6 4 8 0M8 9h.01M16 9h.01"/>',
design:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
studio:'<path d="m12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4L12 3zM20 3v4M18 5h4"/>',
favorites:'<path d="M20.8 8.6c0 4.1-8.8 10-8.8 10s-8.8-5.9-8.8-10a4.8 4.8 0 0 1 8.8-2.6 4.8 4.8 0 0 1 8.8 2.6z"/>',
search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
back:'<path d="m15 6-6 6 6 6"/>',
close:'<path d="m6 6 12 12M18 6 6 18"/>',
text:'<path d="M4 5h16M12 5v14M8 19h8"/>',
style:'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="white"/><circle cx="15" cy="17" r="2" fill="white"/>',
export:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>'
};
function icon(k){return '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>'}
const copy={
 ru:{
  account:'Мой кабинет',surprise:'Открытка-сюрприз',home:'Бесплатно',cards:'Открытки',gif:'GIF',memes:'Мемы',design:'Дизайн',studio:'AI-студия',favorites:'Избранное',
  headline:['Готовые','открытки'],sub:'Выбирайте готовые дизайны, GIF, мемы и приглашения бесплатно.',
  picks:['День рождения','Спасибо','Для улыбки'],pickGroup:'Открытки на разные случаи',editCard:'Открыть в редакторе',
  create:'Создать с AI',browse:'Выбрать открытку',choose:'Бесплатные шаблоны',today:'Сегодня',all:'Все открытки',
  category:[['Открытки','На любой повод'],['GIF','Живые поздравления'],['Мемы','Со своим текстом'],['Приглашения','Для важных событий']],
  cardTitle:'Открытки',cardSub:'Найдите поздравление по поводу, стилю или слову.',
  gifTitle:'GIF-открытки',gifSub:'Выберите анимацию и отправьте её близким.',
  memeTitle:'Мемы',memeSub:'Найдите готовый мем, измените шаблон или загрузите своё фото.',
  designTitle:'Приглашения',designSub:'Добавьте в шаблон имя, дату и место события.',
  favTitle:'Избранное',favSub:'Здесь собраны открытки и приглашения, которые вы сохранили.',
  result:'Ваша открытка',resultHint:'Здесь появятся варианты после генерации.',
  editor:'Редактор открытки',text:'Текст',style:'Оформление',export:'Экспорт',preview:'Предпросмотр',
  save:'Скачать PNG',share:'Отправить',close:'Закрыть редактор',privacy:'Конфиденциальность'
 },
 lv:{
  account:'Mans profils',surprise:'Pārsteiguma kartīte',home:'Bezmaksas',cards:'Kartītes',gif:'GIF',memes:'Mēmes',design:'Dizains',studio:'MI studija',favorites:'Izlase',
  headline:['Gatavās','kartītes'],sub:'Izvēlieties gatavus dizainus, GIF, mēmes un ielūgumus bez maksas.',
  picks:['Dzimšanas diena','Paldies','Lai pasmaidītu'],pickGroup:'Kartītes dažādiem notikumiem',editCard:'Atvērt redaktorā',
  create:'Izveidot ar MI',browse:'Izvēlēties kartīti',choose:'Bezmaksas veidnes',today:'Šodien',all:'Visas kartītes',
  category:[['Kartītes','Jebkuram notikumam'],['GIF','Animēti apsveikumi'],['Mēmes','Ar savu tekstu'],['Ielūgumi','Svarīgiem notikumiem']],
  cardTitle:'Kartītes',cardSub:'Atrodiet apsveikumu pēc notikuma, stila vai atslēgvārda.',
  gifTitle:'GIF kartītes',gifSub:'Izvēlieties animāciju un nosūtiet to tuvajiem.',
  memeTitle:'Mēmes',memeSub:'Atrodiet gatavu mēmi, rediģējiet veidni vai augšupielādējiet savu foto.',
  designTitle:'Ielūgumi',designSub:'Pievienojiet veidnei vārdu, datumu un pasākuma norises vietu.',
  favTitle:'Izlase',favSub:'Jūsu saglabātās kartītes un ielūgumi.',
  result:'Jūsu kartīte',resultHint:'Pēc ģenerēšanas šeit parādīsies varianti.',
  editor:'Kartītes redaktors',text:'Teksts',style:'Noformējums',export:'Eksports',preview:'Priekšskatījums',
  save:'Lejupielādēt PNG',share:'Nosūtīt',close:'Aizvērt redaktoru',privacy:'Privātums'
 }
};
const x=()=>copy[lang];const make=(tag,cls)=>{const a=el(tag);if(cls)a.className=cls;return a};const nav=document.querySelector('.main-tabs');const navKeys=['studio','home','cards','gif','memes','design'];const initialView=view;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const params=new URLSearchParams(location.search);let screen=initialView==='catalog'?(params.has('category')?'cards':'studio'):initialView;
const existing={cards:$('tab-catalog'),memes:$('tab-memes'),design:$('tab-design'),studio:$('tab-studio')};const oldFav=$('tab-favorites');
const tabs={home:make('button'),cards:existing.cards,gif:make('button'),memes:existing.memes,design:existing.design,studio:existing.studio};
tabs.home.id='tab-home';tabs.gif.id='tab-gif';nav.replaceChildren(...navKeys.map(k=>tabs[k]));
const header=document.querySelector('main>header'),languageButtons=header.querySelector('div');const headerTools=make('div','header-tools');const fav=oldFav;fav.className='header-favorite';const profile=make('button','header-favorite header-account');
profile.type='button';profile.id='tab-account';profile.innerHTML=icon('account');profile.onclick=()=>pickView('account');
headerTools.append(languageButtons,fav,profile);header.append(headerTools);header.insertBefore(nav,headerTools);
$('brand').onclick=()=>pickView('studio');
const hero=document.querySelector('.hero'),dashboard=make('section','home-dashboard');dashboard.id='homeDashboard';
const banner=make('div','home-banner'),bannerCopy=make('div','home-banner-copy');
const headline=make('h1'),headlineAccent=make('em'),headlineText=document.createTextNode('');
headline.append(headlineText," ",headlineAccent);
const sub=make('p'),heroActions=make('div','home-banner-actions');
const browseCards=make('button','home-browse'),cta=make('button','home-create');
browseCards.type=cta.type='button';
browseCards.onclick=()=>pickView('cards');
cta.onclick=()=>pickView('studio');
heroActions.append(browseCards,cta);
const art=make('div','home-hero-art');
const letter=make('button','featured-letter');
letter.type='button';
const photo=make('img');photo.src='/brand/letter.webp';photo.alt='';photo.fetchPriority='high';
const label=make('span','letter-link');label.innerHTML=icon('studio')+'<span></span>';
letter.append(photo,label);
const showcase=make('div','od-showcase'),track=make('div','od-showcase-track'),showcaseControls=make('div','od-showcase-controls'),dots=make('div','od-showcase-dots');
const showcaseSlides=[letter],showcaseLabels=[label.lastElementChild];
letter.classList.add('od-showcase-slide');
for(const [target,src] of [['cards','/templates/ai/bouquet-sunlit.webp'],['design','/templates/photos/2026-12-03/batch/wedding-rings.webp']]){
 const slide=make('button','od-showcase-slide'),image=make('img'),caption=make('span','letter-link');
 slide.type='button';image.src=src;image.alt='';image.loading='lazy';caption.innerHTML=icon(target)+'<span></span>';
 slide.append(image,caption);slide.onclick=()=>pickView(target);showcaseSlides.push(slide);showcaseLabels.push(caption.lastElementChild);
}
track.append(...showcaseSlides);showcase.append(track,showcaseControls);art.append(showcase);
const prevSlide=make('button'),nextSlide=make('button');
prevSlide.type=nextSlide.type='button';prevSlide.innerHTML=icon('back');nextSlide.innerHTML=icon('back');nextSlide.firstElementChild.style.transform='rotate(180deg)';
let selectedSlide=0,frame=0;
const dotButtons=showcaseSlides.map((_,i)=>{const b=make('button');b.type='button';b.onclick=()=>moveSlide(i);dots.append(b);return b});
showcaseControls.append(prevSlide,dots,nextSlide);
function setSlide(i){selectedSlide=i;dotButtons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));showcaseSlides.forEach((b,j)=>{b.tabIndex=i===j?0:-1});prevSlide.disabled=i===0;nextSlide.disabled=i===showcaseSlides.length-1}
function moveSlide(i){i=Math.max(0,Math.min(showcaseSlides.length-1,i));track.scrollTo({left:track.clientWidth*i,behavior:reducedMotion.matches?'instant':'smooth'});setSlide(i)}
prevSlide.onclick=()=>moveSlide(selectedSlide-1);nextSlide.onclick=()=>moveSlide(selectedSlide+1);
track.addEventListener('scroll',()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{if(track.clientWidth)setSlide(Math.max(0,Math.min(showcaseSlides.length-1,Math.round(track.scrollLeft/track.clientWidth))))})},{passive:true});
track.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();moveSlide(selectedSlide+(e.key==='ArrowRight'?1:-1));dotButtons[selectedSlide].focus()}});
new ResizeObserver(()=>{if(track.clientWidth)track.scrollTo({left:track.clientWidth*selectedSlide,behavior:'instant'})}).observe(track);
setSlide(0);
function syncShowcase(){
 const labels=[x().surprise,x().cards,x().design];const ru=lang==='ru';
 track.setAttribute('aria-label',ru?'Подборка открыток':'Kartīšu izlase');
 showcaseControls.setAttribute('aria-label',ru?'Управление подборкой':'Izlases vadība');
 prevSlide.setAttribute('aria-label',ru?'Предыдущая':'Iepriekšējā');nextSlide.setAttribute('aria-label',ru?'Следующая':'Nākamā');
 showcaseLabels.forEach((node,i)=>{node.textContent=labels[i];showcaseSlides[i].setAttribute('aria-label',labels[i]);dotButtons[i].setAttribute('aria-label',labels[i])});
}

function syncFeatured(){label.lastElementChild.textContent=x().surprise;letter.setAttribute('aria-label',x().surprise)}
const sectionHead=make('div','home-section-head'),choose=make('h2');sectionHead.append(choose);
const categories=make('div','home-categories');
const catDefs=[
 ['cards','/templates/ai/bouquet-sunlit.webp'],
 ['gif','/templates/photos/2026-12-03/batch/snow-cabin.webp'],
 ['memes','/templates/ai/cat-tie.webp'],
 ['design','/templates/photos/2026-12-03/batch/wedding-rings.webp']
];
const catNodes=[];
for(const [target,src] of catDefs){
 const b=make('button','home-category');b.type='button';b.dataset.target=target;
 const picture=make('span','home-category-art'),im=make('img');im.alt='';im.decoding='async';im.src=src;
 if(target==='gif'){
  const motion='/templates/photos/2026-12-03/ai-morning-heart.gif';
  const play=()=>{if(!reducedMotion.matches)im.src=motion};
  const stop=()=>{im.src=src};
  b.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')play()});
  b.addEventListener('pointerleave',stop);
  b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))play()});
  b.addEventListener('blur',stop);
  reducedMotion.addEventListener('change',event=>{if(event.matches)stop()});
 }
 picture.append(im);
 const mark=make('span','home-category-icon');mark.innerHTML=icon(target);
 const body=make('span','home-category-copy'),strong=make('strong'),small=make('small');body.append(strong,small);
 b.append(body,picture,mark);b.onclick=()=>pickView(target);categories.append(b);catNodes.push({strong,small});
}
const bottom=make('div','home-bottom'),today=make('h2'),all=make('button');all.onclick=()=>pickView('cards');const surprise=make('button','home-surprise');surprise.type='button';
surprise.innerHTML=icon('studio')+'<span></span>';
const surpriseCards=VISUALS.filter(card=>!card.religious&&card.section==='greeting'&&card.kind==='design');
let lastSurprise=null;
surprise.onclick=()=>{
 const choices=surpriseCards.filter(card=>card!==lastSurprise);
 if(!choices.length)return;
 lastSurprise=choices[Math.floor(Math.random()*choices.length)];
 window.openCardEditor(lastSurprise);
};
letter.onclick=surprise.onclick;
const topics=make('section','quick-topics');
const topicList=['birthday','morning','thanks','love','name-day','christmas','new-year','church'];
function drawTopics(){
 topics.setAttribute('aria-label',lang==='ru'?'Популярные поводы':'Populāri notikumi');
 topics.replaceChildren(...topicList.filter(id=>CATEGORY_LABELS[id]).map(id=>{
  const b=make('button');b.type='button';b.textContent=CATEGORY_LABELS[id][lang==='ru'?0:1];
  b.onclick=()=>{pickView('cards');category=id;filters();render()};
  return b;
 }));
}
let lastTopicLang;

bottom.append(today,all);
const homeSearch=make('form','od-home-search'),homeInput=make('input'),homeSubmit=make('button');
homeSearch.setAttribute('role','search');
homeInput.type='search';homeInput.id='homeSearch';homeInput.autocomplete='off';homeSubmit.type='submit';homeSubmit.innerHTML=icon('search')+'<span></span>';
homeSearch.append(homeInput,homeSubmit);
homeSearch.onsubmit=e=>{e.preventDefault();const query=homeInput.value.trim(),intent=ODSearch.analyze(query);if(/(?:^|\s)(?:gif|гиф|гифка|гифки)(?:\s|$)/i.test(query)){pickView('gif');$('gifSearch').value=query;$('gifOccasion').value='all';$('gifSearch').dispatchEvent(new Event('input'))}else if(/(?:^|\s)(мемы?|mēmes?|memes?|mīmi?|mimi?|mīmus?|mimus?)(?:\s|$)/i.test(query)){pickView('memes');const field=$('creativeMemePanel').querySelector('.tools input[type=search]')||$('archiveSearch');field.value=query.replace(/(?:^|\s)(мемы?|mēmes?|memes?|mīmi?|mimi?|mīmus?|mimus?)(?=\s|$)/ig,' ').trim();field.dispatchEvent(new Event('input'));field.focus()}else if(intent.intents.includes('invitation')){pickView('design');$('invitationSearch').value=query;$('invitationOccasion').value='all';$('invitationSearch').dispatchEvent(new Event('input'))}else{pickView('cards');category='all';$('style').value='all';$('search').value=query;filters();render();$('search').focus()}};
bannerCopy.append(headline,sub,heroActions,homeSearch);banner.append(bannerCopy,art);
dashboard.append(banner,topics,sectionHead,categories,bottom);hero.prepend(dashboard);

const pageHead=make('section');pageHead.id='pageHead';
const pageMark=make('span','section-mark'),sectionTitle=make('h1','section-title'),sectionSub=make('p','section-subtitle');
pageHead.append(pageMark,sectionTitle,sectionSub);hero.before(pageHead);

const studio=$('studioPanel'),studioHeading=make('div','studio-heading'),studioMark=make('span','section-mark');
studioMark.innerHTML=icon('studio');studioHeading.append(studioMark,$('studioTitle'),$('studioText'));
const studioForm=make('div','studio-form'),prompt=make('div','studio-prompt');
prompt.append($('brief'),studio.querySelector('.od-voice'),$('voiceNote'));
const settings=make('div','studio-settings'),genCount=make('div','studio-count');
genCount.append($('genCountLabel'),$('genCount'),$('genPriceNote'));
settings.append(studio.querySelector('.od-assist'),studio.querySelector('.studio-examples'),studio.querySelector('.tools'),genCount);
const photoSettings=make('div','studio-photo');
const refNote=$('refNote'),referencePrivacy=studio.querySelector('a[href^="/privacy.html"]');
photoSettings.append($('photoLabel'),$('photo'),refNote,referencePrivacy,$('clearAIPhoto'));
const pilot=$('pilot');pilot.remove();
const accountControls=Array.from(studio.children).filter(node=>!['aiWaiting','result'].includes(node.id));
const promptLabel=make('label','ai-prompt-label');promptLabel.htmlFor='brief';
const ideas=make('div','ai-ideas'),ideaLabels=[
 ['Маме на день рождения','Mammai dzimšanas dienā','Тёплая открытка маме на день рождения, нежные пионы, светлые тона, текст «Мамочка, с днём рождения!»','Sirsnīga dzimšanas dienas kartīte mammai, maigas peonijas, gaiši toņi, teksts «Mammu, daudz laimes!»'],
 ['Признание в любви','Mīlestības apliecinājums','Романтическая открытка с вечерним светом, минимализм, текст «Я тебя люблю»','Romantiska kartīte vakara gaismā, minimālisms, teksts «Es tevi mīlu»'],
 ['Приглашение','Ielūgums','Элегантное свадебное приглашение, акварельные цветы, место для имён и даты','Elegants kāzu ielūgums, akvareļa ziedi, vieta vārdiem un datumam']
];
const ideaButtons=ideaLabels.map(v=>{const b=make('button');b.type='button';b.onclick=()=>{$('brief').value=v[lang==='ru'?2:3];$('brief').dispatchEvent(new Event('input',{bubbles:true}));$('brief').focus()};ideas.append(b);return b});
const optionsPanel=make('details','ai-options'),optionsLabel=make('summary');optionsPanel.append(optionsLabel,settings,photoSettings);
const freeLink=make('button','ai-free-link');freeLink.type='button';freeLink.onclick=()=>pickView('home');
studioForm.append(promptLabel,prompt,ideas,optionsPanel,pilot,...accountControls,freeLink);

const studioOutput=make('div','studio-output'),resultTitle=make('h2'),resultHint=make('p');
const resultPlaceholder=make('div','studio-output-empty');
const resultArt=make('div','studio-output-art'),resultImage=make('img');
resultImage.alt='';resultImage.loading='lazy';resultImage.src='/templates/photos/2026-12-03/batch/spring-tulips.webp';
resultArt.append(resultImage);
resultPlaceholder.append(resultArt,resultTitle,resultHint);
studioOutput.append(resultPlaceholder,$('aiWaiting'),$('result'));
studio.append(studioHeading,studioForm,studioOutput);
$('pilotCode').after($('checkAccess'));
const account=window.createAccountView({icon,make,go:target=>pickView(target),reducedMotion});
hero.after(account.pane);
document.addEventListener('od:archive-result',()=>{
 if(screen==='account')pickView('studio');
});
document.addEventListener('od:template-opened',event=>account.record(event.detail));
document.addEventListener('od:favorites-changed',()=>account.sync(screen==='account'));

const privacyLink=make('a');privacyLink.href='/privacy.html';privacyLink.style.marginLeft='8px';const originalFooter=$('footer');
function syncShell(){
 const l=x();
 profile.setAttribute('aria-label',l.account);profile.title=l.account;
 profile.setAttribute('aria-pressed',String(screen==='account'));
 surprise.lastElementChild.textContent=l.surprise;
 account.sync(screen==='account');
 nav.setAttribute('aria-label',lang==='ru'?'Разделы приложения':'Lietotnes sadaļas');homeInput.placeholder=lang==='ru'?'Например, с добрым утром':'Piemēram, labrīt';homeInput.setAttribute('aria-label',homeInput.placeholder);homeSubmit.lastElementChild.textContent=lang==='ru'?'Найти':'Meklēt';for(const k of navKeys){tabs[k].innerHTML=icon(k)+'<span></span>';tabs[k].lastElementChild.textContent=l[k];tabs[k].setAttribute('aria-pressed',String(screen===k));tabs[k].onclick=()=>pickView(k)}fav.innerHTML=icon('favorites');fav.setAttribute('aria-label',l.favorites);fav.setAttribute('title',l.favorites);fav.setAttribute('aria-pressed',String(screen==='favorites'));fav.onclick=()=>pickView('favorites');
 dashboard.hidden=screen!=='home';$('intro').hidden=true;$('aiCompact').hidden=true;$('studioPanel').hidden=screen!=='studio';$('dailyPanel').hidden=screen!=='home';$('animationPanel').hidden=screen!=='gif';$('catalog').hidden=!['home','cards','favorites'].includes(screen);$('creativeMemePanel').hidden=screen!=='memes';$('memePanel').hidden=true;$('professionalPanel').hidden=screen!=='design';$('seoLinks').hidden=true;
 document.body.dataset.screen=screen;
 nav.dataset.hasActive=String(navKeys.includes(screen));
 nav.style.setProperty('--tab-index',Math.max(0,navKeys.indexOf(screen)));
 syncFeatured();syncShowcase();if(lastTopicLang!==lang){drawTopics();lastTopicLang=lang}
 $('ru').setAttribute('aria-pressed',String(lang==='ru'));$('lv').setAttribute('aria-pressed',String(lang==='lv'));
 headlineText.data=l.headline[0];headlineAccent.textContent=l.headline[1];sub.textContent=l.sub;
 browseCards.textContent=l.browse;
 cta.innerHTML=icon('studio')+'<span></span>';cta.lastElementChild.textContent=l.create;
 choose.textContent=l.choose;today.textContent=l.today;all.textContent=l.all;
 for(const [i,n] of catNodes.entries()){n.strong.textContent=l.category[i][0];n.small.textContent=l.category[i][1]}
 const ru=lang==='ru';
 $('studioTitle').textContent=ru?'Открытка, которую создаёте вы':'Kartīte, ko radāt jūs';
 $('studioText').textContent=ru?'Опишите идею. AI создаст персональный дизайн и поздравление — с нуля.':'Aprakstiet ideju. MI radīs personalizētu dizainu un apsveikumu no jauna.';
 promptLabel.textContent=ru?'Какую открытку создадим?':'Kādu kartīti izveidosim?';
 optionsLabel.textContent=ru?'Стиль, формат, фото и варианты':'Stils, formāts, foto un varianti';
 freeLink.textContent=ru?'Перейти к бесплатным шаблонам →':'Pāriet uz bezmaksas veidnēm →';
 ideaButtons.forEach((b,i)=>b.textContent=ideaLabels[i][ru?0:1]);
 resultTitle.textContent=ru?'Ваша идея — ваш дизайн':'Jūsu ideja — jūsu dizains';
 resultHint.textContent=ru?'Пример оформления. Здесь появится ваш результат.':'Noformējuma piemērs. Šeit būs jūsu rezultāts.';
 const heads={cards:[l.cardTitle,l.cardSub],gif:[l.gifTitle,l.gifSub],memes:[l.memeTitle,l.memeSub],design:[l.designTitle,l.designSub],favorites:[l.favTitle,l.favSub]};pageHead.hidden=!heads[screen];if(heads[screen]){pageMark.innerHTML=icon(screen);sectionTitle.textContent=heads[screen][0];sectionSub.textContent=heads[screen][1]}
 if(screen==='gif')$('animationHeading').hidden=true;else $('animationHeading').hidden=false;
 if(screen==='design')$('professionalHeading').hidden=true;else $('professionalHeading').hidden=false;
 hero.hidden=!['home','studio'].includes(screen);privacyLink.textContent=l.privacy;privacyLink.href='/privacy.html?lang='+lang;if(!originalFooter.contains(privacyLink))originalFooter.append(privacyLink);
}
const previous=pickView;let restoring=false,sequence=0,editorTracked=false,booting=true;const back=make('button','header-favorite od-back');back.innerHTML=icon('back');header.prepend(back);
const routeState=()=>({od:true,screen,seq:sequence,editor:false,category:category,style:$('style').value,query:$('search').value,scroll:window.scrollY});
function routeURL(target){const u=new URL(location.href);u.searchParams.set('lang',lang);u.searchParams.delete('category');u.searchParams.delete('style');u.searchParams.set('view',target);return u.pathname+u.search}
function refreshBack(){back.hidden=screen==='studio'&&!history.state?.editor;back.setAttribute('aria-label',lang==='ru'?'Назад':'Atpakaļ');back.title=back.getAttribute('aria-label')}
function animateRoute(reverse){
 if(reducedMotion.matches)return;
 const entrance=screen==='home'?banner:screen==='studio'?studioHeading:screen==='account'?account.pane.querySelector('.account-hero'):pageHead;
 entrance.getAnimations().forEach(animation=>animation.cancel());
 entrance.animate(
  [{opacity:.75,transform:'translateY('+(reverse?-8:12)+'px)'},{opacity:1,transform:'translateY(0)'}],
  {duration:300,easing:'cubic-bezier(.2,.8,.2,1)'}
 );
}
function go(next,fromPop=false,state=null){const target=next==='catalog'?'cards':navKeys.includes(next)||['favorites','account'].includes(next)?next:'studio';if(!fromPop&&target===screen&&!booting)return;if(!fromPop&&!booting){history.replaceState(routeState(),'');sequence++;history.pushState({od:true,screen:target,seq:sequence,editor:false},'',routeURL(target))}
screen=target;previous(screen==='home'||screen==='cards'?'catalog':screen);if(state&&['cards','home','favorites'].includes(screen)){category=state.category||'all';$('style').value=state.style||'all';$('search').value=state.query||'';filters();render()}syncShell();refreshBack();window.scrollTo({top:state?.scroll||0,behavior:'instant'});if(!booting)animateRoute(fromPop)}
pickView=function(next){go(next)};
function goBack(){if($('creativeDialog').open){$('creativeDialog').close();return}if($('preview').open){$('preview').close();return}if(history.state?.od&&history.state.seq>0)history.back();else if(screen!=='studio')go('studio')}
back.onclick=goBack;
window.addEventListener('popstate',e=>{const state=e.state;if(!state?.od)return;restoring=true;sequence=state.seq||0;if($('creativeDialog').open&&!state.editor){$('creativeDialog').close();editorTracked=false}if(state.screen!==screen)go(state.screen,true,state);else if(!state.editor){window.scrollTo({top:state.scroll||0,behavior:'instant'});refreshBack()}if(state.editor&&!$('creativeDialog').open){const card=VISUALS.find(v=>v.id===state.templateId);if(card){window.openCardEditor(card);editorTracked=true}else history.replaceState(routeState(),'')}queueMicrotask(()=>{restoring=false})});
let gesture=null;document.addEventListener('touchstart',e=>{gesture=null;if(e.touches.length!==1||e.target.closest('.od-showcase-track,#creativeDialog'))return;const t=e.touches[0];if(t.clientX>30||(t.clientX>14&&e.target.closest('input,textarea,select,[contenteditable],.filters')))return;gesture={x:t.clientX,y:t.clientY,claimed:false,seq:history.state?.seq,editor:!!history.state?.editor}}, {passive:true});document.addEventListener('touchmove',e=>{if(!gesture||e.touches.length!==1)return;const t=e.touches[0],dx=t.clientX-gesture.x,dy=t.clientY-gesture.y;if(!gesture.claimed&&Math.abs(dy)>18&&Math.abs(dy)>Math.abs(dx)){gesture=null;return}if(dx>8&&dx>Math.abs(dy)*1.4){gesture.claimed=true;if(e.cancelable)e.preventDefault()}},{passive:false});document.addEventListener('touchend',e=>{if(!gesture)return;const g=gesture;gesture=null;const t=e.changedTouches[0];if(g.claimed&&t&&t.clientX-g.x>70&&Math.abs(t.clientY-g.y)<(t.clientX-g.x)*.65&&history.state?.seq===g.seq&&!!history.state?.editor===g.editor)goBack()},{passive:true});document.addEventListener('touchcancel',()=>{gesture=null},{passive:true});
const daily=renderDaily;renderDaily=function(){daily();syncShell();refreshBack()};
const langStudio=studioLanguage;studioLanguage=function(){langStudio();syncShell()};
$('quickGIF').onclick=()=>pickView('gif');
/* Keep the actual canvas and original input elements; never duplicate editor state. */
const dlg=$('creativeDialog'),canvas=$('creativeCanvas'),close=$('creativeClose'),save=$('creativeSave'),share=$('creativeShare'),statusLine=$('creativeStatus');
document.addEventListener('od:card-exported',()=>{
 if(reducedMotion.matches)return;
 statusLine.getAnimations().forEach(animation=>animation.cancel());
 statusLine.animate(
  [{opacity:0,translate:'0 5px'},{opacity:1,translate:'0 -1px',offset:.72},{opacity:1,translate:'0 0'}],
  {duration:280,easing:'cubic-bezier(.2,.8,.2,1)'}
 );
});
let editorOrigin=null;
document.addEventListener('click',event=>{
 editorOrigin=null;
 const source=event.target.closest('.featured-letter,#grid .card,#professionalGrid .template-tile,#dailyImage');
 if(!source||event.target.closest('a,button[aria-pressed],.ready-actions .primary,.ready-actions button:nth-child(2)'))return;
 const image=source.matches('img')?source:source.querySelector('img');
 if(image?.naturalWidth)editorOrigin={src:image.currentSrc,rect:image.getBoundingClientRect(),at:performance.now()};
},true);
function animateEditorArtwork(){
 const origin=editorOrigin;
 editorOrigin=null;
 if(!origin||reducedMotion.matches||!dlg.open||performance.now()-origin.at>850)return;
 const target=canvas.getBoundingClientRect();
 const from=origin.rect;
 if(!from.width||!from.height||!target.width||!target.height)return;
 const layer=make('img','editor-letter-transition');
 layer.alt='';layer.setAttribute('aria-hidden','true');layer.src=origin.src;
 Object.assign(layer.style,{left:target.left+'px',top:target.top+'px',width:target.width+'px',height:target.height+'px'});
 dlg.append(layer);
 const transform='translate('+(from.left-target.left)+'px,'+(from.top-target.top)+'px) scale('+from.width/target.width+','+from.height/target.height+')';
 const transition=layer.animate(
  [{transform,opacity:1},{transform:'none',opacity:1,offset:.77},{transform:'none',opacity:0}],
  {duration:310,easing:'cubic-bezier(.15,.83,.3,1)'}
 );
 transition.finished.then(()=>layer.remove(),()=>layer.remove());
}
const designTools=$('creativeFormat').closest('.tools');const exportNote=$('exportQuality').nextElementSibling;
const head=make('div','editor-head'),editorTitle=make('h2');head.append(editorTitle,close);
const preview=make('div','editor-preview'),canvasWrap=make('div','editor-canvas-wrap'),meta=make('span','editor-preview-meta');
const editorLoading=make('p','editor-loading');editorLoading.setAttribute('role','status');
canvasWrap.append(canvas);preview.append(canvasWrap,meta,editorLoading);
const tabbar=make('div','editor-tabs');tabbar.setAttribute('role','tablist');const controls=make('div','editor-controls');controls.id='editorControls';const panels={},editorTabs={};
for(const key of ['text','style','export']){const b=make('button');b.type='button';b.id='editor-tab-'+key;b.setAttribute('role','tab');b.setAttribute('aria-controls','editor-panel-'+key);tabbar.append(b);editorTabs[key]=b;const p=make('section');p.id='editor-panel-'+key;p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',b.id);panels[key]=p;controls.append(p);b.onclick=()=>setTab(key)}
panels.text.append($('captionControls'),$('creativeTopLabel'),$('creativeTop'),$('creativeBottomLabel'),$('creativeBottom'),$('creativeDetailsWrap'));
panels.style.append(designTools,$('creativeFontControls'),$('creativePositionControls'),$('creativeReset'));
panels.export.append($('exportQualityLabel'),$('exportQuality'));if(exportNote&&exportNote.classList.contains('note'))panels.export.append(exportNote);
const gifEffect=$('creativeGifEffect'),gifButton=$('creativeGif');if(gifEffect&&gifButton){const label=make('label','editor-export-label');label.id='editorGifLabel';label.htmlFor=gifEffect.id;panels.export.append(label,gifEffect,gifButton)}
const foot=make('div','editor-footer'),hint=make('span');hint.id='editorExportHint';foot.append(statusLine,save,share,hint);
dlg.replaceChildren(head,preview,tabbar,controls,foot);dlg.setAttribute('aria-labelledby','editorTitle');editorTitle.id='editorTitle';
let active='text';function setTab(key){const changed=active!==key;active=key;tabbar.style.setProperty('--editor-tab',Object.keys(panels).indexOf(key));for(const k of Object.keys(panels)){panels[k].hidden=k!==key;editorTabs[k].setAttribute('aria-selected',String(k===key));editorTabs[k].tabIndex=k===key?0:-1}controls.scrollTop=0;if(changed&&!reducedMotion.matches)panels[key].animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:160,easing:'ease-out'})}
tabbar.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const ks=Object.keys(panels),i=ks.indexOf(active),next=e.key==='Home'?0:e.key==='End'?2:(i+(e.key==='ArrowRight'?1:2))%3;setTab(ks[next]);editorTabs[ks[next]].focus()};
function syncEditor(){const l=x();editorTitle.textContent=l.editor;close.innerHTML=icon('close');close.setAttribute('aria-label',l.close);save.textContent=l.save;share.textContent=l.share;for(const k of Object.keys(editorTabs)){editorTabs[k].innerHTML=icon(k)+'<span></span>';editorTabs[k].lastElementChild.textContent=l[k]}if($('editorGifLabel'))$('editorGifLabel').textContent=lang==='ru'?'Анимация GIF':'GIF animācija';updateMeta()}
function updateMeta(){
 const l=x();meta.textContent=l.preview;hint.textContent='';
 editorLoading.textContent=lang==='ru'?'Загружаем открытку…':'Ielādējam kartīti…';
}
$('exportQuality').addEventListener('change',updateMeta);
new MutationObserver(updateMeta).observe(canvas,{attributes:true,attributeFilter:['width','height']});
function viewport(){if(!dlg.open)return;const vv=window.visualViewport;const h=vv?vv.height:window.innerHeight;dlg.style.setProperty('--od-editor-height',Math.round(h)+'px');dlg.style.setProperty('--od-editor-top',Math.round(vv?.offsetTop||0)+'px');document.documentElement.classList.toggle('od-keyboard',window.innerHeight-h>100||window.screen.height-h>300)}
const setOpen=()=>{if(dlg.open){if(editorOrigin&&!reducedMotion.matches)dlg.dataset.motion='shared';if(!editorTracked&&!restoring){history.replaceState(routeState(),'');sequence++;history.pushState({od:true,screen,seq:sequence,editor:true,templateId:window.ODCurrentTemplate||null},'',location.href);editorTracked=true}document.documentElement.classList.add('od-editor-open');document.body.classList.add('od-editor-open');setTab('text');syncEditor();viewport()}else{if(editorTracked){editorTracked=false;if(!restoring&&history.state?.editor)history.back()}delete dlg.dataset.motion;editorOrigin=null;dlg.querySelector('.editor-letter-transition')?.remove();document.documentElement.classList.remove('od-editor-open','od-keyboard');document.body.classList.remove('od-editor-open')}};
new MutationObserver(setOpen).observe(dlg,{attributes:true,attributeFilter:['open']});
new MutationObserver(()=>{
 if(!dlg.hasAttribute('aria-busy'))requestAnimationFrame(animateEditorArtwork);
}).observe(dlg,{attributes:true,attributeFilter:['aria-busy']});
dlg.addEventListener('close',()=>{setOpen();account.sync(screen==='account')});window.visualViewport?.addEventListener('resize',viewport);window.visualViewport?.addEventListener('scroll',viewport);window.addEventListener('resize',viewport);
controls.addEventListener('focusin',e=>{if(!['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return;setTimeout(()=>{if(!dlg.open||document.activeElement!==e.target)return;const a=e.target.getBoundingClientRect(),b=controls.getBoundingClientRect();if(a.bottom>b.bottom)controls.scrollTop+=a.bottom-b.bottom+12;else if(a.top<b.top)controls.scrollTop-=b.top-a.top+12},180)});
const postDaily=renderDaily;renderDaily=function(){postDaily();syncEditor()};setTab('text');syncEditor();
if(navKeys.includes(params.get('view'))||['favorites','account'].includes(params.get('view')))go(params.get('view'),true);else if(initialView==='catalog'&&!params.has('category'))go('studio',true);else{if(initialView==='catalog')screen='cards';syncShell()}if(screen==='cards'){const cat=params.get('category'),sty=params.get('style');if(CATEGORY_LABELS[cat]&&Object.hasOwn(CATEGORY_LABELS,cat))category=cat;if([...$('style').options].some(o=>o.value===sty))$('style').value=sty;filters();render()}history.replaceState(routeState(),'');booting=false;refreshBack();
})();


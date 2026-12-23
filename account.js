window.createAccountView = function ({ icon, make, go, reducedMotion }) {
 const copy = {
  ru: {
   title:'Мой кабинет',library:'Мои открытки',device:'Ваши открытки, важные даты и доступ к AI-студии.',
   saved:'Избранное',recent:'Недавно открывали',empty:'Здесь появятся открытки, которые вы открывали в редакторе.',
   clear:'Очистить список',cleared:'Список очищен',browse:'Выбрать открытку',access:'Доступ к AI',
   checking:'Проверяем доступ…',offline:'Сервис доступа сейчас недоступен.',preview:'В этой сборке доступен редактор готовых открыток. AI отключён.',
   enter:'Войдите по персональному коду, чтобы увидеть баланс, архив и историю операций.',
   connected:'Код подтверждён в этой вкладке.',leave:'Выйти из доступа AI',left:'Доступ в этой вкладке закрыт.',
   create:'Открыть AI-студию',unavailable:'Создание открыток с AI временно недоступно. Архив и баланс доступны по коду.'
  },
  lv: {
   title:'Mans profils',library:'Manas kartītes',device:'Jūsu kartītes, svarīgie datumi un piekļuve MI studijai.',
   saved:'Izlase',recent:'Nesen atvērtās',empty:'Šeit būs kartītes, ko atvērāt redaktorā.',
   clear:'Notīrīt sarakstu',cleared:'Saraksts notīrīts',browse:'Izvēlēties kartīti',access:'MI piekļuve',
   checking:'Pārbaudām piekļuvi…',offline:'Piekļuves pakalpojums šobrīd nav pieejams.',preview:'Šajā versijā var izmantot gatavo kartīšu redaktoru. MI nav ieslēgts.',
   enter:'Ievadiet personīgo kodu, lai redzētu atlikumu, arhīvu un darījumu vēsturi.',
   connected:'Kods apstiprināts šajā cilnē.',leave:'Iziet no MI piekļuves',left:'MI piekļuve šajā cilnē slēgta.',
   create:'Atvērt MI studiju',unavailable:'MI izveide īslaicīgi nav pieejama. Ar kodu var atvērt arhīvu un apskatīt atlikumu.'
  }
 };
 const t = () => copy[lang];
 let key = 'od-recent-templates-v1';
 document.addEventListener('od:identity',e=>{
  key='od-recent-templates-v1'+(e.detail?':'+e.detail:'');
  recent=readRecent();shown='';message.textContent='';
 });
 const known = new Map(VISUALS.map(card => [card.id,card]));
 const limit = 6;
 function readRecent() {
  try {
   const ids = JSON.parse(localStorage.getItem(key) || '[]');
   if (Array.isArray(ids)) return [...new Set(ids.filter(id => known.has(id)))].slice(0,limit);
  } catch {}
  return [];
 }
 let recent = readRecent();
 let shown = '';
 const pane = make('section','account-view');
 pane.id = 'accountPanel';
 pane.hidden = true;
 pane.setAttribute('aria-labelledby','accountTitle');
 const hero = make('div','account-hero');
 const mark = make('span','account-mark');
 mark.innerHTML = icon('account');
 const title = make('h1');
 title.id = 'accountTitle';
 const subtitle = make('p');
 hero.append(mark,title,subtitle);
 const layout = make('div','account-layout');
 const library = make('section','account-card'), right = make('section','account-card account-access');
 const libraryTitle = make('h2'), accessTitle = make('h2'), accessNote = make('p','account-note');
 const button = (action, className) => {
  const b = make('button',className);
  b.type = 'button';
  b.onclick = action;
  return b;
 };
 const saved = button(() => go('favorites'),'account-saved');
 saved.innerHTML = icon('favorites');
 const savedLabel = make('span'), savedCount = make('strong');
 saved.append(savedLabel,savedCount);
 const recentHead = make('div','account-recent-head'), recentTitle = make('h3');
 const message = make('p','account-live');
 message.setAttribute('role','status');
 const list = make('div','account-recent');
 const empty = make('p','account-note');
 const browse = button(() => go('cards'),'account-browse');
 const clear = button(() => {
  recent = [];
  saveRecent();
  sync(true);
  browse.focus();
  message.textContent = t().cleared;
 },'account-clear');
 recentHead.append(recentTitle,clear);
 library.append(libraryTitle,saved,recentHead,list,empty,browse,message);
 const accessBody = make('div','account-access-controls');
 const mode = button(()=>{
  if(busy||!window.ODProfile?.id)return;
  const input=$('pilotCode'),useProfile=!input.value.startsWith('profile:');
  input.value=useProfile?'profile:'+window.ODProfile.id:'';
  input.dispatchEvent(new Event('input'));
  if(useProfile)$('checkAccess').click();else input.focus();
  sync(true);
 },'account-leave');
 const studioLink = button(() => go('studio'),'account-to-studio');
 const leave = button(() => {
  if (busy) return;
  $('pilotCode').value = '';
  $('pilotCode').dispatchEvent(new Event('input'));
  setGenerationStatus(()=>t().left);
  $('pilotCode').focus();
 },'account-leave');
 right.append(accessTitle,accessNote,accessBody,studioLink,mode,leave);
 layout.append(library,right);
 pane.append(hero,layout);
 const auth = ['pilotCodeLabel','pilotCode','checkAccess','wallet','restoreAIResult','archiveOpen',
  'archivePanel','paymentHistory','paymentHistoryList','paymentPlans','genStatus'];
 const anchors = auth.map(id => {
  const node = $(id);
  const marker = document.createComment(id);
  node.before(marker);
  return {node,marker};
 });
 function saveRecent() {
  try {
   if (recent.length) localStorage.setItem(key,JSON.stringify(recent));
   else localStorage.removeItem(key);
  } catch {}
 }
 function record(id) {
  if (!known.has(id) || recent[0] === id) return;
  recent = [id,...recent.filter(item => item !== id)].slice(0,limit);
  saveRecent();
  if (!pane.hidden && !$('creativeDialog').open) sync(true);
 }
 function sync(active) {
  if (pane.hidden === active) {
   pane.hidden = !active;
   for (const {node,marker} of anchors) {
    if (active) accessBody.append(node);
    else marker.after(node);
   }
   if (active) message.textContent = '';
  }
  $('wallet').classList.toggle('account-wallet',active);
  if (!active) return;
  const labels = t();
  title.textContent = labels.title;
  subtitle.textContent = labels.device;
  libraryTitle.textContent = labels.library;
  savedLabel.textContent = labels.saved;
  savedCount.textContent = favorites.size;
  recentTitle.textContent = labels.recent;
  clear.textContent = labels.clear;
  clear.hidden = !recent.length;
  browse.textContent = labels.browse;
  browse.hidden = !!recent.length;
  empty.hidden = !!recent.length;
  empty.textContent = labels.empty;
  const renderKey = lang + ':' + recent.join('|');
  if (shown !== renderKey) {
   shown = renderKey;
   list.replaceChildren(...recent.map(id => {
    const card = known.get(id);
    const control = button(() => window.openCardEditor(card),'account-recent-item');
    const image = make('img');
    image.src = card.thumb;
    image.alt = '';
    image.decoding = 'async';
    const name = make('span');
    name.textContent = card[lang];
    control.append(image,name);
    return control;
   }));
   if (!reducedMotion.matches) list.animate([{opacity:.55},{opacity:1}],{duration:200});
  }
  accessTitle.textContent = labels.access;
  accessNote.textContent = status.loadError ? labels.offline : !status.loaded ? labels.checking :
   verifiedCode ? (status.generation ? labels.connected : labels.unavailable) :
   status.access ? labels.enter : labels.preview;
  studioLink.textContent = labels.create;
  studioLink.hidden = !status.generation;
  leave.textContent = labels.leave;
  const linked=$('pilotCode').value.startsWith('profile:');
  mode.hidden=!window.ODProfile?.id;mode.disabled=busy;
  mode.textContent=lang==='ru'?(linked?'Использовать отдельный код':'Вернуться к балансу профиля'):(linked?'Izmantot atsevišķu kodu':'Atgriezties pie profila atlikuma');
  if(linked)accessNote.textContent=lang==='ru'?'Баланс, покупки и архив привязаны к вашему профилю.':'Atlikums, pirkumi un arhīvs ir saistīti ar jūsu profilu.';
  leave.hidden = !verifiedCode||linked;
  leave.disabled = busy || $('checkAccess').disabled;
 }
 window.addEventListener('storage',event => {
  if (event.key === key || event.key === null) {
   recent = readRecent();
   if (!pane.hidden) sync(true);
  }
 });
 $('pilotCode').addEventListener('keydown',event => {
  if (event.key === 'Enter' && !event.isComposing && !$('checkAccess').disabled) {
   event.preventDefault();
   $('checkAccess').click();
  }
 });
 return {pane,sync,record};
};

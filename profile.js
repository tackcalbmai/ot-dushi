(()=>{
 'use strict';
 const tr=(ru,lv)=>lang==='ru'?ru:lv;
 const pane=$('accountPanel');
 const card=document.createElement('section');
 card.className='account-card identity';
 card.setAttribute('aria-labelledby','identityTitle');
 card.innerHTML='<div class="identity-intro"><h2 id="identityTitle"></h2><p id="identityNote"></p></div>'+
  '<form id="identityForm" method="post"><div class="identity-fields">'+
  '<div><label id="identityLabel" for="identityEmail"></label>'+
  '<input id="identityEmail" type="email" placeholder="name@example.com" autocomplete="email" autocapitalize="none" inputmode="email" maxlength="254" required>'+
  '<input id="identityCode" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" placeholder="000000" required disabled hidden></div>'+
  '<button class="primary" id="identitySubmit" type="submit"></button></div>'+
  '<div class="identity-links"><button type="button" id="identityChange"></button><button type="button" id="identityResend"></button><a id="identityPrivacy" href="/privacy.html" target="_blank" rel="noopener"></a></div></form>'+
  '<div class="identity-actions" hidden><button id="identityImport" type="button"></button><button id="identityLeave" type="button"></button></div>'+
  '<p id="identityStatus" role="status" aria-live="polite"></p>';
 pane.querySelector('.account-hero').after(card);
 const form=$('identityForm'),email=$('identityEmail'),code=$('identityCode'),submit=$('identitySubmit'),
  label=$('identityLabel'),change=$('identityChange'),resend=$('identityResend'),leave=$('identityLeave'),add=$('identityImport');
 const known=new Set(VISUALS.map(e=>e.id));
 const channel=typeof BroadcastChannel==='function'?new BroadcastChannel('ns-profile-v1'):null;
 let user=null,step='email',sending=false,checking=false,saving=false,notice='',timer,until=0,pendingRefresh=false;
 const guest=()=>{
  try{return new Set(JSON.parse(localStorage.getItem(favKey)||'[]').map(id=>LEGACY_IDS[id]||id).filter(id=>known.has(id)))}catch{return new Set()}
 };
 const missing=()=>[...guest()].filter(id=>!favorites.has(id));
 const messages=()=>({
  offline:tr('Не удалось связаться с сервисом. Попробуйте ещё раз.','Neizdevās sazināties ar serveri. Mēģiniet vēlreiz.'),
  limit:tr('Слишком много попыток. Подождите несколько минут.','Pārāk daudz mēģinājumu. Pagaidiet dažas minūtes.'),
  email:tr('Проверьте адрес почты.','Pārbaudiet e-pasta adresi.'),
  code:tr('Неверный или просроченный код. Проверьте последнее письмо.','Kods nav pareizs vai ir beidzies tā derīguma termiņš. Pārbaudiet jaunāko vēstuli.'),
  expired:tr('Сеанс изменился. Проверьте, в какой профиль вы вошли.','Sesija ir mainījusies. Pārbaudiet, kurā profilā esat pierakstījies.'),
  imported:tr('Избранное скопировано в профиль.','Izlase nokopēta profilā.'),
  signed:tr('Вход выполнен.','Esat pierakstījies.'),
  left:tr('Вы вышли из профиля.','Esat izrakstījies.'),
  retry:tr('Не удалось сохранить. Попробуйте ещё раз.','Neizdevās saglabāt. Mēģiniet vēlreiz.')
 });
 function draw(){
  const otp=step==='code',wait=Math.max(0,Math.ceil((until-Date.now())/1000));
  const locked=sending||checking||saving;
  $('identityTitle').textContent=user?user.email:otp?tr('Проверьте почту','Pārbaudiet e-pastu'):tr('Вход и регистрация','Pierakstīšanās un reģistrācija');
  $('identityNote').textContent=user?tr('Избранное доступно на всех ваших устройствах. Черновики, даты и недавние открытки остаются в этом браузере.','Izlase ir pieejama visās jūsu ierīcēs. Melnraksti, datumi un nesen atvērtās kartītes paliek šajā pārlūkā.'):
   otp?tr('Отправили код на ','Kodu nosūtījām uz ')+email.value+tr('. Если письма нет, загляните в спам.','. Ja vēstules nav, pārbaudiet mēstules.'):
   tr('Введите почту и подтвердите код из письма. При первом входе создадим профиль, чтобы избранное было под рукой на любом устройстве.','Ievadiet e-pastu un apstipriniet saņemto kodu. Pirmajā reizē izveidosim profilu, lai izlase būtu pieejama visās ierīcēs.');
  form.hidden=!!user;leave.parentElement.hidden=!user;
  label.htmlFor=otp?code.id:email.id;
  label.textContent=otp?tr('Код из 6 цифр','6 ciparu kods'):tr('Электронная почта','E-pasts');
  email.hidden=otp;email.disabled=otp||locked;code.hidden=!otp;code.disabled=!otp||locked;
  change.hidden=resend.hidden=!otp;
  submit.textContent=checking?tr('Проверяем…','Pārbaudām…'):sending?tr('Подождите…','Uzgaidiet…'):otp?tr('Войти','Pierakstīties'):tr('Получить код','Saņemt kodu');
  submit.disabled=leave.disabled=change.disabled=add.disabled=locked;
  change.textContent=tr('Изменить почту','Mainīt e-pastu');
  resend.disabled=locked||wait>0;
  resend.textContent=tr('Отправить ещё раз','Sūtīt vēlreiz')+(wait?' · '+wait+tr(' с',' s'):'');
  $('identityPrivacy').textContent=tr('Конфиденциальность','Privātums');
  $('identityPrivacy').href='/privacy.html?lang='+lang;
  leave.textContent=tr('Выйти','Izrakstīties');
  const count=user?missing().length:0;
  add.hidden=!count;add.textContent=tr('Скопировать избранное гостя','Kopēt viesa izlasi')+' ('+count+')';
  $('identityStatus').textContent=messages()[notice]||'';
  $('identityStatus').classList.toggle('success',['left','signed','imported'].includes(notice));
  $('tab-account').classList.toggle('signed-in',!!user);
 }
 async function request(body){
  const res=await fetch('/api/profile',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(24000),
   ...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
  const data=await res.json().catch(()=>null);
  if(!res.ok||!data)throw Error(data?.error||'offline');
  return data;
 }
 function apply(data){
  const before=user?.id;
  user=data.user||null;
  favorites=user?new Set(data.cards.filter(id=>known.has(id))):guest();
  if(before!==user?.id){
   form.reset();step='email';clearInterval(timer);
   document.dispatchEvent(new CustomEvent('od:identity',{detail:user?.id||''}));
  }
  render();document.dispatchEvent(new Event('od:favorites-changed'));draw();
 }
 function finish(){
  sending=checking=saving=false;draw();
  if(pendingRefresh){pendingRefresh=false;refresh()}
 }
 async function refresh(){
  if(sending||saving||checking){pendingRefresh=true;return}
  checking=true;
  try{
   const data=await request();
   if(notice==='offline')notice='';
   if(data.user||user)apply(data);
  }catch{notice='offline'}
  finally{finish()}
 }
 async function login(action){
  if(sending||checking||saving)return;
  const body={action,email:email.value.trim()};
  if(action==='verify')body.code=code.value.trim();
  sending=true;notice='';draw();
  try{
   const data=await request(body);
   if(action==='send'){
    step='code';code.value='';until=Date.now()+60000;clearInterval(timer);
    timer=setInterval(()=>{draw();if(Date.now()>=until)clearInterval(timer)},1000);
   }else{
    notice=action==='verify'?'signed':'left';
    apply(data);channel?.postMessage('session');
   }
  }catch(e){notice=Object.hasOwn(messages(),e.message)?e.message:'offline'}
  finally{finish();if(!user&&step==='code'){code.focus();code.select()}}
 }
 async function save(cards,value,importing=false){
  if(!user||checking||sending||saving||!cards.length)return;
  saving=true;notice='';draw();
  try{
   const data=await request({action:'favorite',owner:user.id,cards,save:value});
   if(importing)notice='imported';
   apply(data);channel?.postMessage('favorites');
  }catch(e){
   notice=e.message==='expired'?'expired':'retry';window.odNotice(messages()[notice]);pendingRefresh=true;
  }finally{finish()}
 }
 form.onsubmit=e=>{e.preventDefault();login(step==='email'?'send':'verify')};
 code.oninput=()=>{code.value=code.value.replace(/[^0-9]/g,'')};
 change.onclick=()=>{step='email';code.value='';notice='';clearInterval(timer);draw();email.focus()};
 resend.onclick=()=>login('send');
 leave.onclick=()=>login('signout');
 add.onclick=()=>save(missing(),true,true);
 window.ODProfile={
  get signed(){return !!user},
  toggle(id){
   if(!user)return false;
   if(saving||checking||sending)window.odNotice(tr('Подождите секунду…','Uzgaidiet…'));
   else save([id],!favorites.has(id));
   return true;
  }
 };
 if(channel)channel.onmessage=refresh;
 window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&user)refresh()});
 new MutationObserver(draw).observe($('ru'),{attributes:true,attributeFilter:['aria-pressed']});
 draw();refresh();
})();

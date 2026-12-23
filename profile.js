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
 let apple=false;
 const providers=document.createElement('div'),tools=document.createElement('details');
 providers.className='identity-providers';form.prepend(providers);
 tools.className='identity-security';tools.innerHTML='<summary></summary><div></div>';card.append(tools);
 const button=(container,id,fn)=>{
  const b=document.createElement('button');b.type='button';b.id=id;b.onclick=fn;container.append(b);return b;
 };
 const social=id=>location.assign('/social.html?provider='+id+'&lang='+lang);
 const google=button(providers,'nsGoogle',()=>social('google')),appleBtn=button(providers,'nsApple',()=>social('apple'));
 const passLogin=button(providers,'nsKey',()=>keyFlow(false));
 const password=document.createElement('input');
 password.id='nsPassword';password.type='password';password.maxLength=128;password.required=true;
 code.after(password);
 const switchMode=next=>{step=next;notice='';code.value=password.value='';clearInterval(timer);draw();email.focus()};
 const toggle=button(change.parentElement,'nsMethod',()=>switchMode(step==='email'?'password':'email'));
 const forgot=button(change.parentElement,'nsForgot',()=>{if(email.reportValidity())login('resetSend')});
 const secure=tools.lastElementChild;
 const enableKey=button(secure,'nsEnroll',()=>keyFlow(true));
 const newPassword=button(secure,'nsNewPass',()=>{
  if(confirm(tr('Отправить код для нового пароля? После смены пароля все устройства выйдут из профиля.','Nosūtīt kodu jaunai parolei? Pēc maiņas visas sesijas tiks slēgtas.'))){
   email.value=user.email;login('resetSend');
  }
 });
 const allOut=button(secure,'nsAllOut',()=>{
  if(confirm(tr('Выйти из профиля на всех устройствах?','Izrakstīties visās ierīcēs?')))login('signoutAll')
 });
 const keyList=document.createElement('div');secure.append(keyList);
 const supports=!!(window.PublicKeyCredential&&navigator.credentials&&window.identitySDK);
 async function keyFlow(enroll){
  if(sending||checking||saving)return;
  sending=true;notice='';draw();
  try{
   const method=enroll?'enroll':'key';
   const {options,request:id}=await request({action:method+'Options'});
   const fn=enroll?identitySDK.startRegistration:identitySDK.startAuthentication;
   const response=await fn({optionsJSON:options});
   const data=await request({action:method+'Finish',request:id,response});
   notice=enroll?'added':'signed';apply(data);channel?.postMessage('session');
  }catch(e){notice=e.message==='fresh'?'fresh':'key'}
  finally{finish()}
 }
 function methods(locked){
  const setting=step==='reset',pwd=step==='password';
  providers.hidden=step!=='email';
  google.textContent=tr('Войти с Google','Turpināt ar Google');
  appleBtn.textContent=tr('Войти с Apple','Turpināt ar Apple');appleBtn.hidden=!apple;
  passLogin.textContent=tr('Войти с ключом доступа','Izmantot piekļuves atslēgu');passLogin.hidden=!supports;
  toggle.textContent=step==='email'?tr('Войти с паролем','Izmantot paroli'):tr('Войти по коду','Izmantot kodu');
  toggle.hidden=step==='code'||setting;forgot.hidden=!pwd;
  forgot.textContent=tr('Задать или восстановить пароль','Iestatīt vai atjaunot paroli');
  password.hidden=!(setting||pwd);password.disabled=password.hidden||locked;
  password.autocomplete=setting?'new-password':'current-password';password.minLength=setting?15:1;
  password.placeholder=setting?tr('Новый пароль · от 15 символов','Jauna parole · vismaz 15 rakstzīmes'):tr('Пароль','Parole');
  password.setAttribute('aria-label',password.placeholder);
  if(!locked&&(setting||pwd))submit.textContent=setting?tr('Сохранить','Saglabāt'):tr('Войти','Pierakstīties');
  if(setting||pwd) $('identityNote').textContent=setting?tr('Введите код из письма и новый пароль. Все сеансы будут закрыты.','Ievadiet e-pastā saņemto kodu un jaunu paroli. Visas sesijas tiks slēgtas.'):
    tr('Для первого входа выберите «Войти по коду». Пароль можно задать в кабинете.','Pirmajā reizē izmantojiet kodu. Paroli var iestatīt profilā.');
  if(setting&&user){form.hidden=false;change.textContent=tr('Отмена','Atcelt')}
  tools.hidden=!user||setting;tools.firstElementChild.textContent=tr('Безопасность и устройства','Drošība un ierīces');
  enableKey.hidden=!supports;enableKey.textContent=tr('Добавить ключ доступа','Pievienot piekļuves atslēgu');
  newPassword.textContent=tr('Задать или сменить пароль','Iestatīt vai mainīt paroli');
  allOut.textContent=tr('Выйти на всех устройствах','Izrakstīties visās ierīcēs');
  keyList.replaceChildren();
  for(const k of user?.keys||[]){
   const del=button(keyList,'',()=>{
    if(confirm(tr('Удалить этот ключ и закрыть все сеансы?','Dzēst šo atslēgu un slēgt visas sesijas?')))login('removeKey',{owner:user.id,id:k.id})
   });
   del.textContent=tr('Удалить ключ от ','Dzēst atslēgu · ')+new Date(k.added).toLocaleString(lang==='ru'?'ru-LV':'lv-LV');
   del.disabled=locked;
  }
  for(const b of [google,appleBtn,passLogin,toggle,forgot,enableKey,newPassword,allOut])b.disabled=locked;
 }
 const known=new Set(VISUALS.map(e=>e.id));
 const channel=typeof BroadcastChannel==='function'?new BroadcastChannel('ns-profile-v1'):null;
 let user=null,step='email',sending=false,checking=false,saving=false,notice='',timer,until=0,pendingRefresh=false;
 const guest=()=>{
  try{return new Set(JSON.parse(localStorage.getItem(favKey)||'[]').map(id=>LEGACY_IDS[id]||id).filter(id=>known.has(id)))}catch{return new Set()}
 };
 const missing=()=>[...guest()].filter(id=>!favorites.has(id));
 const messages=()=>({
  password:tr('Проверьте почту и пароль. Новый пароль должен содержать от 15 до 128 символов.','Pārbaudiet e-pastu un paroli. Jaunajai parolei jābūt 15–128 rakstzīmes garai.'),
  updated:tr('Пароль сохранён. Войдите заново.','Parole saglabāta. Pierakstieties vēlreiz.'),
  added:tr('Ключ доступа добавлен.','Piekļuves atslēga pievienota.'),
  key:tr('Не удалось подтвердить ключ. Попробуйте ещё раз или войдите по почте.','Atslēga nav apstiprināta. Mēģiniet vēlreiz vai izmantojiet e-pastu.'),
  fresh:tr('Для изменения ключей выйдите и войдите по коду из письма или ключу доступа. Повторите в течение 10 минут.','Izrakstieties un pierakstieties ar e-pasta kodu vai atslēgu. Atkārtojiet 10 minūšu laikā.'),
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
  const otp=step==='code'||step==='reset',wait=Math.max(0,Math.ceil((until-Date.now())/1000));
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
  methods(locked);
  $('identityStatus').textContent=messages()[notice]||'';
  $('identityStatus').classList.toggle('success',['left','signed','imported','updated','added'].includes(notice));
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
   apple=!!data.apple;if(data.user||user)apply(data);
  }catch{notice='offline'}
  finally{finish()}
 }
 async function login(action,extra={}){
  if(sending||checking||saving)return;
  const body={action,email:email.value.trim(),...extra};
  if(action==='verify'||action==='resetFinish')body.code=code.value.trim();
  if(action==='password'||action==='resetFinish')body.password=password.value;
  sending=true;notice='';draw();
  try{
   const data=await request(body);
   if(action==='send'||action==='resetSend'){
    step=action==='send'?'code':'reset';password.value='';code.value='';until=Date.now()+60000;clearInterval(timer);
    timer=setInterval(()=>{draw();if(Date.now()>=until)clearInterval(timer)},1000);
   }else{
    notice=action==='resetFinish'?'updated':data.user?'signed':'left';
    step='email';form.reset();clearInterval(timer);tools.open=false;
    apply(data);channel?.postMessage('session');
   }
  }catch(e){notice=Object.hasOwn(messages(),e.message)?e.message:'offline'}
  finally{finish();if(step==='code'||step==='reset'){code.focus();code.select()}}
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
 form.onsubmit=e=>{e.preventDefault();login(({email:'send',password:'password',reset:'resetFinish',code:'verify'})[step])};
 code.oninput=()=>{code.value=code.value.replace(/[^0-9]/g,'')};
 change.onclick=()=>{step='email';code.value='';notice='';clearInterval(timer);draw();email.focus()};
 resend.onclick=()=>login(step==='reset'?'resetSend':'send');
 leave.onclick=()=>login('signout');
 add.onclick=()=>save(missing(),true,true);
 window.ODProfile={
  get signed(){return !!user},get id(){return user?.id},
  toggle(id){
   if(!user)return false;
   if(saving||checking||sending)window.odNotice(tr('Подождите секунду…','Uzgaidiet…'));
   else save([id],!favorites.has(id));
   return true;
  }
 };
 if(channel)channel.onmessage=refresh;
 window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!sending)refresh()});
 new MutationObserver(draw).observe($('ru'),{attributes:true,attributeFilter:['aria-pressed']});
 draw();refresh();
})();

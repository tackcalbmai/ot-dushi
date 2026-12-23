(async()=>{
 const p=new URLSearchParams(location.search),lv=p.get('lang')==='lv',lang=lv?'lv':'ru';
 document.documentElement.lang=lang;
 const status=document.querySelector('p'),back='/?view=account&lang='+lang;
 document.querySelector('a').href=back;
 status.textContent=lv?'Notiek pierakstīšanās…':'Входим в профиль…';
 try{
  const provider=p.get('provider'),state=p.get('stateKey');
  const auth=window.identitySDK.client();
  if(!state&&['google','apple'].includes(provider)){
   const nonce=crypto.randomUUID();
   sessionStorage.setItem('ns-social',nonce);
   const result=await auth.signIn.social({provider,callbackURL:location.origin+'/social.html?lang='+lang+'&stateKey='+nonce});
   if(result.error)throw Error();
   return;
  }
  if(!state||sessionStorage.getItem('ns-social')!==state||p.has('error'))throw Error();
  sessionStorage.removeItem('ns-social');
  const {data}=await auth.getSession();
  history.replaceState(null,'','/social.html');
  if(!data?.session?.token)throw Error();
  const r=await fetch('/api/profile',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'social',proof:data.session.token})});
  await auth.signOut().catch(()=>{});
  if(!r.ok||!(await r.json()).user)throw Error();
  if(typeof BroadcastChannel==='function')new BroadcastChannel('ns-profile-v1').postMessage('session');
  location.replace(back);
 }catch{
  history.replaceState(null,'','/social.html');
  status.textContent=lv?'Neizdevās pierakstīties. Atgriezieties profilā un izmantojiet e-pasta kodu.':'Вход не завершён. Вернитесь в кабинет и попробуйте войти по коду из письма.';
 }
})();

'use strict';
const assert=require('node:assert/strict');
const {randomUUID}=require('node:crypto');
const fs=require('node:fs');
const {PGlite}=require('@electric-sql/pglite');
(async()=>{
 const db=new PGlite();
 await db.exec('create schema neon_auth; create table neon_auth."user"(id uuid primary key,email text,"emailVerified" boolean default true,banned boolean default false); create table public.od_access_grants(id uuid primary key default gen_random_uuid(), label text,balance int,expires_at timestamptz,code_hash text unique); create table neon_auth.session("userId" uuid,token text,"expiresAt" timestamptz,"createdAt" timestamptz,"impersonatedBy" text)');
 const schema=fs.readFileSync('database/profiles.sql','utf8');
 await db.exec(schema);await db.exec(schema);
 await db.exec(fs.readFileSync('database/identity.sql','utf8'));
 const id=randomUUID(),other=randomUUID();
 await db.query('insert into neon_auth."user"(id) values ($1),($2)',[id,other]);
 const driver=require.resolve('@neondatabase/serverless');
 require.cache[driver]={exports:{neon:()=>({query:async(sql,args)=>(await db.query(sql,args)).rows})}};
 const handler=require('../api/profile');
 const origin='https://ot-dushi-two.vercel.app',email='fixture@example.invalid';
 await db.query('update neon_auth."user" set email=$1 where id=$2',[email,id]);
 const token='__Secure-neon-auth.session_token=mock-signed-value';
 let active=false,verified=true;
 global.fetch=async (url,options)=>{
  assert.equal(options.headers.origin,origin);
  const send=(data,status=200,headers={})=>Response.json(data,{status,headers});
  const body=options.body&&JSON.parse(options.body),path=new URL(url).pathname.split('/auth/')[1];
  const user={id,email,emailVerified:verified};
  switch(path){
   case 'email-otp/send-verification-otp':
    assert.deepEqual(body,{email,type:'sign-in'});return send({success:true});
   case 'sign-in/email':return body.password==='test long password'?send({user,token:'never-expose'}):send({},401);
   case 'email-otp/request-password-reset':
   case 'email-otp/reset-password':return send({success:true});
   case 'sign-in/email-otp':
    if(body.otp!=='123456')return send({code:'INVALID_OTP'},400);
    active=true;return send({user,token:'never-expose' },200,{'set-cookie':token+'; Secure; HttpOnly; Path=/'});
   case 'get-session':return send(active&&options.headers.cookie===token?{user,session:{token:'never-expose'}}:null);
   case 'sign-out':assert.equal(options.headers.cookie,token);active=false;return send({success:true});
   default:throw Error('unexpected auth endpoint');
  }
 };
 let cookie='';
 async function call(body,expect=200,source=origin){
  const res={headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},json(b){this.result=b}};
  await handler({method:body?'POST':'GET',body,headers:{'content-type':'application/json',origin:source,cookie}},res);
  assert.equal(res.code,expect,JSON.stringify(res.result)+' expected '+expect+' got '+res.code);
  assert.match(res.headers['Cache-Control'],/no-store/);
  assert.ok(!JSON.stringify(res.result).includes('never-expose'));
  if(res.headers['Set-Cookie']){
   assert.match(res.headers['Set-Cookie'],/HttpOnly; Secure; SameSite=Lax/);
   cookie=res.headers['Set-Cookie'].split(';')[0];
  }
  return res.result;
 }
 assert.equal((await call()).user,null);
 const toggle={action:'favorite',cards:['ai-coffee-sunrise'],owner:id,save:true};
 await call(toggle,401);
 await call({action:'send',email},403,'https://other.invalid');
 await call({action:'send',email:'bad'},400);
 assert.ok((await call({action:'send',email})).sent);
 await call({action:'send',email},429);
 await call({action:'verify',email,code:'000000'},400);
 verified=false;await call({action:'verify',email,code:'123456'},503);assert.equal(cookie,'');
 verified=true;
 assert.equal((await call({action:'verify',email,code:'123456'})).user.id,id);
 const old=cookie;
 assert.equal((await call()).user.email,email);
 await call({...toggle,owner:other},409);
 await call({...toggle,cards:['bad/../id']},400);
 assert.deepEqual((await call(toggle)).cards,toggle.cards);
 assert.deepEqual((await call(toggle)).cards,toggle.cards);
 assert.deepEqual((await call()).cards,toggle.cards);
 assert.deepEqual((await call({...toggle,save:false})).cards,[]);
 await call({action:'signout'});assert.equal(cookie,'__Host-nosirds=');
 cookie=old;await call(toggle,401);
 const auth=require('../lib/identity');
 await call({action:'password',email,password:'bad'},400);
 await call({action:'password',email,password:'test long password'});
 await call({action:'enrollOptions'},401);
 const one=cookie;
 const headers={cookie,origin,'x-od-pilot':'profile:'+id};
 assert.equal(await auth.studio({headers:{...headers,'x-od-pilot':'profile:'+other}}),null);
 assert.equal(await auth.studio({headers:{...headers,origin:'https://wrong.invalid'}}),null);
 const wallet=await auth.studio({headers});
 assert.equal(wallet.profileHash.length,64);
 await db.query('update public.od_access_grants set balance=123 where code_hash=$1',[wallet.profileHash]);
 await call({action:'verify',email,code:'123456'});
 const {options,request}=await call({action:'enrollOptions'});
 assert.equal(options.authenticatorSelection.userVerification,'required');
 await call({action:'enrollFinish',request,response:{id:'invalid'}},401);
 await call({action:'enrollFinish',request,response:{id:'invalid'}},401);
 const second=await auth.studio({headers:{...headers,cookie}});
 assert.deepEqual(wallet,second);
 assert.equal((await db.query('select balance from public.od_access_grants')).rows[0].balance,123);
 process.env.OD_ADMIN_EMAIL=email;
 assert.equal(await auth.admin({headers:{...headers,cookie}}),false);
 await db.query("update public.od_sessions set method='passkey' where uid=$1",[id]);
 assert.equal(await auth.admin({headers:{...headers,cookie}}),true);
 process.env.OD_ADMIN_EMAIL='other@example.invalid';
 assert.equal(await auth.admin({headers:{...headers,cookie}}),false);
 await call({action:'signoutAll'});cookie=one;assert.equal((await call()).user,null);
 await db.query("insert into neon_auth.session values($1,$2,now()+interval '10 minutes',now(),null)",[id,'mock-provider-session']);
 assert.equal((await call({action:'social',proof:'mock-provider-session'})).user.id,id);
 await call({action:'social',proof:'mock-provider-session'},429);
 await call({action:'resetSend',email});await call({action:'resetFinish',email,password:'new test password',code:'123456'});
 assert.equal((await call()).user,null);
 console.log('PASS profile wallet restoration, passkey options, replay, admin gate, social exchange, password reset and global logout');
 if(process.env.GITHUB_ACTIONS||process.env.CHROME_BIN){
  // Local fixture at the production RP origin. Every network request is intercepted.
  const browser=await require('playwright-core').chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome'});
  try{
   const page=await browser.newPage();
   await page.route('**/*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>WebAuthn test</title>'}));
   await page.goto(origin);
   await page.addScriptTag({path:'keys-sdk.js'});
   const cdp=await page.context().newCDPSession(page);
   await cdp.send('WebAuthn.enable');
   await cdp.send('WebAuthn.addVirtualAuthenticator',{options:{protocol:'ctap2',transport:'internal',hasResidentKey:true,hasUserVerification:true,isUserVerified:true,automaticPresenceSimulation:true}});
   await call({action:'verify',email,code:'123456'});
   const start=await call({action:'enrollOptions'});
   const response=await page.evaluate(optionsJSON=>identitySDK.startRegistration({optionsJSON}),start.options);
   const enrolled=await call({action:'enrollFinish',request:start.request,response});
   assert.equal(enrolled.user.keys.length,1);
   await call({action:'signout'});
   const challenge=await call({action:'keyOptions'});
   const proof=await page.evaluate(optionsJSON=>identitySDK.startAuthentication({optionsJSON}),challenge.options);
   const request={action:'keyFinish',request:challenge.request,response:proof};
   const signed=await call(request);
   assert.equal(signed.user.method,'passkey');
   await call(request,401);
   process.env.OD_ADMIN_EMAIL=email;
   assert.equal(await auth.admin({headers:{...headers,cookie}}),true);
   assert.deepEqual(await auth.studio({headers:{...headers,cookie}}),wallet);
   await call({action:'removeKey',id:response.id,owner:id});
   assert.equal((await call()).user,null);
   console.log('PASS Chrome virtual authenticator registration, assertion, replay rejection, wallet, admin and removal');
  }finally{await browser.close()}
 }
 await db.close();
 console.log('PASS profile API, PostgreSQL, limits, origin, private cookie, isolation and logout (mock OTP)');
})().catch(err=>{console.error(err);process.exitCode=1});

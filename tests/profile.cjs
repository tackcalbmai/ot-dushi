'use strict';
const assert=require('node:assert/strict');
const {randomUUID}=require('node:crypto');
const fs=require('node:fs');
const {PGlite}=require('@electric-sql/pglite');
(async()=>{
 const db=new PGlite();
 await db.exec('create schema neon_auth; create table neon_auth."user"(id uuid primary key)');
 const schema=fs.readFileSync('database/profiles.sql','utf8');
 await db.exec(schema);await db.exec(schema);
 const id=randomUUID(),other=randomUUID();
 await db.query('insert into neon_auth."user" values ($1),($2)',[id,other]);
 const driver=require.resolve('@neondatabase/serverless');
 require.cache[driver]={exports:{neon:()=>({query:async(sql,args)=>(await db.query(sql,args)).rows})}};
 const handler=require('../api/profile');
 const origin='https://ot-dushi-two.vercel.app',email='fixture@example.invalid';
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
 await db.close();
 console.log('PASS profile API, PostgreSQL, limits, origin, private cookie, isolation and logout (mock OTP)');
})().catch(err=>{console.error(err);process.exitCode=1});
